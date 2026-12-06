import Link from "next/link";
import { notFound } from "next/navigation";
import { CatalogFilters, type EthnicityLink } from "@/components/catalog-filters";
import { ProductCard } from "@/components/product-card";
import { catalogSearch, type CatalogQuery } from "@/lib/catalog-query";
import { getAllProductCategories, getCatalog } from "@/lib/woocommerce";
import { canonicalizeEthnicityNames, getEthnicityTheme } from "@/lib/ethnicity-colors";
import { getIntention } from "@/lib/intencoes";

export async function Catalog({ query: inputQuery, knownCategories, basePath, categoryId, tagId, page = inputQuery.page, ethnicityLinks }: { query: CatalogQuery; knownCategories?: Awaited<ReturnType<typeof getAllProductCategories>>; basePath: string; categoryId?: number; tagId?: number; page?: number; ethnicityLinks?: EthnicityLink[] }) {
  const [categories, initialResult] = await Promise.all([
    knownCategories ?? getAllProductCategories(),
    inputQuery.categories.length ? undefined : getCatalog(inputQuery, categoryId, page, tagId),
  ]);
  const allowed = categoryId ? categories.filter(category => {
    const visited = new Set<number>();
    let parent = category.parent;
    while (parent && !visited.has(parent)) {
      if (parent === categoryId) return true;
      visited.add(parent); parent = categories.find(item => item.id === parent)?.parent ?? 0;
    }
    return false;
  }) : categories;
  const query = { ...inputQuery, categories: inputQuery.categories.filter(id => allowed.some(category => category.id === id)) };
  const result = initialResult ?? await getCatalog(query, categoryId, page, tagId);
  const archive = categoryId !== undefined || tagId !== undefined;
  if (archive && page > 1 && !result.data.length) notFound();
  const params = catalogSearch(query);
  const hasActiveFilters = query.categories.length > 0 || query.stock || query.sale
    || query.min !== undefined || query.max !== undefined;
  const href = (target: number) => {
    const next = new URLSearchParams(params);
    if (!archive && target > 1) next.set("pagina", String(target));
    const path = archive && target > 1 ? `${basePath}page/${target}/` : basePath;
    return `${path}${next.size ? `?${next}` : ""}`;
  };
  const compact = categoryId !== undefined && result.data.length <= 3;
  const offset = (page - 1) * 12;
  const resultCount = `${result.total} ${result.total === 1 ? "produto encontrado" : "produtos encontrados"}`;
  const resultLabel = result.totalPages > 1 && result.data.length
    ? `${resultCount} · ${offset + 1}–${offset + result.data.length}` : resultCount;
  return <div className={compact ? "catalog-layout catalog-layout-compact" : "catalog-layout"} id={ethnicityLinks?.length ? "outras-etnias" : undefined}>
    <CatalogFilters key={basePath} query={query} basePath={basePath} categories={allowed} categoryId={categoryId} ethnicityLinks={ethnicityLinks} resultLabel={resultLabel} />
    <div className="catalog-results" id="resultados-do-catalogo" tabIndex={-1}>
      {query.intention ? <div className="catalog-active-filters" aria-label="Filtros de intenção aplicados" role="group">
        <Link scroll={false} href={`${basePath}?${catalogSearch({ ...query, intention: "" })}`}>Intenção: {getIntention(query.intention)?.name} ×</Link>
      </div> : null}
      {query.invalidPrice ? <p className="commerce-error" role="alert">Informe preços válidos, com o mínimo menor ou igual ao máximo. O filtro de preço não foi aplicado.</p> : null}
      {hasActiveFilters ? <div className="catalog-active-filters" aria-label="Filtros aplicados" role="group">
      {query.categories.map(id => {
        const next = catalogSearch({ ...query, categories: query.categories.filter(value => value !== id) });
        const category = categories.find(item => item.id === id);
        if (!category) return null;
        const name = canonicalizeEthnicityNames(category.name);
        return <Link key={id} scroll={false} href={`${basePath}?${next}`} aria-label={`Remover categoria ${name}`}><span style={{ color: getEthnicityTheme([category])?.accent }}>{name}</span> ×</Link>;
      })}
      {[["estoque", query.stock ? "Em estoque" : ""], ["oferta", query.sale ? "Em oferta" : ""], ["min", query.min !== undefined ? `A partir de R$ ${query.min / 100}` : ""], ["max", query.max !== undefined ? `Até R$ ${query.max / 100}` : ""]].map(([key, label]) => { const next = new URLSearchParams(params); next.delete(key); return label ? <Link key={key} href={`${basePath}?${next}`} aria-label={`Remover filtro ${label}`}>{label} ×</Link> : null; })}
      </div> : null}
      {result.data.length ? <section className="product-grid" aria-label="Produtos encontrados">{result.data.map((product, index) => <ProductCard imageLoading={index < 3 ? "eager" : "lazy"} prioritizeImage={index === 0} key={product.id} product={product} intentionSlug={query.intention} />)}</section> : <div className="catalog-empty"><h2>Nenhum produto encontrado</h2><p>Tente outra busca ou remova alguns filtros.</p><Link href={basePath} className="commerce-text-button">Recomeçar a busca</Link></div>}
      {page > 1 || page < result.totalPages ? <nav className="pagination" aria-label="Paginação de produtos">{page > 1 ? <Link href={href(page - 1)}>Página anterior</Link> : <span />}<span aria-current="page">Página {page}{result.totalPages ? ` de ${result.totalPages}` : ""}</span>{page < result.totalPages ? <Link href={href(page + 1)}>Próxima página</Link> : <span />}</nav> : null}
    </div>
  </div>;
}
