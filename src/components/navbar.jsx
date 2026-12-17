import React, {useEffect, useState} from "react";
import {Link, useLocation} from "react-router-dom";
import {FiMoon, FiSun} from "react-icons/fi";

const NAV_ITEMS = [
  {label: "Work", to: "/work", match: (path) => path.startsWith("/work")},
  {label: "Journal", to: "/posts", match: (path) => path.startsWith("/posts")},
  {label: "About", to: "/#about"},
  {label: "Subscribe", to: "/#subscribe"},
];

export const ThemeToggle = ({theme, onToggleTheme}) => (
  <button
    type="button"
    onClick={onToggleTheme}
    className="theme-toggle inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs uppercase tracking-[0.3em] transition"
    aria-label={theme === "light" ? "Switch to dark theme" : "Switch to light theme"}>
    {theme === "light" ? <FiMoon size={16} /> : <FiSun size={16} />}
    <span className="hidden md:inline">{theme === "light" ? "Night" : "Day"}</span>
  </button>
);

// Site-wide sticky navigation, shared by every page.
const Navbar = ({theme, onToggleTheme}) => {
  const {pathname} = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 12);
    handleScroll();
    window.addEventListener("scroll", handleScroll, {passive: true});
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav
      aria-label="Main"
      className={`nav-sticky mx-auto w-full max-w-6xl flex items-center justify-between gap-3 ${
        isScrolled ? "nav-sticky--active" : ""
      }`}>
      <Link to="/" className="nav-brand flex items-center gap-3 no-underline" aria-label="Charles Joma, home">
        <span className="nav-monogram" aria-hidden="true">
          CJ
        </span>
        <span className="hidden sm:flex flex-col text-left leading-tight">
          <span className="font-display text-base text-haze">Charles Joma</span>
          <span className="text-[10px] uppercase tracking-[0.3em] text-steel">
            Game Production
          </span>
        </span>
      </Link>

      <div className="flex items-center gap-1 sm:gap-2 text-sm">
        {NAV_ITEMS.map((item) => {
          const isActive = item.match ? item.match(pathname) : false;
          return (
            <Link
              key={item.label}
              to={item.to}
              className={`nav-link rounded-full px-2.5 sm:px-3 py-1.5 transition-colors ${
                isActive ? "nav-link--active" : ""
              } ${item.label === "Subscribe" ? "hidden sm:inline-block" : ""}`}
              aria-current={isActive ? "page" : undefined}>
              {item.label}
            </Link>
          );
        })}
      </div>

      <ThemeToggle theme={theme} onToggleTheme={onToggleTheme} />
    </nav>
  );
};

export default Navbar;
