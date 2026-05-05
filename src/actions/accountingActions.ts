'use server';

import { getSupabaseClient } from '@/lib/supabase';
import { revalidatePath } from 'next/cache';

export interface JournalLineInput {
  account_id: string;
  debit: number;
  credit: number;
}

export interface JournalEntryInput {
  date: string;
  description: string;
  reference?: string;
  lines: JournalLineInput[];
}

export interface ExpenseInput {
  category: string;
  amount: number; // in cents
  description: string;
  reference?: string;
  date: string;
}

/**
 * Validates and posts a journal entry.
 */
export async function postJournalEntry(entry: JournalEntryInput) {
  const supabase = getSupabaseClient();

  // 1. Validate debits equal credits
  const totalDebit = entry.lines.reduce((sum, line) => sum + line.debit, 0);
  const totalCredit = entry.lines.reduce((sum, line) => sum + line.credit, 0);

  if (totalDebit !== totalCredit) {
    throw new Error(`Unbalanced journal entry: Debits (${totalDebit}) !== Credits (${totalCredit})`);
  }

  // 2. Check if period is locked
  const { data: period } = await supabase
    .from('periods')
    .select('is_locked')
    .lte('start_date', entry.date)
    .gte('end_date', entry.date)
    .single();

  if ((period as any)?.is_locked) {
    throw new Error('Cannot post entry: The accounting period is locked.');
  }

  // 3. Insert Journal Entry (Header)
  const { data: entryData, error: entryError } = await supabase
    .from('journal_entries')
    .insert({
      date: entry.date,
      description: entry.description,
      reference: entry.reference,
    })
    .select('id')
    .single();

  if (entryError || !entryData) {
    throw new Error(`Failed to create journal entry: ${entryError?.message}`);
  }

  // 4. Insert Journal Lines
  const linesToInsert = entry.lines.map((line) => ({
    entry_id: entryData.id,
    account_id: line.account_id,
    debit: line.debit,
    credit: line.credit,
  }));

  const { error: linesError } = await supabase
    .from('journal_lines')
    .insert(linesToInsert);

  if (linesError) {
    // Note: In a true ACID setup, we'd roll this back or use a Postgres RPC.
    throw new Error(`Failed to insert journal lines: ${linesError.message}`);
  }

  revalidatePath('/accounting');
  revalidatePath('/accounting/journal');
  return { success: true, entryId: entryData.id };
}

/**
 * Triggered after a POS sale. Generates the corresponding Journal Entry.
 */
export async function autoPostSale(saleId: string) {
  const supabase = getSupabaseClient();

  // 1. Fetch Sale Details
  const { data: sale, error: saleError } = await supabase
    .from('sales')
    .select('*')
    .eq('id', saleId)
    .single();

  if (saleError || !sale) throw new Error('Sale not found');

  // 2. Fetch Accounts (to get IDs)
  const { data: accounts } = await supabase.from('accounts').select('id, name');
  if (!accounts) throw new Error('Accounts not found');

  const getAccId = (nameMatch: string) => accounts.find(a => a.name.includes(nameMatch))?.id;
  
  const salesIncomeAcc = getAccId('Sales Income');
  const inventoryAcc = getAccId('Stock Inventory');
  const cogsAcc = getAccId('Cost of Goods Sold');
  const cashAcc = sale.payment_method === 'mpesa' ? getAccId('Cash (M-Pesa)') : getAccId('Cash (Physical)');
  const arAcc = getAccId('Accounts Receivable');

  if (!salesIncomeAcc || !inventoryAcc || !cogsAcc) {
    throw new Error('Critical accounts missing from Chart of Accounts');
  }

  // 3. Calculate WAC (Weighted Average Cost)
  // Simple implementation: Average of all stock records for this canonical_item_id
  const { data: stockRecords } = await supabase
    .from('stock_records')
    .select('price')
    .eq('canonical_item_id', sale.canonical_item_id);

  let wacPrice = 0;
  if (stockRecords && stockRecords.length > 0) {
    const totalCost = stockRecords.reduce((sum, record) => sum + Number(record.price || 0), 0);
    wacPrice = totalCost / stockRecords.length;
  }

  // Convert everything to integer cents
  const totalSalesCents = Math.round(Number(sale.total_price) * 100);
  const totalCogsCents = Math.round((wacPrice * sale.quantity_sold) * 100);

  // Determine Debit Account (Cash vs AR)
  const isCredit = sale.payment_method === 'credit';
  const debitAccount = isCredit ? arAcc : cashAcc;

  if (!debitAccount) throw new Error('Debit account not found for payment method');

  // 4. Construct Journal Lines
  const lines: JournalLineInput[] = [
    // Leg 1: Record Revenue
    { account_id: debitAccount, debit: totalSalesCents, credit: 0 },
    { account_id: salesIncomeAcc, debit: 0, credit: totalSalesCents },
    
    // Leg 2: Record COGS
    { account_id: cogsAcc, debit: totalCogsCents, credit: 0 },
    { account_id: inventoryAcc, debit: 0, credit: totalCogsCents },
  ];

  const entry: JournalEntryInput = {
    date: new Date(sale.created_at).toISOString().split('T')[0],
    description: `Auto-post: Sale of ${sale.quantity_sold}x ${sale.item_name}`,
    reference: `SALE-${saleId.substring(0, 8).toUpperCase()}`,
    lines,
  };

  // 5. Post Entry
  const result = await postJournalEntry(entry);

  // 6. If credit sale, add to receivables
  if (isCredit) {
    await supabase.from('receivables').insert({
      sale_id: sale.id,
      customer_name: sale.customer_name || 'Unknown',
      amount: totalSalesCents,
      due_date: new Date(new Date().setDate(new Date().getDate() + 30)).toISOString().split('T')[0], // Net 30 default
    });
    revalidatePath('/accounting/receivables');
  }

  return result;
}

