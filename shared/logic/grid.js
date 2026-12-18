// Logika tata letak: halaman home, dock, App Library, pencarian.

export function paginate(apps, perPage = 24) {
  const out = [];
  for (let i = 0; i < apps.length; i += perPage)
    out.push(apps.slice(i, i + perPage));
  return out.length ? out : [[]];
}

export function dockApps(allApps, dockIds) {
  const byId = new Map(allApps.map((a) => [a.id, a]));
  const out = [];
  for (const id of dockIds) {
    const a = byId.get(id);
    if (a && !out.includes(a)) out.push(a);
  }
  for (const a of allApps) {
    if (out.length >= 4) break;
    if (!out.includes(a)) out.push(a);
  }
  return out.slice(0, 4);
}

export function gridApps(allApps, { dockIds = [], hidden = [] } = {}) {
  const dock = new Set(dockApps(allApps, dockIds).map((a) => a.id));
  const hiddenSet = new Set(hidden);
  return allApps.filter((a) => !dock.has(a.id) && !hiddenSet.has(a.id));
}

export function normalizeQuery(q) {
  return String(q ?? "")
    .trim()
    .toLowerCase();
}

export function filterApps(apps, query) {
  const q = normalizeQuery(query);
  if (!q) return [];
  return apps
    .filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        (a.category || "").toLowerCase().includes(q),
    )
    .sort((a, b) => {
      const aStarts = a.name.toLowerCase().startsWith(q) ? 0 : 1;
      const bStarts = b.name.toLowerCase().startsWith(q) ? 0 : 1;
      if (aStarts !== bStarts) return aStarts - bStarts;
      return a.name.localeCompare(b.name, "id");
    });
}

export function suggestApps(
  apps,
  preferred = ["phone", "messages", "safari", "music"],
  count = 4,
) {
  const byId = new Map(apps.map((a) => [a.id, a]));
  const out = [];
  for (const id of preferred) {
    const a = byId.get(id);
    if (a) out.push(a);
  }
  for (const a of apps) {
    if (out.length >= count) break;
    if (!out.includes(a)) out.push(a);
  }
  return out.slice(0, count);
}

export const CATEGORY_ORDER = [
  "Suggestions",
  "Productivity",
  "Utilities",
  "Information",
  "Social",
  "Entertainment",
  "Other",
];

export function groupLibrary(apps, order = CATEGORY_ORDER) {
  const groups = new Map();
  for (const app of apps) {
    const cat = order.includes(app.category) ? app.category : "Other";
    if (!groups.has(cat)) groups.set(cat, []);
    groups.get(cat).push(app);
  }
  const result = [];
  for (const name of order) {
    if (name === "Suggestions") continue;
    if (groups.has(name) && groups.get(name).length) {
      result.push({ name, apps: groups.get(name) });
    }
  }
  return result;
}

export function pageCountFor(apps, perPage = 24) {
  return Math.max(1, Math.ceil(apps.length / perPage));
}
