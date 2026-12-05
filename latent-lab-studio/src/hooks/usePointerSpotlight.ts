import { useCallback, type MouseEvent } from 'react';

export function usePointerSpotlight<T extends HTMLElement>() {
  const onMouseMove = useCallback((event: MouseEvent<T>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    event.currentTarget.style.setProperty('--mx', `${x}px`);
    event.currentTarget.style.setProperty('--my', `${y}px`);
  }, []);

  return { onMouseMove };
}
