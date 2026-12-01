"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const profile = "https://www.instagram.com/medicinasagradabr/";
type Post = { id: string; format: string; title: string; cover?: string };
const initialPosts: Post[] = [
  { id: "DgV9dj_BB7F", format: "reel", title: "O significado do kupixawa para o povo Kuntanawa" },
  { id: "DgLg2cJPqhf", format: "reel", title: "Paulo Kuntanawa e o preparo da cinza de Tsunu" },
  { id: "DfqFCrNhvqa", format: "reel", title: "A história da Kawa Nairu, por Paulo Kuntanawa" },
  { id: "DgShxwklqA7", format: "p", title: "O comunicado de fim de ano da Medicina Sagrada" },
  { id: "DfscTe-N8cN", format: "reel", title: "A floresta e o combate ao garimpo ilegal" },
  { id: "DfmtMgomtUi", format: "reel", title: "A campanha Black Sagrada" },
];

export function InstagramSection() {
  const [posts, setPosts] = useState(initialPosts);
  useEffect(() => {
    const controller = new AbortController();
    let pending = false;
    async function refresh() {
      if (document.hidden || pending) return;
      pending = true;
      try {
        const response = await fetch("/api/instagram/", { signal: controller.signal, cache: "no-store" });
        if (!response.ok) return;
        const feed: Post[] = await response.json();
        if (feed.length && !controller.signal.aborted) {
          setPosts(feed.map(post => initialPosts.some(local => local.id === post.id)
            ? { ...post, cover: undefined } : post));
        }
      } catch {
        // Keep the current gallery during a network interruption.
      } finally {
        pending = false;
      }
    }
    void refresh();
    const timer = window.setInterval(refresh, 60_000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      controller.abort();
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  return (
    <section className="instagram-section" aria-labelledby="instagram-title">
      <div className="container">
        <header className="instagram-heading">
          <h2 id="instagram-title">
            <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <path d="M17.5 6.5h.01" />
            </svg>
            <span>Siga a Medicina Sagrada<span className="sr-only"> no Instagram</span></span>
          </h2>
          <p>Conheça quem está por trás de cada preparo e acompanhe as histórias dos povos da floresta.</p>
          <a className="instagram-profile" href={profile} aria-label="Seguir @medicinasagradabr no Instagram">
            <Image src="/assets/instagram/perfil.webp" width={40} height={40} alt="" />
            <span>
              <strong>Seguir no Instagram</strong>
              <small>@medicinasagradabr</small>
            </span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="M6 18 18 6M6 6h12v12" />
            </svg>
          </a>
        </header>
        <ul className="instagram-posts">
          {posts.map(post => (
            <li key={post.id}>
              <a href={`https://www.instagram.com/${post.format}/${post.id}/`} aria-label={`${post.format === "reel" ? "Reel" : "Publicação"}: ${post.title}`} title={post.title}>
                <Image className="instagram-cover" src={post.cover ?? `/assets/instagram/${post.id}.webp`}
                  unoptimized={Boolean(post.cover)} width={640} height={800}
                  sizes="(max-width: 600px) 48vw, (max-width: 1100px) 32vw, (max-width: 1280px) 16vw, 208px" alt="" />
                {post.format === "reel" && (
                  <span className="instagram-reel" aria-hidden="true">
                    <svg viewBox="0 0 16 16" fill="currentColor"><path d="M5 3v10l8-5z" /></svg>
                  </span>
                )}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
