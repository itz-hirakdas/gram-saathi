
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const SUPABASE_URL = "https://guwnaxiezcyctilwlzhp.supabase.co";

const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_4kASNIxRVKXfF_910vowSg_ctGc7oKo";

export const supabase = createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);
