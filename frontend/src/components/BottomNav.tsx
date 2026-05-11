import { NavLink } from "react-router-dom";
import { GridIcon, ClockIcon, BarsIcon } from "./Icon";

export function BottomNav() {
  return (
    <div className="bottom-nav">
      <NavLink
        to="/"
        end
        className={({ isActive }) =>
          `bottom-nav-item ${isActive ? "active" : ""}`
        }
      >
        <GridIcon />
        HOME
      </NavLink>

      <NavLink
        to="/history"
        className={({ isActive }) =>
          `bottom-nav-item ${isActive ? "active" : ""}`
        }
      >
        <ClockIcon />
        HISTORY
      </NavLink>

      <NavLink
        to="/exercises"
        className={({ isActive }) =>
          `bottom-nav-item ${isActive ? "active" : ""}`
        }
      >
        <BarsIcon />
        EXERCISES
      </NavLink>
    </div>
  );
}
