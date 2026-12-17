import React, {useCallback, useEffect, useMemo, useState} from "react";
import {Link, useParams} from "react-router-dom";
import ReactMarkdown from "react-markdown";
import {FiArrowLeft, FiArrowRight, FiBookOpen, FiDownload} from "react-icons/fi";
import Navbar from "../components/navbar";
import Lightbox from "../components/lightbox";
import DocumentViewer from "../components/document-viewer";
import {StatusChip, TypeChip} from "../components/work-card";
import useDocumentTitle from "../hooks/useDocumentTitle";
import {
  fetchIndex,
  formatDate,
  normalizeList,
  parseFrontmatter,
  sortWork,
} from "../lib/content";

const Section = ({id, eyebrow, title, children}) => (
  <section id={id} className="work-section">
    <p className="text-xs uppercase tracking-[0.3em] text-steel">{eyebrow}</p>
    <h2 className="font-display text-2xl text-haze mt-1 mb-5">{title}</h2>
    {children}
  </section>
);

const Markdown = ({children, theme}) => (
  <div className={`prose prose-blade max-w-none ${theme === "light" ? "" : "prose-invert"}`}>
    <ReactMarkdown>{children}</ReactMarkdown>
  </div>
);

const REFLECTION_PARTS = [
  {key: "wentWell", label: "What went well", tone: "lime"},
  {key: "improve", label: "What I'd change", tone: "pulse"},
  {key: "nextTime", label: "What I'm taking forward", tone: "neon"},
];

