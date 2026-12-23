"use client";

import { useEffect, useState, useRef, useCallback } from "react";

interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  variants?: "fade-up" | "fade-in" | "scale" | "stagger";
  delay?: number;
  threshold?: number;
  once?: boolean;
}

export function ScrollReveal({
  children,
  className,
  variants = "fade-up",
  delay = 0,
  threshold = 0.12,
  once = true,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [visible, setVisible] = useState(false);

  const handleScroll = useCallback(() => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const viewHeight = window.innerHeight || document.documentElement.clientHeight;
    const isVisible = rect.top < viewHeight * (1 - threshold) && rect.bottom > 0;
    setInView(isVisible);
    if (isVisible && (!once || !visible)) {
      setVisible(true);
    }
  }, [visible, once, threshold]);

  useEffect(() => {
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });
    handleScroll();
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, [handleScroll]);

  const base = "transition-all duration-700 ease-out";
  const hidden =
    variants === "fade-up"
      ? "opacity-0 translate-y-8 scale-95"
      : variants === "fade-in"
      ? "opacity-0"
      : variants === "scale"
      ? "opacity-0 scale-90"
      : "opacity-0 translate-y-4";
  const show = "opacity-100 translate-y-0 scale-100";

  return (
    <div
      ref={ref}
      className={[
        className,
        base,
        (inView || (visible && once)) ? show : hidden,
        delay ? `transition-delay-[${delay}ms]` : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </div>
  );
}

export default ScrollReveal;
