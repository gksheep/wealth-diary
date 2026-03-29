import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import Sidebar from "@/components/sidebar";

export default async function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-[#131313] text-[#e5e2e1]">
      <Sidebar userEmail={user.email || ""} />
      <main className="md:ml-64 min-h-screen">
        {/* Top bar */}
        <header className="sticky top-0 z-40 bg-[#131313]/60 backdrop-blur-xl border-b border-[#4e4636]/10">
          <div className="flex justify-between items-center px-8 py-4">
            <div className="flex items-center gap-3 bg-[#1c1b1b] px-4 py-2 rounded-full border border-[#4e4636]/10">
              <svg className="w-4 h-4 text-[#d2c5b1]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                className="bg-transparent border-none focus:outline-none text-sm text-[#e5e2e1] placeholder-[#9a8f7d]/50 w-48 md:w-64"
                placeholder="Search assets, entries..."
                type="text"
              />
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-bold font-headline text-[#e5e2e1]">
                  {user.email?.split("@")[0]}
                </p>
                <p className="text-[10px] text-gold tracking-wider uppercase">
                  Private Member
                </p>
              </div>
              <div className="w-9 h-9 rounded-full bg-gold/10 border-2 border-gold/20 flex items-center justify-center text-gold font-bold text-sm">
                {(user.email || "U").charAt(0).toUpperCase()}
              </div>
            </div>
          </div>
        </header>
        <div className="px-6 md:px-12 py-8 space-y-8">{children}</div>
      </main>
    </div>
  );
}
