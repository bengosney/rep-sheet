import React from "react";
import { Link, useLocation } from "@tanstack/react-router";

interface LayoutProps {
  children: React.ReactNode;
}

export const DashboardLayout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();

  const navItems = [
    { label: "Dashboard", icon: "dashboard", to: "/" },
    { label: "Workout", icon: "fitness_center", to: "/workout" },
    { label: "Library", icon: "menu_book", to: "/library" },
    { label: "History", icon: "history", to: "/history" },
  ];

  return (
    <div className="bg-background text-on-background font-body-md min-h-screen bg-dot-pattern selection:bg-primary-fixed selection:text-on-primary-fixed md:pb-0 pb-24 pt-14">
      {/* TopAppBar */}
      <header className="fixed top-0 left-0 w-full z-50 flex justify-between items-center px-margin-mobile h-14 bg-surface border-b border-white/10 shadow-none">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-surface-variant inner-glow overflow-hidden">
            <img
              alt="User Profile"
              className="w-full h-full object-cover grayscale"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuDcKQ4wG-T8pW_2t9vmS4Z6gPXkPvwjCNkAGc3DYxcUEcmn1R6MZ99NaCL80EIRI2eLoSBLOZISj_Yxb6acJ5HL287efN-hUr9WyrVyfarkKAO7i-2OhiRtza8FRfhKL7q9ixRdzMmG0N-Pmm2rwo1KqssWkVh_uwDqrjR9SWMZa2V1e3TwDQAesnR5n4LqBAraJmoSpZVZSCiKJCFiO5TMpf2ztbIWOSIfbGgBTTtZnN6qtjD2syl9S5YpT7E3ZnM4Xb2thoIoUhg"
            />
          </div>
          <h1 className="font-headline-md text-headline-md font-black tracking-tighter text-primary-fixed uppercase m-0">
            REP SHEET
          </h1>
        </div>
        <button className="w-10 h-10 flex items-center justify-center text-primary-fixed dark:text-primary-fixed-dim hover:bg-surface-variant transition-colors rounded active:scale-95">
          <span className="material-symbols-outlined">settings</span>
        </button>
      </header>

      <main className="px-margin-mobile pt-stack-lg pb-stack-lg flex flex-col gap-stack-lg max-w-2xl mx-auto">
        {children}
      </main>

      {/* BottomNavBar */}
      <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-margin-mobile pb-6 pt-2 bg-surface border-t border-white/10 shadow-none rounded-t-xl md:hidden">
        {navItems.map((item) => {
          const isActive = location.pathname === item.to;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`flex flex-col items-center justify-center rounded-xl px-4 py-2 transition-colors active:scale-95 ${
                isActive
                  ? "bg-primary-container text-on-primary-container"
                  : "text-on-surface-variant hover:bg-surface-bright"
              }`}
            >
              <span className="material-symbols-outlined">{item.icon}</span>
              <span className="font-label-sm text-label-sm mt-1">
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
};
