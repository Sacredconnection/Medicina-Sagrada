import { SectionIndex } from "./section-index";
import type { ReactNode } from "react";

export type PolicySection = {
  id: string;
  label: string;
};

type PolicyLayoutProps = {
  title: string;
  intro: string;
  note?: string;
  sections: readonly PolicySection[];
  children: ReactNode;
};

export function PolicyLayout({ title, intro, note, sections, children }: PolicyLayoutProps) {
  return (
    <>
      <header className="policy-hero">
        <h1>{title}</h1>
        <div className="policy-hero-copy">
          <p>{intro}</p>
          {note ? <p className="policy-hero-note">{note}</p> : null}
        </div>
      </header>

      <div className="policy-layout">
        <SectionIndex items={sections} title="Neste documento" label="Seções deste documento" />

        {children}
      </div>
    </>
  );
}
