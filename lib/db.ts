import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'CHANGE_ME'
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'CHANGE_ME'

export const supabase = createClient(supabaseUrl, supabaseKey)
