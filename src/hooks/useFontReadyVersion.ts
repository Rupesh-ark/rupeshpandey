import { useEffect, useState } from 'react';

/** Bumps once web fonts finish loading, so canvas textures that draw text can redraw with the real faces. */
export function useFontReadyVersion() {
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (typeof document === 'undefined' || !('fonts' in document)) return;
    let cancelled = false;

    void document.fonts.ready.then(() => {
      if (!cancelled) setVersion((current) => current + 1);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  return version;
}
