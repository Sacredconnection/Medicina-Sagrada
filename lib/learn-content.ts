export type LearnGuide = {
  slug: string;
  label: string;
  title: string;
  summary: string;
  introduction: string;
  sections: { title: string; body: string; alt: string }[];
  checklist: string[];
  collection: "rape" | "aplicadores" | "incensos";
  collectionTitle: string;
  collectionCopy: string;
};

export const learnGuides: LearnGuide[] = [
  {
    slug: "primeiro-rape", label: "Seu primeiro rapé", title: "Comece pela origem, escolha com consciência.",
    summary: "Entenda o que muda entre as preparações e o que observar antes de escolher.",
    introduction: "Rapé não é uma preparação única. Cada mistura tem seus ingredientes, características e uma relação com os povos que a preparam. Conhecer essa origem é o primeiro passo para uma escolha cuidadosa.",
    sections: [
      { title: "Conheça a origem", body: "Observe o povo, o lugar e os ingredientes associados à preparação. Mesmo dentro de uma mesma tradição, as misturas podem ser diferentes. Leia a história e a descrição de cada produto antes de escolher.", alt: "Preparação de rapé e ingredientes de origem vegetal" },
      { title: "Escolha com calma", body: "Não é preciso escolher muitas preparações de uma vez. Dedique tempo a entender os ingredientes e o contexto de cada uma. Uma descrição de maior intensidade não significa que um produto seja melhor para começar.", alt: "Rapé Huni Kuin Tradição da Medicina Sagrada" },
      { title: "Respeite seus limites", body: "Leia os ingredientes: algumas preparações contêm tabaco e nicotina. Este guia apresenta contexto cultural e não substitui orientação profissional sobre saúde nem acompanhamento por uma pessoa experiente. Em caso de dúvida, procure orientação antes de decidir.", alt: "Lua entre as árvores da floresta" },
    ],
    checklist: ["Origem e ingredientes identificados", "Descrição individual lida com atenção", "Dúvidas esclarecidas antes de escolher", "Um aplicador pessoal bem cuidado"],
    collection: "rape", collectionTitle: "Cada preparação, uma origem.", collectionCopy: "Leve esse cuidado para a sua escolha. Conheça os rapés disponíveis e compare a origem, os ingredientes e a descrição de cada preparação, no seu tempo.",
  },
  {
    slug: "escolher-aplicador", label: "Escolhendo um aplicador", title: "Kuripe ou tepi? Entenda a diferença.",
    summary: "Conheça as duas formas tradicionais de aplicador e os cuidados com cada peça.",
    introduction: "A escolha de um aplicador envolve mais do que sua aparência. A forma, o uso e os cuidados com a peça também importam. Kuripes e tepis foram feitos para situações diferentes.",
    sections: [
      { title: "Kuripe: uma peça de uso pessoal", body: "O kuripe é um aplicador compacto, geralmente em formato de V, tradicionalmente utilizado para autoaplicação. Observe o ângulo, o acabamento e as dimensões da peça. Diferentes materiais e formas fazem parte da diversidade desse artesanato.", alt: "Kuripe de madeira em um ambiente de floresta" },
      { title: "Tepi: uma prática compartilhada", body: "O tepi é um aplicador mais longo, utilizado por uma pessoa em outra. Essa prática envolve consentimento, confiança, experiência e comunicação cuidadosa. Ele tem uma função própria e não é simplesmente um kuripe maior.", alt: "Aplicador tepi de madeira com acabamento artesanal" },
      { title: "Cuide da sua peça", body: "Confira se as aberturas estão livres e se o acabamento é adequado. Siga as orientações de conservação do material, mantenha a peça seca e guarde-a em um local protegido. Trate o aplicador como um item pessoal e evite compartilhá-lo.", alt: "Detalhe do acabamento de um aplicador artesanal" },
    ],
    checklist: ["Função do aplicador compreendida", "Forma e dimensões conferidas", "Acabamento e aberturas observados", "Orientações de conservação consultadas"],
    collection: "aplicadores", collectionTitle: "Conheça os aplicadores.", collectionCopy: "Peças tradicionais com diferentes materiais, formas e acabamentos. Leia as características de cada uma.",
  },
  {
    slug: "preparar-com-cuidado", label: "Preparando com cuidado", title: "Um momento de atenção pode ser simples.",
    summary: "Prepare um espaço tranquilo e reúna apenas o que você conhece e faz sentido para você.",
    introduction: "Você não precisa de uma composição elaborada ou de muitos objetos. Atenção, privacidade e cuidado podem orientar um começo mais consciente. Conheça o contexto da prática e respeite o conhecimento de quem a transmite.",
    sections: [
      { title: "Abra espaço para a atenção", body: "Escolha um ambiente tranquilo, ventilado e sem pressa. Reduza as distrações e reserve tempo para compreender a prática. A preparação do espaço começa pelo cuidado com você e com as pessoas ao redor.", alt: "Espaço tranquilo e ventilado preparado com cuidado" },
      { title: "Reconheça sua intenção", body: "Uma intenção simples, como gratidão ou reflexão, pode ajudar a dar atenção ao momento. Ela não precisa prometer um resultado. Respeitar a origem de uma tradição também significa reconhecer que nem todo conhecimento pode ser resumido em um guia.", alt: "A lua vista entre as árvores da floresta" },
      { title: "Finalize com cuidado", body: "Guarde os objetos em segurança e siga as orientações de limpeza e conservação do seu aplicador. Reserve tempo para observar como você está. Se houver desconforto ou incerteza, interrompa a prática e procure orientação adequada.", alt: "Aplicador pessoal guardado com cuidado" },
    ],
    checklist: ["Contexto da prática compreendido", "Um espaço tranquilo e ventilado", "Objetos pessoais limpos e conservados", "Tempo para começar e finalizar sem pressa"],
    collection: "incensos", collectionTitle: "Prepare o ambiente com intenção.", collectionCopy: "Incensos e resinas podem acompanhar a preparação do seu espaço. Conheça os aromas e ingredientes de cada opção e siga as orientações de uso, mantendo o ambiente ventilado.",
  },
];

