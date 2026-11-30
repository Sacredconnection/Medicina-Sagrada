import { Breadcrumbs } from "@/components/breadcrumbs";
import { ContactPage } from "@/components/contact-page";
import { JsonLd } from "@/components/json-ld";
import { breadcrumbSchema, createMetadata, editorialSchema } from "@/lib/seo";

const pathname = "/atendimento/";
const title = "Atendimento";
const description = "Consulte os canais de atendimento da Medicina Sagrada.";
export const metadata = createMetadata({ title, pathname, description });

export default function AtendimentoPage() {
  return (
    <article className="container content-page editorial-page contact-page">
      <Breadcrumbs items={[{ label: "Início", href: "/" }, { label: title }]} />
      <ContactPage />
      <JsonLd data={[
        editorialSchema({ type: "WebPage", pathname, headline: title, description }),
        breadcrumbSchema([{ name: "Início", pathname: "/" }, { name: title, pathname }]),
      ]} />
    </article>
  );
}
