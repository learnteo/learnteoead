// Canais de professores/teólogos evangélicos e pentecostais no YouTube.
// URLs confirmadas via pesquisa. Onde o canal oficial não foi confirmado com
// segurança, o valor é null e a UI cai para um link de busca.
//
// Roster restrito, por orientação do projeto (teologia PROTESTANTE, foco
// PENTECOSTAL):
//   - os nomes citados pelo idealizador do curso; e
//   - nomes pentecostais adicionais confiáveis (Gutierres Siqueira, Ciro Zibordi).
//
// ⚠️ Alguns professores repostam conteúdo em canais de terceiros — confira o
// selo de verificação antes de divulgar.

export type Teacher = {
  name: string;
  channel: string | null;
  tradition: string;
  areas: string[];
};

export const TEACHERS: Record<string, Teacher> = {
  "Augustus Nicodemus": {
    name: "Augustus Nicodemus",
    channel: "https://www.youtube.com/augustusnicodemus",
    tradition: "Reformado (Presbiteriano)",
    areas: ["Novo Testamento", "Sistemática", "Hermenêutica", "Apologética"],
  },
  "Hernandes Dias Lopes": {
    name: "Hernandes Dias Lopes",
    channel: "https://www.youtube.com/@HernandesDiasLopesOficial",
    tradition: "Reformado (Presbiteriano)",
    areas: ["Exposição bíblica", "Homilética", "Vida cristã"],
  },
  "Luiz Sayão": {
    name: "Luiz Sayão",
    channel: "https://www.youtube.com/channel/UCtkOT5oDa4pasg0haswhCCw",
    tradition: "Evangélico (Batista)",
    areas: ["Hebraico", "Antigo Testamento", "Línguas bíblicas"],
  },
  "Juliano Fraga": {
    name: "Juliano Fraga",
    channel: "https://www.youtube.com/channel/UCKuxFAgCc5mJSUgK9x5VWGw",
    tradition: "Pentecostal",
    areas: ["Exposição", "Escatologia"],
  },
  "Presley Camargo": {
    name: "Presley Camargo",
    channel: "https://www.youtube.com/@presleycamargo",
    tradition: "Pentecostal (Assembleia de Deus)",
    areas: ["Exposição bíblica", "Homilética", "História do cristianismo"],
  },
  "Elizeu Rodrigues": {
    name: "Elizeu Rodrigues",
    channel: "https://www.youtube.com/channel/UCcqO2S6IQU5ldiARtG5RPSQ",
    tradition: "Pentecostal (Assembleia de Deus)",
    areas: ["Pregação", "Doutrina", "Vida espiritual"],
  },
  "Osiel Gomes": {
    name: "Osiel Gomes",
    channel: "https://www.youtube.com/channel/UCkfvoRtRAwFjniZN5q9edxA",
    tradition: "Pentecostal (Assembleia de Deus)",
    areas: ["Grego", "Hebraico", "Hermenêutica", "Exegese"],
  },
  "Elias Soares": {
    name: "Elias Soares",
    channel: "https://www.youtube.com/channel/UCKHsLgokkjTiEytBg7nullg",
    tradition: "Pentecostal (Assembleia de Deus)",
    areas: ["Hebraico", "Línguas bíblicas", "Palavras bíblicas"],
  },
  "Marcelo Hebraísta": {
    name: "Marcelo Hebraísta",
    channel: null, // canal oficial não confirmado — usar busca
    tradition: "Evangélico",
    areas: ["Hebraico", "Cultura judaica", "Antigo Testamento"],
  },
  "Sezar Cavalcante": {
    name: "Sezar Cavalcante",
    channel: "https://www.youtube.com/c/SezarCavalcante",
    tradition: "Pentecostal/Evangélico",
    areas: ["Apologética", "Seitas e heresias", "Doutrina"],
  },
  "Heber Campos Jr": {
    name: "Heber Campos Jr",
    channel: "https://www.youtube.com/@HeberCamposJrOficial",
    tradition: "Reformado (Presbiteriano)",
    areas: ["Sistemática", "Teologia histórica", "Teologia do pacto"],
  },
  // --- nomes pentecostais adicionais (não citados, mas dentro do foco) ---
  "Gutierres Siqueira": {
    name: "Gutierres Siqueira",
    channel: null, // canal próprio não confirmado — usar busca
    tradition: "Pentecostal (Assembleia de Deus)",
    areas: ["Pneumatologia", "Teologia pentecostal", "Hermenêutica"],
  },
  "Ciro Zibordi": {
    name: "Ciro Zibordi",
    channel: "https://www.youtube.com/channel/UCTXHe6zggyoycr9aRRU5GMg",
    tradition: "Pentecostal (Assembleia de Deus)",
    areas: ["Escatologia", "EBD", "Hermenêutica", "Doutrina pentecostal"],
  },
  // Canal de panorama bíblico (visão geral de cada livro), muito didático.
  BibleProject: {
    name: "BibleProject",
    channel: "https://www.youtube.com/@BibleProject-Portugu%C3%AAs",
    tradition: "Interdenominacional (panorama bíblico)",
    areas: ["Panorama bíblico", "Visão geral dos livros", "Temas bíblicos"],
  },
};

export function teacherSlug(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function teacherBySlug(slug: string): Teacher | null {
  return (
    Object.values(TEACHERS).find((t) => teacherSlug(t.name) === slug) ?? null
  );
}

export function youtubeSearch(query: string): string {
  return (
    "https://www.youtube.com/results?search_query=" + encodeURIComponent(query)
  );
}

// Link do canal do professor, ou uma busca pelo nome caso o canal não seja
// conhecido/confirmado.
export function channelFor(teacherName: string): string {
  const t = TEACHERS[teacherName];
  if (t?.channel) return t.channel;
  return youtubeSearch(`${teacherName} teologia`);
}
