"use client";

import { useState } from "react";

export function AboutVideo() {
  const [playing, setPlaying] = useState(false);
  return <figure className="about-video">
    <div className="about-video-frame">
      {playing ? <iframe src="https://www.youtube-nocookie.com/embed/0VE7QtWr2IY?autoplay=1"
        title="Quem Somos Nós?" allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        referrerPolicy="strict-origin-when-cross-origin" allowFullScreen /> :
        <button type="button" aria-label="Reproduzir Quem Somos Nós?" onClick={() => setPlaying(true)}>
          <span className="youtube-card-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m8 5 11 7-11 7z" /></svg></span>
        </button>}
    </div>
    <figcaption><a href="https://youtu.be/0VE7QtWr2IY">Assistir no YouTube</a></figcaption>
  </figure>;
}
