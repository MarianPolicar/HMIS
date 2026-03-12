import { createClient } from '@supabase/supabase-js';

// Supabase client for client-side operations
// Use hardcoded values since process.env is not available in browser
const supabaseUrl = 'https://albonqriyyudfpaadget.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFsYm9ucXJpeXl1ZGZwYWFkZ2V0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM4MDg5MzUsImV4cCI6MjA3OTM4NDkzNX0.5qnzz-epceYSpofoMMXZb_aFDDafmHoD3OfzQR4ZHQo';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  }
});

// Helper function to check connection
export async function testConnection() {
  try {
    const { data, error } = await supabase
      .from('departments')
      .select('count');
    
    if (error) {
      console.error('❌ Connection error:', error.message);
      return { success: false, error: error.message };
    }
    
    console.log('✅ Successfully connected to Supabase!');
    return { success: true, data };
  } catch (err) {
    console.error('❌ Connection failed:', err);
    return { success: false, error: String(err) };
  }
}