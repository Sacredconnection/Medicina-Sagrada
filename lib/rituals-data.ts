import type { Intention } from "@/lib/intencoes";

export type RitualIntentionId =
  | "grounding"
  | "focus"
  | "energy"
  | "prayer"
  | "strength"
  | "serenity"
  | "heart"
  | "purification";

export type RitualExperienceId = "beginner" | "practitioner";

export type RitualKey = `${RitualIntentionId}:${RitualExperienceId}`;

export type RitualProductCandidate = {
  slug: string;
  perfil: string;
};

export type RitualRecommendation = {
  titulo: string;
  descricao: string;
  produtoPrincipal: {
    candidatos: readonly [RitualProductCandidate, ...RitualProductCandidate[]];
    dosagemSugerida: string;
  };
  aplicador: {
    slug: string;
    motivo: string;
  };
  preco: "soma-dos-produtos-ao-vivo";
};

export const ritualIntentions = [
  {
    id: "focus",
    intentionSlug: "foco-e-clareza",
    label: "Foco e clareza",
    description: "Para reunir a atenção e organizar as ideias.",
    image: "/assets/intentions/foco-e-clareza.webp",
  },
  {
    id: "energy",
    intentionSlug: "energia-e-renovacao",
    label: "Energia e renovação",
    description: "Para renovar o ânimo e iniciar novos ciclos.",
    image: "/assets/intentions/energia-e-renovacao.webp",
  },
  {
    id: "prayer",
    intentionSlug: "oracao-e-cerimonia",
    label: "Oração e cerimônia",
    description: "Para acompanhar a oração e a prática espiritual.",
    image: "/assets/intentions/oracao-e-cerimonia.webp",
  },
  {
    id: "grounding",
    intentionSlug: "aterramento-e-presenca",
    label: "Aterramento e presença",
    description: "Para voltar ao corpo, ao ritmo e ao momento presente.",
    image: "/assets/home/matcher/aterramento-presenca.webp",
  },
  {
    id: "strength",
    intentionSlug: "forca-e-coragem",
    label: "Força e coragem",
    description: "Para sustentar firmeza, disposição e movimento.",
    image: "/assets/home/matcher/forca-coragem.webp",
  },
  {
    id: "serenity",
    intentionSlug: "calma-e-introspeccao",
    label: "Calma e introspecção",
    description: "Para desacelerar e criar espaço para a quietude.",
    image: "/assets/home/matcher/silencio-mental-paz.webp",
  },
  {
    id: "heart",
    intentionSlug: "coracao-e-conexao",
    label: "Coração e conexão",
    description: "Para acolher afeto, presença e conexão.",
    image: "/assets/home/matcher/abertura-coracao.webp",
  },
  {
    id: "purification",
    intentionSlug: "limpeza-e-refrescancia",
    label: "Limpeza e refrescância",
    description: "Para renovar o ambiente e marcar um novo começo.",
    image: "/assets/intentions/limpeza-e-refrescancia.webp",
  },
] as const satisfies ReadonlyArray<{
  id: RitualIntentionId;
  intentionSlug: Intention["slug"];
  label: string;
  description: string;
  image: string;
}>;

export const ritualExperienceOptions = [
  {
    id: "beginner",
    label: "Iniciante",
    description: "Primeira experiência ou busco medicinas suaves e acolhedoras.",
  },
  {
    id: "practitioner",
    label: "Já pratico",
    description: "Familiarizado com aplicações profundas e medicinas de força.",
  },
] as const satisfies ReadonlyArray<{
  id: RitualExperienceId;
  label: string;
  description: string;
}>;

const beginnerApplicator = {
  slug: "kuripe-bambu-senna",
  motivo: "Formato simples e direto para acompanhar os primeiros rituais.",
};

const practitionerApplicator = {
  slug: "kuripe-de-madeira-nobre-ajustavel",
  motivo: "Aplicador ajustável para quem já conhece o próprio modo de uso.",
};

const beginnerDose =
  "Comece pela menor porção indicada pelo produtor e observe sua resposta com calma.";
