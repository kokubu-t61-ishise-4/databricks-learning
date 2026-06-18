import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

let supabase = null;

function getSupabase() {
  if (!supabase && supabaseUrl && supabaseAnonKey) {
    supabase = createClient(supabaseUrl, supabaseAnonKey);
  }
  return supabase;
}

const RECORD_ID = 1;

export async function loadProgress() {
  const client = getSupabase();
  if (!client) return null;

  try {
    const { data, error } = await client
      .from('learning_progress')
      .select('data')
      .eq('id', RECORD_ID)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return null;
      }
      console.error('Error loading progress:', error);
      return null;
    }

    return data?.data || null;
  } catch (err) {
    console.error('Error loading progress:', err);
    return null;
  }
}

export async function saveProgress(progressData) {
  const client = getSupabase();
  if (!client) return false;

  try {
    const { data: existing } = await client
      .from('learning_progress')
      .select('id')
      .eq('id', RECORD_ID)
      .single();

    if (existing) {
      const { error } = await client
        .from('learning_progress')
        .update({ data: progressData, created_at: new Date().toISOString() })
        .eq('id', RECORD_ID);

      if (error) {
        console.error('Error updating progress:', error);
        return false;
      }
    } else {
      const { error } = await client
        .from('learning_progress')
        .insert({ id: RECORD_ID, data: progressData });

      if (error) {
        console.error('Error inserting progress:', error);
        return false;
      }
    }

    return true;
  } catch (err) {
    console.error('Error saving progress:', err);
    return false;
  }
}