const WorkItem = ({theme, onToggleTheme}) => {
  const {slug} = useParams();
  const [state, setState] = useState({status: "loading", meta: {}, body: ""});
  const [index, setIndex] = useState([]);
  const [posts, setPosts] = useState([]);
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const {meta, body, status} = state;
  useDocumentTitle(status === "missing" ? "Not found" : meta.title);

  useEffect(() => {
    setState({status: "loading", meta: {}, body: ""});
    setLightboxIndex(null);
    fetch(`/work/${slug}.md`)
      .then((res) => {
        const type = res.headers.get("content-type") || "";
        if (!res.ok || type.includes("text/html")) throw new Error("missing");
        return res.text();
      })
      .then((text) => {
        const parsed = parseFrontmatter(text);
        if (!parsed.data.title) throw new Error("missing");
        setState({status: "ready", meta: parsed.data, body: parsed.content.trim()});
      })
      .catch(() => setState({status: "missing", meta: {}, body: ""}));
  }, [slug]);

  useEffect(() => {
    fetchIndex("/work/index.json")
      .then((data) => setIndex(sortWork(data)))
      .catch(() => {});
    fetchIndex("/posts/index.json")
      .then(setPosts)
      .catch(() => {});
  }, []);

  const tools = normalizeList(meta.tools);
  const contribution = normalizeList(meta.contribution);
  const files = (Array.isArray(meta.files) ? meta.files : []).filter((f) => f?.file);
  const gallery = useMemo(
    () =>
      (Array.isArray(meta.gallery) ? meta.gallery : [])
        .filter((g) => g?.image)
        .map((g) => ({src: g.image, alt: g.alt || g.caption || "", caption: g.caption || ""})),
    [meta.gallery],
  );
  const reflection = meta.reflection && typeof meta.reflection === "object" ? meta.reflection : {};
  const hasReflection = REFLECTION_PARTS.some((part) => reflection[part.key]);
  const relatedPosts = normalizeList(meta.relatedPosts)
    .map((postSlug) => posts.find((p) => p.slug === postSlug) || {slug: postSlug, title: postSlug})
    .filter(Boolean);

  const position = index.findIndex((item) => item.slug === slug);
  const prev = position > 0 ? index[position - 1] : null;
  const next = position >= 0 && position < index.length - 1 ? index[position + 1] : null;

  const specs = [
    {label: "Role", value: meta.role},
    {label: "Team", value: meta.team},
    {label: "Timeline", value: meta.timeline},
    {label: "Context", value: meta.context},
    {label: "Date", value: formatDate(meta.date, {year: "numeric", month: "long"})},
  ].filter((row) => row.value);

  // The gallery section skips the cover (it's already shown above); the
  // lightbox steps through cover first, then the gallery.
  const coverImage = meta.cover
    ? gallery.find((img) => img.src === meta.cover) || {
        src: meta.cover,
        alt: meta.coverAlt || meta.title || "",
        caption: "",
      }
    : null;
  const galleryItems = gallery.filter((img) => img.src !== meta.cover);
  const viewerImages = coverImage ? [coverImage, ...galleryItems] : galleryItems;
  const galleryOffset = coverImage ? 1 : 0;

  // Sequential section numbers that skip empty sections.
  let sectionCount = 0;
  const num = () => String(++sectionCount).padStart(2, "0");

  const closeLightbox = useCallback(() => setLightboxIndex(null), []);

  if (status === "missing") {
    return (
      <div className="container mx-auto px-4 pt-3 pb-10">
        <Navbar theme={theme} onToggleTheme={onToggleTheme} />
        <div className="mx-auto mt-24 max-w-xl text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-steel">404</p>
          <h1 className="font-display text-3xl text-haze mt-2">This piece isn't here</h1>
          <p className="text-steel mt-3">It may have been renamed or moved.</p>
          <Link to="/work" className="btn-primary mt-6 inline-flex">
            Browse all work
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 pt-3 pb-10">
      <Navbar theme={theme} onToggleTheme={onToggleTheme} />

      <div className="mx-auto max-w-6xl">
        <nav aria-label="Breadcrumb" className="mt-8 text-sm">
          <Link to="/work" className="inline-flex items-center gap-2 text-steel hover:text-haze no-underline">
            <FiArrowLeft size={14} /> All work
          </Link>
        </nav>

        {status === "loading" ? (
          <p className="mt-16 text-center text-steel" aria-live="polite">Loading…</p>
        ) : (
          <>
            <header className="mt-6 max-w-4xl">
              <div className="flex flex-wrap items-center gap-2">
                <TypeChip type={meta.type} />
                <StatusChip status={meta.status} />
              </div>
              <h1 className="font-display text-3xl sm:text-5xl text-haze mt-4 leading-tight">
                {meta.title}
              </h1>
              {meta.summary ? (
                <p className="text-lg text-fog mt-4 max-w-3xl">{meta.summary}</p>
              ) : null}
            </header>

            {meta.cover ? (
              <button
                type="button"
                className="work-cover mt-8 block w-full cursor-zoom-in"
                onClick={() => setLightboxIndex(0)}
                aria-label="View cover image full size">
                <img src={meta.cover} alt={meta.coverAlt || meta.title} />
              </button>
            ) : null}

            <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_300px]">
              {/* Spec sheet: first on mobile, sticky sidebar on desktop. */}
              <aside className="lg:order-2">
                <div className="spec-sheet glass-panel rounded-2xl p-5 lg:sticky lg:top-24">
                  <p className="text-xs uppercase tracking-[0.3em] text-steel mb-4">At a glance</p>
                  <dl className="space-y-3">
                    {specs.map((row) => (
                      <div key={row.label} className="spec-row">
                        <dt>{row.label}</dt>
                        <dd>{row.value}</dd>
                      </div>
                    ))}
                  </dl>
                  {tools.length ? (
                    <div className="mt-5">
                      <p className="spec-label mb-2">Tools</p>
                      <div className="flex flex-wrap gap-1.5">
                        {tools.map((tool) => (
                          <span key={tool} className="tool-chip">{tool}</span>
                        ))}
                      </div>
                    </div>
                  ) : null}
                  {files.length ? (
                    <div className="mt-5 border-t border-slate/60 pt-4">
                      <p className="spec-label mb-2">Downloads</p>
                      <ul className="space-y-2">
                        {files.map((f) => (
                          <li key={f.file}>
                            <a href={f.file} download className="inline-flex items-center gap-2 text-sm">
                              <FiDownload size={14} /> {f.label || f.file.split("/").pop()}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                  {relatedPosts.length ? (
                    <div className="mt-5 border-t border-slate/60 pt-4">
                      <p className="spec-label mb-2">From the journal</p>
                      <ul className="space-y-2">
                        {relatedPosts.map((post) => (
                          <li key={post.slug}>
                            <Link to={`/posts/${post.slug}`} className="inline-flex items-start gap-2 text-sm">
                              <FiBookOpen size={14} className="mt-1 shrink-0" /> {post.title}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>
              </aside>

              <div className="lg:order-1 min-w-0 space-y-14">
                {meta.goal ? (
                  <Section id="brief" eyebrow={`${num()} · The brief`} title="Goal & constraints">
                    <Markdown theme={theme}>{meta.goal}</Markdown>
                  </Section>
                ) : null}

                {contribution.length ? (
                  <Section id="contribution" eyebrow={`${num()} · Ownership`} title="What I did">
                    <ul className="contribution-list">
                      {contribution.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                  </Section>
                ) : null}

                {files.length ? (
                  <Section id="documents" eyebrow={`${num()} · Artifacts`} title="Documents">
                    <div className="space-y-6">
                      {files.map((f) => (
                        <DocumentViewer key={f.file} file={f.file} label={f.label} description={f.description} />
                      ))}
                    </div>
                  </Section>
                ) : null}

                {galleryItems.length ? (
                  <Section id="gallery" eyebrow={`${num()} · Visuals`} title="Boards & studies">
                    <div className="work-gallery">
                      {galleryItems.map((img, i) => (
                        <figure key={`${img.src}-${i}`} className="work-gallery__item">
                          <button
                            type="button"
                            onClick={() => setLightboxIndex(i + galleryOffset)}
                            className="block w-full cursor-zoom-in"
                            aria-label={`View ${img.caption || img.alt || `image ${i + 1}`} full size`}>
                            <img src={img.src} alt={img.alt} loading="lazy" decoding="async" />
                          </button>
                          {img.caption ? <figcaption>{img.caption}</figcaption> : null}
                        </figure>
                      ))}
                    </div>
                  </Section>
                ) : null}

                {body ? (
                  <Section id="process" eyebrow={`${num()} · Process`} title="How it came together">
                    <Markdown theme={theme}>{body}</Markdown>
                  </Section>
                ) : null}

                {hasReflection ? (
                  <Section id="reflection" eyebrow={`${num()} · Retrospective`} title="Reflection">
                    <div className="grid gap-4 md:grid-cols-3">
                      {REFLECTION_PARTS.filter((part) => reflection[part.key]).map((part) => (
                        <div key={part.key} className={`reflection-card tone-${part.tone} glass-panel rounded-2xl p-5`}>
                          <p className="reflection-card__label">{part.label}</p>
                          <Markdown theme={theme}>{reflection[part.key]}</Markdown>
                        </div>
                      ))}
                    </div>
                  </Section>
                ) : null}
              </div>
            </div>

            {prev || next ? (
              <nav aria-label="More work" className="mt-16 grid gap-4 border-t border-slate/60 pt-8 sm:grid-cols-2">
                {prev ? (
                  <Link to={`/work/${prev.slug}`} className="pager-link no-underline">
                    <span className="pager-link__label"><FiArrowLeft size={12} /> Previous</span>
                    <span className="font-display text-lg text-haze">{prev.title}</span>
                  </Link>
                ) : <span />}
                {next ? (
                  <Link to={`/work/${next.slug}`} className="pager-link pager-link--next no-underline">
                    <span className="pager-link__label">Next <FiArrowRight size={12} /></span>
                    <span className="font-display text-lg text-haze">{next.title}</span>
                  </Link>
                ) : null}
              </nav>
            ) : null}
          </>
        )}
      </div>

      {lightboxIndex !== null ? (
        <Lightbox
          images={viewerImages}
          index={lightboxIndex}
          onClose={closeLightbox}
          onChange={setLightboxIndex}
        />
      ) : null}
    </div>
  );
};

export default WorkItem;