const practitionerDose =
  "Use a menor porção compatível com sua prática; intensidade não substitui presença.";

export const ritualsData: Record<RitualKey, RitualRecommendation> = {
  "focus:beginner": {
    titulo: "Ritual de Foco e clareza",
    descricao: "Para reunir a atenção e organizar as ideias.",
    produtoPrincipal: {
      candidatos: [
        { slug: "rape-xamanico-sem-tabaco-menta", perfil: "Menta sem tabaco." },
        { slug: "rape-huni-kuin-capemba", perfil: "Capemba e Sabiá." },
      ],
      dosagemSugerida: beginnerDose,
    },
    aplicador: beginnerApplicator,
    preco: "soma-dos-produtos-ao-vivo",
  },
  "focus:practitioner": {
    titulo: "Ritual de Foco e clareza",
    descricao: "Para reunir a atenção e organizar as ideias.",
    produtoPrincipal: {
      candidatos: [
        { slug: "rape-kuntanawa-tete-pawa", perfil: "Preparação com Kawa Xinã e Kumã." },
        { slug: "rape-xamanico-dourado", perfil: "Pixuri, eucalipto e caneleiro." },
      ],
      dosagemSugerida: practitionerDose,
    },
    aplicador: practitionerApplicator,
    preco: "soma-dos-produtos-ao-vivo",
  },
  "energy:beginner": {
    titulo: "Ritual de Energia e renovação",
    descricao: "Para renovar o ânimo e iniciar novos ciclos.",
    produtoPrincipal: {
      candidatos: [
        { slug: "huni-kuin-murici", perfil: "Murici e tabaco de corda." },
        { slug: "yawanawa-esperanza", perfil: "Tsunu e tabaco de corda." },
      ],
      dosagemSugerida: beginnerDose,
    },
    aplicador: beginnerApplicator,
    preco: "soma-dos-produtos-ao-vivo",
  },
  "energy:practitioner": {
    titulo: "Ritual de Energia e renovação",
    descricao: "Para renovar o ânimo e iniciar novos ciclos.",
    produtoPrincipal: {
      candidatos: [
        { slug: "puyanawa-pixuri", perfil: "Pixuri, Murici e Mói." },
        { slug: "yawanawa-mulateiro", perfil: "Mulateiro e tabaco de corda." },
      ],
      dosagemSugerida: practitionerDose,
    },
    aplicador: practitionerApplicator,
    preco: "soma-dos-produtos-ao-vivo",
  },
  "prayer:beginner": {
    titulo: "Ritual de Oração e cerimônia",
    descricao: "Para acompanhar a oração e a prática espiritual.",
    produtoPrincipal: {
      candidatos: [
        { slug: "caboclo-rosas-brancas", perfil: "Preparação floral com rosas-brancas e Tsunu." },
        { slug: "rape-shawadawa-relax", perfil: "Tsunu e Catinga-de-mulata." },
      ],
      dosagemSugerida: beginnerDose,
    },
    aplicador: beginnerApplicator,
    preco: "soma-dos-produtos-ao-vivo",
  },
  "prayer:practitioner": {
    titulo: "Ritual de Oração e cerimônia",
    descricao: "Para acompanhar a oração e a prática espiritual.",
    produtoPrincipal: {
      candidatos: [
        { slug: "rape-xamanico-espiritual", perfil: "Bobinsana e Cumaru Trevo." },
        { slug: "rape-nukini-limpeza-astral", perfil: "Lourinho, Sanu e Sabiá." },
      ],
      dosagemSugerida: practitionerDose,
    },
    aplicador: practitionerApplicator,
    preco: "soma-dos-produtos-ao-vivo",
  },
  "grounding:beginner": {
    titulo: "Ritual de Aterramento e presença",
    descricao:
      "Uma combinação de perfil tradicional para criar pausa, escuta e contato com o presente.",
    produtoPrincipal: {
      candidatos: [
        {
          slug: "huni-kuin-murici",
          perfil: "Murici e tabaco de corda, agradável e levemente adocicado.",
        },
        {
          slug: "rape-huni-kuin-tradicao",
          perfil: "Paricá, tabaco nativo e ervas tradicionais, com perfil terroso.",
        },
      ],
      dosagemSugerida: beginnerDose,
    },
    aplicador: beginnerApplicator,
    preco: "soma-dos-produtos-ao-vivo",
  },
  "grounding:practitioner": {
    titulo: "Ritual de Aterramento e Firmeza",
    descricao:
      "Uma escolha de presença densa e estrutura para práticas já estabelecidas.",
    produtoPrincipal: {
      candidatos: [
        {
          slug: "rape-xamanico-parica",
          perfil: "Paricá e tabaco Sabiá, forte, terroso e de aterramento profundo.",
        },
        {
          slug: "shawadawa-rupusuti",
          perfil: "Tsunu, Sabiá e Rupusuti, quente e voltado à presença no corpo.",
        },
        {
          slug: "huni-kuin-cacau",
          perfil: "Cacau, Mói e Sabiá, de caráter terroso e forte.",
        },
      ],
      dosagemSugerida: practitionerDose,
    },
    aplicador: practitionerApplicator,
    preco: "soma-dos-produtos-ao-vivo",
  },
  "strength:beginner": {
    titulo: "Ritual de Força Serena",
    descricao:
      "Um perfil clássico para apoiar intenção, firmeza e movimento sem excesso.",
    produtoPrincipal: {
      candidatos: [
        {
          slug: "rape-xamanico-tsunu-forca",
          perfil: "Tsunu e tabaco de força média, simples e direto.",
        },
        {
          slug: "huni-kuin-murici",
          perfil: "Murici e tabaco de corda, agradável e ligado à disposição cotidiana.",
        },
        {
          slug: "yawanawa-esperanza",
          perfil: "Tsunu e tabaco de corda, com perfil de firmeza e concentração.",
        },
      ],
      dosagemSugerida: beginnerDose,
    },
    aplicador: beginnerApplicator,
    preco: "soma-dos-produtos-ao-vivo",
  },
  "strength:practitioner": {
    titulo: "Ritual de Força e Direção",
    descricao:
      "Uma combinação de caráter intenso para quem já cultiva uma prática consciente.",
    produtoPrincipal: {
      candidatos: [
        {
          slug: "rape-xamanico-tsunu-extra",
          perfil: "Tsunu e tabaco Sabiá, extra forte e de presença marcante.",
        },
        {
          slug: "caboclo-parica",
          perfil: "Paricá e tabaco de corda forte, profundo, vigoroso e aterrador.",
        },
        {
          slug: "rape-xamanico-parica",
          perfil: "Paricá e tabaco Sabiá, forte e voltado à firmeza.",
        },
      ],
      dosagemSugerida: practitionerDose,
    },
    aplicador: practitionerApplicator,
    preco: "soma-dos-produtos-ao-vivo",
  },
  "serenity:beginner": {
    titulo: "Ritual de Silêncio e Acolhimento",
    descricao:
      "Uma escolha aromática para desacelerar o ritmo e preparar um momento de quietude.",
    produtoPrincipal: {
      candidatos: [
        {
          slug: "rape-shawadawa-relax",
          perfil: "Tsunu e Catinga-de-mulata, herbal e tranquilizante.",
        },
        {
          slug: "rape-nukini-gelsinho",
          perfil: "Refrescante, harmonioso e indicado no catálogo para uso cotidiano.",
        },
        {
          slug: "caboclo-rosas-brancas",
          perfil: "Rosas-brancas e Tsunu, perfumado, calmante e acolhedor.",
        },
      ],
      dosagemSugerida: beginnerDose,
    },
    aplicador: beginnerApplicator,
    preco: "soma-dos-produtos-ao-vivo",
  },
  "serenity:practitioner": {
    titulo: "Ritual de Silêncio e Clareza",
    descricao:
      "Um perfil de calma e firmeza para práticas de recolhimento, organização e escuta interior.",
    produtoPrincipal: {
      candidatos: [
        {
          slug: "rape-kuntanawa-tete-pawa",
          perfil: "Kawa Xinã e Kumã, com calma, tranquilidade e firmeza.",
        },
        {
          slug: "yawanawa-mulateiro",
          perfil: "Mulateiro e tabaco de corda, voltado ao relaxamento e à concentração.",
        },
        {
          slug: "rape-xamanico-dourado",
          perfil: "Pixuri, eucalipto e caneleiro, fresco e ligado à quietude mental.",
        },
      ],
      dosagemSugerida: practitionerDose,
    },
    aplicador: practitionerApplicator,
    preco: "soma-dos-produtos-ao-vivo",
  },
  "heart:beginner": {
    titulo: "Ritual de Abertura e Suavidade",
    descricao:
      "Uma escolha floral e acolhedora para conduzir a prática com delicadeza.",
    produtoPrincipal: {
      candidatos: [
        {
          slug: "caboclo-rosas-brancas",
          perfil: "Rosas-brancas e Tsunu, perfumado, calmante e acolhedor para o coração.",
        },
        {
          slug: "huni-kuin-murici",
          perfil: "Murici e tabaco de corda, agradável e associado ao equilíbrio com o ambiente.",
        },
      ],
      dosagemSugerida: beginnerDose,
    },
    aplicador: beginnerApplicator,
    preco: "soma-dos-produtos-ao-vivo",
  },
  "heart:practitioner": {
    titulo: "Ritual de Coração e Harmonia",
    descricao:
      "Uma combinação de ervas ligada à compaixão, ao vínculo e à presença do coração.",
    produtoPrincipal: {
      candidatos: [
        {
          slug: "rape-xamanico-espiritual",
          perfil: "Bobinsana e Cumaru Trevo, perfumado e ligado à compaixão.",
        },
        {
          slug: "rape-xamanico-haux-haux",
          perfil: "Veia de Pajé, cipó-cravo e Tsunu, intenso e associado ao coração.",
        },
        {
          slug: "huni-kuin-cacau",
          perfil: "Cacau, Mói e Sabiá, forte, terroso e associado ao coração.",
        },
      ],
      dosagemSugerida: practitionerDose,
    },
    aplicador: practitionerApplicator,
    preco: "soma-dos-produtos-ao-vivo",
  },
  "purification:beginner": {
    titulo: "Ritual de Renovação e Frescor",
    descricao:
      "Uma escolha fresca para marcar transições e renovar a atenção com leveza.",
    produtoPrincipal: {
      candidatos: [
        {
          slug: "rape-huni-kuin-capemba",
          perfil: "Capemba e Sabiá, com perfil suave de limpeza e renovação.",
        },
        {
          slug: "rape-nukini-rawni",
          perfil: "Rawni, sutil e gentil, associado à limpeza espiritual.",
        },
        {
          slug: "rape-xamanico-sem-tabaco-menta",
          perfil: "Menta sem tabaco, fresca e voltada à renovação.",
        },
      ],
      dosagemSugerida: beginnerDose,
    },
    aplicador: beginnerApplicator,
    preco: "soma-dos-produtos-ao-vivo",
  },
  "purification:practitioner": {
    titulo: "Ritual de Purificação e Clareza",
    descricao:
      "Um perfil mentolado e marcante para uma prática de renovação já amadurecida.",
    produtoPrincipal: {
      candidatos: [
        {
          slug: "rape-nukini-limpeza-astral",
          perfil: "Lourinho, Sanu e Sabiá, mentolado, equilibrado e marcante.",
        },
        {
          slug: "puyanawa-pixuri",
          perfil: "Pixuri, Murici e Mói, herbal e tradicionalmente ligado à limpeza.",
        },
        {
          slug: "rape-xamanico-dourado",
          perfil: "Pixuri, eucalipto e caneleiro, refrescante e de presença intensa.",
        },
      ],
      dosagemSugerida: practitionerDose,
    },
    aplicador: practitionerApplicator,
    preco: "soma-dos-produtos-ao-vivo",
  },
};
