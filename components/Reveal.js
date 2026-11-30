"use client";

import { useEffect, useRef, useState } from "react";

// Scroll-into-view reveal, used for cards and section blocks.
// Renders visible by default; the hidden state is only "armed" from
// JavaScript after mount, so content is never lost if JS fails or the
// visitor prefers reduced motion (CSS also neutralises it there).
export default function Reveal({ children, className = "", delay = 0 }) {
  const ref = useRef(null);
  const [armed, setArmed] = useState(false);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") return;
    setArmed(true);
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setShown(true);
            io.disconnect();
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const cls = ["rv", armed ? "rv-armed" : "", shown ? "rv-in" : "", className]
    .filter(Boolean)
    .join(" ");

  return (
    <div ref={ref} className={cls} style={{ "--rd": `${delay}ms` }}>
      {children}
    </div>
  );
}
