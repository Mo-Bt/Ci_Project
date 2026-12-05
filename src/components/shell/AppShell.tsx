import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  BackToTop,
  MobileDrawer,
  Sidebar,
  Topbar,
  type ScrollState,
} from "./Navigation";
import { CommandPalette } from "./CommandPalette";
import { navigation } from "../../data/navigation";
import {
  installAnchorNavigation,
  scrollToSection,
} from "../../utils/navigation";

export function AppShell({ children }: { children: ReactNode }) {
  const [scroll, setScroll] = useState<ScrollState>({
    active: "overview",
    progress: 0,
    chapter: "frame",
  });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const frame = useRef<number | null>(null);

  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress =
        max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      let active = navigation[0].id;
      for (const item of navigation) {
        const element = document.getElementById(item.id);
        if (element && element.getBoundingClientRect().top <= 190)
          active = item.id;
      }
      if (max - window.scrollY < 8)
        active = navigation[navigation.length - 1].id;
      setScroll({
        active,
        progress,
        chapter:
          navigation.find((item) => item.id === active)?.chapter ?? "frame",
      });
      frame.current = null;
    };
    const onScroll = () => {
      if (frame.current === null)
        frame.current = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame.current !== null) window.cancelAnimationFrame(frame.current);
    };
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((open) => !open);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => installAnchorNavigation(), []);

  const navigate = useCallback((id: string) => {
    setDrawerOpen(false);
    scrollToSection(id);
  }, []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);
  const closeSearch = useCallback(() => setSearchOpen(false), []);

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <Sidebar
        scroll={scroll}
        onNavigate={navigate}
        onSearch={() => setSearchOpen(true)}
      />
      <div className="workspace">
        <Topbar
          scroll={scroll}
          onMenu={() => setDrawerOpen(true)}
          onSearch={() => setSearchOpen(true)}
        />
        <main id="main-content" tabIndex={-1}>
          {children}
        </main>
      </div>
      <MobileDrawer
        open={drawerOpen}
        scroll={scroll}
        onClose={closeDrawer}
        onNavigate={navigate}
        onSearch={() => {
          setDrawerOpen(false);
          setSearchOpen(true);
        }}
      />
      <CommandPalette open={searchOpen} onClose={closeSearch} />
      <BackToTop progress={scroll.progress} />
    </div>
  );
}
