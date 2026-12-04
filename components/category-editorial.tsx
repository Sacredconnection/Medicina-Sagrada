import { SectionIndex } from "@/components/section-index";
import { connection } from "next/server";
import { buildCategoryEditorial } from "@/lib/category-editorial";
import { cleanHtml } from "@/lib/html";
import { ethnicityThemes } from "@/lib/ethnicity-colors";
import { getEditorialEthnicity } from "@/lib/ethnicity-editorial";

const ethnicityStyles = ethnicityThemes.map(theme =>
  `.category-editorial .editorial-ethnicity-${theme.aliases[0]} { --editorial-ethnicity-color: ${theme.accent}; }`
).join("\n");

export async function CategoryEditorial({ html, categoryName, pathname, varietyPaths }: { html: string; categoryName: string; pathname: string; varietyPaths: string[] }) {
  await connection();
  const content = buildCategoryEditorial(cleanHtml(html), pathname, varietyPaths);
  return (
    <section className={`category-editorial${getEditorialEthnicity(pathname) ? " ethnicity-editorial" : ""}${content.items.length > 1 ? " category-editorial-with-index" : ""}`} aria-label={categoryName}>
      <style>{ethnicityStyles}</style>
      {content.items.length > 1 ? (
        <SectionIndex items={content.items} title="Neste conteúdo" label={`Índice do conteúdo de ${categoryName}`} />
      ) : null}
      <div className="rich-text" dangerouslySetInnerHTML={{ __html: cleanHtml(content.html, undefined, { allowDetails: true }) }} />
    </section>
  );
}
