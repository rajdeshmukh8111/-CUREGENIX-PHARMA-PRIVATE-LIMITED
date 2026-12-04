
import { createClient } from
'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

// CUREGENIX SUPABASE CONNECTION

const SUPABASE_URL = 'https://qdluetexvjpupwpmoswwt.supabase.co';

const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_Ri58grJTyLfGN-0MALephQ_wN6liJSL';

export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);

