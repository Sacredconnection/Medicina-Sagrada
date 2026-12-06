# Conteúdo e assets

## Fontes

| Conteúdo | Fonte principal |
| --- | --- |
| Produtos, preços, estoque, variações | WooCommerce Store API |
| Páginas, posts, categorias e mídia | WordPress REST API |
| Home e seleções locais | app/page.tsx, lib/home-content.ts, componentes home-* |
| Navegação | components/header-navigation.tsx, Header e Footer |
| Guias e povos | lib/learn-content.ts |
| CTAs editoriais | lib/article-cta.ts |
| Ritual Finder | lib/rituals-data.ts, ritual-recommendation.ts, ritual-product-selection.ts |
| Cores/aliases de etnias | lib/ethnicity-colors.ts e PRODUCT.md |
| Intenções editoriais | lib/intencoes.ts, app/intencoes/ e atributos WooCommerce; ver [integração](INTENCOES-WOOCOMMERCE.md) |
| Banners de etnias | lib/ethnicity-banner-assets.ts e contrato local |

Parte da apresentação institucional é local, mesmo quando a rota depende de página CMS. Editar WordPress não altera todo texto da interface. O menu não é administrável pelo CMS nesta implementação.

## Atualização das fotos do catálogo em 6 de dezembro de 2026

O WooCommerce passou a usar fotos WebP em 78 produtos fora da linha de rapés. A conferência na loja pública cobriu 78 capas, 42 posições de galeria e 47 associações de variação. Os 148 arquivos do pacote correspondem a 147 mídias na biblioteca, pois dois produtos compartilham uma foto. O conteúdo de cada mídia publicada foi conferido com o arquivo enviado.

Para restaurar um produto, localize seu slug em `outputs/atualizacao-webp-2026-12-06/associacoes-anteriores.json`. O registro contém os IDs das mídias anteriores, a ordem das imagens e a foto de cada variação. Os originais continuam na biblioteca do WordPress e no backup local `outputs/fotos-do-catalogo-sem-rapes-2026-12-05.zip`.

## Limites editoriais

### Descrições longas de produtos

O campo **Descrição** do WooCommerce alimenta a seção de leitura. O arquivo `.env.local` da raiz configura essa origem. Com `PRODUCT_EDITORIAL_PREVIEW=1`, a vitrine lê o rascunho de cada produto em `content/produtos/editorial/<slug>.html`. Produtos novos que ainda não têm rascunho usam a descrição do catálogo. Com o valor `0`, a vitrine mostra a redação recebida do WooCommerce.

Cada descrição revisada começa com um título `h2` e um parágrafo de abertura junto à foto. Divida o restante em seções com títulos `h3`, usando `h4` para subdivisões e listas para itens de um kit ou características. Um texto curto pode ter apenas a abertura.

