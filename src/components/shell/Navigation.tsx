import { useEffect, useRef, useState } from "react";
import {
  Activity,
  ArrowRight,
  ArrowUp,
  Binary,
  BookOpen,
  Boxes,
  BrainCircuit,
  ChevronRight,
  CircleDot,
  Code2,
  Database,
  FlaskConical,
  Gauge,
  Image as ImageIcon,
  Layers3,
  Menu,
  Network,
  PanelLeftClose,
  PanelLeftOpen,
  ScanSearch,
  Search,
  SlidersHorizontal,
  Sparkles,
  Target,
  Type,
  WandSparkles,
  X,
  type LucideIcon,
} from "lucide-react";
import {
  chapters,
  getChapter,
  navigation,
  type ChapterId,
  type NavigationItem,
} from "../../data/navigation";
import { scrollToSection } from "../../utils/navigation";
import { usePreferences as useSidebarPreferences } from "../../hooks/preferencesContext";

export interface ScrollState {
  active: string;
  progress: number;
  chapter: ChapterId;
}

const iconMap: Record<NavigationItem["icon"], LucideIcon> = {
  overview: Gauge,
  pipeline: Network,
  dataset: Database,
  image: ImageIcon,
  transform: SlidersHorizontal,
  convolution: Boxes,
  architecture: BrainCircuit,
  math: Binary,
  training: Activity,
  experiments: FlaskConical,
  latent: ScanSearch,
  traversal: WandSparkles,
  interpolation: Sparkles,
  classification: Target,
  demo: CircleDot,
  labels: Layers3,
  evaluation: BookOpen,
  requirements: CircleDot,
  code: Code2,
  glossary: BookOpen,
};

