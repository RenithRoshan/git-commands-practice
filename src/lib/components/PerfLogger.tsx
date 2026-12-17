"use client";

import { useEffect } from "react";

interface PerfLoggerProps {
  label: string;
  isEndEvent?: boolean;
}

export default function PerfLogger({ label, isEndEvent }: PerfLoggerProps) {
  useEffect(() => {
    if (isEndEvent) {
      console.timeEnd(`${label}`);
    } else {
      console.time(`${label}`);
    }
  }, [label, isEndEvent]);

  return null;
}

export function logPerf(label: string, start: number) {
  const duration = performance.now() - start;
  console.info(`⚡ [Perf] ${label}: ${duration.toFixed(2)} ms`);
}