/**
 * Posts an expense to the ledger.
 */
export async function autoPostExpense(expense: ExpenseInput) {
  const supabase = getSupabaseClient();

  const { data: accounts } = await supabase.from('accounts').select('id, name');
  if (!accounts) throw new Error('Accounts not found');

  const getAccId = (nameMatch: string) => accounts.find(a => a.name === nameMatch)?.id;

  const expenseAcc = getAccId(expense.category) || getAccId('Miscellaneous');
  const cashAcc = getAccId('Cash (M-Pesa)'); // Assume M-Pesa for simplicity, can be expanded

  if (!expenseAcc || !cashAcc) throw new Error('Accounts not found');

  const lines: JournalLineInput[] = [
    { account_id: expenseAcc, debit: expense.amount, credit: 0 },
    { account_id: cashAcc, debit: 0, credit: expense.amount },
  ];

  const entry: JournalEntryInput = {
    date: expense.date,
    description: expense.description,
    reference: expense.reference,
    lines,
  };

  return postJournalEntry(entry);
}

/**
 * Aggregates Revenue and Expense accounts for a given period.
 */
export async function getProfitAndLoss(startDate: string, endDate: string) {
  const supabase = getSupabaseClient();

  const { data: lines, error } = await supabase
    .from('journal_lines')
    .select(`
      debit, credit,
      account:accounts (name, type)
    `)
    .not('account', 'is', null);
    
  // Note: Filtering by date requires joining journal_entries.
  // Using Supabase JS, this join is possible:
  const { data: entryLines } = await supabase
    .from('journal_lines')
    .select(`
      debit, credit,
      account:accounts!inner (name, type),
      entry:journal_entries!inner (date)
    `)
    .gte('entry.date', startDate)
    .lte('entry.date', endDate)
    .in('account.type', ['Revenue', 'Expense']);

  if (!entryLines) return { revenue: [], expenses: [], netProfit: 0 };

  const revenue: Record<string, number> = {};
  const expenses: Record<string, number> = {};

  let totalRevenue = 0;
  let totalExpenses = 0;

  entryLines.forEach((line: any) => {
    const accType = line.account.type;
    const accName = line.account.name;
    const amount = Number(line.credit) - Number(line.debit); // Revenue is credit normal, Expense is debit normal

    if (accType === 'Revenue') {
      revenue[accName] = (revenue[accName] || 0) + amount;
      totalRevenue += amount;
    } else if (accType === 'Expense') {
      // Invert sign so expenses show as positive numbers in reporting breakdown
      const expenseAmount = Number(line.debit) - Number(line.credit);
      expenses[accName] = (expenses[accName] || 0) + expenseAmount;
      totalExpenses += expenseAmount;
    }
  });

  return {
    revenue: Object.entries(revenue).map(([name, amount]) => ({ name, amount })),
    expenses: Object.entries(expenses).map(([name, amount]) => ({ name, amount })),
    totalRevenue,
    totalExpenses,
    netProfit: totalRevenue - totalExpenses,
  };
}

/**
 * Aggregates Asset, Liability, and Equity accounts as of a date.
 */
