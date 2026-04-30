import { Outlet, Link } from "react-router-dom";
import { useAuth } from "@/auth/AuthContext";

export function Layout() {
  const { user, logout } = useAuth();

  return (
    <div className="app-layout">
      <nav>
        <Link to="/" className="nav-brand">
          Workout Tracker
        </Link>
        <div className="nav-links">
          {user ? (
            <>
              <span>{user.username}</span>
              <button onClick={logout}>Log Out</button>
            </>
          ) : (
            <Link to="/login">Log In</Link>
          )}
        </div>
      </nav>
      <main>
        <Outlet />
      </main>
    </div>
  );
}