// Contexto adaptado do glossário de src/lib/content/learn.ts do Haux Haux.
// Não atribui efeitos, produtores ou relações comerciais a um povo.
export const learnPeople = [
  { name: "Apurinã", slug: "apurina", title: "Saberes ligados ao rio Purus", choosingTitle: "Território e plantas", choosingCopy: "Conheça as plantas descritas e sua relação com a origem informada no produto.", image: "rape-apurina", summary: "Um povo de língua Aruak, com comunidades ligadas à região do rio Purus.", body: "As comunidades Apurinã têm vínculos com territórios do Amazonas e do Acre. Seus conhecimentos e suas relações com as plantas têm características próprias. Ao explorar uma preparação, observe os ingredientes e a origem descritos individualmente." },
  { name: "Caboclo", slug: "caboclo", title: "Encontros que formam uma tradição", choosingTitle: "Quem prepara", choosingCopy: "Procure o nome de quem produz e o lugar de origem para compreender essa tradição regional.", image: "caboclo", summary: "Uma identidade regional formada por gerações de encontros culturais no Brasil.", body: "Caboclo não é o nome de uma única nação indígena. É uma identidade regional ampla, ligada a diferentes histórias e trocas culturais. Por isso, o nome de quem prepara, o lugar e os ingredientes ajudam a compreender cada produto." },
  { name: "Huni Kuin", slug: "huni-kuin", title: "Arte, plantas e conhecimento compartilhado", choosingTitle: "Diversidade de misturas", choosingCopy: "Compare as descrições: preparações Huni Kuin podem reunir ingredientes diferentes.", image: "huni-kuin", summary: "Um povo de língua Pano, com comunidades no Brasil e no Peru.", body: "Também historicamente conhecidos como Kaxinawá, os Huni Kuin mantêm uma diversidade de conhecimentos artísticos, cerimoniais e sobre as plantas. Uma origem compartilhada não torna todas as preparações iguais: leia a descrição de cada uma." },
  { name: "Katukina", slug: "katukina", title: "O nome Noke Ko'ĩ", choosingTitle: "Rapé Nisural", choosingCopy: "O nisural é a erva de aroma mentolado que dá nome a este rapé. A mistura também leva tabaco e cinzas de tsunu.", image: "katukina", summary: "Um nome historicamente associado a mais de um povo e comunidade indígena.", body: "Katukina é um nome usado ao longo da história para identificar diferentes povos. No Acre, algumas comunidades conhecidas por esse nome se apresentam como Noke Ko'ĩ, que significa “gente verdadeira”." },
  { name: "Kuntanawa", slug: "kuntanawa", title: "Às margens do rio Tejo", choosingTitle: "A flor de jarina", choosingCopy: "No rapé Jarina, a parte da planta que se usa é a flor. Ela compõe a mistura com tabaco e cinzas de tsunu.", image: "kuntanawa", summary: "Um povo do Acre com uma história de fortalecimento cultural e territorial.", body: "Os Kuntanawa vivem na região do rio Tejo, em Marechal Thaumaturgo, no Acre. Seu Milton e dona Mariana são duas das lideranças que reuniram o povo para retomar suas práticas culturais após a violência dos seringais." },
  { name: "Nukini", slug: "nukini", title: "Entre o rio Moa e a Serra do Divisor", choosingTitle: "Quem prepara o Rawni", choosingCopy: "Fátima Nukini, moradora de Recanto Verde, prepara o Rawni. O nome do rapé vem de uma das ervas da mistura.", image: "nukini", summary: "Um povo de língua Pano, ligado ao oeste do Acre, na região do alto Juruá.", body: "No oeste do Acre, famílias Nukini vivem ao longo do rio Moa e dos igarapés da região. Uma de suas aldeias, Recanto Verde, fica ao pé da Serra do Divisor." },
  { name: "Puyanawa", slug: "puyanawa", title: "A festa da mandioca", choosingTitle: "Folhas de pixuri", choosingCopy: "No rapé Pixuri, as folhas da planta se juntam ao tabaco e às cinzas de murici.", image: "puyanawa", summary: "Conheça as preparações identificadas com o nome Puyanawa.", body: "Em Mâncio Lima, no oeste do Acre, os Puyanawa celebram a mandioca com cantos e danças. Na língua do povo, mandioca é atsa, palavra que dá nome ao Festival Atsa Puyanawa." },
  { name: "Shanenawa", slug: "shanenawa", title: "O povo do pássaro azul", choosingTitle: "Rapé Caneleiro", choosingCopy: "O caneleiro é a árvore que fornece as cinzas para este rapé Shanenawa, preparado com tabaco de corda.", image: "shanenawa", summary: "Conheça as preparações identificadas com o nome Shanenawa.", body: "É assim que os Shanenawa traduzem o nome de seu povo. Na aldeia Paredão, às margens do rio Envira, em Feijó, a comunidade recebe visitantes com cantos, danças e pinturas corporais." },
  { name: "Shawãdawa", slug: "shawadawa", title: "Os Arara do alto Juruá", choosingTitle: "A erva rupusuti", choosingCopy: "O rapé Rupusuti leva a erva de mesmo nome, tabaco sabiá e cinzas de tsunu.", image: "shawadawa", summary: "Um povo do Acre com vínculos profundos com a região do alto Juruá.", body: "Shawãdawa é o nome que o povo Arara do alto Juruá usa para falar de si. As crianças aprendem cantos e histórias na língua shawã com os mais velhos." },
  { name: "Yawanawá", slug: "yawanawa", title: "As cores da pintura Yawanawá", choosingTitle: "Rapé Mulateiro", choosingCopy: "O mulateiro, árvore também conhecida como pau-mulato, fornece as cinzas que acompanham o tabaco de corda neste rapé.", image: "yawanawa", summary: "Um povo de língua Pano, ligado ao território indígena do rio Gregório, no Acre.", body: "Nas aldeias Yawanawá do rio Gregório, no Acre, a pintura corporal é uma das formas de expressão artística. O urucum dá o vermelho, e do jenipapo vem o preto." },
] as const;

export const getLearnGuide = (slug: string) => learnGuides.find((guide) => guide.slug === slug);
