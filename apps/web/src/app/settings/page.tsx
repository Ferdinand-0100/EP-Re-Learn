import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import SettingsClient from "./SettingsClient";
import NavbarServer from "@/components/NavbarServer";

export default async function SettingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login?next=/settings");

  const {
    data: { session },
  } = await supabase.auth.getSession();

  return (
    <div className="relative h-screen overflow-hidden bg-[#F4F5F0]">
      <div className="absolute inset-x-0 top-0 z-30">
        <NavbarServer />
      </div>
      <main className="relative h-screen w-full [container-type:size]">
        <section className="absolute left-[4.17cqw] top-[14.08cqh] h-[80.46cqh] w-[91.6cqw] overflow-y-auto rounded-[4.8cqh] bg-[#FFFFDA] shadow-lg">
          <SettingsClient
            email={user.email ?? ""}
            token={session?.access_token ?? ""}
          />
        </section>
      </main>
    </div>
  );
}
