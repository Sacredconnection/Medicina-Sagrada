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
  [
    "A força da cinza\nde mulateiro",
    "Entre os povos Huni Kuin, Katukina e Yawanawá, a árvore mulateiro — conhecida como a árvore da juventude por trocar de casca todos os anos — fornece uma cinza muito apreciada para o preparo de medicinas tradicionais voltadas à renovação e vitalidade.",
  ],
  [
    "O festival\nda cultura Apurinã",
    "Nas aldeias às margens do Rio Purus, o povo Apurinã realiza encontros culturais marcados pelo toque das flautas de taboca, apresentações de danças circulares e a partilha de pratos típicos feitos com peixe fresco, pupunha e farinha d'água.",
  ],
  [
    "O preparo\nda sananga fresca",
    "A extração do líquido da raiz da sananga pelos mestres raizeiros Katukina e Huni Kuin exige conhecimento preciso do tempo da lua e da idade do arbusto. O sumo leitoso é coado em fibras finas para garantir pureza e eficácia na limpeza visual e energética.",
  ],
  [
    "A resistência\nda língua Kuntanawa",
    "Após décadas de dispersão no período da borracha, o povo Kuntanawa iniciou um intenso movimento de revitalização linguística no Alto Juruá, resgatando palavras antigas com os anciãos e ensinando cantos tradicionais às crianças nas escolas das aldeias.",
  ],
  [
    "O saber caboclo\ndas garrafadas",
    "Nas comunidades caboclas da Amazônia, as garrafadas são preparadas pela maceração de raízes, cascas e sementes nativas em água ou destilados artesanais. Cada fórmula guarda segredos familiares transmitidos oralmente para fortalecer o organismo.",
  ],
  [
    "O simbolismo\nda borboleta no Kenê",
    "Nos grafismos geométricos do povo Huni Kuin, o padrão conhecido como txana ou o desenho das asas da borboleta representa a leveza, a transformação espiritual e a conexão com os espíritos alegres da floresta.",
  ],
  [
    "A festa do peixe\nno Rio Gregório",
    "Durante a época da vazante, quando os cardumes sobem os rios, famílias Yawanawá e Katukina reúnem-se nas praias de areia para celebrar a fartura da pesca, assando peixes na brasa e entoando cantos de agradecimento às águas.",
  ],
  [
    "Os guardiões\ndas nascentes do Juruá",
    "Habitantando regiões estratégicas do Vale do Juruá, os povos Nukini, Shawãdawa e Puyanawa protegem dezenas de nascentes e igarapés que alimentam os grandes rios da Amazônia, garantindo água limpa e biodiversidade preservada.",
  ],
  [
    "A dança do jabuti\nentre os Shawãdawa",
    "Nas celebrações da aldeia Foz do Nilo, a dança do jabuti traz humor e sabedoria para a roda. Os participantes imitam os passos lentos e firmes desse animal, lembrando que a paciência e a persistência superam qualquer obstáculo na mata.",
  ],
  [
    "O uso ritual\ndo cachimbo caboclo",
    "Entre os mestres curadores caboclos da Amazônia, o cachimbo esculpido em madeira de lei ou barro é usado para soprar fumaça aromática de tabaco e ervas secas, limpando o ambiente e guiando as rezas de cura.",
  ],
  [
    "O canto da chuva\ndos Shanenawa",
    "Em Feijó, no Acre, o povo Shanenawa preserva cantos específicos dedicados às chuvas que chegam após o verão amazônico. As melodias agradecem pela água que refresca a terra, enche os igarapés e faz brotar os roçados.",
  ],
  [
    "A cinza de paricá\nna tradição amazônica",
    "Utilizada em preparos tradicionais de povos como os Apurinã e comunidades ribeirinhas, a cinza obtida das vagens e cascas da árvore paricá carrega a força ancestral das grandes árvores da floresta tropical.",
  ],
  [
    "O trançado\ndas redes de algodão",
    "As mulheres Huni Kuin e Yawanawá dominam a arte do tear manual para confeccionar redes de dormir resistentes e macias. Tingidas com pigmentos naturais de cascas e folhas, essas peças acompanham a vida da família por gerações.",
  ],
  [
    "A hospitalidade\nnas aldeias Puyanawa",
    "Em Mâncio Lima, a chegada de visitantes às aldeias Puyanawa é sempre marcada pela partilha imediata do caiçuma fresco servido em cuias e pela apresentação das histórias de conquista e demarcação do território.",
  ],
  [
    "O segredo da folha\nde chacrona",
    "Cultivada com cuidado nos quintais agroflorestais dos povos Yawanawá, Huni Kuin e Katukina, a folha de chacrona deve ser colhida em horários específicos do dia para preservar sua energia e luz no preparo das medicinas sagradas.",
  ],
  [
    "O som do búzio\ne da flauta de taquara",
    "Nas alvoradas de festa entre os Noke Koî, o sopro forte em grandes caramujos ou flautas grossas de taquara ecoa pela mata, despertando a aldeia para o banho matinal no rio e o início das celebrações.",
  ],
  [
    "A medicina do rapé\nsem tabaco de ervas finas",
    "Preparado pelos raizeiros Kuntanawa e Shawãdawa, o rapé sem tabaco combina cinzas selecionadas de murici ou tsunu com pós aromáticos de folhas como alfazema-da-mata, eucalipto e manjericão, oferecendo limpeza suave e foco mental.",
  ],
  [
    "Os contadores\nde histórias Nukini",
    "Na Serra do Divisor, os anciãos Nukini mantêm vivo o costume de narrar os mitos do povo da onça ao entardecer, explicando aos jovens como os animais e os humanos falavam a mesma língua nos tempos antigos.",
  ],
  [
    "A coleta do óleo\nde patauá",
    "Nas comunidades caboclas e aldeias Apurinã, o óleo extraído da polpa do fruto da palmeira patauá é valorizado tanto na culinária quanto no cuidado com os cabelos e a pele, substituindo óleos industrializados com pureza total.",
  ],
  [
    "O festival\nda amizade Yawanawá",
    "Além do tradicional Festival Mariri, as aldeias Yawanawá promovem encontros menores voltados exclusivamente ao intercâmbio cultural, onde jovens aprendem com os mais velhos a arte da oratória, da pintura e do canto tradicional.",
  ],
  [
    "A pintura corporal\ndo rastro da anta",
    "Entre os Katukina e Huni Kuin, um dos padrões tradicionais aplicados com jenipapo nas pernas e braços imita as pegadas da anta na lama, simbolizando força, equilíbrio e firmeza ao caminhar pelas trilhas da floresta.",
  ],
  [
    "O preparo do beiju\nde tapioca",
    "Nas casas de farinha Puyanawa e Nukini, a goma decantada da mandioca é peneirada sobre chapas quentes de barro ou ferro, transformando-se em beijus crocantes servidos com castanha ralada ou peixe assado.",
  ],
  [
    "A conexão com os espíritos\ndas árvores",
    "Para os pajés Yawanawá e Shanenawa, árvores centenárias como a samaúma, o cumaru e a gameleira possuem guardiões espirituais. Antes de retirar qualquer casca ou resina, pede-se licença em silêncio e respeito.",
  ],
  [
    "O jogo da corrida\ncom paneiro",
    "Nos festivais culturais do povo Nukini, mulheres e homens competem carregando paneiros cheios de frutos da mata presos à testa por tiras de envira, celebrando a força e a resistência do trabalho cotidiano na aldeia.",
  ],
  [
    "A sabedoria cabocla\ndas fases da lua",
    "Os agricultores e extrativistas caboclos da Amazônia planejam todo o seu trabalho pelo calendário lunar: plantam raízes na lua minguante, colhem madeiras e palhas na lua nova e evitam cortar cipós na lua cheia.",
  ],
  [
    "O canto da arara\nvermelha Shawãdawa",
    "Nas cerimônias do povo Shawãdawa, os cantos que evocam a arara vermelha celebram a beleza das penas coloridas, a liberdade de voar sobre as copas das árvores e a alegria de viver em harmonia com a mata.",
  ],
  [
    "A medicina\nda casca de cumaru",
    "Utilizada tanto no preparo de rapés aromáticos quanto em banhos e defumações pelos povos Katukina e Kuntanawa, a casca do cumaru exala um perfume adocicado que acalma o coração e eleva o ânimo.",
  ],
  [
    "O respeito aos rios\nna cultura Apurinã",
    "Para os Apurinã do Rio Purus, os grandes rios e lagos são caminhos vivos habitados por seres encantados. Ao navegar por trechos profundos ou rebojos, os canoeiros mantêm o silêncio e o respeito às águas.",
  ],
  [
    "Os adornos\nde sementes de jarina",
    "Conhecida como o marfim vegetal da Amazônia, a semente da palmeira jarina é polida pelos artesãos Huni Kuin, Yawanawá e caboclos para esculpir pingentes, anéis e contas brancas que contrastam com o vermelho do urucum.",
  ],
  [
    "O festival\nda cultura Katukina",
    "Na Terra Indígena Campinas, os encontros do povo Noke Koî destacam a participação ativa das crianças nas danças circulares, garantindo que os passos, os ritmos e os cantos sejam transmitidos naturalmente desde a infância.",
  ],
  [
    "A bebida\nde macaxeira doce",
    "Diferente das bebidas fermentadas de festa, o caldo doce de macaxeira cozida e batida é servido diariamente nas aldeias Shanenawa e Puyanawa como alimento energético para crianças e trabalhadores dos roçados.",
  ],
  [
    "O uso da palha\nde ouricuri nos telhados",
    "As folhas da palmeira ouricuri são trançadas com precisão pelos construtores Yawanawá e Nukini para cobrir as malocas e casas comunitárias, criando telhados impermeáveis que duram muitos anos sob as chuvas tropicais.",
  ],
  [
    "O sopro de cura\ncom tabaco e cinzas",
    "Entre os mestres curadores caboclos e indígenas do Vale do Juruá, o rapé é utilizado não apenas em rituais noturnos, mas também para aliviar dores de cabeça, desobstruir a respiração na umidade da mata e trazer clareza imediata.",
  ],
  [
    "A dança da cobra\ngrande Huni Kuin",
    "Durante o festival Xinã Bena, filas extensas de dançarinos Huni Kuin serpenteiam pelo terreiro da aldeia de mãos dadas, imitando o movimento sinuoso da sucuri nos rios amazônicos em celebração à força da vida.",
  ],
  [
    "Os guardiões\ndo Alto Rio Tejo",
    "Vivendo na Reserva Extrativista do Alto Juruá, o povo Kuntanawa trabalha lado a lado com famílias ribeirinhas caboclas na proteção da floresta, unindo saberes indígenas e extrativistas na gestão sustentável do território.",
  ],
  [
    "A pesca tradicional\ncom arco no igapó",
    "Durante a cheia dos rios, quando as águas invadem a floresta, os pescadores Apurinã e Shawãdawa remam silenciosamente entre as árvores alagadas usando arcos e flechas especiais para capturar peixes que se alimentam dos frutos caídos.",
  ],
  [
    "O preparo da tinta\nde jenipapo",
    "Para obter o tom azul-escuro quase preto na pele, as artesãs Yawanawá e Huni Kuin ralam o fruto verde do jenipapo, espremem o sumo e o misturam com carvão vegetal fino antes de aplicar os traços com palitos de bambu.",
  ],
  [
    "A festa da colheita\ndo amendoim",
    "Nos roçados de praia dos rios do Acre, o amendoim nativo é colhido no verão amazônico. As famílias Puyanawa e Katukina celebram a colheita torrando os grãos e preparando paçocas tradicionais no pilão de madeira.",
  ],
  [
    "O canto dos pássaros\nna língua Shanenawa",
    "Como povo do pássaro azul, os Shanenawa possuem dezenas de cantos tradicionais que reproduzem a musicalidade das aves da floresta, celebrando o despertar da mata ao amanhecer.",
  ],
  [
    "A resina de jatobá\nna cerâmica",
    "Após queimar suas peças de barro, as ceramistas Apurinã e caboclas aplicam resina natural da árvore jatobá sobre a cerâmica ainda quente, criando um verniz impermeável e brilhante sem uso de produtos químicos.",
  ],
  [
    "O ritual de agradecimento\npela caça",
    "Quando um caçador Nukini retorna à aldeia com caça farta, a carne é dividida entre os parentes e os mais velhos, reafirmando o princípio amazônico de que o alimento da floresta pertence a toda a comunidade.",
  ],
  [
    "A força da sananga\nnos rituais noturnos",
    "Antes de iniciar os trabalhos espirituais com os cantos sagrados, muitos participantes Huni Kuin e Yawanawá aplicam gotas de sananga para limpar a visão interior e abrir a percepção para os ensinamentos da noite.",
  ],
  [
    "Os grafismos nas cuias\nde beber caiçuma",
    "As mulheres Katukina e Shawãdawa gravam desenhos geométricos na parte externa das cuias naturais usando pontas metálicas aquecidas, transformando cada recipiente de bebida em uma obra de arte única.",
  ],
  [
    "A sabedoria cabocla\ndas marés e repiquetes",
    "Os moradores caboclos das margens dos rios amazônicos reconhecem imediatamente o fenômeno do repiquete — a subida repentina das águas fora de época — observando a espuma na correnteza e o comportamento dos peixes.",
  ],
  [
    "O encontro das mulheres\nartesãs do Juruá",
    "Mulheres Yawanawá, Huni Kuin, Shanenawa e Puyanawa reúnem-se periodicamente para trocar técnicas de tecelagem, padrões de miçangas e conhecimentos sobre o tingimento natural de fibras da floresta.",
  ],
  [
    "O cultivo da pimenta\nmurupi nas aldeias",
    "Presente em quase todas as hortas familiares dos povos do Acre e Amazonas, a pimenta murupi é consumida fresca ou conservada no tucupi, trazendo sabor intenso e propriedades estimulantes à culinária amazônica.",
  ],
  [
    "A música das maracas\ne tambores Kuntanawa",
    "Nos festivais da aldeia Sete Estrelas, o povo Kuntanawa une o som grave dos tambores ao chocalhar sincronizado das maracas, criando uma atmosfera vibrante que convida todos a entrar na roda de dança.",
  ],
  [
    "O respeito aos animais\nsagrados da mata",
    "Para etnias como os Yawanawá, Nukini e Shawãdawa, certos animais — como a onça, a queixada, a arara e a jiboia — carregam significados espirituais profundos e são homenageados em cantos, nomes próprios e pinturas.",
  ],
  [
    "A transmissão dos saberes\nna casa de farinha",
    "Mais do que um local de trabalho, a casa de farinha nas comunidades caboclas e nas aldeias Puyanawa e Apurinã funciona como uma escola viva, onde os jovens aprendem paciência, cooperação e respeito aos alimentos da terra.",
  ],
  [
    "O legado vivo\ndos povos da floresta",
    "Através de seus festivais, cantos, artesanatos e medicinas tradicionais, os povos Apurinã, Huni Kuin, Katukina, Kuntanawa, Nukini, Puyanawa, Shanenawa, Shawãdawa, Yawanawá e os caboclos mantêm pulsar o coração cultural da Amazônia.",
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
  const bulbRef = useRef<SVGSVGElement>(null);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (process.env.NODE_ENV !== "development" || !section) return;
    const versions = new Map<string, string>();
    const controller = new AbortController();
    const mobile = window.matchMedia("(max-width: 880px)");
    let timer: number;
    const refresh = async () => {
      const variant = mobile.matches ? "mobile" : "desktop";
      const path = `/assets/curiosidades/background/medicina-sagrada-curiosidades-fundo-${variant}.webp`;
      try {
        const response = await fetch(`/api/dev/asset-version/?path=${encodeURIComponent(path)}`, {
          cache: "no-store", signal: controller.signal,
        });
        if (response.ok && response.status !== 204) {
          const { version } = await response.json() as { version: string | null };
          if (version && version !== versions.get(variant)) {
            const image = new Image();
            image.src = `${path}?v=${encodeURIComponent(version)}`;
            await image.decode();
            if (controller.signal.aborted) return;
            section.style.setProperty(`--curiosity-${variant}-preview`, `url("${image.src}")`);
            versions.set(variant, version);
          }
        }
      } catch { /* Allow the editor to finish exporting, then retry. */ }
      if (!controller.signal.aborted) timer = window.setTimeout(refresh, 1500);
    };
    void refresh();
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [storyPage]);

  useEffect(() => {
    const bulb = bulbRef.current;
    if (!bulb || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      bulb.classList.toggle("curiosity-lit", entry.isIntersecting);
    });
    observer.observe(bulb.closest("aside") ?? bulb);
    return () => {
      observer.disconnect();
      bulb.classList.remove("curiosity-lit");
    };
  }, [storyPage]);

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
    <aside ref={sectionRef} className="amazon-curiosity" aria-label="Curiosidades da Amazônia indígena">
      <div className="amazon-curiosity-inner">
        <div className="amazon-curiosity-heading">
          <svg ref={bulbRef} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 23c0-3.7-4-4.8-4-10a8 8 0 1 1 16 0c0 5.2-4 6.3-4 10zM12.5 26h7M14 29h4" />
            <path className="curiosity-filament" pathLength="1" d="M16 23v-7l-3-3m3 3 3-3" />
            <path className="curiosity-rays" d="M16 1v1M3 12h2m22 0h2M5 4l2 2m18 0 2-2" />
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
