import { useEffect, useState } from 'react';

export function useSecondsUntil(timestamp: number | null): number | null {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (timestamp === null) return;
    const timer = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(timer);
  }, [timestamp]);

  if (timestamp === null) return null;
  return Math.max(0, Math.ceil((timestamp - now) / 1000));
}
