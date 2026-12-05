import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, BookOpen, CornerDownLeft, Search, X } from "lucide-react";
import { glossary } from "../../data/project";
import { getChapter, navigation } from "../../data/navigation";
import { scrollToSection } from "../../utils/navigation";

interface SearchResult {
  id: string;
  title: string;
  description: string;
  category: string;
  keywords: string;
  action: () => void;
}

export function CommandPalette({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  const results = useMemo<SearchResult[]>(() => {
    const normalized = query.trim().toLowerCase();
    const sectionResults = navigation
      .filter(
        (item) =>
          !normalized ||
          `${item.label} ${item.description} ${item.chapter}`
            .toLowerCase()
            .includes(normalized),
      )
      .map((item) => ({
        id: `section-${item.id}`,
        title: item.label,
        description: item.description,
        category: `Chapter ${getChapter(item.chapter).number} · ${getChapter(item.chapter).title}`,
        keywords: `${item.label} ${item.description}`,
        action: () => scrollToSection(item.id),
      }));
    const termResults = glossary
      .filter(
        (item) =>
          !normalized ||
          `${item.term} ${item.simple} ${item.technical} ${item.project}`
            .toLowerCase()
            .includes(normalized),
      )
      .slice(0, normalized ? 8 : 4)
      .map((item) => ({
        id: `term-${item.term}`,
        title: item.term,
        description: item.simple,
        category: "Glossary",
        keywords: `${item.term} ${item.simple} ${item.technical}`,
        action: () => {
          sessionStorage.setItem("latentlab:glossary-term", item.term);
          window.dispatchEvent(
            new CustomEvent("latentlab:glossary-term", { detail: item.term }),
          );
          scrollToSection("glossary");
        },
      }));
    return query
      ? [...sectionResults, ...termResults].slice(0, 12)
      : [...sectionResults.slice(0, 8), ...termResults];
  }, [query]);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setActiveIndex(0);
    const previous = document.activeElement as HTMLElement | null;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 30);
    document.body.classList.add("palette-open");
    return () => {
      window.clearTimeout(timer);
      document.body.classList.remove("palette-open");
      previous?.focus();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowDown" && results.length) {
        event.preventDefault();
        setActiveIndex((index) => Math.min(results.length - 1, index + 1));
      }
      if (event.key === "ArrowUp" && results.length) {
        event.preventDefault();
        setActiveIndex((index) => Math.max(0, index - 1));
      }
      if (event.key === "Enter" && results[activeIndex]) {
        event.preventDefault();
        results[activeIndex].action();
        onClose();
      }
      if (event.key === "Tab" && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button, input, [tabindex="0"]',
          ),
        );
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        }
        if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose, results, activeIndex]);

  if (!open) return null;
  return (
    <div className="command-layer">
      <button
        className="command-backdrop"
        onClick={onClose}
        aria-label="Close search"
      />
      <div
        className="command-palette"
        role="dialog"
        aria-modal="true"
        aria-label="Search the research workspace"
        ref={dialogRef}
      >
        <div className="command-input-row">
          <Search size={20} />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
            placeholder="Search sections, concepts, or glossary terms…"
            aria-label="Search sections and glossary"
            aria-controls="command-results"
            aria-activedescendant={
              results[activeIndex] ? `result-${activeIndex}` : undefined
            }
          />
          <button
            className="icon-btn"
            onClick={onClose}
            aria-label="Close search"
          >
            <X size={17} />
          </button>
        </div>
        <div
          className="command-results"
          id="command-results"
          role="listbox"
          aria-label="Search results"
        >
          <div className="command-results-label">
            {query
              ? `${results.length} matching results`
              : "Jump to a section or concept"}
          </div>
          {results.map((result, index) => (
            <button
              key={result.id}
              id={`result-${index}`}
              role="option"
              aria-selected={index === activeIndex}
              className={`command-result ${index === activeIndex ? "active" : ""}`}
              onMouseEnter={() => setActiveIndex(index)}
              onClick={() => {
                result.action();
                onClose();
              }}
            >
              <span className="command-result-icon">
                {result.category === "Glossary" ? (
                  <BookOpen size={17} />
                ) : (
                  <ArrowRight size={17} />
                )}
              </span>
              <span className="command-result-copy">
                <strong>{result.title}</strong>
                <small>{result.description}</small>
              </span>
              <span className="command-result-category">{result.category}</span>
              {index === activeIndex && (
                <CornerDownLeft size={14} className="command-enter" />
              )}
            </button>
          ))}
          {results.length === 0 && (
            <div className="command-empty">
              <Search size={24} />
              <strong>No results for “{query}”</strong>
              <span>
                Try “latent”, “loss”, “classification”, or “evaluation”.
              </span>
            </div>
          )}
        </div>
        <div className="command-footer">
          <span>
            <kbd>↑</kbd>
            <kbd>↓</kbd> navigate
          </span>
          <span>
            <kbd>↵</kbd> open
          </span>
          <span>
            <kbd>esc</kbd> close
          </span>
        </div>
      </div>
    </div>
  );
}
