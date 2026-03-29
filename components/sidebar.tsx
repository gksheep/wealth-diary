"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase";
import {
  LayoutDashboard,
  BookOpen,
  Settings,
  LogOut,
  Menu,
  X,
  Headphones,
} from "lucide-react";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/diary", label: "Diary", icon: BookOpen },
  { href: "/settings", label: "Settings", icon: Settings },
];

export default function Sidebar({ userEmail }: { userEmail: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  };

  return (
    <>
      {/* Mobile hamburger */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed top-4 left-4 z-50 md:hidden bg-[#1c1b1b] border border-[#4e4636]/20 p-2 rounded-xl text-[#d2c5b1] hover:text-[#e5e2e1] transition-colors"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full w-64 bg-[#1c1b1b] shadow-2xl z-50 flex flex-col transition-transform duration-300 md:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="px-8 py-8 mb-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold tracking-tighter text-gold font-headline">
                Sovereign Ledger
              </h1>
              <p className="text-[10px] uppercase tracking-widest text-[#9a8f7d] mt-1 font-medium opacity-60">
                Private Atelier
              </p>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="md:hidden text-[#d2c5b1] hover:text-[#e5e2e1]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={`px-6 py-4 flex items-center gap-3 transition-colors ${
                  isActive
                    ? "border-l-4 border-gold bg-[#2a2a2a] text-gold font-bold"
                    : "text-[#d2c5b1] hover:bg-[#2a2a2a] border-l-4 border-transparent group"
                }`}
              >
                <item.icon
                  className={`w-[18px] h-[18px] ${
                    isActive ? "text-gold" : "group-hover:text-gold"
                  }`}
                />
                <span className="font-headline tracking-tight text-sm">
                  {item.label}
                </span>
              </a>
            );
          })}
        </nav>

        {/* User + Logout */}
        <div className="px-6 pb-6 space-y-4">
          {/* User info */}
          <div className="flex items-center gap-3 px-2">
            <div className="w-8 h-8 rounded-full bg-gold/10 flex items-center justify-center text-gold text-xs font-bold">
              {userEmail.charAt(0).toUpperCase()}
            </div>
            <span className="text-xs text-[#d2c5b1] truncate flex-1">
              {userEmail}
            </span>
          </div>

          <button
            onClick={handleLogout}
            className="w-full py-3 px-4 border border-[#4e4636]/30 text-[#d2c5b1] hover:text-red-400 hover:border-red-400/30 rounded-lg flex items-center justify-center gap-2 transition-colors text-sm"
          >
            <LogOut className="w-4 h-4" />
            <span className="font-headline text-xs">ออกจากระบบ</span>
          </button>
        </div>
      </aside>
    </>
  );
}
