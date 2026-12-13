import { createClient } from "@/lib/supabase/server";
import Navbar from "./Navbar";

/**
 * Server wrapper that resolves the session and passes isLoggedIn to
 * the client Navbar. Use this in every layout / page instead of
 * <Navbar isLoggedIn={hardcoded} />.
 */
export default async function NavbarServer() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return <Navbar isLoggedIn={!!user} />;
}
