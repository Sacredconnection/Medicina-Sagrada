"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";

const stories = [
  // Instituto Socioambiental, Povos Indígenas no Brasil, verbete Apurinã; pesquisa na comunidade Santa Rita, Beruri.
  [
    "Uma árvore que ajuda\na dar forma ao barro",
    "Na comunidade Apurinã de Santa Rita, no médio Purus, as ceramistas usam a casca de uma árvore chamada caripé. Depois de queimada e peneirada, a casca vira um pó que elas misturam ao barro para evitar que as peças rachem.",
  ],
  // Iphan, certidão de registro do Kene Kuĩ, Livro de Registro dos Saberes, nº 15.
  [
    "O desenho começa\nno algodão",
    "Entre os Huni Kuin, o trabalho de tecer uma rede com os grafismos chamados kene kuĩ começa ainda no plantio do algodão. As mestras do desenho conhecem tanto o preparo do fio quanto a maneira de formar os desenhos na trama.",
  ],
  // Prefeitura de Mâncio Lima, cobertura do Festival Atsa Puyanawa.
  [
    "A mandioca\ndá nome à festa",
    "Em Mâncio Lima, no Acre, o povo Puyanawa dedica um festival à mandioca. O nome do encontro, Atsa, é a palavra para mandioca na língua do povo. Nas roças e casas de farinha da comunidade, essa raiz é alimento e também fonte de renda para as famílias.",
  ],
  // Instituto Socioambiental, Povos Indígenas no Brasil, verbete Nukini.
  [
    "Entre roças,\nlagos e igarapés",
    "No território Nukini, no vale do rio Môa, há um igarapé chamado Meia Dúzia. Ele é um dos lugares onde as famílias pescam. Nos roçados, também cultivam macaxeira, milho e inhame.",
  ],
  // Instituto Socioambiental, Povos Indígenas no Brasil, verbete Kuntanawa.
  [
    "A história do povo\ntambém se canta",
    "No alto rio Tejo, no Acre, os Kuntanawa compõem músicas que contam a história de seu povo. As palavras lembradas por dona Mariana, matriarca Kuntanawa, contribuíram para o trabalho de retomada da língua.",
  ],
  // Governo do Acre, registro da aldeia Morada Nova; Capes, pesquisas sobre língua e educação Shanenawa.
  [
    "Um pássaro\nno nome do povo",
    "Shanenawa significa “povo do pássaro azul”. Na língua desse povo, shane designa o pássaro e nawa quer dizer povo. Uma de suas aldeias é Morada Nova, junto ao rio Envira, no município acreano de Feijó.",
  ],
  // Secretaria Extraordinária dos Povos Indígenas do Acre, cobertura do Festival Kãda Shawã Kaya.
  [
    "O jabuti e a samaúma\nna brincadeira",
    "Na aldeia Foz do Nilo, no Acre, o povo Shawãdawa reuniu comunidades para o festival Kãda Shawã Kaya. Entre cantos e danças, houve brincadeiras ligadas a seres da floresta, entre eles o jabuti, o peixe-boi e uma árvore, a samaúma.",
  ],
  // Prefeitura de Cruzeiro do Sul, Festival Ancestral Vete Noke Koî, aldeia Satanawa.
  [
    "Uma festa pela\nhistória da terra",
    "Na aldeia Satanawa, o povo Noke Koî, também conhecido como Katukina, celebrou os 41 anos da demarcação de sua terra com o festival Vete Noke Koî. A programação reuniu uma feira de artesanato e brincadeiras tradicionais.",
  ],
  // Governo do Acre, Acre em Números, Festivais Indígenas; Plano Estadual de Cultura, p. 51.
  [
    "Um festival às margens\ndo Gregório",
    "Em 2002, o povo Yawanawá realizou um festival na aldeia Nova Esperança, na Terra Indígena do Rio Gregório. Naquela primeira edição, o encontro recebeu o nome de Festival de Água. Cantos, danças e brincadeiras fazem parte dessa história.",
  ],
  // ISA, Povos Indígenas no Brasil, Yawanawá.
  [
    "O povo\nda queixada",
    "Na língua dos Yawanawá, yawa quer dizer queixada e nawa, gente. A queixada anda em bandos pela floresta. Ao falar desse animal que dá nome ao povo, os Yawanawá do rio Gregório também falam da força de viver juntos.",
  ],
  // ISA, Povos Indígenas no Brasil, Apurinã.
  [
    "Uma canoa\nfeita de casca",
    "Entre os Apurinã do Purus, há uma canoa tradicional chamada aãta. Sua matéria-prima é a casca do jutaí. A palavra “casca” também é usada em português para se referir à própria embarcação.",
  ],
  // ISA, Povos Indígenas no Brasil, Apurinã.
  [
    "O brilho que vem\ndo jatobá",
    "Na cerâmica tradicional Apurinã, o acabamento pode vir de uma árvore. O breu do jatobá, uma resina, dá brilho à superfície do barro e deixa na peça tons que vão do amarelo ao vermelho.",
  ],
  // Funai, relatório de identificação e delimitação da TI Apurinã do Alto Rio Tupana.
  [
    "Os caminhos\nda castanha",
    "No rio Tupana, no Amazonas, famílias Apurinã percorrem igarapés para recolher os ouriços que guardam as castanhas. Uruçu, Bichaninho e Castanhal são alguns dos lugares de coleta identificados no levantamento de seu território.",
  ],
  // Iphan, Grafismos do povo Huni Kuĩ; projeto Kene: pinturas tradicionais Kaxinawá.
  [
    "Dois nomes\npara um desenho",
    "Nos grafismos dos Huni Kuin, o fundo também pode formar uma figura. Conforme o olhar acompanha um traço ou o espaço ao lado dele, outro desenho aparece. É uma das razões pelas quais um mesmo padrão pode ter mais de um nome.",
  ],
  // Iphan, registro do Kene Kuĩ (2025).
  [
    "Um desenho que\nmuda de material",
    "As mestras Huni Kuin trabalham com os grafismos kene kuĩ em materiais muito diferentes. O desenho pode tomar forma nas contas de uma peça de miçangas, no trançado de um cesto ou na pintura sobre a pele.",
  ],
  // Iphan, projeto Kene: pinturas tradicionais Kaxinawá.
  [
    "Gente\nverdadeira",
    "Huni Kuin é o nome que o próprio povo usa e que se traduz como “gente verdadeira”. No Brasil, suas comunidades vivem em vários rios da Amazônia ocidental, entre eles o Jordão, o Tarauacá e o Purus.",
  ],
  // Acre em Números 2017, Festivais Indígenas.
  [
    "Um festival\nem Lago Lindo",
    "A aldeia Lago Lindo, na Terra Indígena Seringal Independência, é um dos lugares de encontro dos Huni Kuin na fronteira do Acre com o Peru. É ali que o povo realiza o festival Xinã Bena.",
  ],
  // ISA, Povos Indígenas no Brasil, Huni Kuin, seção Katxanawá.
  [
    "A paxiúba\nno centro da dança",
    "Em uma das formas de celebrar o Katxanawá, os Huni Kuin dançam ao redor de um tronco oco de paxiúba. Os cantos pedem uma colheita farta, e a celebração inclui a partilha de peixe e de caça.",
  ],
  // ISA, Povos Indígenas no Brasil, Kuntanawa, seção Nome.
  [
    "O fruto no nome\nKuntanawa",
    "Uma tradução registrada para Kuntanawa é “povo do cocão”. Nessa interpretação, kunta é o nome do fruto de uma palmeira. É uma das pistas que a língua guarda sobre as plantas conhecidas pelo povo do alto rio Tejo.",
  ],
  // Plano Estadual de Cultura do Acre; Governo do Acre, IX Festival Noke Kui na Terra Indígena Campinas.
  [
    "Duas plantas\nna pintura corporal",
    "No festival do povo Noke Koî, também conhecido como Katukina, na Terra Indígena Campinas, as pinturas corporais usam tanto urucum quanto jenipapo. São duas plantas da floresta que fornecem tintas diferentes para desenhar sobre a pele.",
  ],
  // Governo do Acre, produção artesanal Nukini; ISA, Povos Indígenas no Brasil, Nukini.
  [
    "O povo\nda onça",
    "No vale do rio Môa, os Nukini também são conhecidos como Povo da Onça. Entre os trabalhos artesanais de suas comunidades estão objetos de uso diário, como cestos e potes de barro, e adornos como brincos, colares e pulseiras.",
  ],
  // Prefeitura de Mâncio Lima, Festival Atsa Puyanawa, circuitos Ewete Pindu e Karikari Iãta.
  [
    "Uma prova de armar\ne desarmar a rede",
    "No Festival Atsa dos Puyanawa, um dos circuitos recebe o nome Ewete Pindu, ou Ninho do Beija-flor. Entre as provas estão armar e desarmar uma rede, raspar macaxeira e andar de canoa.",
  ],
  // Prefeitura de Mâncio Lima, Festival Atsa Puyanawa, circuito Karikari Iãta.
  [
    "Da pontaria\nà corrida do sapo",
    "Em Mâncio Lima, os Puyanawa reuniram arco e flecha, arremesso de lança e corrida de toras no circuito Karikari Iãta. A programação incluiu ainda a corrida do sapo, chamado puya na língua do povo.",
  ],
  // Governo do Acre, abertura do Festival Atsa, relato do cacique Joel Puyanawa.
  [
    "A roça contada\nem cantos",
    "Na abertura do Festival Atsa, o cacique Joel Puyanawa explicou o que o público via nas apresentações: as danças e os cantos acompanhavam as fases da mandioca, do plantio à colheita e ao preparo dos alimentos.",
  ],
  // Governo do Acre, abertura do Festival Atsa, relato do cacique Joel Puyanawa.
  [
    "A farinha que\nchega à cidade",
    "As casas de farinha da Terra Indígena Puyanawa abastecem também parte de Mâncio Lima, no Acre. Quem contou essa ligação entre as roças da comunidade e a mesa da cidade foi o cacique Joel Puyanawa durante o Festival Atsa.",
  ],
  // Sepi/AC, Dia dos Povos Originários no Juruá, depoimento de Carol Puyanawa.
  [
    "A mandioca também\nvira bebida",
    "Nas celebrações dos Puyanawa, a mandioca aparece também na forma de caiçuma, bebida feita pela fermentação da raiz. Ao contar como a comunidade festeja, Carol Puyanawa lembra os cantos, as danças, a pintura e a caiçuma partilhada.",
  ],
  // Plano Estadual de Cultura do Acre, Festival Shanenawa; Secom/AC, junho de 2018.
  [
    "Artesanato novo\nem Morada Nova",
    "A aldeia Morada Nova, em Feijó, recebe o Festival Shanenawa. Além das danças e dos cantos, uma edição do encontro serviu de ocasião para os artesãos apresentarem novas peças que passariam a comercializar.",
  ],
  // ISA, Povos Indígenas no Brasil, Arara Shawãdawa; Sepi/AC, Festival Kãda Shawã Kaya.
  [
    "As aldeias\ndo povo Arara",
    "No Acre, o povo Shawãdawa também é conhecido como Arara. No território desse povo há aldeias ligadas ao Riozinho Cruzeiro do Vale e aos igarapés Nilo e Grande. Uma delas, Foz do Nilo, leva no nome o lugar onde as águas se encontram.",
  ],
  // ISA, Povos Indígenas no Brasil, Yawanawá e Huni Kuin.
  [
    "Uma família\nde línguas",
    "Os Yawanawá e os Huni Kuin falam línguas diferentes que pertencem à mesma família linguística, a Pano. Por isso o nome Pano aparece quando se fala de vários povos do Acre, cada qual com sua própria língua.",
  ],
  // Costumes e Tradições do Povo Yawanawá, capítulo sobre pintura corporal.
  [
    "Desenhos com\nnome de bicho",
    "No livro em que registram seus costumes, os Yawanawá dão exemplos de nomes de pinturas corporais. Entre eles estão a escama do tambuatá, um peixe, e a cabeça da sucuri. São nomes que ajudam a reconhecer os desenhos.",
  ],
  // Costumes e Tradições do Povo Yawanawá, capítulo sobre pintura corporal.
  [
    "Quando um sonho\nvira desenho",
    "Ao contar como surgem os desenhos de suas pinturas corporais, os Yawanawá mencionam a inspiração que vem dos sonhos. Esse relato faz parte de um livro em que o próprio povo registra e explica seus costumes.",
  ],
  // Lígia Platero, tese de doutorado, UFRJ, 2018; depoimentos de Hushahu e Putani no acervo do ISA.
  [
    "Duas irmãs na\nhistória Yawanawá",
    "Hushahu e sua irmã Putani abriram caminho para mulheres na liderança espiritual Yawanawá. As duas se tornaram pajés, e suas trajetórias fazem parte da história das comunidades do rio Gregório, no Acre.",
  ],
  // Acre em Números 2017, Festivais Indígenas.
  [
    "Um encontro entre\naldeias do Gregório",
    "Na aldeia Mutum, o Festival Mariri já reuniu participantes de cinco aldeias Yawanawá do rio Gregório. O rio que dá nome à terra indígena também liga as comunidades que se encontram para a celebração.",
  ],
  // Textos fornecidos pela equipe Medicina Sagrada.
  [
    "O povo\nda pupunha",
    "Na língua Aruak, o nome Apurinã está historicamente ligado à palmeira pupunha, um dos alimentos mais importantes da região do Rio Purus. Suas aldeias celebram a safra desse fruto com festas comunitárias, músicas tradicionais e muita partilha.",
  ],
  [
    "A medicina dos olhos\nda floresta",
    "Extraída da raiz de um arbusto típico da Amazônia, a Sananga é tradicionalmente utilizada por etnias como os Huni Kuin, Yawanawá e Katukina. Antes das caçadas na mata fechada, os caçadores aplicam o colírio natural para aguçar a visão, aumentar o foco e afastar a preguiça.",
  ],
  [
    "O rapé sem tabaco\ndos antigos",
    "Além das receitas tradicionais com tabaco de corda, povos como os Kuntanawa e Nukini preparam misturas aromáticas feitas exclusivamente com cinzas de árvores sagradas e ervas medicinais trituradas, como o cumaru, a canela-de-velho e o mulateiro.",
  ],
  [
    "O nome que\nvem do céu",
    "Entre os Huni Kuin, o festival Txai ou os encontros noturnos celebram a conexão com as estrelas e as constelações amazônicas. Os mais velhos ensinam aos jovens a ler o calendário das chuvas e das colheitas observando o movimento dos astros no céu da floresta.",
  ],
  [
    "A dança\ndo gavião-real",
    "Nas festividades do povo Shanenawa, em Feijó, uma das apresentações mais simbólicas imita o voo majestoso do gavião-real. Os dançarinos abrem os braços cobertos por adornos e giram ao som dos tambores, celebrando a liberdade e a vigilância sobre o território.",
  ],
  [
    "O caminho\nda jiboia sagrada",
    "Na espiritualidade dos povos Huni Kuin e Yawanawá, a jiboia é considerada a guardiã dos rios e das visões da floresta. Seus padrões de escamas inspiram os desenhos mais complexos do Kenê, presentes nas pinturas faciais e nos tecidos feitos à mão.",
  ],
  [
    "As canoas\ndos rios caboclos",
    "Nos igarapés e paranás da Amazônia, os artesãos caboclos esculpem canoas a remo em madeira de itaúba usando apenas enxó e fogo controlado. Essas embarcações silenciosas permitem navegar entre os igapós alagados sem assustar os peixes e os animais da mata.",
  ],
  [
    "A festa do povo\nda onça",
    "Na Terra Indígena Nukini, encravada aos pés da Serra do Divisor, os encontros culturais reúnem famílias inteiras para dançar ao som de flautas de bambu e celebrar o fortalecimento da língua materna entre as crianças da escola da aldeia.",
  ],
  [
    "O trançado\ndos paneiros de cipó",
    "Para transportar mandioca, frutas e castanhas pelos varadouros da mata, os povos Katukina e Puyanawa tecem paneiros resistentes com cipó-titica. O formato cônico se ajusta perfeitamente às costas, sustentado por uma tira feita da entrecasca da envira.",
  ],
  [
    "O festival da\naldeia Kuntanawa",
    "Às margens do Rio Tejo, no Alto Juruá, o povo Kuntanawa realiza celebrações anuais marcadas pelo som vibrante dos tambores e pelas pinturas de urucum. O encontro reafirma o orgulho de um povo que reconstruiu sua história e recuperou seu território ancestral.",
  ],
  [
    "A força do\ntabaco de corda",
    "Nas aldeias Yawanawá e Shawãdawa, o cultivo do tabaco destinado ao preparo do rapé segue regras rigorosas de cuidado. As folhas são colhidas no tempo certo, enroladas em cordas apertadas e curadas na sombra para preservar sua potência e aroma puro.",
  ],
  [
    "O som do\ntambor de pele",
    "Entre os Apurinã e os povos do Vale do Juruá, os tambores tradicionais são confeccionados com troncos ocos de árvores leves e pele de animais da caça esticada com cipós. Sua batida grave ecoa por quilômetros na floresta, anunciando a chegada de visitantes.",
  ],
  [
    "A culinária\nda banana pacova",
    "Nas aldeias Puyanawa, em Mâncio Lima, a banana pacova madura é assada na brasa ou cozida e amassada para preparar o tradicional mingau de banana. O prato é servido quente nas manhãs frias de friagem amazônica durante os mutirões comunitários.",
  ],
  [
    "O saber das ervas\nde banho caboclas",
    "Nas comunidades ribeirinhas caboclas, os banhos de cheiro preparados com patchouli, priprioca, catinga-de-mulata e manjericão são usados para renovar as energias e atrair boas colheitas. As receitas são passadas de mãe para filha ao longo das gerações.",
  ],
  [
    "O jogo da peteca\nde palha",
    "Durante as tardes de festa nas aldeias Shawãdawa e Noke Koî, crianças e adultos formam grandes rodas para brincar com petecas feitas de palha de milho trançada e penas de aves. A brincadeira exige agilidade e promove a integração entre todas as idades.",
  ],
  [
    "A arquitetura\ndas casas suspensas",
    "Para se proteger da umidade do solo e das cheias sazonais dos rios amazônicos, tanto os povos Apurinã quanto os moradores caboclos constroem suas casas sobre esteios de madeira de lei, garantindo ventilação natural e segurança durante todo o ano.",
  ],
  [
    "O ritual do\nbatismo tradicional",
    "Entre os Huni Kuin, a cerimônia de atribuição do nome tradicional é um momento sagrado conduzido pelos anciãos. Ao receber o nome de um ancestral, a criança passa a carregar sua história, suas virtudes e seu vínculo eterno com o clã.",
  ],
  [
    "A colheita\ndo cipó-titica",
    "Os artesãos Nukini e Katukina entram na floresta para coletar o cipó-titica sem cortar a planta-mãe, puxando apenas os fios maduros que descem das copas das árvores. Esse manejo garante que o cipó continue brotando para as futuras gerações.",
  ],
  [
    "O canto de cura\ndos pajés",
    "Na tradição Yawanawá, os cantos de cura são entoados em voz baixa e concentrada junto ao paciente, invocando a força das plantas, dos pássaros e dos encantados da floresta para restaurar o equilíbrio do corpo e do espírito.",
  ],
  [
    "O preparo\nda farinha d'água",
    "Nas casas de farinha das aldeias Puyanawa e das comunidades caboclas, a mandioca passa dias submersa na água do igarapé antes de ser ralada e torrada. Esse processo tradicional produz a farinha d'água de grãos crocantes e sabor marcante.",
  ],
  [
    "A pintura facial\ndos guerreiros",
    "Nos festivais culturais do povo Shawãdawa, os homens pintam o rosto com traços firmes de jenipapo que remetem às asas da arara vermelha e aos rastros da onça, expressando coragem e prontidão para defender a floresta.",
  ],
  [
    "A flauta de osso\ne bambu",
    "Os músicos do povo Apurinã confeccionam flautas tradicionais utilizando bambu taboca encontrado nas margens do Rio Purus. As melodias suaves imitam o canto dos pássaros ao entardecer e acompanham as rodas de conversa na aldeia.",
  ],
  [
    "O cuidado com os\nmeliponários nativos",
    "Muitas famílias Huni Kuin, Shanenawa e caboclas criam abelhas nativas sem ferrão, como a jandaíra e a uruçu, em caixas de madeira junto às casas. O mel silvestre é valorizado tanto como alimento nutritivo quanto como remédio natural para a garganta.",
  ],
  [
    "A festa do povo\nda arara",
    "Na aldeia Foz do Nilo, o povo Shawãdawa celebra anualmente o festival Kãda Shawã Kaya, reunindo parentes de diversas regiões do Acre para compartilhar cantos antigos, comidas feitas na folha de bananeira e histórias da ancestralidade.",
  ],
  [
    "O uso da cinza\nde tsunu",
    "Entre os mestres raizeiros dos povos Yawanawá, Katukina e Huni Kuin, a casca da árvore tsunu é queimada lentamente até virar um pó fino e claro. Essa cinza alcalina é a base clássica utilizada para despertar as propriedades aromáticas e espirituais do rapé.",
  ],
  [
    "Os remos esculpidos\nem itaúba",
    "Para navegar contra a correnteza dos rios Juruá e Gregório, os indígenas esculpem remos leves e resistentes em madeira de itaúba ou cedro, frequentemente decorados com grafismos geométricos gravados na pá.",
  ],
  [
    "A tradição do mingau\nde milho roxo",
    "O milho roxo crioulo, cultivado há séculos nos roçados Huni Kuin e Kuntanawa, é colhido ainda verde para o preparo de mingaus e bolos assados na brasa, preservando uma variedade agrícola rara da biodiversidade amazônica.",
  ],
  [
    "O diálogo com\nos animais na mata",
    "Os caçadores Nukini e Katukina dominam a arte de imitar com perfeição o pio das aves e o chamado de animais como a paca e o macaco-prego. Essa habilidade permite observar a fauna de perto e compreender a movimentação da floresta.",
  ],
  [
    "A roda de histórias\nao pé da fogueira",
    "Nas noites estreladas das aldeias Shanenawa, os mais velhos sentam-se ao redor do fogo para contar aos jovens como o povo do pássaro azul atravessou os tempos difíceis e manteve sua alegria e sua língua vivas.",
  ],
  [
    "O óleo de andiroba\ne copaíba",
    "Os extrativistas caboclos e indígenas Apurinã coletam as sementes caídas da andiroba e extraem a seiva dourada da copaíba sem derrubar a árvore. Esses óleos medicinais são indispensáveis nas aldeias para tratar inflamações, ferimentos e picadas de insetos.",
  ],
  [
    "O festival da\nunião Huni Kuin",
    "Na região do Rio Jordão, no Acre, diversas aldeias Huni Kuin se alternam na realização de grandes festivais culturais. Os encontros fortalecem a aliança entre as comunidades e apresentam ao mundo a riqueza dos cantos e do Kenê.",
  ],
  [
    "As esteiras de palha\nde jarina",
    "Tecidas pelas mãos habilidosas das mulheres Puyanawa e Katukina, as esteiras feitas com as folhas da palmeira jarina servem para forrar o chão das casas, secar sementes ao sol e acomodar os convidados durante as festas.",
  ],
  [
    "O respeito ao silêncio\nantes do ritual",
    "Antes das cerimônias espirituais entre os povos Yawanawá e Huni Kuin, a aldeia mergulha em um período de quietude e preparo. Cada participante limpa seus pensamentos e organiza seus adornos em silêncio, honrando o momento sagrado.",
  ],
  [
    "A pescaria de zagaia\nà noite",
    "Nos lagos calmos da Amazônia, pescadores caboclos e Apurinã utilizam a zagaia — uma lança de ponta metálica bifurcada — iluminando a superfície da água para capturar peixes como o tucunaré e o surubim com precisão milenar.",
  ],
  [
    "O significado das\ntiaras de miçangas",
    "As tiaras usadas na testa pelos jovens Yawanawá e Shanenawa durante os festivais não são apenas acessórios. Os desenhos geométricos coloridos identificam a etnia, a aldeia de origem e a conexão espiritual de quem as veste.",
  ],
  [
    "A bebida\nde buriti maduro",
    "Quando os cachos de buriti amadurecem nos igapós, as famílias Nukini e Shawãdawa preparam o vinho de buriti, amassando a polpa alaranjada em água morna. A bebida é rica em vitaminas e celebra a abundância das palmeiras amazônicas.",
  ],
  [
    "Os guardiões da\nSerra do Divisor",
    "Vivendo em uma das áreas de maior biodiversidade do planeta, o povo Nukini atua diretamente na proteção das nascentes e da fauna da Serra do Divisor, unindo o patrulhamento territorial à transmissão de seus saberes ecológicos.",
  ],
  [
    "A cinza de murici\nna medicina tradicional",
    "Preparada a partir da casca da árvore murici, essa cinza escura e aromática é muito apreciada pelos povos Katukina e Kuntanawa na composição de medicinas tradicionais voltadas para o aterramento, a calma e a clareza mental.",
  ],
  [
    "O canto da chegada\ndos visitantes",
    "Quando uma comitiva de parentes chega de barco a uma aldeia Yawanawá ou Huni Kuin, os anfitriões os recebem na barranca do rio com cantos de boas-vindas e pintura facial de urucum, celebrando o reencontro com alegria.",
  ],
  [
    "A cestaria fina\nde arumã",
    "Entre os Apurinã e comunidades caboclas do Amazonas, as talas da planta arumã são tingidas com pigmentos naturais para tecer tipitis — cilindros flexíveis usados para espremer a massa da mandioca ralada — e peneiras de trama perfeita.",
  ],
  [
    "O festival da\njuventude Puyanawa",
    "Em Mâncio Lima, os jovens Puyanawa lideram apresentações de danças tradicionais e oficinas de pintura corporal, mostrando como as novas gerações assumem o protagonismo na preservação da cultura de seus antepassados.",
  ],
  [
    "A sabedoria do\ncalendário das chuvas",
    "Para os povos do Acre e do Amazonas, o ano não se divide em quatro estações, mas no \"verão\" da seca e no \"inverno\" das chuvas. Cada período determina o tempo certo de abrir o roçado, plantar, pescar nos lagos ou coletar frutos na mata.",
  ],
  [
    "Os colares de dentes\nde queixada",
    "Entre os Yawanawá, cujo nome homenageia esse animal, os colares confeccionados com dentes de queixada polidos simbolizam força, coragem e a proteção coletiva do bando que caminha unido pela floresta.",
  ],
  [
    "A defumação com\ncascas aromáticas",
    "Nas casas caboclas e indígenas da Amazônia, queimar cascas secas de cumaru, breu-branco e estoraque ao entardecer perfuma o ambiente, espanta os mosquitos e traz uma sensação de acolhimento e paz para toda a família.",
  ],
  [
    "O encontro das\nlideranças no Juruá",
    "Periodicamente, caciques e pajés dos povos Katukina, Shawãdawa, Nukini e Kuntanawa reúnem-se para discutir a proteção de suas terras, fortalecer as escolas indígenas e planejar os calendários anuais de festivais culturais.",
  ],
  [
    "A arte de fazer\nfogo com madeira",
    "Embora hoje utilizem fósforos e isqueiros, os anciãos Huni Kuin e Apurinã ainda demonstram aos jovens a técnica ancestral de produzir fogo girando rapidamente uma haste de madeira seca sobre outra, mantendo viva a memória dos antigos.",
  ],
  [
    "O caldo de peixe\ncom pimenta nativa",
    "Nas festas comunitárias Shanenawa e Puyanawa, o caldo de peixe fresco temperado com pimenta murupi ou pimenta-de-cheiro e acompanhado de beiju quente é servido em cuias para aquecer e nutrir todos os participantes.",
  ],
  [
    "A preservação dos cantos\nem língua materna",
    "Mesmo quando recebem visitantes de fora do Brasil, os povos Yawanawá, Huni Kuin e Katukina conduzem suas cerimônias e festivais integralmente em suas línguas originárias, mantendo intacta a vibração sonora de suas preces.",
  ],
  [
    "O vínculo sagrado\ncom os igarapés",
    "Para cada etnia da Amazônia, os pequenos igarapés que cortam as aldeias são espaços de encontro, banho diário, aprendizado das crianças e renovação espiritual, onde a água corrente leva embora o cansaço do dia.",
  ],
  [
    "A aliança pela\nfloresta em pé",
    "Unidos pelo respeito à natureza e às medicinas da mata, os povos Apurinã, Huni Kuin, Katukina, Kuntanawa, Nukini, Puyanawa, Shanenawa, Shawãdawa, Yawanawá e os caboclos amazônicos mostram todos os dias que cuidar da cultura é cuidar da própria vida da Amazônia.",
  ],
] as const;

