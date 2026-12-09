import { supabase } from './supabase.js';

function db() {
  if (!supabase) throw new Error('Supabase is not configured. Add the keys to .env and restart.');
  return supabase;
}

export async function fetchReviews(employeeId) {
  let query = db().from('reviews').select('*').order('month', { ascending: false });
  if (employeeId) query = query.eq('employee_id', employeeId);
  const { data, error } = await query;
  if (error) throw error;
  return data;
}

// One row per employee per month: saving again updates that month's review.
export async function saveReview(review) {
  const { error } = await db().from('reviews').upsert(review, { onConflict: 'employee_id,month' });
  if (error) throw error;
}
