import Link from "next/link";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { PolicyLayout } from "@/components/policy-layout";
import { AnalyticsSettings } from "@/components/storefront-analytics";
import { createMetadata } from "@/lib/seo";

const title = "Política de Cookies";
export const metadata = createMetadata({ title, pathname: "/politica-de-cookies/", description: "Conheça e gerencie os cookies da vitrine e do checkout da Medicina Sagrada." });
const sections = [
  { id: "necessarios", label: "Cookies necessários" },
  { id: "medicao", label: "Medição e origem dos pedidos" },
  { id: "publicidade", label: "Publicidade" },
  { id: "preferencias", label: "Como alterar sua escolha" },
];

export default function CookiePolicy() {
  return <article className="container content-page editorial-page policy-page">
    <Breadcrumbs items={[{ label: "Início", href: "/" }, { label: title }]} />
    <PolicyLayout title={title} intro="Sua escolha vale para a vitrine e para o checkout da Medicina Sagrada neste navegador." note="Atualizada em 7 de dezembro de 2026." sections={sections}>
      <div className="policy-content">
        <section><h2 id="necessarios">Cookies necessários</h2>
          <p>Usamos cookies para manter sua sacola, reconhecer sua sessão de conta e encaminhar os itens para pagamento. Você pode comprar escolhendo apenas os necessários. A sacola da vitrine usa o cookie <code>ms_cart</code> por até 48 horas. O WooCommerce mantém a sessão da sacola no checkout.</p>
          <p>O cookie <code>ms_cookie_preferences</code> guarda suas escolhas por até 180 dias no navegador e as compartilha entre medicinasagrada.com.br e checkout.medicinasagrada.com.br.</p></section>
        <section><h2 id="medicao">Medição e origem dos pedidos</h2>
          <p>Com sua permissão, podemos medir a navegação com Google Analytics e registrar a página de entrada, o site de referência e os parâmetros de campanha. O WooCommerce e o PixelYourSite usam esses dados para mostrar como as visitas chegaram à loja.</p>
          <p>A vitrine usa o armazenamento local do navegador para relacionar a primeira visita e a mais recente por até 30 dias. Após 30 minutos de inatividade, começa uma nova visita. Ao concluir a compra, a origem pode ficar associada ao pedido.</p></section>
        <section><h2 id="publicidade">Publicidade</h2>
          <p>Com sua permissão, ferramentas de campanhas, como Google Ads, Meta e Mailchimp, podem usar identificadores do navegador e eventos de navegação ou compra para medir anúncios e alcançar públicos. Integrações que combinam publicidade e medição só são liberadas quando você permite as duas finalidades.</p>
          <p>O recebimento da newsletter tem uma escolha própria no formulário de inscrição.</p></section>
        <section><h2 id="preferencias">Como alterar sua escolha</h2>
          <p>Use o botão abaixo, ou “Preferências de cookies” no rodapé da vitrine e do checkout. Você pode recusar os opcionais e mudar de ideia a qualquer momento. A mudança vale para a coleta futura. Para apagar cookies de terceiros já gravados, use as configurações de privacidade do navegador.</p>
          <AnalyticsSettings />
          <p>Para solicitar informações sobre seus dados ou sobre pedidos já registrados, escreva para <a href="mailto:contato@medicinasagrada.com.br">contato@medicinasagrada.com.br</a>. Consulte também a <Link href="/politica-de-privacidade/">Política de Privacidade</Link>.</p></section>
      </div>
    </PolicyLayout>
  </article>;
}
