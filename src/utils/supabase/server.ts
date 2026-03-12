import { createClient } from '@supabase/supabase-js';

// Server-side Supabase client (uses service role key for admin operations)
// Only use this in API routes or server components
export function createServerClient() {
  const supabaseUrl = 'https://albonqriyyudfpaadget.supabase.co';
  const supabaseServiceKey = ''; // Add your service role key here when needed

  if (!supabaseServiceKey) {
    console.warn('SUPABASE_SERVICE_ROLE_KEY is not set. Server-side admin operations will not work.');
    // Return regular client as fallback
    const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFsYm9ucXJpeXl1ZGZwYWFkZ2V0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM4MDg5MzUsImV4cCI6MjA3OTM4NDkzNX0.5qnzz-epceYSpofoMMXZb_aFDDafmHoD3OfzQR4ZHQo';
    return createClient(supabaseUrl, supabaseAnonKey);
  }

  return createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  });
}

// Helper to get current user from session
export async function getCurrentUser(accessToken: string) {
  const supabaseUrl = 'https://albonqriyyudfpaadget.supabase.co';
  const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFsYm9ucXJpeXl1ZGZwYWFkZ2V0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM4MDg5MzUsImV4cCI6MjA3OTM4NDkzNX0.5qnzz-epceYSpofoMMXZb_aFDDafmHoD3OfzQR4ZHQo';
  
  const supabase = createClient(supabaseUrl, supabaseAnonKey);
  
  const { data: { user }, error } = await supabase.auth.getUser(accessToken);
  
  if (error || !user) {
    return null;
  }
  
  return user;
}