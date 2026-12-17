import React from "react";
import {FiDownload, FiExternalLink, FiFileText} from "react-icons/fi";
import {isPdf} from "../lib/content";

/*
  Shows an uploaded document (GDD, art brief, production plan...). PDFs are
  embedded on tablet/desktop. Phones get a tap-to-open card instead because
  mobile browsers render inline PDFs poorly or not at all.
*/
const DocumentViewer = ({file, label, description}) => {
  if (!file) return null;
  const pdf = isPdf(file);
  const fileName = decodeURIComponent(file.split("/").pop() || "document");
  const title = label || fileName;

  return (
    <div className="doc-viewer glass-panel rounded-2xl overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 border-b border-slate/60">
        <div className="flex items-start gap-3 min-w-0">
          <span className="doc-viewer__icon" aria-hidden="true">
            <FiFileText size={18} />
          </span>
          <div className="min-w-0">
            <p className="font-display text-haze truncate">{title}</p>
            {description ? (
              <p className="text-sm text-steel">{description}</p>
            ) : null}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <a
            href={file}
            target="_blank"
            rel="noreferrer"
            className="btn-ghost">
            <FiExternalLink size={14} /> Open
          </a>
          <a href={file} download className="btn-ghost">
            <FiDownload size={14} /> Download
          </a>
        </div>
      </div>

      {pdf ? (
        <>
          <iframe
            src={`${file}#view=FitH`}
            title={title}
            loading="lazy"
            className="doc-viewer__frame hidden sm:block w-full"
          />
          <a
            href={file}
            target="_blank"
            rel="noreferrer"
            className="sm:hidden flex items-center justify-center gap-2 px-4 py-10 text-sm text-neon">
            <FiFileText size={18} /> Tap to read the PDF
          </a>
        </>
      ) : null}
    </div>
  );
};

export default DocumentViewer;
