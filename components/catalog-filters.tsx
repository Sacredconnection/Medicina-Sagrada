"use client";

import Link from "next/link";
import Form from "next/form";
import { createContext, useContext, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { catalogSearch, sortOptions, type CatalogQuery } from "@/lib/catalog-query";
import type { WooCategory } from "@/lib/types";
import { pathnameFromUrl } from "@/lib/url";
import { canonicalizeEthnicityNames } from "@/lib/ethnicity-colors";
import { intentions } from "@/lib/intencoes";

const CatalogFormId = createContext("");

export function CatalogLayout({ children }: { children: ReactNode }) {
  const formId = useId();
  return <CatalogFormId.Provider value={formId}><div className="catalog-layout">{children}</div></CatalogFormId.Provider>;
}

export function CatalogFilters({ query, categories, basePath, categoryId }: { query: CatalogQuery; categories: WooCategory[]; basePath: string; categoryId?: number }) {
  const formId = useContext(CatalogFormId);
  const fieldsId = `${formId}-fields`;
  const [open, setOpen] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const appliedSearch = catalogSearch(query).toString();
  const previousQuery = useRef({ appliedSearch, invalidPrice: query.invalidPrice });
  useLayoutEffect(() => {
    const form = formRef.current;
    if (!form) return;
    // The server already rendered the initial defaults. A change can reach
    // the select before hydration, so resetting on mount would erase it.
    if (previousQuery.current.appliedSearch === appliedSearch && previousQuery.current.invalidPrice === query.invalidPrice) return;
    previousQuery.current = { appliedSearch, invalidPrice: query.invalidPrice };
    // Restore the applied filters on history navigation without replacing focused controls.
    form.reset();
    const intention = form.elements.namedItem("intencao");
    const sort = form.elements.namedItem("ordem");
    if (intention instanceof HTMLSelectElement) intention.value = query.intention;
    if (sort instanceof HTMLSelectElement) sort.value = query.sort;
  }, [appliedSearch, query.invalidPrice, query.intention, query.sort]);
  return <aside className="catalog-sidebar" aria-label="Filtros do catálogo">
    <noscript><style>{".catalog-filter-fields{display:block!important}.catalog-filter-toggle{display:none!important}"}</style></noscript>
    <button className="catalog-filter-toggle commerce-button" aria-expanded={open} aria-controls={fieldsId} onClick={() => setOpen(!open)}>Filtros {open ? "−" : "+"}</button>
    <Form ref={formRef} id={formId} action={basePath} scroll={false} className="catalog-filter-fields" data-open={open} onChange={event => {
      const field = event.target;
      if (field instanceof HTMLSelectElement || (field instanceof HTMLInputElement && field.type === "checkbox")) {
        event.currentTarget.requestSubmit();
      }
    }}>
      <div id={fieldsId}>
        <h2>Refinar sua busca</h2>
        {query.q ? <input type="hidden" name="q" value={query.q} /> : null}
        <fieldset className="catalog-intention-filters"><legend>Intenção</legend>
          <label className="commerce-field">Buscar por intenção<select name="intencao" defaultValue={query.intention}>
            <option value="">Todas as intenções</option>
            {intentions.map(({ slug, name }) => <option key={slug} value={slug}>{name}</option>)}
          </select></label>
          <p className="purchase-detail">As intenções ajudam a explorar os produtos a partir de suas descrições.</p>
        </fieldset>
        {categories.some(c => c.count > 0) ? <fieldset><legend>{categoryId ? "Subcategorias" : "Categorias"}</legend><div className="catalog-category-options"><p className="purchase-detail">Selecione uma ou mais opções.</p>{categories.filter(c => c.count > 0).map(c => <label className="catalog-checkbox" key={c.id}><input name="categoria" type="checkbox" value={c.id} defaultChecked={query.categories.includes(c.id)} /><span>{canonicalizeEthnicityNames(c.name)} <small>({c.count})</small></span></label>)}</div></fieldset> : null}
        <fieldset><legend>Preço (R$)</legend><div className="catalog-price-fields">
          <label className="commerce-field">Mínimo<input name="min" type="number" min="0" max="999999.99" step="0.01" defaultValue={query.min === undefined ? "" : query.min / 100} placeholder="0" /></label>
          <label className="commerce-field">Máximo<input name="max" type="number" min="0" max="999999.99" step="0.01" defaultValue={query.max === undefined ? "" : query.max / 100} placeholder="Sem limite" /></label>
        </div><button className="commerce-button" type="submit">Aplicar preço</button></fieldset>
        <label className="catalog-checkbox"><input name="estoque" type="checkbox" value="1" defaultChecked={query.stock} />Somente em estoque</label>
        <label className="catalog-checkbox"><input name="oferta" type="checkbox" value="1" defaultChecked={query.sale} />Em oferta</label>
        <noscript><button className="commerce-button" type="submit">Aplicar filtros</button></noscript>
        <Link className="commerce-text-button" href={`${basePath}${query.q ? `?q=${encodeURIComponent(query.q)}` : ""}`}>Limpar filtros</Link>
        <nav className="catalog-categories" aria-label="Categorias da loja"><h3>Explore as categorias</h3>{categories.filter(c => c.count > 0 && (c.parent === (categoryId ?? 0))).map(c => <Link key={c.id} href={pathnameFromUrl(c.permalink)}>{canonicalizeEthnicityNames(c.name)} <span>({c.count})</span></Link>)}<Link href="/busca/">Ver todos os produtos →</Link></nav>
      </div>
    </Form>
  </aside>;
}

export function CatalogSort({ value }: { value: CatalogQuery["sort"] }) {
  const formId = useContext(CatalogFormId);
  return <label className="catalog-sort">Ordenar por<select name="ordem" form={formId} defaultValue={value} onChange={event => event.currentTarget.form?.requestSubmit()}>{Object.entries(sortOptions).map(([key, item]) => <option key={key} value={key}>{item.label}</option>)}</select><noscript><button form={formId}>Ordenar</button></noscript></label>;
}
