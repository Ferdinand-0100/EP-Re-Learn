import { createClient } from "@/lib/supabase/server";
import Navbar from "./Navbar";


export default async function NavbarServer() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const avatar = user?.user_metadata?.avatar_url;

  return (
    <Navbar
      isLoggedIn={!!user}
      avatarUrl={typeof avatar === "string" ? avatar : null}
    />
  );
}
