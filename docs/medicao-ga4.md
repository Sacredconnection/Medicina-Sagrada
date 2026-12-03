# Medição da vitrine e do checkout

O Next.js lê os IDs públicos durante o build. As duas variáveis do exemplo de ambiente começam vazias. O visitante só vê as preferências e pode autorizar a medição quando há um contêiner habilitado para o domínio. A escolha pode ser revista no rodapé. O consentimento concedido na vitrine cobre apenas análise de navegação.

| Ambiente | Variável | Destino |
| --- | --- | --- |
| Domínio principal após a migração | `NEXT_PUBLIC_GTM_ID` | Contêiner comercial confirmado pela equipe, fluxo GA4 existente `G-RYVGBQNMZ5` |
| Preview cPanel, Vercel e testes locais | `NEXT_PUBLIC_PREVIEW_GTM_ID` | Contêiner de homologação com destino exclusivo em uma propriedade GA4 de testes |
| Checkout WooCommerce | Gerido no WordPress | Conferir a tag existente de checkout e compra |

## Configuração no Tag Manager

Na inspeção de 3 de dezembro de 2026, a pilha de chamadas do Chrome mostrou o contêiner `GTM-WQLD2FP` iniciando a carga do GA4 e do destino Ads `AW-10926255479` na home comercial. Na sacola do subdomínio de checkout, `GTM-5FMMXH5` iniciou a carga do mesmo GA4. O script do plugin WooCommerce de rastreamento de conversões também pediu a biblioteca do GA4 em ambos. Essas requisições identificam integrações carregadas. A contagem de eventos recebidos requer verificação separada.

Para todas as tags abaixo, mapeie também `page_title` à variável de camada de dados de mesmo nome. A vitrine fornece um título seguro, inclusive em páginas de busca.

1. Na conta que mantém o site, identifique `GTM-5FMMXH5` e `GTM-WQLD2FP`. Exporte a versão publicada para consulta. No Tag Assistant, abra uma ficha pública na loja atual e identifique o responsável pelo envio ao fluxo comercial e a tag do Google Ads. Registre qual contêiner a equipe vai manter e quais tags pertencem ao checkout.
2. Para testar com o Google, crie uma propriedade GA4 de homologação com fluxo Web e um contêiner Web de testes na conta existente. Configure nele somente o destino de homologação. Preencha a variável de preview e reconstrua o Next.js. Para testar localmente sem conta Google, veja o teste automatizado abaixo.
3. Crie variáveis da camada de dados para `page_location`, `page_referrer`, `campaign_source`, `campaign_medium` e `campaign_name`. Na Google tag do fluxo, defina `send_page_view=false` e use as variáveis de localização e referência fornecidas pela vitrine. Restrinja os acionadores ao hostname correspondente. Desabilite a medição automática por histórico e a coleta automática de formulários, pesquisas, cliques e dados fornecidos pelo usuário na homologação. Revise os efeitos sobre o checkout antes de qualquer alteração em um fluxo compartilhado.
4. Crie uma tag de evento GA4 chamada `{{Event}}` para o evento personalizado `page_view`. Mapeie os cinco parâmetros acima. Crie outra, também com nome `{{Event}}`, para a expressão ancorada `^(view_item|add_to_cart|remove_from_cart|view_cart)$`. Ative o envio de dados de comércio eletrônico pela camada de dados e mapeie os dois parâmetros de página. Use a localização normalizada da vitrine em todas as tags. Evite usar URL completa, título de busca, valores de campos e variáveis de clique como parâmetros.
5. No Preview do GTM, teste aceitar, recusar e revogar. No DebugView da propriedade de testes, confira uma visualização por navegação, identidade do produto, moeda e quantidade. Aumentar de uma para duas unidades envia uma unidade adicionada. Confira os componentes e descontos de um kit e o valor da sacola mista. Repita com uma resposta de erro do carrinho. Verifique as requisições de coleta e o ID de destino antes de publicar.
6. Para a migração, prepare a configuração em um workspace comercial e confira os acionadores existentes de GA4 e Ads. Restrinja os novos eventos ao domínio da vitrine. Na passagem para o checkout, confira o mesmo fluxo e o mesmo identificador de cliente e sessão no navegador com consentimento. Valide uma origem de campanha conhecida. Confira também o consentimento e a normalização das URLs de checkout no WordPress. A vitrine deixa `begin_checkout` e `purchase` para o WooCommerce. Na primeira venda legítima, confronte `transaction_id`, valor, moeda e número de eventos com o pedido.

## Teste local

Execute `npm test` para conferir o isolamento dos ambientes, a exclusão de URLs privadas e a matemática das sacolas. Para o teste de navegador, defina `NEXT_PUBLIC_PREVIEW_GTM_ID=GTM-LOCALQA` no processo e rode `npx playwright test storefront-analytics`. O teste intercepta o carregamento da tag no navegador e usa o WooCommerce simulado do repositório.

[Eventos de comércio eletrônico](https://developers.google.com/analytics/devguides/collection/ga4/ecommerce) · [Medição em aplicações de página única](https://developers.google.com/analytics/devguides/collection/ga4/single-page-applications)
