"use client";

import { useEffect, useState } from "react";

// Cycles through words with a rise-in transition (see .word-rotator in globals).
export function RotatingWord({
  words,
  interval = 2300,
  className,
}: {
  words: string[];
  interval?: number;
  className?: string;
}) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (words.length < 2) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % words.length), interval);
    return () => clearInterval(id);
  }, [words.length, interval]);

  return (
    <span className={`word-rotator ${className ?? ""}`} aria-live="polite">
      <span key={index}>{words[index]}</span>
    </span>
  );
}
