"use client";

import { useEffect } from "react";

/**
 * The hub folds each topic's problem list away. A link to a topic (#topic-T5: the end of a topic,
 * "Where your next points are") opens that topic's list, on arrival and on a jump within the page.
 */
export function TopicHashOpener() {
  useEffect(() => {
    const open = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (!id.startsWith("topic-")) return;
      const list = document.getElementById(id)?.querySelector<HTMLDetailsElement>("details.topic-problems");
      if (list && !list.open) list.open = true;
    };
    open();
    // The router can set the address just after this first run.
    const frame = window.requestAnimationFrame(open);
    window.addEventListener("hashchange", open);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", open);
    };
  }, []);
  return null;
}