export async function getBalanceSheet(asOfDate: string) {
  const supabase = getSupabaseClient();

  const { data: entryLines } = await supabase
    .from('journal_lines')
    .select(`
      debit, credit,
      account:accounts!inner (name, type, normal_balance),
      entry:journal_entries!inner (date)
    `)
    .lte('entry.date', asOfDate)
    .in('account.type', ['Asset', 'Liability', 'Equity']);

  if (!entryLines) return { assets: [], liabilities: [], equity: [], totalAssets: 0, totalLiabilitiesAndEquity: 0 };

  const assets: Record<string, number> = {};
  const liabilities: Record<string, number> = {};
  const equity: Record<string, number> = {};

  let totalAssets = 0;
  let totalLiabilities = 0;
  let totalEquity = 0;

  entryLines.forEach((line: any) => {
    const accType = line.account.type;
    const accName = line.account.name;
    const normalBalance = line.account.normal_balance;
    
    let balanceChange = 0;
    if (normalBalance === 'debit') {
      balanceChange = Number(line.debit) - Number(line.credit);
    } else {
      balanceChange = Number(line.credit) - Number(line.debit);
    }

    if (accType === 'Asset') {
      assets[accName] = (assets[accName] || 0) + balanceChange;
      totalAssets += balanceChange;
    } else if (accType === 'Liability') {
      liabilities[accName] = (liabilities[accName] || 0) + balanceChange;
      totalLiabilities += balanceChange;
    } else if (accType === 'Equity') {
      equity[accName] = (equity[accName] || 0) + balanceChange;
      totalEquity += balanceChange;
    }
  });

  // Calculate Retained Earnings from historical P&L up to asOfDate
  const { data: plLines } = await supabase
    .from('journal_lines')
    .select(`
      debit, credit,
      account:accounts!inner (type),
      entry:journal_entries!inner (date)
    `)
    .lte('entry.date', asOfDate)
    .in('account.type', ['Revenue', 'Expense']);
  
  let retainedEarnings = 0;
  if (plLines) {
    plLines.forEach((line: any) => {
      if (line.account.type === 'Revenue') {
        retainedEarnings += Number(line.credit) - Number(line.debit);
      } else if (line.account.type === 'Expense') {
        retainedEarnings -= (Number(line.debit) - Number(line.credit));
      }
    });
  }

  if (retainedEarnings !== 0) {
    equity['Calculated Retained Earnings'] = (equity['Calculated Retained Earnings'] || 0) + retainedEarnings;
    totalEquity += retainedEarnings;
  }

  return {
    assets: Object.entries(assets).map(([name, amount]) => ({ name, amount })),
    liabilities: Object.entries(liabilities).map(([name, amount]) => ({ name, amount })),
    equity: Object.entries(equity).map(([name, amount]) => ({ name, amount })),
    totalAssets,
    totalLiabilities,
    totalEquity,
    totalLiabilitiesAndEquity: totalLiabilities + totalEquity,
  };
}

/**
 * Aggregates daily Revenue and Expense for a trend chart.
 */
export async function getProfitAndLossTrend(startDate: string, endDate: string) {
  const supabase = getSupabaseClient();

  const { data: entryLines } = await supabase
    .from('journal_lines')
    .select(`
      debit, credit,
      account:accounts!inner (type),
      entry:journal_entries!inner (date)
    `)
    .gte('entry.date', startDate)
    .lte('entry.date', endDate)
    .in('account.type', ['Revenue', 'Expense']);

  if (!entryLines) return [];

  const dailyData: Record<string, { date: string, revenue: number, expenses: number, profit: number }> = {};

  entryLines.forEach((line: any) => {
    const date = line.entry.date;
    const accType = line.account.type;
    
    if (!dailyData[date]) {
      dailyData[date] = { date, revenue: 0, expenses: 0, profit: 0 };
    }

    if (accType === 'Revenue') {
      const amount = Number(line.credit) - Number(line.debit);
      dailyData[date].revenue += amount;
    } else if (accType === 'Expense') {
      const amount = Number(line.debit) - Number(line.credit);
      dailyData[date].expenses += amount;
    }
  });

  const trend = Object.values(dailyData).sort((a, b) => a.date.localeCompare(b.date));
  trend.forEach(day => day.profit = day.revenue - day.expenses);

  return trend;
}

/**
 * Returns a chronological ledger for an account.
 */
export async function getAccountLedger(accountId: string, startDate?: string, endDate?: string) {
  const supabase = getSupabaseClient();

  let query = supabase
    .from('journal_lines')
    .select(`
      id, debit, credit,
      entry:journal_entries!inner (date, description, reference)
    `)
    .eq('account_id', accountId)
    .order('entry(date)', { ascending: true });

  if (startDate) query = query.gte('entry.date', startDate);
  if (endDate) query = query.lte('entry.date', endDate);

  const { data: lines } = await query;
  if (!lines) return [];

  // Get account normal balance for running total
  const { data: account } = await supabase.from('accounts').select('normal_balance').eq('id', accountId).single();
  const normalBalance = account?.normal_balance || 'debit';

  let runningBalance = 0;
  return lines.map((line: any) => {
    const debit = Number(line.debit);
    const credit = Number(line.credit);
    
    if (normalBalance === 'debit') {
      runningBalance += (debit - credit);
    } else {
      runningBalance += (credit - debit);
    }

    return {
      id: line.id,
      date: line.entry.date,
      description: line.entry.description,
      reference: line.entry.reference,
      debit,
      credit,
      balance: runningBalance,
    };
  });
}
