import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://bgmadmhkhccgppnsffyl.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJnbWFkbWhraGNjZ3BwbnNmZnlsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk4MDUzNDgsImV4cCI6MjA3NTM4MTM0OH0.mhjqjvSpMHRSsYVfoSb1D6cZBazy__Dn3nV0i_uPIAI'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
