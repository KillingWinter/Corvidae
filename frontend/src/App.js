import { BrowserRouter, Routes, Route, Link, useLocation } from "react-router-dom";
import EssayChecker from "./pages/EssayChecker";
import OriginScan from "./pages/OriginScan";

function TopNav() {
  const { pathname } = useLocation();
  const links = [
    { to: "/",      label: "Corvidae",   sub: "essay checker" },
    { to: "/scan",  label: "OriginScan", sub: "ai detector"  },
  ];
  return (
    <div data-testid="top-nav" style={{
      position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
      display: "flex", justifyContent: "center", gap: 8,
      padding: "12px 16px",
      background: "linear-gradient(to bottom, rgba(6,8,15,0.85), rgba(6,8,15,0.55) 80%, transparent)",
      backdropFilter: "blur(8px)",
      WebkitBackdropFilter: "blur(8px)",
    }}>
      {links.map(l => {
        const active = pathname === l.to;
        return (
          <Link key={l.to} to={l.to} data-testid={`nav-${l.to === "/" ? "essay" : "scan"}`}
            style={{
              textDecoration: "none",
              padding: "8px 18px",
              borderRadius: 999,
              fontFamily: "'DM Mono', monospace",
              fontSize: 11,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              border: `1px solid ${active ? "rgba(195,181,147,0.5)" : "rgba(255,255,255,0.08)"}`,
              background: active ? "rgba(195,181,147,0.1)" : "rgba(255,255,255,0.02)",
              color: active ? "#e8d9a8" : "rgba(255,255,255,0.45)",
              display: "flex",
              alignItems: "baseline",
              gap: 8,
              transition: "all 0.2s",
            }}>
            <span>{l.label}</span>
            <span style={{ fontSize: 9, opacity: 0.55, textTransform: "lowercase", letterSpacing: "0.08em" }}>
              {l.sub}
            </span>
          </Link>
        );
      })}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <TopNav />
      <Routes>
        <Route path="/"     element={<EssayChecker />} />
        <Route path="/scan" element={<OriginScan />} />
      </Routes>
    </BrowserRouter>
  );
}
