import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://iyyrchgrynyzcpzurcll.supabase.co';
const SUPABASE_KEY = 'sb_publishable_msqAQO3JZDp_7NJ1tja8iQ_0QNMtaCD';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);