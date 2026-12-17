// Builds public/work/index.json from the Markdown files in public/work.
// Runs before `npm run dev` and `npm run build` (see package.json).
const fs = require("fs");
const path = require("path");
const yaml = require("js-yaml");

const workDir = path.resolve("public", "work");
const outputFile = path.join(workDir, "index.json");

const readFrontmatter = (content) => {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return {};
  try {
    const data = yaml.load(match[1]);
    return data && typeof data === "object" ? data : {};
  } catch (error) {
    console.warn("Could not parse front matter:", error.message);
    return {};
  }
};

const str = (value) =>
  typeof value === "string" ? value : value?.toString?.() || "";

const list = (value) => {
  if (!value) return [];
  if (Array.isArray(value)) return value.filter(Boolean).map(str);
  if (typeof value === "string") {
    return value.split(",").map((item) => item.trim()).filter(Boolean);
  }
  return [];
};

const buildIndex = () => {
  if (!fs.existsSync(workDir)) fs.mkdirSync(workDir, {recursive: true});

  const entries = fs
    .readdirSync(workDir)
    .filter((file) => file.endsWith(".md"))
    .map((file) => {
      const data = readFrontmatter(
        fs.readFileSync(path.join(workDir, file), "utf8"),
      );
      return {file, data};
    })
    // `draft: true` keeps a piece out of the site until it's ready.
    .filter(({data}) => !data.draft)
    .map(({file, data}) => ({
      slug: file.replace(/\.md$/, ""),
      title: str(data.title) || "Untitled work",
      date: data.date instanceof Date ? data.date.toISOString() : str(data.date),
      type: str(data.type) || "Other",
      status: str(data.status),
      featured: Boolean(data.featured),
      order: Number.isFinite(Number(data.order)) ? Number(data.order) : null,
      summary: str(data.summary),
      cover: str(data.cover),
      coverAlt: str(data.coverAlt),
      context: str(data.context),
      role: str(data.role),
      team: str(data.team),
      tools: list(data.tools),
      fileCount: Array.isArray(data.files)
        ? data.files.filter((f) => f && f.file).length
        : 0,
      galleryCount: Array.isArray(data.gallery)
        ? data.gallery.filter((g) => g && g.image && g.image !== data.cover).length
        : 0,
    }));

  entries.sort((a, b) => (a.date < b.date ? 1 : -1));
  fs.writeFileSync(outputFile, JSON.stringify(entries, null, 2) + "\n");
  console.log(`Wrote ${entries.length} work entries to ${outputFile}`);
};

buildIndex();
