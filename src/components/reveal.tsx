"use client";

import React, { forwardRef, useEffect, useImperativeHandle, useRef, CSSProperties } from "react";

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  as?: keyof React.JSX.IntrinsicElements;
  delay?: number;
  style?: CSSProperties;
  id?: string;
}

export const Reveal = forwardRef<HTMLDivElement, RevealProps>((props, ref) => {
  const { children, className = "", as: Element = "div", delay = 0, style, id } = props;
  const elementRef = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => elementRef.current!, []);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        element.classList.add("is-visible");
        observer.disconnect();
      }
    }, { threshold: 0.12 });
    observer.observe(element);

    const rect = element.getBoundingClientRect();
    const visibleWidth = Math.max(0, Math.min(rect.right, document.documentElement.clientWidth) - Math.max(rect.left, 0));
    const visibleHeight = Math.max(0, Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0));
    const area = rect.width * rect.height;
    if (area > 0 && visibleWidth * visibleHeight / area >= 0.12) {
      element.classList.add("is-visible");
      observer.disconnect();
    }

    return () => observer.disconnect();
  }, []);

  return React.createElement(Element, { ref: elementRef, id, className: `reveal ${className}`, style: { transitionDelay: `${delay}ms`, ...style } }, children);
});
Reveal.displayName = "Reveal";