export function Sidebar({
  scroll,
  onNavigate,
  onSearch,
}: {
  scroll: ScrollState;
  onNavigate: (id: string) => void;
  onSearch: () => void;
}) {
  const { sidebarCollapsed, setSidebarCollapsed } = useSidebarPreferences();
  return (
    <aside
      className={`sidebar ${sidebarCollapsed ? "collapsed" : ""}`}
      aria-label="Chapter navigation"
    >
      <div className="sidebar-brand">
        <button
          className="brand"
          onClick={() => onNavigate("overview")}
          aria-label="Latent Lab home"
        >
          <span className="brand-mark">
            <BrainCircuit size={21} />
          </span>
          <span className="brand-copy">
            <strong>LatentLab</strong>
            <small>Research workspace</small>
          </span>
        </button>
        <button
          className="sidebar-collapse"
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {sidebarCollapsed ? (
            <PanelLeftOpen size={17} />
          ) : (
            <PanelLeftClose size={17} />
          )}
        </button>
      </div>

      <button
        className="sidebar-search"
        onClick={onSearch}
        aria-label="Search sections and glossary"
      >
        <Search size={16} />
        <span>Search anything</span>
        <kbd>⌘ K</kbd>
      </button>

      <nav className="sidebar-nav" aria-label="All sections">
        {chapters.map((chapter) => (
          <div className="nav-chapter" key={chapter.id}>
            <div className="nav-chapter-label">
              <span>{chapter.number}</span>
              <strong>{chapter.title}</strong>
            </div>
            <div className="nav-chapter-links">
              {navigation
                .filter((item) => item.chapter === chapter.id)
                .map((item) => {
                  const Icon = iconMap[item.icon];
                  const active = scroll.active === item.id;
                  return (
                    <button
                      key={item.id}
                      className={`nav-item ${active ? "active" : ""}`}
                      onClick={() => onNavigate(item.id)}
                      aria-current={active ? "location" : undefined}
                      title={item.label}
                    >
                      <Icon size={17} />
                      <span>{item.shortLabel}</span>
                      {active && <i className="nav-active-dot" />}
                    </button>
                  );
                })}
            </div>
          </div>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-progress-head">
          <span>Reading progress</span>
          <strong>{Math.round(scroll.progress * 100)}%</strong>
        </div>
        <div className="sidebar-progress">
          <i style={{ width: `${scroll.progress * 100}%` }} />
        </div>
        <div className="sidebar-source">
          <span className="status-dot" />
          <span>Notebook-verified evidence</span>
        </div>
      </div>
    </aside>
  );
}

export function Topbar({
  scroll,
  onMenu,
  onSearch,
}: {
  scroll: ScrollState;
  onMenu: () => void;
  onSearch: () => void;
}) {
  const chapter = getChapter(scroll.chapter);
  const activeItem = navigation.find((item) => item.id === scroll.active);
  return (
    <header className="workspace-topbar">
      <div className="topbar-leading">
        <button
          className="icon-btn mobile-menu-button"
          onClick={onMenu}
          aria-label="Open chapter navigation"
        >
          <Menu size={19} />
        </button>
        <div className="topbar-breadcrumb">
          <span>Chapter {chapter.number}</span>
          <ChevronRight size={13} />
          <strong>{activeItem?.shortLabel ?? chapter.title}</strong>
        </div>
      </div>
      <div className="topbar-actions">
        <button className="topbar-search" onClick={onSearch}>
          <Search size={15} />
          <span>Search</span>
          <kbd>⌘ K</kbd>
        </button>
        <ReadingSizeControl />
        <a className="topbar-evidence" href="#coverage">
          <span className="status-dot" />
          Evidence ledger
        </a>
      </div>
      <div
        className="topbar-progress"
        style={{ width: `${scroll.progress * 100}%` }}
      />
    </header>
  );
}

export function MobileDrawer({
  open,
  scroll,
  onClose,
  onNavigate,
  onSearch,
}: {
  open: boolean;
  scroll: ScrollState;
  onClose: () => void;
  onNavigate: (id: string) => void;
  onSearch: () => void;
}) {
  const drawerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    drawerRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key !== "Tab" || !drawerRef.current) return;
      const focusable = Array.from(
        drawerRef.current.querySelectorAll<HTMLElement>(
          'button, a[href], input, [tabindex="0"]',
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
    };
    document.addEventListener("keydown", onKey);
    document.body.classList.add("drawer-open");
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.classList.remove("drawer-open");
      previous?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="drawer-layer">
      <button
        className="drawer-backdrop"
        onClick={onClose}
        aria-label="Close chapter navigation"
      />
      <div
        className="mobile-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Chapter navigation"
        ref={drawerRef}
      >
        <div className="drawer-head">
          <div className="brand">
            <span className="brand-mark">
              <BrainCircuit size={20} />
            </span>
            <span className="brand-copy">
              <strong>LatentLab</strong>
              <small>20 sections · 5 chapters</small>
            </span>
          </div>
          <button
            className="icon-btn"
            onClick={onClose}
            aria-label="Close chapter navigation"
          >
            <X size={18} />
          </button>
        </div>
        <button className="drawer-search" onClick={onSearch}>
          <Search size={16} />
          Search sections and glossary
          <ArrowRight size={15} />
        </button>
        <nav className="drawer-nav" aria-label="All sections">
          {chapters.map((chapter) => (
            <div className="drawer-chapter" key={chapter.id}>
              <div className="drawer-chapter-title">
                <span>{chapter.number}</span>
                <strong>{chapter.title}</strong>
                <small>{chapter.kicker}</small>
              </div>
              {navigation
                .filter((item) => item.chapter === chapter.id)
                .map((item) => {
                  const Icon = iconMap[item.icon];
                  return (
                    <button
                      key={item.id}
                      className={scroll.active === item.id ? "active" : ""}
                      onClick={() => onNavigate(item.id)}
                    >
                      <Icon size={17} />
                      <span>{item.label}</span>
                      <ChevronRight size={14} />
                    </button>
                  );
                })}
            </div>
          ))}
        </nav>
      </div>
    </div>
  );
}

export function BackToTop({ progress }: { progress: number }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => setVisible(progress > 0.08), [progress]);
  return (
    <button
      className={`back-to-top ${visible ? "visible" : ""}`}
      onClick={() => scrollToSection("overview")}
      aria-label="Back to top"
      title="Back to top"
    >
      <ArrowUp size={18} />
    </button>
  );
}

function ReadingSizeControl() {
  const { textSize, setTextSize } = useSidebarPreferences();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", key);
    };
  }, [open]);
  return (
    <div className="reading-size" ref={ref}>
      <button
        className="topbar-tool"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label="Adjust text size"
      >
        <Type size={17} />
        <span>Text</span>
      </button>
      {open && (
        <div className="reading-size-menu" role="group" aria-label="Text size">
          {(["compact", "default", "large"] as const).map((size) => (
            <button
              key={size}
              className={textSize === size ? "active" : ""}
              onClick={() => {
                setTextSize(size);
                setOpen(false);
              }}
              aria-pressed={textSize === size}
            >
              <span className={`size-preview ${size}`}>Aa</span>
              <span>
                <strong>
                  {size === "compact"
                    ? "Compact"
                    : size === "default"
                      ? "Default"
                      : "Large"}
                </strong>
                <small>
                  {size === "compact"
                    ? "More data on screen"
                    : size === "default"
                      ? "Balanced reading"
                      : "Maximum clarity"}
                </small>
              </span>
              {textSize === size && <span className="status-dot" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
