import React, {useEffect, useRef} from "react";
import {FiChevronLeft, FiChevronRight, FiX} from "react-icons/fi";

/*
  Full-screen image viewer for galleries (composition studies, boards,
  document spreads). Esc closes, arrow keys step through images.
*/
const Lightbox = ({images, index, onClose, onChange}) => {
  const closeRef = useRef(null);
  const image = images[index];
  const hasMany = images.length > 1;

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus?.();
    };
  }, []);

  useEffect(() => {
    const handleKey = (event) => {
      if (event.key === "Escape") onClose();
      if (!hasMany) return;
      if (event.key === "ArrowRight") onChange((index + 1) % images.length);
      if (event.key === "ArrowLeft") onChange((index - 1 + images.length) % images.length);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [index, images.length, hasMany, onClose, onChange]);

  if (!image) return null;

  return (
    <div
      className="lightbox fixed inset-0 z-[70] flex flex-col items-center justify-center p-4 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={image.caption || image.alt || "Image viewer"}>
      <button
        type="button"
        className="absolute inset-0 cursor-zoom-out"
        aria-label="Close image viewer"
        tabIndex={-1}
        onClick={onClose}
      />

      <div className="relative z-10 flex w-full max-w-6xl items-center justify-between gap-4 mb-3 text-xs uppercase tracking-[0.3em] text-steel">
        <span>{hasMany ? `${index + 1} / ${images.length}` : ""}</span>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className="lightbox__btn"
          aria-label="Close">
          <FiX size={18} />
        </button>
      </div>

      <figure className="relative z-10 flex max-h-[80vh] w-full max-w-6xl flex-col items-center">
        <img
          src={image.src}
          alt={image.alt || image.caption || ""}
          className="max-h-[74vh] w-auto max-w-full rounded-xl object-contain shadow-ember"
        />
        {image.caption ? (
          <figcaption className="mt-3 max-w-3xl text-center text-sm text-fog">
            {image.caption}
          </figcaption>
        ) : null}
      </figure>

      {hasMany ? (
        <>
          <button
            type="button"
            className="lightbox__btn lightbox__nav left-2 sm:left-6"
            onClick={() => onChange((index - 1 + images.length) % images.length)}
            aria-label="Previous image">
            <FiChevronLeft size={22} />
          </button>
          <button
            type="button"
            className="lightbox__btn lightbox__nav right-2 sm:right-6"
            onClick={() => onChange((index + 1) % images.length)}
            aria-label="Next image">
            <FiChevronRight size={22} />
          </button>
        </>
      ) : null}
    </div>
  );
};

export default Lightbox;
