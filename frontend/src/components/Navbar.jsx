import { NavLink } from "react-router-dom"
import { useState } from "react"
import ArrowIcon from "./ArrowIcon"
import FinanceIcon from "./FinanceIcon"
import { useAuth } from "../context/useAuth"
import { useTheme } from "../context/useTheme"

function Navbar() {
  const { user, signOut } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const [error, setError] = useState("")

  const handleSignOut = async () => {
    setError("")
    try {
      await signOut()
    } catch {
      setError("Unable to sign out. Please try again.")
    }
  }

  return (
    <nav className="navbar">
      <div className="navbar-inner">

        <NavLink to="/dashboard" className="brand">
          <div className="brand-icon">₹</div>

          <div>
            <div className="brand-title">
              Personal Finance Manager
            </div>

            <div className="brand-subtitle">
              Manage your money smarter
            </div>
          </div>
        </NavLink>


        <div className="nav-links">

          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
          >
            <FinanceIcon className="nav-finance-icon" name="dashboard" />
            Dashboard
          </NavLink>

          <NavLink
            to="/expenses"
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
          >
            <ArrowIcon className="nav-direction-icon" direction="down" />
            Expenses
          </NavLink>

          <NavLink
            to="/income"
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
          >
            <ArrowIcon className="nav-direction-icon" direction="up" />
            Income
          </NavLink>

          <NavLink
            to="/investments"
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
          >
            <FinanceIcon className="nav-finance-icon" name="portfolio" />
            Investments
          </NavLink>

        </div>

        <div className="nav-account">
          <span className="nav-account-email">{user?.email}</span>
          <button
            className="theme-toggle"
            onClick={toggleTheme}
            type="button"
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          >
            {theme === "dark" ? (
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20.4 15.4A8.5 8.5 0 0 1 8.6 3.6 8.5 8.5 0 1 0 20.4 15.4Z" />
              </svg>
            )}
            <span>{theme === "dark" ? "Light" : "Dark"}</span>
          </button>
          <button className="nav-signout" onClick={handleSignOut} type="button">Sign out</button>
        </div>
      </div>
      {error && <span className="nav-auth-error" role="alert">{error}</span>}
    </nav>
  )
}

export default Navbar