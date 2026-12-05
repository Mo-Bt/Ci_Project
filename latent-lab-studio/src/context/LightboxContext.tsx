import { createContext, type ReactNode, useContext, useState } from 'react';

export interface LightboxPayload {
  src: string;
  alt: string;
  caption?: string;
}

interface LightboxContextValue {
  active: LightboxPayload | null;
  openLightbox: (payload: LightboxPayload) => void;
  closeLightbox: () => void;
}

const LightboxContext = createContext<LightboxContextValue | null>(null);

export function LightboxProvider({ children }: { children: ReactNode }) {
  const [active, setActive] = useState<LightboxPayload | null>(null);
  return (
    <LightboxContext.Provider
      value={{
        active,
        openLightbox: (payload) => setActive(payload),
        closeLightbox: () => setActive(null),
      }}
    >
      {children}
    </LightboxContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useLightbox() {
  const context = useContext(LightboxContext);
  if (!context) throw new Error('useLightbox must be used inside LightboxProvider.');
  return context;
}
