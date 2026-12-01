import { createClient } from '@supabase/supabase-js'

// Public browser credentials only. Never place a service_role key here.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://nrpyyggfqhicddphvmco.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_tkY4H7uSHqcEApSm-6uv5A_0XXrUv8m'

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  }
})