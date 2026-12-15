'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

declare global {
  interface Window {
    goatcounter?: {
      count?: (vars?: {
        path?: string;
        title?: string;
        referrer?: string;
        event?: boolean;
      }) => void;
    };
  }
}

export default function GoatCounterTracker() {
  const pathname = usePathname();
  const lastPathRef = useRef<string | null>(null);

  useEffect(() => {
    if (lastPathRef.current === null) {
      // Initial document load is counted automatically by GoatCounter's count.js.
      lastPathRef.current = pathname;
      return;
    }

    if (lastPathRef.current === pathname) return;
    lastPathRef.current = pathname;

    if (typeof window.goatcounter?.count === 'function') {
      window.goatcounter.count({
        path: pathname,
        title: document.title,
      });
    }
  }, [pathname]);

  return null;
}
