"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, ClipboardList, Users, MapPin, LogOut, Menu, X, UserCheck, MessageCircle, Receipt, Repeat, BarChart3, Zap, FileText, KeyRound, Eye, EyeOff, Loader2,
} from "lucide-react";
import { useState, useEffect, useCallback } from "react";

const links = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/bookings", label: "Bookings", icon: ClipboardList },
  { href: "/recurring", label: "Recurring", icon: Repeat },
  { href: "/invoices", label: "Invoices", icon: Receipt },
  { href: "/drivers", label: "Drivers", icon: Users },
  { href: "/map", label: "Driver Map", icon: MapPin },
  { href: "/customers", label: "Customers", icon: UserCheck },
  { href: "/chat", label: "Chat", icon: MessageCircle },
  { href: "/reports", label: "Reports", icon: BarChart3 },
  { href: "/driver-invoices", label: "Driver Invoices", icon: FileText },
  { href: "/events", label: "Event Pricing", icon: Zap },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [pendingDrivers, setPendingDrivers] = useState(0);
  const [unreadChats, setUnreadChats] = useState(0);
  const [newRecurring, setNewRecurring] = useState(0);
  const [showPwModal, setShowPwModal] = useState(false);
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [pwError, setPwError] = useState("");
  const [pwSuccess, setPwSuccess] = useState("");
  const [pwSaving, setPwSaving] = useState(false);
  const lastRecIdRef = useCallback(() => ({ current: "" }), [])();

  const fetchBadges = useCallback(async () => {
    try {
      const [dr, ch, rec] = await Promise.all([
        fetch("/api/drivers/pending-count").then((r) => r.json()),
        fetch("/api/chat/unread-count").then((r) => r.json()),
        fetch("/api/recurring?limit=1").then((r) => r.json()),
      ]);
      setPendingDrivers(dr.count || 0);
      setUnreadChats(ch.count || 0);
      const latestRecId = rec.items?.[0]?.id || "";
      if (!lastRecIdRef.current) {
        lastRecIdRef.current = latestRecId;
      } else if (latestRecId && latestRecId !== lastRecIdRef.current) {
        lastRecIdRef.current = latestRecId;
        setNewRecurring((p) => p + 1);
      }
    } catch {}
  }, [lastRecIdRef]);

  useEffect(() => {
    fetchBadges();
    const iv = setInterval(fetchBadges, 10_000);
    return () => clearInterval(iv);
  }, [fetchBadges]);

  useEffect(() => {
    if (pathname === "/drivers") setPendingDrivers(0);
    if (pathname === "/chat") setUnreadChats(0);
    if (pathname === "/recurring") setNewRecurring(0);
  }, [pathname]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/login";
  };

  const handleChangePassword = async () => {
    setPwError(""); setPwSuccess("");
    if (!currentPw || !newPw) { setPwError("All fields are required."); return; }
    if (newPw.length < 6) { setPwError("New password must be at least 6 characters."); return; }
    if (newPw !== confirmPw) { setPwError("Passwords do not match."); return; }
    setPwSaving(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword: currentPw, newPassword: newPw }),
      });
      const data = await res.json();
      if (!res.ok) { setPwError(data.error || "Failed"); setPwSaving(false); return; }
      setPwSuccess("Password changed successfully!");
      setTimeout(() => { setShowPwModal(false); setCurrentPw(""); setNewPw(""); setConfirmPw(""); setPwSuccess(""); setPwError(""); }, 1500);
    } catch { setPwError("Network error"); }
    setPwSaving(false);
  };

  const nav = (
    <nav className="flex flex-col h-full">
      <div className="p-5 border-b border-white/10 flex items-center gap-3">
        <Image src="/logo-dark.png" alt="Shine Cars" width={40} height={40} className="rounded-lg" />
        <div>
          <h2 className="text-white font-bold text-sm">Shine Cars</h2>
          <p className="text-white/40 text-xs">Dispatch Panel</p>
        </div>
      </div>

      <div className="flex-1 p-4 space-y-1">
        {links.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link key={href} href={href} onClick={() => setOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                active
                  ? "bg-crimson/20 text-crimson"
                  : "text-white hover:bg-white/5"
              }`}>
              <Icon className="w-4.5 h-4.5" />
              {label}
              {label === "Drivers" && pendingDrivers > 0 && pathname !== "/drivers" && (
                <span className="ml-auto bg-crimson text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                  {pendingDrivers}
                </span>
              )}
              {label === "Chat" && unreadChats > 0 && pathname !== "/chat" && (
                <span className="ml-auto bg-blue-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                  {unreadChats}
                </span>
              )}
              {label === "Recurring" && newRecurring > 0 && pathname !== "/recurring" && (
                <span className="ml-auto bg-crimson text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                  {newRecurring}
                </span>
              )}
            </Link>
          );
        })}
      </div>

      <div className="p-4 border-t border-white/10 space-y-1">
        <button onClick={() => { setShowPwModal(true); setPwError(""); setPwSuccess(""); setCurrentPw(""); setNewPw(""); setConfirmPw(""); }}
          className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-white/40 hover:text-white hover:bg-white/5 transition-all w-full cursor-pointer">
          <KeyRound className="w-4.5 h-4.5" />
          Change Password
        </button>
        <button onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-all w-full cursor-pointer">
          <LogOut className="w-4.5 h-4.5" />
          Logout
        </button>
      </div>
    </nav>
  );

  return (
    <>
      <button onClick={() => setOpen(!open)}
        className="lg:hidden fixed top-4 left-4 z-50 bg-navy p-2 rounded-lg text-white cursor-pointer">
        {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {open && (
        <div className="lg:hidden fixed inset-0 bg-black/50 z-40" onClick={() => setOpen(false)} />
      )}

      <aside className={`fixed top-0 left-0 z-40 w-64 h-screen bg-navy border-r border-white/10 transition-transform lg:translate-x-0 overflow-y-auto ${
        open ? "translate-x-0" : "-translate-x-full"
      }`}>
        {nav}
      </aside>

      {showPwModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowPwModal(false)}>
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h3 className="font-bold text-navy">Change Password</h3>
              <button onClick={() => setShowPwModal(false)} className="p-2 rounded-lg hover:bg-gray-100 text-navy/40 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <p className="text-navy/40 text-xs mb-1">Current Password</p>
                <div className="relative">
                  <input type={showCurrentPw ? "text" : "password"} value={currentPw} onChange={(e) => setCurrentPw(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-navy outline-none focus:border-crimson/50 pr-10" placeholder="Enter current password" />
                  <button type="button" onClick={() => setShowCurrentPw(!showCurrentPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-navy/30 hover:text-navy/60 cursor-pointer">
                    {showCurrentPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div>
                <p className="text-navy/40 text-xs mb-1">New Password</p>
                <div className="relative">
                  <input type={showNewPw ? "text" : "password"} value={newPw} onChange={(e) => setNewPw(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-navy outline-none focus:border-crimson/50 pr-10" placeholder="Enter new password" />
                  <button type="button" onClick={() => setShowNewPw(!showNewPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-navy/30 hover:text-navy/60 cursor-pointer">
                    {showNewPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div>
                <p className="text-navy/40 text-xs mb-1">Confirm New Password</p>
                <input type="password" value={confirmPw} onChange={(e) => setConfirmPw(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-navy outline-none focus:border-crimson/50" placeholder="Confirm new password" />
              </div>
              {pwError && <p className="text-red-500 text-xs font-medium">{pwError}</p>}
              {pwSuccess && <p className="text-green-500 text-xs font-medium">{pwSuccess}</p>}
            </div>
            <div className="p-5 border-t border-gray-100 flex gap-3">
              <button onClick={() => setShowPwModal(false)} className="flex-1 py-3 rounded-xl border border-gray-200 text-navy/60 font-medium text-sm hover:bg-gray-50 cursor-pointer">Cancel</button>
              <button onClick={handleChangePassword} disabled={pwSaving}
                className="flex-1 py-3 rounded-xl bg-gradient-to-r from-crimson to-crimson-dark text-white font-bold text-sm cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2">
                {pwSaving ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : "Change Password"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
