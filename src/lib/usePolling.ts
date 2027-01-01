"use client";

import { useEffect, useState } from "react";

export function usePolling(active: boolean, tick: () => void, limit = 10, interval = 3000) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!active || count >= limit) return;
    const timer = setTimeout(() => {
      setCount(count + 1);
      tick();
    }, interval);
    return () => clearTimeout(timer);
  }, [active, count, tick, limit, interval]);

  return { stopped: count >= limit, restart: () => setCount(0) };
}
