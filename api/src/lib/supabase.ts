import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://rcrpdhucufvvnzdfxyie.supabase.co';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJjcnBkaHVjdWZ2dm56ZGZ4eWllIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NTIwODU2NCwiZXhwIjoyMDcwNzg0NTY0fQ.B6w-N7tTPxh9H3OQA4ZTzUO7oG45Ju4YjS7AHkMTFXY';

export const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
  db: {
    schema: 'public',
  },
});