const excludedPages = new Set([
  "/atacado",
  "/atendimento",
  "/politica-de-privacidade",
  "/sobre-nos",
  "/refund_returns",
]);

const storyTitles = stories.map(([title]) => title.replace("\n", " "));

export function AmazonCuriosity() {
  const pathname = usePathname();
  const storyPage = excludedPages.has(pathname.replace(/\/$/, "")) ? null : pathname;
  const [index, setIndex] = useState(0);
  const seenTitles = useRef<string[]>([]);

  useEffect(() => {
    if (storyPage === null) return;
    const frame = requestAnimationFrame(() => {
      const storageKey = "medicina-sagrada:curiosidades-vistas";
      let seen = seenTitles.current;
      try {
        const stored: unknown = JSON.parse(sessionStorage.getItem(storageKey) ?? "null");
        if (Array.isArray(stored) && stored.every(title => typeof title === "string")) seen = stored;
      } catch { /* Keep the in-memory cycle when storage is unavailable. */ }

      const indices = stories.map((_, i) => i);
      let available = indices.filter(i => !seen.includes(storyTitles[i]));
      if (!available.length) {
        const previous = seen.at(-1);
        available = indices.filter(i => storyTitles[i] !== previous);
        seen = [];
      }
      const next = available[Math.floor(Math.random() * available.length)] ?? 0;
      seenTitles.current = [...seen, storyTitles[next]];
      try {
        sessionStorage.setItem(storageKey, JSON.stringify(seenTitles.current));
      } catch { /* Navigation still rotates stories in memory. */ }
      setIndex(next);
    });
    return () => cancelAnimationFrame(frame);
  }, [storyPage]);

  if (storyPage === null) return null;
  const [title, story] = stories[index];
  return (
    <aside className="amazon-curiosity" aria-label="Curiosidades da Amazônia indígena">
      <div className="amazon-curiosity-inner">
        <div className="amazon-curiosity-heading">
          <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 23c0-3.7-4-4.8-4-10a8 8 0 1 1 16 0c0 5.2-4 6.3-4 10zM12.5 26h7M14 29h4M16 23v-7l-3-3m3 3 3-3M16 1v1M3 12h2m22 0h2M5 4l2 2m18 0 2-2" />
          </svg>
          <h2>{title}</h2>
        </div>
        <div>
          <p>{story}</p>
          <Link className="amazon-curiosity-link" href="/blog/">
            Leia mais histórias no blog
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 12h15m-6-6 6 6-6 6" />
            </svg>
          </Link>
        </div>
      </div>
    </aside>
  );
}
