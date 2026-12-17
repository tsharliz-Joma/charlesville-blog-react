import React from "react";
import {Link} from "react-router-dom";
import {FiArrowUpRight, FiFileText, FiImage} from "react-icons/fi";
import {formatDate, getWorkType, normalizeList} from "../lib/content";

export const TypeChip = ({type, className = ""}) => {
  const {short, tone} = getWorkType(type);
  return <span className={`type-chip tone-${tone} ${className}`}>{short}</span>;
};

export const StatusChip = ({status}) =>
  status ? <span className="status-chip">{status}</span> : null;

// Card used on the Home "Selected work" strip and the /work grid.
const WorkCard = ({item, headingLevel = "h3"}) => {
  const Heading = headingLevel;
  const tools = normalizeList(item.tools).slice(0, 3);
  const meta = [item.role, item.team].filter(Boolean).join(" · ");
  const {tone} = getWorkType(item.type);

  return (
    <Link
      to={`/work/${item.slug}`}
      className={`work-card tone-${tone} group glass-panel rounded-2xl overflow-hidden flex flex-col text-left no-underline`}>
      <div className="work-card__cover">
        {item.cover ? (
          <img
            src={item.cover}
            alt={item.coverAlt || ""}
            loading="lazy"
            decoding="async"
          />
        ) : (
          <div className="work-card__placeholder" aria-hidden="true">
            <span>{getWorkType(item.type).short}</span>
          </div>
        )}
        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
          <TypeChip type={item.type} />
          {item.featured ? <span className="status-chip status-chip--featured">Featured</span> : null}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-center justify-between gap-3 text-[11px] uppercase tracking-[0.2em] text-steel">
          <span>
            {item.context && item.context !== item.status
              ? item.context
              : formatDate(item.date, {year: "numeric", month: "short"})}
          </span>
          <StatusChip status={item.status} />
        </div>
        <Heading className="font-display text-xl text-haze leading-snug">
          {item.title}
        </Heading>
        {item.summary ? (
          <p className="text-fog text-sm card-description-clamp">{item.summary}</p>
        ) : null}

        <div className="mt-auto flex flex-col gap-3 pt-2">
          {meta ? <p className="font-mono text-xs text-steel">{meta}</p> : null}
          <div className="flex items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {tools.map((tool) => (
                <span key={tool} className="tool-chip">
                  {tool}
                </span>
              ))}
            </div>
            <div className="flex shrink-0 items-center gap-3 text-steel text-xs">
              {item.fileCount ? (
                <span className="inline-flex items-center gap-1" title="Documents">
                  <FiFileText size={13} /> {item.fileCount}
                </span>
              ) : null}
              {item.galleryCount ? (
                <span className="inline-flex items-center gap-1" title="Images">
                  <FiImage size={13} /> {item.galleryCount}
                </span>
              ) : null}
              <FiArrowUpRight
                size={18}
                className="work-card__arrow text-neon"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default WorkCard;
