"use client";

import { useId, useState, useSyncExternalStore } from "react";

function subscribeToSavedArticles(refresh: () => void) {
  window.addEventListener("storage", refresh);
  window.addEventListener("article-saved", refresh);
  return () => {
    window.removeEventListener("storage", refresh);
    window.removeEventListener("article-saved", refresh);
  };
}

function articleUrl() {
  return new URL(window.location.pathname, window.location.origin).href;
}

export function ArticleActions({ title, slug }: { title: string; slug: string }) {
  const key = `medicina-sagrada:saved-article:${slug}`;
  const saved = useSyncExternalStore(subscribeToSavedArticles, () => {
    try { return localStorage.getItem(key) !== null; } catch { return false; }
  }, () => false);
  const [message, setMessage] = useState("");
  const [manualUrl, setManualUrl] = useState("");
  const [shareUrl, setShareUrl] = useState("");
  const optionsId = useId();

  async function copyLink() {
    const url = articleUrl();
    setShareUrl("");
    try {
      await navigator.clipboard.writeText(url);
      setManualUrl("");
      setMessage("Link copiado");
    } catch {
      setManualUrl(url);
      setMessage("Selecione e copie o link");
    }
  }

  async function share() {
    setMessage("");
    setManualUrl("");
    const url = articleUrl();
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
      }
    }
    setShareUrl(current => current ? "" : url);
  }

  function toggleSaved() {
    setShareUrl("");
    setManualUrl("");
    try {
      if (saved) localStorage.removeItem(key);
      else localStorage.setItem(key, articleUrl());
      window.dispatchEvent(new Event("article-saved"));
      setMessage(saved ? "Matéria removida dos salvos" : "Matéria salva neste navegador");
    } catch {
      setMessage("Este navegador não permitiu salvar a matéria");
    }
  }

  return <div className="article-actions" role="group" aria-label="Ações da matéria">
    <div className="article-actions-row">
      <button type="button" aria-label="Copiar link" title="Copiar link" onClick={copyLink}>
        <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M10 8H7a4 4 0 0 0 0 8h3m4-8h3a4 4 0 0 1 0 8h-3M8 12h8" /></svg>
      </button>
      <button type="button" aria-label="Compartilhar matéria" title="Compartilhar matéria" aria-controls={optionsId} aria-expanded={Boolean(shareUrl)} onClick={share}>
        <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="6" cy="12" r="2.5"/><circle cx="17" cy="5.5" r="2.5"/><circle cx="17" cy="18.5" r="2.5"/><path d="m8.2 10.7 6.6-3.9m-6.6 6.5 6.6 3.9"/></svg>
      </button>
      <button type="button" aria-label="Salvar matéria" title={saved ? "Remover dos salvos" : "Salvar matéria"} aria-pressed={saved} onClick={toggleSaved}>
        <svg aria-hidden="true" viewBox="0 0 24 24"><path fill={saved ? "currentColor" : "none"} d="M6 5a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v15l-6-4-6 4z"/></svg>
      </button>
    </div>
    <div id={optionsId} className="article-share-options" hidden={!shareUrl}>
      {shareUrl && <>
        <a href={`https://wa.me/?text=${encodeURIComponent(title + " " + shareUrl)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
        <a href={`mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(shareUrl)}`}>E-mail</a>
      </>}
    </div>
    <span role="status">{message}</span>
    {manualUrl && <input aria-label="Link da matéria" readOnly value={manualUrl} ref={input => input?.select()} />}
  </div>;
}
