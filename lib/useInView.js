"use client";

import { useEffect, useState } from "react";

export function useInView(
  target,
  { root = null, rootMargin = "0px", threshold = 0.2, once = true } = {},
  watch = 0
) {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const element =
      target && typeof target === "object" && "current" in target
        ? target.current
        : target;
    if (!element) return;

    if (typeof IntersectionObserver === "undefined") {
      const timer = setTimeout(() => setInView(true), 0);
      return () => clearTimeout(timer);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;

        if (entry.isIntersecting) {
          setInView(true);
          if (once) observer.disconnect();
        } else if (!once) {
          setInView(false);
        }
      },
      { root, rootMargin, threshold }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, [target, root, rootMargin, threshold, once, watch]);

  return inView;
}
