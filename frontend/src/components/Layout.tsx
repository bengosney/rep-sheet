import { Outlet, useNavigate } from "react-router-dom";
import { BottomNav } from "./BottomNav";
import { useAuth } from "@/auth/AuthContext";
import { useSync } from "@/hooks/useSync";

export function Layout() {
  const { logout } = useAuth();
  const { online } = useSync();
  const navigate = useNavigate();

  return (
    <div className="app-shell">
      <header className="app-topbar">
        <button className="app-topbar-brand" style={{ background: "none", border: "none", cursor: "pointer" }} onClick={() => navigate("/")}>
          REP SHEET
        </button>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          {!online && (
            <span style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "1px", color: "var(--warn)", textTransform: "uppercase" }}>
              OFFLINE
            </span>
          )}
          <button className="app-topbar-action" onClick={logout} title="Log out">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
          </button>
        </div>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
      <nav className="app-bottom-nav">
        <BottomNav />
      </nav>
    </div>
  );
}
