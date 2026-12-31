import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://avzcwbwfrmsptfmbrjew.supabase.co'
const supabaseKey = 'sb_publishable_luvS7pzH8eUK3L3fFep53g_sZMhLC5b'

export const supabase = createClient(supabaseUrl, supabaseKey)
