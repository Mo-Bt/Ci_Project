import { createContext, type ReactNode, useContext, useEffect, useState } from 'react';

export type ThemeMode = 'dark' | 'light';
export type TextScale = 'standard' | 'large' | 'xlarge';

interface PreferencesContextValue {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  scale: TextScale;
  setScale: (scale: TextScale) => void;
  presenter: boolean;
  setPresenter: (value: boolean) => void;
  togglePresenter: () => void;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem('latent-lab-theme');
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // Ignore storage failures
    }
    return 'dark';
  });

  const [scale, setScaleState] = useState<TextScale>(() => {
    try {
      const saved = localStorage.getItem('latent-lab-scale');
      if (saved === 'standard' || saved === 'large' || saved === 'xlarge') return saved;
    } catch {
      // Ignore storage failures
    }
    return 'standard';
  });

  const [presenter, setPresenter] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#070b14' : '#f6f8fb');
    try {
      localStorage.setItem('latent-lab-theme', theme);
    } catch {
      // Ignore storage failures
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-scale', scale);
    try {
      localStorage.setItem('latent-lab-scale', scale);
    } catch {
      // Ignore storage failures
    }
  }, [scale]);

  useEffect(() => {
    document.documentElement.setAttribute('data-presenter', presenter ? 'true' : 'false');
  }, [presenter]);

  const toggleTheme = () => setThemeState((current) => (current === 'dark' ? 'light' : 'dark'));
  const togglePresenter = () => setPresenter((current) => !current);

  return (
    <PreferencesContext.Provider
      value={{
        theme,
        setTheme: setThemeState,
        toggleTheme,
        scale,
        setScale: setScaleState,
        presenter,
        setPresenter,
        togglePresenter,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePreferences() {
  const context = useContext(PreferencesContext);
  if (!context) throw new Error('usePreferences must be used inside PreferencesProvider.');
  return context;
}
