import yaml from "js-yaml";

// Shared helpers for content loaded from /public (posts + work).

export const parseFrontmatter = (raw) => {
  if (!raw || !raw.startsWith("---")) {
    return {data: {}, content: raw || ""};
  }
  const match = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) return {data: {}, content: raw};

  let data = {};
  try {
    const parsed = yaml.load(match[1]);
    if (parsed && typeof parsed === "object") data = parsed;
  } catch {
    data = {};
  }
  return {data, content: match[2]};
};

export const normalizeList = (value) => {
  if (!value) return [];
  if (Array.isArray(value)) return value.filter(Boolean);
  if (typeof value === "string") {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
};

// Kept for existing call sites.
export const normalizeTags = normalizeList;

export const formatDate = (value, options) => {
  if (!value) return "";
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "";
  return date.toLocaleDateString(
    undefined,
    options || {year: "numeric", month: "short", day: "numeric"},
  );
};

export const sortByDateDesc = (items) =>
  [...items].sort(
    (a, b) =>
      new Date(b?.date || 0).getTime() - new Date(a?.date || 0).getTime(),
  );

export const fetchIndex = (url) =>
  fetch(url)
    .then((res) => {
      if (!res.ok) throw new Error(`Failed to load ${url}`);
      return res.json();
    })
    .then((data) => {
      if (Array.isArray(data)) return data;
      if (data && Array.isArray(data.items)) return data.items;
      if (data && Array.isArray(data.posts)) return data.posts;
      return [];
    });

/*
  Work types. The `tone` maps to a .tone-* colour class in index.css so
  each kind of document is recognisable at a glance in grids and filters.
  Keep these labels in sync with the "Type" options in public/admin/config.yml.
*/
export const WORK_TYPES = {
  "Game Design Document": {short: "GDD", tone: "neon"},
  "Art Brief": {short: "Art Brief", tone: "pulse"},
  "Composition Study": {short: "Composition", tone: "amber"},
  "Production Plan": {short: "Production", tone: "violet"},
  "Pitch Deck": {short: "Pitch", tone: "sky"},
  "Design Research": {short: "Research", tone: "lime"},
  "3D Study": {short: "3D Study", tone: "amber"},
  Prototype: {short: "Prototype", tone: "sky"},
  Other: {short: "Other", tone: "steel"},
};

export const getWorkType = (type) =>
  WORK_TYPES[type] || {short: type || "Work", tone: "steel"};

// Featured first (by `order`, then date), then everything else newest first.
export const sortWork = (items) =>
  [...items].sort((a, b) => {
    const featuredDiff = Number(Boolean(b.featured)) - Number(Boolean(a.featured));
    if (featuredDiff) return featuredDiff;
    const orderA = Number.isFinite(Number(a.order)) ? Number(a.order) : 999;
    const orderB = Number.isFinite(Number(b.order)) ? Number(b.order) : 999;
    if (orderA !== orderB) return orderA - orderB;
    return new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime();
  });

export const isPdf = (path) => /\.pdf($|[?#])/i.test(path || "");
