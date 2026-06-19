/* ================================================================
   RAWG.io cover-art lazy loader — React hook + standalone fetcher
   ----------------------------------------------------------------
   SETUP:
     1. Add VITE_RAWG_KEY=<your_key> to your .env file
        (get a free key at https://rawg.io/apiv2 — instant, no card)
     2. import { useRawgCover } from "../lib/rawg";
        const imgUrl = useRawgCover(game.title, game.rawg_q);
     3. Render: <img src={imgUrl} className="rawg-img loaded" alt={game.title} />
   ================================================================ */

const KEY = import.meta.env?.VITE_RAWG_KEY || "";
const cache  = new Map();
const failed = new Set();

export async function fetchRawgCover(title, queryOverride) {
  const q = queryOverride || title;
  if (!q || !KEY) return null;
  if (cache.has(q)) return cache.get(q);
  if (failed.has(q)) return null;
  try {
    const res = await fetch(
      `https://api.rawg.io/api/games?search=${encodeURIComponent(q)}&key=${KEY}&page_size=5`
    );
    if (!res.ok) throw new Error("HTTP " + res.status);
    const data = await res.json();
    const hit = (data.results || []).find(r => r.background_image);
    const url = hit?.background_image || null;
    url ? cache.set(q, url) : failed.add(q);
    return url;
  } catch (e) {
    console.warn("[RAWG]", q, e.message);
    failed.add(q);
    return null;
  }
}

/* React hook — call inside any card component.
   Returns the image URL (or null while loading / no key). */
import { useState, useEffect } from "react";
export function useRawgCover(title, queryOverride) {
  const [url, setUrl] = useState(() => cache.get(queryOverride || title) || null);
  useEffect(() => {
    if (!title || !KEY) return;
    let cancelled = false;
    fetchRawgCover(title, queryOverride).then(u => { if (!cancelled) setUrl(u); });
    return () => { cancelled = true; };
  }, [title, queryOverride]);
  return url;
}

/* Vanilla helper for the no-React preview:
   Observes [data-rawg-title] elements and hydrates them lazily. */
let obs = null;
export function initRawgObserver() {
  if (obs || !KEY || typeof IntersectionObserver === "undefined") return;
  obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      obs.unobserve(el);
      const q = el.dataset.rawgQ || el.dataset.rawgTitle;
      fetchRawgCover(el.dataset.rawgTitle, q).then(imgUrl => {
        if (!imgUrl) return;
        let img = el.querySelector("img.rawg-img");
        if (!img) {
          img = document.createElement("img");
          img.className = "rawg-img";
          img.alt = el.dataset.rawgTitle || "";
          el.appendChild(img);
        }
        img.src = imgUrl;
        img.onload = () => img.classList.add("loaded");
      });
    });
  }, { rootMargin: "200px 0px" });
}
export function observeRawgCards() {
  initRawgObserver();
  if (!obs) return;
  document.querySelectorAll("[data-rawg-title]").forEach(el => obs.observe(el));
}