`npm run prepare:product-editorial` consulta a Store API configurada e gera `artifacts/editorial-produtos/descricoes-revisao.csv` com o ID e a proposta de descrição de cada produto que tem texto. A exportação usa os mesmos rascunhos, independentemente do modo de prévia. Para uma futura importação, confira o conteúdo bruto no editor do WooCommerce caso o produto use blocos ou shortcodes. [Importação de produtos existentes no WooCommerce](https://woocommerce.com/document/product-csv-importer-exporter/#update-existing-products)

Para escolher a foto da abertura, coloque o arquivo em `public/assets/produtos/editorial/` com o slug da URL. Para `/product/apurina-awiry/`, use `apurina-awiry.webp`. A vitrine também aceita `.jpg`, `.jpeg` e `.png`. A foto tem recorte quadrado e aparece ao lado da abertura no desktop e logo abaixo dela no celular. Para descrever o que a foto mostra, salve o texto alternativo em `apurina-awiry.txt` ao lado dela. Enquanto o arquivo estiver ausente, a vitrine usa a imagem de contexto de Aprenda quando há um único povo identificado pela categoria, ou uma foto da galeria do produto. Inclua os arquivos na próxima publicação da vitrine.

PRODUCT confirma origem autêntica de rapés/aplicadores e registra decisões abertas sobre atribuição por produto, fornecimento, apoio e requisitos legais/de saúde. Preserve nomes, português e textos aprovados. Não invente efeitos, produtor, quantidade de povos ou simbolismo cultural das cores. Caboclo é descrito como identidade regional ampla, não uma única nação indígena.

HTML passa por `lib/html.ts`, com sanitização e preparação de artigos e mídia/shortcodes conhecidos. Isso não garante reprodução completa de Elementor ou de qualquer plugin. Confira artigo renderizado ao alterar essas regras.

## Arquivos finais e contratos

[Contrato geral](../public/assets/README.md): somente finais em public/assets; editáveis PSD/AI/INDD/TIFF fora de public. Fotografias preferencialmente WebP sRGB, vetores SVG, nomes minúsculos com hífens e sem acentos. Preserve nomes canônicos. Não converter/renomear indiscriminadamente arquivos atuais de outros formatos.

| Superfície | Contrato |
| --- | --- |
| Marca | [Logo](../public/assets/logo/README.md) |
| Hero | [Banners](../public/assets/home/hero/README.md) |
| Categorias | [Imagens](../public/assets/home/categories/README.md) |
| Ritual Finder | [Matcher](../public/assets/home/matcher/README.md), [intenções](../public/assets/home/matcher/intro-intentions/README.md), [produtos](../public/assets/home/matcher/products/README.md) |
| Aplicadores | [Imagens](../public/assets/home/applicators/README.md), [fundos](../public/assets/home/applicators/background/README.md) |
| Kits | [Imagens](../public/assets/home/kits/README.md), [fundos](../public/assets/home/kits/background/README.md) |
| Incensos | [Fundos](../public/assets/home/incense/background/README.md) |
| Artesanato | [Imagens](../public/assets/home/crafts/README.md) |
| História | [Pilares](../public/assets/home/story/pillars/README.md) |
| Conexão ancestral | [Imagens](../public/assets/home/conexao-ancestral/README.md) |
| Newsletter | [Fundo transparente desktop](../public/assets/home/newsletter/background/README.md) |
| Etnias | [Cabeçalhos](../public/assets/ethnicity-headers/README.md) |
| Aprenda | [Contrato completo](../public/assets/aprenda/README.md) |
| Parceiros | [Marcas](../public/assets/partners/README.md) |
| PDFs | [Arquivos](../public/files/README.md), [catálogos](../public/files/catalogs/README.md), [guias](../public/files/guides/README.md), [legais](../public/files/legal/README.md) |

## Aprenda atual

Índice e três guias são locais. LearnImageSlot renderiza somente arquivos existentes no caminho canônico; ausência mantém espaço sem placeholder nem reaproveitamento automático de Haux. Produtos nessa superfície dependem da foto local por slug, mesmo com preço/link do catálogo.

Glossário usa cards estáticos com imagem, nome, resumo, contexto e link. Não há painel expansível. Grade: uma coluna abaixo de 640px, duas a partir de 640px e três a partir de 1024px. Borda, divisor e ação usam acento canônico; nome usa person-foreground preto/branco conforme PRODUCT.

Guias têm checklist antes dos passos; passos usam uma coluna no mobile e três a partir de 1024px. Declarações finais de aprenda.css prevalecem sobre regras anteriores. Primeiro Rapé tem recortes próprios nos passos 2/3.

[DESIGN local](../app/aprenda/DESIGN.md) revisado em 26/10/2026: cards estáticos, etiquetas de nome e guias compactos. README de assets mantém referências antigas de recorte de povos/passos. Dimensões ali são referência de produção; confira recorte atual no CSS e navegador.

## Caminhos de Aprenda

- Povos: public/assets/aprenda/povos/{slug}.webp.
- Passos: public/assets/aprenda/guias/{guia}/passo-01.webp até passo-03.webp.
- Produtos: public/assets/aprenda/produtos/{slug-real}.webp.
- Primeiro Rapé: banners/continue-aprendendo-foto.webp.
- Aplicadores: banners/escolher-aplicador-foto.webp.
- Preparar com cuidado: banners/preparar-com-cuidado-foto.webp.

Referência dos banners finais: 1600 × 1200 (4:3); passos 1200 × 800; produtos 900 × 900. Isso não afirma dimensões dos arquivos atuais. Foto de incensos é registrada no contrato como 1200 × 1200. Alinhe alt com a foto ao substituir.

## Substituir material

1. Localize superfície, caminho referenciado e README.
2. Exporte final no formato/perfil/proporção previstos, com nome exato.
3. Substitua, confira dimensões reais e alt.
4. Recarregue desenvolvimento e confira desktop/mobile e estados pertinentes.
5. Assets locais em produção exigem novo build/deploy.

A home centraliza caminhos em home-content.ts, mas também há referências nos componentes e CSS. Fallback visual da home não certifica estoque nem compra disponível; dados comerciais continuam vindo do WooCommerce.
