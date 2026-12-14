import { NavLink, Route, Routes } from "react-router-dom";
import { formatToday } from "./format";
import { Contacts } from "./pages/Contacts";
import { Dashboard } from "./pages/Dashboard";
import { Deals } from "./pages/Deals";
import { Organizations } from "./pages/Organizations";

const LINKS = [
  { to: "/", label: "Dashboard" },
  { to: "/organizations", label: "Organizations" },
  { to: "/contacts", label: "Contacts" },
  { to: "/deals", label: "Deals" },
];

export function App() {
  return (
    <>
      <div className="nav-wrap">
        <nav className="panel top">
          <NavLink to="/" className="brand">
            <div className="logo" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 18 18">
                <rect x="2" y="9" width="3.5" height="7" rx="1.5" fill="#06D6A0" />
                <rect x="7.25" y="5" width="3.5" height="11" rx="1.5" fill="#FFC145" />
                <rect x="12.5" y="2" width="3.5" height="14" rx="1.5" fill="#F78C6B" />
              </svg>
            </div>
            <div>
              <div className="wordmark">Accountable</div>
              <div className="tagline">Sales, kept in order</div>
            </div>
          </NavLink>
          <div className="links">
            {LINKS.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.to === "/"}>
                {link.label}
              </NavLink>
            ))}
          </div>
          <div className="nav-date">{formatToday(new Date())}</div>
        </nav>
      </div>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/organizations" element={<Organizations />} />
        <Route path="/contacts" element={<Contacts />} />
        <Route path="/deals" element={<Deals />} />
        <Route path="*" element={<main><h1>Page not found</h1></main>} />
      </Routes>
    </>
  );
}
