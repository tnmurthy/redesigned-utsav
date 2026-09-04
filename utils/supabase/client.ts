import { createBrowserClient } from "@supabase/ssr";
import { supabaseEnv } from "./env";

export const createClient = () => {
  return createBrowserClient(
    supabaseEnv.url,
    supabaseEnv.anonKey,
  );
};
