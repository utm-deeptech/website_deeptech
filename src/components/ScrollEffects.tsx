"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export function ScrollEffects() {
  const pathname = usePathname();

  useEffect(() => {
    const revealElement = (el: Element) => {
      el.classList.add("revealed");
      revealObserver.unobserve(el);
    };

    const isVisibleOrPassed = (el: Element) => {
      const rect = el.getBoundingClientRect();
      return rect.top < window.innerHeight * 0.96 && rect.height > 0;
    };

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight * 0.96) {
            revealElement(entry.target);
          }
        });
      },
      { threshold: 0.02, rootMargin: "0px 0px -24px 0px" }
    );

    const animateCounter = (el: HTMLElement) => {
      if (el.dataset.counted === "1") return;
      el.dataset.counted = "1";
      const target = parseInt(el.dataset.target || "0", 10);
      const duration = 1600;
      const start = performance.now();
      const tick = (now: number) => {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = String(Math.round(eased * target));
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };

    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target as HTMLElement);
            counterObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.25 }
    );

    const scanElements = () => {
      document.querySelectorAll(".reveal:not(.revealed)").forEach((el) => {
        if (isVisibleOrPassed(el)) {
          revealElement(el);
        } else {
          revealObserver.observe(el);
        }
      });

      document.querySelectorAll(".metric-number").forEach((el) => {
        const htmlEl = el as HTMLElement;
        if (htmlEl.dataset.counted === "1") return;
        if (isVisibleOrPassed(el)) {
          animateCounter(htmlEl);
        } else {
          counterObserver.observe(el);
        }
      });
    };

    scanElements();
    const rafId = requestAnimationFrame(scanElements);
    const t1 = window.setTimeout(scanElements, 150);
    const t2 = window.setTimeout(scanElements, 600);

    const mutationObserver = new MutationObserver(() => {
      scanElements();
    });
    mutationObserver.observe(document.body, {
      childList: true,
      subtree: true,
    });

    window.addEventListener("scroll", scanElements, { passive: true });
    window.addEventListener("resize", scanElements, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      mutationObserver.disconnect();
      revealObserver.disconnect();
      counterObserver.disconnect();
      window.removeEventListener("scroll", scanElements);
      window.removeEventListener("resize", scanElements);
    };
  }, [pathname]);

  return null;
}
