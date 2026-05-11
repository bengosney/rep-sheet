import { Outlet, useNavigate } from "react-router-dom";
import { BottomNav } from "./BottomNav";
import { useAuth } from "@/auth/AuthContext";
import { useSync } from "@/hooks/useSync";
import { LogoutIcon } from "./Icon";

export function Layout() {
  const { logout } = useAuth();
  const { online } = useSync();
  const navigate = useNavigate();

  return (
    <div className="app-shell">
      <header className="app-topbar">
        <button
          className="app-topbar-brand"
          style={{ background: "none", border: "none", cursor: "pointer" }}
          onClick={() => navigate("/")}
        >
          REP SHEET
        </button>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          {!online && (
            <span
              style={{
                fontSize: "10px",
                fontWeight: 700,
                letterSpacing: "1px",
                color: "var(--warn)",
                textTransform: "uppercase",
              }}
            >
              OFFLINE
            </span>
          )}
          <button
            className="app-topbar-action"
            onClick={logout}
            title="Log out"
          >
            <LogoutIcon />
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
