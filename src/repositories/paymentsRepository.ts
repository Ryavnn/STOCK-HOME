import { getServerClient } from '@/lib/supabase';
import type { Payment, PaymentType } from '@/types/database';

export const PaymentsRepository = {
  /**
   * Fetch all active (non-deleted) payments for a specific deal.
   */
  async getPaymentsByDeal(dealId: string): Promise<Payment[]> {
    const { data, error } = await getServerClient()
      .from('payments')
      .select('*')
      .eq('deal_id', dealId)
      .is('deleted_at', null)
      .order('date', { ascending: false });

    if (error) throw new Error(`getPaymentsByDeal: ${error.message}`);
    return data ?? [];
  },

  /**
   * Fetch all active payments across all deals, with optional type filter.
   */
  async getAllPayments(type?: PaymentType): Promise<Payment[]> {
    let query = getServerClient()
      .from('payments')
      .select('*')
      .is('deleted_at', null)
      .order('date', { ascending: false });

    if (type) query = query.eq('type', type);

    const { data, error } = await query;
    if (error) throw new Error(`getAllPayments: ${error.message}`);
    return data ?? [];
  },

  /**
   * Insert a new payment record.
   * Hard deletes are blocked by DB trigger — use softDeletePayment to remove.
   */
  async insertPayment(payment: {
    deal_id: string;
    amount: number;
    type: PaymentType;
    method?: string;
    transaction_id?: string;
    date?: string;
  }): Promise<Payment> {
    const { data, error } = await getServerClient()
      .from('payments')
      .insert([{ ...payment, date: payment.date ?? new Date().toISOString() }])
      .select()
      .single();

    if (error) throw new Error(`insertPayment: ${error.message}`);
    return data;
  },

  /**
   * Soft-delete a payment by setting deleted_at timestamp.
   * Hard deletes are blocked at the DB level.
   */
  async softDeletePayment(id: string): Promise<void> {
    const { error } = await getServerClient()
      .from('payments')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id);

    if (error) throw new Error(`softDeletePayment: ${error.message}`);
  },
};
