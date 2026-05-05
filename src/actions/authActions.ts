'use server'

import { getServerClient, getActionClient } from '@/lib/supabase';
import { revalidatePath } from 'next/cache';

export async function createEmployee(name: string, email: string, password: string) {
  const supabase = getServerClient();
  
  // 1. Create the user using Supabase Admin API
  const { data: authData, error: authError } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });

  if (authError) {
    throw new Error(authError.message);
  }

  const userId = authData.user.id;

  // 2. Insert into profiles table
  const { error: profileError } = await supabase
    .from('profiles')
    .insert({
      id: userId,
      full_name: name,
      role: 'employee',
      is_active: true,
    });

  if (profileError) {
    // Rollback user creation if profile fails
    await supabase.auth.admin.deleteUser(userId);
    throw new Error(profileError.message);
  }

  revalidatePath('/settings/users');
  return { success: true, userId };
}

export async function deactivateEmployee(userId: string) {
  const supabase = getServerClient();

  // 1. Mark inactive in profiles
  const { error: profileError } = await supabase
    .from('profiles')
    .update({ is_active: false })
    .eq('id', userId)
    .eq('role', 'employee'); // prevent deactivating owner

  if (profileError) {
    throw new Error(profileError.message);
  }

  // 2. Immediately sign out the user globally
  const { error: signOutError } = await supabase.auth.admin.signOut(userId, 'global');
  
  if (signOutError) {
    console.error('Failed to terminate sessions:', signOutError);
    // Even if this fails, the middleware will catch them on next request
  }

  revalidatePath('/settings/users');
  return { success: true };
}

export async function login(formData: FormData) {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;
  
  const supabase = await getActionClient();
  const serverSupabase = getServerClient(); // needed for profile and session inserts bypassing RLS if needed

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    throw new Error(error.message);
  }

  // Fetch role
  const { data: profile } = await serverSupabase
    .from('profiles')
    .select('role')
    .eq('id', data.user.id)
    .single();

  // Log session
  await serverSupabase.from('user_sessions').insert({
    user_id: data.user.id,
    login_time: new Date().toISOString(),
    role_at_login: profile?.role || 'unknown'
  });

  return { success: true, role: profile?.role || 'unknown' };
}

export async function logout() {
  const supabase = await getActionClient();
  const serverSupabase = getServerClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  if (user) {
    // Update logout time for the latest session
    const { data: session } = await serverSupabase
      .from('user_sessions')
      .select('id')
      .eq('user_id', user.id)
      .order('login_time', { ascending: false })
      .limit(1)
      .single();
      
    if (session) {
      await serverSupabase
        .from('user_sessions')
        .update({ logout_time: new Date().toISOString() })
        .eq('id', session.id);
    }
  }

  await supabase.auth.signOut();
  return { success: true };
}

export async function getEmployeeSalesSummary(userId: string, date: string) {
  const supabase = getServerClient();
  
  // Assuming date format is YYYY-MM-DD
  const startOfDay = new Date(date);
  startOfDay.setUTCHours(0, 0, 0, 0);
  
  const endOfDay = new Date(date);
  endOfDay.setUTCHours(23, 59, 59, 999);

  const { data, error } = await supabase
    .from('sales')
    .select('total_price')
    .eq('user_id', userId)
    .gte('created_at', startOfDay.toISOString())
    .lte('created_at', endOfDay.toISOString());

  if (error) {
    throw new Error(error.message);
  }

  const totalSales = data.length;
  const revenue = data.reduce((sum, sale) => sum + Number(sale.total_price), 0);

  return { totalSales, revenue };
}

export async function getEmployees() {
  const supabase = getServerClient();
  
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('role', 'employee')
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return data;
}
