"use client";

import Link from "next/link";
import Form from "next/form";
import { createContext, useContext, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { catalogSearch, sortOptions, type CatalogQuery } from "@/lib/catalog-query";
import type { WooCategory } from "@/lib/types";
import { canonicalizeEthnicityNames, getEthnicityTheme } from "@/lib/ethnicity-colors";
import { intentions } from "@/lib/intencoes";

const CatalogFormId = createContext("");
export type EthnicityLink = { name: string; href: string; accent: string };

export function CatalogLayout({ children }: { children: ReactNode }) {
  const formId = useId();
  return <CatalogFormId.Provider value={formId}><div className="catalog-layout">{children}</div></CatalogFormId.Provider>;
}

export function CatalogFilters({ query, categories, basePath, categoryId, ethnicityLinks = [] }: { query: CatalogQuery; categories: WooCategory[]; basePath: string; categoryId?: number; ethnicityLinks?: EthnicityLink[] }) {
  const formId = useContext(CatalogFormId);
  const fieldsId = `${formId}-fields`;
  const categoryOptions = categories.filter(category => category.count > 0).map(category => ({
    ...category,
    label: canonicalizeEthnicityNames(category.name),
    accent: getEthnicityTheme([category])?.accent,
  }));
  const [open, setOpen] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const appliedSearch = catalogSearch(query).toString();
  const canClear = query.invalidPrice || Boolean(catalogSearch({ ...query, q: "" }).size);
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
  return <aside className="catalog-sidebar" aria-label={ethnicityLinks.length ? "Etnias e filtros do catálogo" : "Filtros do catálogo"}>
    {ethnicityLinks.length > 0 && (
      <nav id="outras-etnias" className="catalog-ethnicity-nav" aria-labelledby="outras-etnias-titulo">
        <h2 id="outras-etnias-titulo">Rapé por etnia</h2>
        <ul className="catalog-ethnicity-links">
          {ethnicityLinks.map(({ name, href, accent }) => (
            <li key={href} style={{ "--povo": accent } as CSSProperties}>
              {basePath === href ? (
                <span aria-current="page">
                  {name}
                  <svg aria-hidden="true" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><path d="m3 8 3 3 7-7" /></svg>
                </span>
              ) : <Link href={`${href}#outras-etnias`}>{name}</Link>}
            </li>
          ))}
        </ul>
      </nav>
    )}
    <noscript><style>{".catalog-filter-fields{display:block!important}.catalog-filter-toggle{display:none!important}"}</style></noscript>
    <button className="catalog-filter-toggle commerce-button" aria-expanded={open} aria-controls={fieldsId} onClick={() => setOpen(!open)}>Filtros <span>{open ? "−" : "+"}</span></button>
    <Form ref={formRef} id={formId} action={basePath} scroll={false} className="catalog-filter-fields" data-open={open} onChange={event => {
      const field = event.target;
      if (field instanceof HTMLSelectElement || (field instanceof HTMLInputElement && field.type === "checkbox")) {
        event.currentTarget.requestSubmit();
      }
    }}>
      <div id={fieldsId}>
        <div className="catalog-filter-heading">
          <h2><svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M3 7h5m4 0h9M3 17h10m4 0h4"/><circle cx="10" cy="7" r="2"/><circle cx="15" cy="17" r="2"/></svg>Filtros</h2>
          {canClear && <Link scroll={false} className="commerce-text-button" href={`${basePath}${query.q ? `?q=${encodeURIComponent(query.q)}` : ""}`}>Limpar filtros</Link>}
        </div>
        {query.q ? <input type="hidden" name="q" value={query.q} /> : null}
        <label className="commerce-field">Buscar por intenção<select name="intencao" defaultValue={query.intention}>
            <option value="">Todas as intenções</option>
            {intentions.map(({ slug, name }) => <option key={slug} value={slug}>{name}</option>)}
        </select></label>
        {categoryOptions.length > 0 && (
          <fieldset>
            <legend>{categoryId ? "Subcategorias" : "Categorias"}</legend>
            <div className="catalog-category-options">
              <p className="purchase-detail">Selecione uma ou mais opções.</p>
              {categoryOptions.map(category => (
                <label className="catalog-checkbox" key={category.id}>
                  <input name="categoria" type="checkbox" value={category.id} defaultChecked={query.categories.includes(category.id)} />
                  <span style={{ color: category.accent }}>{category.label} <small>({category.count})</small></span>
                </label>
              ))}
            </div>
          </fieldset>
        )}
        <fieldset><legend>Preço (R$)</legend><div className="catalog-price-fields">
          <label className="commerce-field">Mínimo<input name="min" type="number" min="0" max="999999.99" step="0.01" defaultValue={query.min === undefined ? "" : query.min / 100} placeholder="0" /></label>
          <label className="commerce-field">Máximo<input name="max" type="number" min="0" max="999999.99" step="0.01" defaultValue={query.max === undefined ? "" : query.max / 100} placeholder="Sem limite" /></label>
        </div><button className="commerce-button" type="submit">Aplicar preço</button></fieldset>
        <fieldset className="catalog-availability"><legend>Disponibilidade</legend>
          <label className="catalog-checkbox"><input name="estoque" type="checkbox" value="1" defaultChecked={query.stock} />Somente em estoque</label>
          <label className="catalog-checkbox"><input name="oferta" type="checkbox" value="1" defaultChecked={query.sale} />Em oferta</label>
        </fieldset>
        <noscript><button className="commerce-button" type="submit">Aplicar filtros</button></noscript>
      </div>
    </Form>
  </aside>;
}

export function CatalogSort({ value }: { value: CatalogQuery["sort"] }) {
  const formId = useContext(CatalogFormId);
  return <label className="catalog-sort">Ordenar por<select name="ordem" form={formId} defaultValue={value} onChange={event => event.currentTarget.form?.requestSubmit()}>{Object.entries(sortOptions).map(([key, item]) => <option key={key} value={key}>{item.label}</option>)}</select><noscript><button form={formId}>Ordenar</button></noscript></label>;
}
