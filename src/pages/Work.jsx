import React, {useEffect, useMemo, useState} from "react";
import {useSearchParams} from "react-router-dom";
import Navbar from "../components/navbar";
import WorkCard from "../components/work-card";
import useDocumentTitle from "../hooks/useDocumentTitle";
import {fetchIndex, getWorkType, sortWork, WORK_TYPES} from "../lib/content";

const Work = ({theme, onToggleTheme}) => {
  useDocumentTitle("Work");
  const [items, setItems] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const activeType = searchParams.get("type") || "All";

  useEffect(() => {
    fetchIndex("/work/index.json")
      .then((data) => setItems(sortWork(data)))
      .catch((err) => console.error(err))
      .finally(() => setLoaded(true));
  }, []);

  // Only offer filters for types that actually have work, in the canonical order.
  const filters = useMemo(() => {
    const counts = items.reduce((acc, item) => {
      const key = item.type || "Other";
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});
    const known = Object.keys(WORK_TYPES).filter((type) => counts[type]);
    const unknown = Object.keys(counts).filter((type) => !WORK_TYPES[type]);
    return [
      {type: "All", count: items.length},
      ...[...known, ...unknown].map((type) => ({type, count: counts[type]})),
    ];
  }, [items]);

  const visible =
    activeType === "All"
      ? items
      : items.filter((item) => (item.type || "Other") === activeType);

  const setFilter = (type) => {
    if (type === "All") setSearchParams({}, {replace: true});
    else setSearchParams({type}, {replace: true});
  };

  return (
    <div className="container mx-auto px-4 pt-3 pb-10">
      <Navbar theme={theme} onToggleTheme={onToggleTheme} />

      <header className="mx-auto max-w-3xl text-center mt-12 mb-10">
        <p className="text-xs uppercase tracking-[0.3em] text-steel">Work</p>
        <h1 className="text-3xl sm:text-5xl font-display text-haze mt-3">
          Documents, briefs &amp; studies
        </h1>
        <p className="text-fog mt-4">
          The planning side of making games: design documents, art briefs,
          composition studies and research. Each piece lists my role, the
          tools I used, and a short reflection on what I'd do differently.
        </p>
      </header>

      {items.length > 1 ? (
        <div
          className="mx-auto mb-8 flex max-w-4xl flex-wrap items-center justify-center gap-2"
          role="group"
          aria-label="Filter work by type">
          {filters.map(({type, count}) => {
            const isActive = activeType === type;
            const tone = type === "All" ? "neon" : getWorkType(type).tone;
            return (
              <button
                key={type}
                type="button"
                onClick={() => setFilter(type)}
                aria-pressed={isActive}
                className={`filter-chip tone-${tone} ${isActive ? "filter-chip--active" : ""}`}>
                {type === "All" ? "All work" : type}
                <span className="filter-chip__count">{count}</span>
              </button>
            );
          })}
        </div>
      ) : null}

      {!loaded ? (
        <p className="text-center text-steel" aria-live="polite">Loading work…</p>
      ) : visible.length === 0 ? (
        <div className="mx-auto max-w-xl glass-panel rounded-2xl px-6 py-10 text-center">
          <p className="font-display text-xl text-haze">
            {items.length ? "Nothing in this category yet" : "Work is on the way"}
          </p>
          <p className="text-steel mt-2 text-sm">
            {items.length
              ? "Try another filter."
              : "New pieces will appear here as they're finished."}
          </p>
        </div>
      ) : (
        <div className="mx-auto grid max-w-6xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((item) => (
            <WorkCard key={item.slug} item={item} headingLevel="h2" />
          ))}
        </div>
      )}
    </div>
  );
};

export default Work;
