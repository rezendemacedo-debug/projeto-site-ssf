"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { IS_STATIC } from "@/content/site";

interface Notice {
  id: string;
  text: string;
  link: string;
}

/** Avisos publicados pela administração. Na versão estática (GitHub Pages) não há avisos. */
export function SiteNotices() {
  const [notices, setNotices] = useState<Notice[]>([]);
  useEffect(() => {
    if (IS_STATIC) return;
    fetch("/api/avisos").then((r) => (r.ok ? r.json() : [])).then(setNotices, () => {});
  }, []);
  if (notices.length === 0) return null;
  return (
    <section className="wrap site-notices" aria-label="Avisos">
      {notices.map((n) => (
        <p key={n.id} className="notice">
          {n.text}{" "}
          {n.link && (n.link.startsWith("/") ? <Link className="link" href={n.link}>Saiba mais →</Link> : <a className="link" href={n.link} target="_blank" rel="noopener">Saiba mais →</a>)}
        </p>
      ))}
    </section>
  );
}
