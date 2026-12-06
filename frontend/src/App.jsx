import { useEffect, useState } from "react";
import { NavLink, Route, Routes } from "react-router-dom";
import {
  ArrowLeftRight,
  Boxes,
  LayoutDashboard,
  Moon,
  Sun,
  Truck,
} from "lucide-react";
import DashboardPage from "./pages/Dashboard/DashboardPage";
import InventoryPage from "./pages/Inventory/InventoryPage";

// ---- Teammate plug-in points (uncomment 2 lines per teammate) ----------
// TODO: TEAMMATE_ROUTE (Mate 2 - Suppliers), line 1 of 2: the import
// import SuppliersPage from './pages/Suppliers/SuppliersPage';
// TODO: TEAMMATE_ROUTE (Mate 3 - Movements), line 1 of 2: the import
// import MovementsPage from './pages/Movements/MovementsPage';

const teammatePages = {
  // TODO: TEAMMATE_ROUTE (Mate 2 - Suppliers), line 2 of 2: the page element
  // suppliers: <SuppliersPage />,
  // TODO: TEAMMATE_ROUTE (Mate 3 - Movements), line 2 of 2: the page element
  // movements: <MovementsPage />,
};
// ------------------------------------------------------------------------

const NAV_ITEMS = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/inventory", label: "Inventory", icon: Boxes },
  { to: "/suppliers", label: "Suppliers", icon: Truck },
  { to: "/movements", label: "Movements", icon: ArrowLeftRight },
];

const codeClass = "bg-floor px-1.5 py-0.5 text-xs";

// Shown until a teammate's page is plugged in above.
function PlaceholderPage({ title, owner, file, endpoint }) {
  return (
    <div>
      <h1 className="font-display text-4xl font-semibold tracking-tight">
        {title}
      </h1>
      <div className="mt-6 max-w-xl border border-dashed border-charcoal/40 bg-paper p-6">
        <img
          src="/images/empty-boxes.png"
          alt="Module pending"
          className="mb-4 h-20 w-20 object-contain"
        />
        <p className="font-semibold">This page is waiting for {owner}.</p>
        <p className="mt-2 text-sm leading-relaxed text-steel">
          Drop <code className={codeClass}>{file}</code> into{" "}
          <code className={codeClass}>src/pages</code>, then uncomment the two
          TEAMMATE_ROUTE lines for it in{" "}
          <code className={codeClass}>App.jsx</code>. Its API lives at{" "}
          <code className={codeClass}>{endpoint}</code>.
        </p>
      </div>
    </div>
  );
}

export default function App() {
  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-2 whitespace-nowrap border-b-4 px-3 pb-3 pt-2 text-sm font-semibold ${
      isActive
        ? "border-hazard text-white"
        : "border-transparent text-white/60 hover:text-white"
    }`;

  const [dark, setDark] = useState(
    () => localStorage.getItem("stockroom-theme") === "dark",
  );

  useEffect(() => {
    document.documentElement.setAttribute(
      "data-theme",
      dark ? "dark" : "light",
    );
    localStorage.setItem("stockroom-theme", dark ? "dark" : "light");
  }, [dark]);

  return (
    <div className="min-h-screen">
      <header className="bg-charcoal text-white print:hidden">
        <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-x-10 gap-y-1 px-4 pt-4 md:px-8">
          <div className="flex items-center gap-2 pb-3">
            <span className="h-3.5 w-3.5 bg-hazard" aria-hidden="true" />
            <span className="font-display text-2xl font-bold leading-none tracking-wide">
              Stockroom
            </span>
          </div>
          <nav
            className="-mb-px flex max-w-full overflow-x-auto"
            aria-label="Main"
          >
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink key={to} to={to} end={end} className={navLinkClass}>
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
              </NavLink>
              
            ))}
            <button
  type="button"
  onClick={() => setDark((d) => !d)}
  aria-label="Toggle dark mode"
  className="ml-3 mb-2 inline-flex items-center gap-1.5 rounded-sm border border-white/20 px-2.5 py-1 text-xs font-semibold text-white/80 hover:border-hazard hover:text-white"
>
  {dark ? <Sun className="h-3.5 w-3.5 text-hazard" /> : <Moon className="h-3.5 w-3.5" />}
  {dark ? 'Light' : 'Dark'}
</button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 md:px-8 md:py-8 print:max-w-none print:p-0">
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/inventory" element={<InventoryPage />} />
          <Route
            path="/suppliers"
            element={
              teammatePages.suppliers || (
                <PlaceholderPage
                  title="Suppliers"
                  owner="Mate 2"
                  file="Suppliers/SuppliersPage.jsx"
                  endpoint="/api/suppliers"
                />
              )
            }
          />
          <Route
            path="/movements"
            element={
              teammatePages.movements || (
                <PlaceholderPage
                  title="Stock movements"
                  owner="Mate 3"
                  file="Movements/MovementsPage.jsx"
                  endpoint="/api/movements"
                />
              )
            }
          />
          <Route
            path="*"
            element={
              <h1 className="font-display text-4xl font-semibold">
                Page not found
              </h1>
            }
          />
        </Routes>
      </main>
    </div>
  );
}
