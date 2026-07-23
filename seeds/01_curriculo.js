/**
 * Popula a ementa do Bacharelado em Teologia (PROTESTANTE, foco PENTECOSTAL).
 *
 * Professores de referência: apenas nomes evangélicos/pentecostais aprovados
 * para o projeto (os citados pelo idealizador + Gutierres Siqueira e Ciro
 * Zibordi, pentecostais). Nenhum conteúdo católico.
 *
 * Reseed idempotente (preserva contas, progresso e comentários):
 *  - subjects/modules/lessons: UPSERT por slug (ids estáveis).
 *  - videos/resources: recriados por aula.
 *  - progress é chaveado pelo slug da aula; comments referenciam o id da aula,
 *    estável graças ao upsert.
 *
 * Vídeos padrão são links de BUSCA no YouTube filtrados por professor + tema
 * (nunca quebram). Alguns vídeos específicos foram curados. Tudo é editável
 * pelo painel /admin.
 */

const YT = "https://www.youtube.com/results?search_query=";

function s(teacher, query) {
  return {
    teacher,
    kind: "search",
    title: `${teacher} — ${query}`,
    url: YT + encodeURIComponent(`${teacher} ${query}`),
  };
}
function v(teacher, id, title) {
  return {
    teacher,
    kind: "video",
    youtube_id: id,
    title,
    url: `https://www.youtube.com/watch?v=${id}`,
  };
}

const CURRICULUM = [
  // ===================== 1º SEMESTRE — FUNDAMENTOS =====================
  {
    slug: "introducao-a-teologia",
    title: "Introdução à Teologia (Prolegômenos)",
    semester: 1,
    area: "Fundamentos",
    hours: "60h",
    description:
      "O que é teologia, seus métodos e divisões. Fé e razão, revelação e o lugar das confissões de fé na formação do teólogo.",
    teachers: ["Augustus Nicodemus", "Hernandes Dias Lopes"],
    modules: [
      {
        title: "O que é teologia",
        description: "Natureza, objeto e método do saber teológico.",
        lessons: [
          {
            title: "Definição e divisões da teologia",
            summary:
              "Teologia bíblica, sistemática, histórica e prática: o que cada uma faz.",
            duration_min: 25,
            content:
              "Teologia é o estudo ordenado sobre Deus e sobre tudo em relação a Deus. Nesta aula distinguimos as grandes divisões do saber teológico e como elas se complementam na formação do estudante.",
          },
          {
            title: "Fé e razão: como se faz teologia",
            summary: "A relação entre crer e compreender; o método teológico.",
            duration_min: 22,
          },
          {
            title: "O papel das confissões de fé",
            summary:
              "Credos e confissões como resumos fiéis do ensino bíblico.",
            duration_min: 20,
          },
        ],
      },
      {
        title: "Revelação",
        description: "Como Deus se dá a conhecer.",
        lessons: [
          {
            title: "Revelação geral e revelação especial",
            summary:
              "A criação, a consciência e a Escritura como meios da revelação divina.",
            duration_min: 24,
          },
          {
            title: "Teologia como sabedoria e como ciência",
            summary: "Conhecer a Deus para amá-lo e servi-lo.",
            duration_min: 18,
          },
        ],
      },
    ],
  },
  {
    slug: "panorama-biblico",
    title: "Panorama Bíblico (Introdução à Bíblia)",
    semester: 1,
    area: "Bíblico",
    hours: "60h",
    description:
      "Visão panorâmica das Escrituras: formação do cânon, gêneros literários, ambiente histórico e a unidade da história da redenção.",
    teachers: ["Hernandes Dias Lopes", "Luiz Sayão"],
    modules: [
      {
        title: "A Bíblia e sua formação",
        description: "Origem, cânon e transmissão do texto sagrado.",
        lessons: [
          {
            title: "O que é a Bíblia: estrutura e cânon",
            summary: "66 livros, dois Testamentos, uma só história.",
            duration_min: 26,
          },
          {
            title: "Como a Bíblia chegou até nós",
            summary: "Manuscritos, cópias e traduções em português.",
            duration_min: 28,
            videos: [
              v(
                "Luiz Sayão",
                "tMJ9xli1f2c",
                "Luiz Sayão — As questões mais difíceis do Antigo Testamento",
              ),
              s("Luiz Sayão", "como a Bíblia chegou até nós tradução"),
            ],
          },
        ],
      },
      {
        title: "A grande história",
        description: "Criação, queda, redenção e consumação.",
        lessons: [
          {
            title: "Panorama do Antigo Testamento",
            summary: "Da criação aos profetas: a promessa em desenvolvimento.",
            duration_min: 30,
          },
          {
            title: "Panorama do Novo Testamento",
            summary: "Cristo, a Igreja e a esperança da consumação.",
            duration_min: 30,
          },
        ],
      },
    ],
  },
  {
    slug: "bibliologia",
    title: "Bibliologia (Doutrina das Escrituras)",
    semester: 1,
    area: "Sistemático",
    hours: "60h",
    description:
      "A doutrina da Palavra de Deus: revelação, inspiração, inerrância, autoridade, suficiência e clareza das Escrituras.",
    teachers: ["Augustus Nicodemus", "Luiz Sayão"],
    modules: [
      {
        title: "A Palavra inspirada",
        description: "Origem divina e caráter das Escrituras.",
        lessons: [
          {
            title: "Inspiração e inerrância das Escrituras",
            summary: "Toda Escritura é inspirada por Deus (2Tm 3.16).",
            duration_min: 27,
          },
          {
            title: "Autoridade e suficiência da Escritura",
            summary: "A Bíblia como regra de fé e prática.",
            duration_min: 25,
          },
          {
            title: "Clareza e necessidade da Escritura",
            summary: "Por que todo cristão pode e deve ler a Bíblia.",
            duration_min: 20,
          },
        ],
      },
    ],
  },
  {
    slug: "hermeneutica-biblica",
    title: "Hermenêutica Bíblica",
    semester: 1,
    area: "Bíblico",
    hours: "60h",
    description:
      "Princípios de interpretação das Escrituras: contexto, gênero literário, história, gramática e leitura cristocêntrica.",
    teachers: ["Osiel Gomes", "Augustus Nicodemus"],
    modules: [
      {
        title: "Princípios de interpretação",
        description: "O método gramático-histórico.",
        lessons: [
          {
            title: "Contexto é tudo: literário e histórico",
            summary: "Um texto fora de contexto vira pretexto.",
            duration_min: 24,
          },
          {
            title: "Gêneros literários da Bíblia",
            summary: "Narrativa, poesia, profecia, parábola, epístola.",
            duration_min: 26,
          },
          {
            title: "Do texto à aplicação",
            summary: "Interpretar com fidelidade e aplicar com sabedoria.",
            duration_min: 22,
          },
        ],
      },
    ],
  },
  {
    slug: "metodologia-teologica",
    title: "Metodologia do Estudo Teológico",
    semester: 1,
    area: "Fundamentos",
    hours: "40h",
    description:
      "Como estudar teologia com método: leitura, fichamento, pesquisa, uso de ferramentas e produção de textos.",
    teachers: ["Osiel Gomes", "Augustus Nicodemus"],
    modules: [
      {
        title: "Ferramentas do estudante",
        description: "Recursos e hábitos de estudo.",
        lessons: [
          {
            title: "Como montar uma biblioteca teológica",
            summary: "Bíblias de estudo, dicionários, comentários e softwares.",
            duration_min: 20,
          },
          {
            title: "Leitura, fichamento e pesquisa",
            summary: "Ler bem e registrar o que se aprende.",
            duration_min: 22,
          },
        ],
      },
    ],
  },

  // ============ 2º SEMESTRE — ANTIGO TESTAMENTO E LÍNGUAS I ============
  {
    slug: "pentateuco",
    title: "Pentateuco",
    semester: 2,
    area: "Bíblico",
    hours: "60h",
    description:
      "Os cinco primeiros livros: criação, aliança, êxodo, lei e a formação do povo de Deus.",
    teachers: ["Luiz Sayão", "Hernandes Dias Lopes"],
    modules: [
      {
        title: "Gênesis e as origens",
        description: "Criação, queda e os patriarcas.",
        lessons: [
          {
            title: "Criação e queda (Gn 1–3)",
            summary: "O bom princípio e a entrada do pecado.",
            duration_min: 28,
          },
          {
            title: "Os patriarcas e a aliança (Gn 12–50)",
            summary: "Abraão, Isaque, Jacó e a promessa.",
            duration_min: 26,
          },
        ],
      },
      {
        title: "Êxodo à lei",
        description: "Libertação, aliança no Sinai e culto.",
        lessons: [
          {
            title: "O Êxodo e a Páscoa",
            summary: "A redenção do Egito como figura da salvação.",
            duration_min: 25,
          },
          {
            title: "A Lei e o Tabernáculo",
            summary: "Santidade, sacrifício e a presença de Deus.",
            duration_min: 24,
          },
        ],
      },
    ],
  },
  {
    slug: "historia-de-israel",
    title: "História de Israel",
    semester: 2,
    area: "Histórico",
    hours: "60h",
    description:
      "Contexto histórico, geográfico e cultural de Israel, das origens ao pós-exílio.",
    teachers: ["Luiz Sayão", "Osiel Gomes"],
    modules: [
      {
        title: "Da conquista à monarquia",
        description: "Juízes, reis e o reino dividido.",
        lessons: [
          {
            title: "Conquista e período dos juízes",
            summary: "Israel na terra prometida.",
            duration_min: 24,
          },
          {
            title: "A monarquia: Saul, Davi e Salomão",
            summary: "Auge e tensões do reino unido.",
            duration_min: 26,
          },
          {
            title: "Reino dividido, exílio e retorno",
            summary: "Queda de Israel e Judá; volta da Babilônia.",
            duration_min: 25,
          },
        ],
      },
    ],
  },
  {
    slug: "hebraico-biblico-1",
    title: "Hebraico Bíblico I",
    semester: 2,
    area: "Línguas",
    hours: "60h",
    description:
      "Introdução ao hebraico bíblico: alfabeto, leitura, vocabulário básico e a mentalidade do Antigo Testamento.",
    teachers: ["Osiel Gomes", "Elias Soares", "Marcelo Hebraísta"],
    modules: [
      {
        title: "Primeiros passos no hebraico",
        description: "Alfabeto, sons e leitura.",
        lessons: [
          {
            title: "O alfabeto hebraico",
            summary: "Consoantes, vogais (niqqud) e direção da leitura.",
            duration_min: 30,
            videos: [
              v(
                "Osiel Gomes",
                "9Mbhe3w36xY",
                "Osiel Gomes — Breve aula de hebraico bíblico",
              ),
              v(
                "Elias Soares",
                "J2t0petz8uo",
                "Elias Soares — Curso de Hebraico",
              ),
            ],
          },
          {
            title: "Primeiras palavras e a mentalidade hebraica",
            summary: "Como o hebraico molda a leitura do AT.",
            duration_min: 26,
          },
        ],
      },
    ],
  },
  {
    slug: "teologia-do-antigo-testamento",
    title: "Teologia do Antigo Testamento",
    semester: 2,
    area: "Bíblico",
    hours: "60h",
    description:
      "Grandes temas teológicos do AT: criação, aliança, promessa, culto, reino e esperança messiânica.",
    teachers: ["Luiz Sayão", "Osiel Gomes"],
    modules: [
      {
        title: "Temas centrais do AT",
        description: "Os fios que unem o Antigo Testamento.",
        lessons: [
          {
            title: "Aliança: o coração do AT",
            summary: "De Adão a Davi: as alianças e a fidelidade de Deus.",
            duration_min: 27,
          },
          {
            title: "A esperança messiânica",
            summary: "As promessas que apontam para Cristo.",
            duration_min: 25,
          },
        ],
      },
    ],
  },
  {
    slug: "livros-historicos",
    title: "Livros Históricos",
    semester: 2,
    area: "Bíblico",
    hours: "40h",
    description:
      "De Josué a Ester: a história redentora de Israel e suas lições teológicas.",
    teachers: ["Hernandes Dias Lopes", "Luiz Sayão"],
    modules: [
      {
        title: "Josué a Reis",
        description: "Conquista, juízes e monarquia narrados teologicamente.",
        lessons: [
          {
            title: "Josué e Juízes",
            summary: "Fidelidade de Deus e infidelidade do povo.",
            duration_min: 23,
          },
          {
            title: "Samuel, Reis e Crônicas",
            summary: "A monarquia sob a ótica da aliança.",
            duration_min: 24,
          },
        ],
      },
    ],
  },

  // ============ 3º SEMESTRE — AT II E SISTEMÁTICA I ============
  {
    slug: "livros-poeticos-sapienciais",
    title: "Livros Poéticos e Sapienciais",
    semester: 3,
    area: "Bíblico",
    hours: "60h",
    description:
      "Jó, Salmos, Provérbios, Eclesiastes e Cantares: a literatura de sabedoria e adoração de Israel.",
    teachers: ["Hernandes Dias Lopes", "Luiz Sayão"],
    modules: [
      {
        title: "Sabedoria e adoração",
        description: "Poesia hebraica e vida diante de Deus.",
        lessons: [
          {
            title: "Os Salmos: oração e louvor",
            summary: "O paralelismo e os tipos de salmo.",
            duration_min: 26,
          },
          {
            title: "Provérbios, Jó e Eclesiastes",
            summary: "A sabedoria, o sofrimento e o sentido da vida.",
            duration_min: 27,
          },
        ],
      },
    ],
  },
  {
    slug: "profetas",
    title: "Profetas Maiores e Menores",
    semester: 3,
    area: "Bíblico",
    hours: "60h",
    description:
      "O profetismo em Israel: justiça, aliança, juízo e a mensagem de esperança dos profetas.",
    teachers: ["Hernandes Dias Lopes", "Luiz Sayão"],
    modules: [
      {
        title: "A voz dos profetas",
        description: "Chamado profético e mensagem.",
        lessons: [
          {
            title: "O que é um profeta bíblico",
            summary: "Porta-voz de Deus na aliança.",
            duration_min: 22,
          },
          {
            title: "Isaías, Jeremias, Ezequiel e Daniel",
            summary: "Os profetas maiores e seus temas.",
            duration_min: 28,
          },
          {
            title: "Os doze profetas menores",
            summary: "Mensagens breves, impacto profundo.",
            duration_min: 24,
          },
        ],
      },
    ],
  },
  {
    slug: "teologia-propria",
    title: "Teologia Própria (Doutrina de Deus)",
    semester: 3,
    area: "Sistemático",
    hours: "60h",
    description:
      "A doutrina de Deus: seus atributos, os nomes divinos, a Trindade, os decretos, a criação e a providência.",
    teachers: ["Augustus Nicodemus", "Heber Campos Jr"],
    modules: [
      {
        title: "Quem é Deus",
        description: "Atributos e nomes de Deus.",
        lessons: [
          {
            title: "Os atributos de Deus",
            summary: "Incomunicáveis e comunicáveis.",
            duration_min: 28,
          },
          {
            title: "A doutrina da Trindade",
            summary: "Um só Deus em três pessoas.",
            duration_min: 30,
          },
        ],
      },
      {
        title: "A obra de Deus",
        description: "Decretos, criação e providência.",
        lessons: [
          {
            title: "Decretos, criação e providência",
            summary: "O plano eterno de Deus e seu governo do mundo.",
            duration_min: 26,
          },
        ],
      },
    ],
  },
  {
    slug: "antropologia-hamartiologia",
    title: "Antropologia e Hamartiologia",
    semester: 3,
    area: "Sistemático",
    hours: "60h",
    description:
      "O ser humano como imagem de Deus e a doutrina do pecado: origem, natureza, transmissão e consequências.",
    teachers: ["Augustus Nicodemus", "Elizeu Rodrigues"],
    modules: [
      {
        title: "O ser humano e o pecado",
        description: "Imago Dei e a queda.",
        lessons: [
          {
            title: "A imagem de Deus (imago Dei)",
            summary: "Dignidade, vocação e relacionalidade humanas.",
            duration_min: 24,
          },
          {
            title: "O pecado: origem e consequências",
            summary: "Pecado original, culpa e corrupção.",
            duration_min: 26,
          },
        ],
      },
    ],
  },
  {
    slug: "grego-biblico-1",
    title: "Grego Bíblico I",
    semester: 3,
    area: "Línguas",
    hours: "60h",
    description:
      "Introdução ao grego koiné do Novo Testamento: alfabeto, leitura e vocabulário essencial.",
    teachers: ["Osiel Gomes", "Augustus Nicodemus"],
    modules: [
      {
        title: "Primeiros passos no grego",
        description: "Alfabeto e leitura do koiné.",
        lessons: [
          {
            title: "O alfabeto grego",
            summary: "Letras, sons e acentuação.",
            duration_min: 28,
          },
          {
            title: "Primeiras palavras do NT",
            summary: "Vocabulário essencial e leitura inicial.",
            duration_min: 24,
          },
        ],
      },
    ],
  },

  // ============ 4º SEMESTRE — NOVO TESTAMENTO E CRISTOLOGIA ============
  {
    slug: "evangelhos-vida-de-cristo",
    title: "Evangelhos e Vida de Cristo",
    semester: 4,
    area: "Bíblico",
    hours: "60h",
    description:
      "Os quatro Evangelhos e a vida, ensino, morte e ressurreição de Jesus Cristo.",
    teachers: ["Hernandes Dias Lopes", "Augustus Nicodemus"],
    modules: [
      {
        title: "Os quatro Evangelhos",
        description: "Mateus, Marcos, Lucas e João.",
        lessons: [
          {
            title: "Os Sinóticos e o Evangelho de João",
            summary: "Semelhanças, ênfases e propósitos.",
            duration_min: 27,
          },
          {
            title: "O Reino de Deus no ensino de Jesus",
            summary: "Parábolas, milagres e o Sermão do Monte.",
            duration_min: 26,
          },
          {
            title: "Paixão e ressurreição",
            summary: "O clímax dos Evangelhos.",
            duration_min: 25,
          },
        ],
      },
    ],
  },
  {
    slug: "atos-igreja-primitiva",
    title: "Atos e a Igreja Primitiva",
    semester: 4,
    area: "Bíblico",
    hours: "40h",
    description:
      "O nascimento e a expansão da Igreja em Atos: Pentecostes, missão e crescimento.",
    teachers: ["Presley Camargo", "Hernandes Dias Lopes"],
    modules: [
      {
        title: "A Igreja em movimento",
        description: "De Jerusalém aos confins da terra.",
        lessons: [
          {
            title: "Pentecostes e o poder do Espírito",
            summary: "O início da Igreja e a pregação apostólica.",
            duration_min: 26,
          },
          {
            title: "A expansão missionária",
            summary: "Paulo e as viagens missionárias.",
            duration_min: 24,
          },
        ],
      },
    ],
  },
  {
    slug: "cristologia",
    title: "Cristologia",
    semester: 4,
    area: "Sistemático",
    hours: "60h",
    description:
      "A pessoa e a obra de Cristo: encarnação, as duas naturezas, os ofícios e a expiação.",
    teachers: ["Augustus Nicodemus", "Heber Campos Jr"],
    modules: [
      {
        title: "A pessoa de Cristo",
        description: "Verdadeiro Deus e verdadeiro homem.",
        lessons: [
          {
            title: "Encarnação e união hipostática",
            summary: "Niceia, Calcedônia e as duas naturezas.",
            duration_min: 28,
          },
          {
            title: "Os três ofícios: profeta, sacerdote e rei",
            summary: "A obra de Cristo em três funções.",
            duration_min: 24,
          },
        ],
      },
      {
        title: "A obra de Cristo",
        description: "A cruz e a ressurreição.",
        lessons: [
          {
            title: "A expiação: natureza e alcance",
            summary: "Por que Cristo morreu.",
            duration_min: 26,
          },
        ],
      },
    ],
  },
  {
    slug: "teologia-do-novo-testamento",
    title: "Teologia do Novo Testamento",
    semester: 4,
    area: "Bíblico",
    hours: "60h",
    description:
      "Grandes temas do NT: Reino de Deus, salvação pela graça, vida no Espírito e a nova aliança.",
    teachers: ["Augustus Nicodemus", "Hernandes Dias Lopes"],
    modules: [
      {
        title: "Temas do NT",
        description: "A unidade teológica do Novo Testamento.",
        lessons: [
          {
            title: "Reino, graça e nova aliança",
            summary: "O cumprimento das promessas em Cristo.",
            duration_min: 27,
          },
          {
            title: "A vida no Espírito",
            summary: "A ética e a espiritualidade do NT.",
            duration_min: 23,
          },
        ],
      },
    ],
  },
  {
    slug: "grego-biblico-2",
    title: "Grego Bíblico II (Exegese do NT)",
    semester: 4,
    area: "Línguas",
    hours: "60h",
    description:
      "Aprofundamento em grego koiné aplicado à exegese: verbos, sintaxe e análise de textos do NT.",
    teachers: ["Osiel Gomes", "Augustus Nicodemus"],
    modules: [
      {
        title: "Grego aplicado",
        description: "Da gramática à exegese.",
        lessons: [
          {
            title: "O sistema verbal grego",
            summary: "Tempo, aspecto e voz.",
            duration_min: 28,
          },
          {
            title: "Exegese de um texto do NT",
            summary: "Análise passo a passo.",
            duration_min: 30,
          },
        ],
      },
    ],
  },

  // ============ 5º SEMESTRE — CARTAS E SALVAÇÃO ============
  {
    slug: "cartas-paulinas",
    title: "Cartas Paulinas",
    semester: 5,
    area: "Bíblico",
    hours: "60h",
    description:
      "As epístolas de Paulo: Romanos, Coríntios, Gálatas, Efésios e as cartas pastorais.",
    teachers: ["Augustus Nicodemus", "Hernandes Dias Lopes"],
    modules: [
      {
        title: "O evangelho segundo Paulo",
        description: "Justificação, graça e vida cristã.",
        lessons: [
          {
            title: "Romanos: o evangelho da graça",
            summary: "Justificação pela fé.",
            duration_min: 30,
          },
          {
            title: "Gálatas e a liberdade cristã",
            summary: "Lei e graça.",
            duration_min: 24,
          },
          {
            title: "Cartas da prisão e pastorais",
            summary: "Efésios, Filipenses, Timóteo e Tito.",
            duration_min: 26,
          },
        ],
      },
    ],
  },
  {
    slug: "soteriologia",
    title: "Soteriologia (Doutrina da Salvação)",
    semester: 5,
    area: "Sistemático",
    hours: "60h",
    description:
      "A graça aplicada: eleição, chamado, regeneração, conversão, justificação, santificação e perseverança.",
    teachers: ["Augustus Nicodemus", "Elizeu Rodrigues"],
    modules: [
      {
        title: "A ordem da salvação",
        description: "Da eleição à glorificação.",
        lessons: [
          {
            title: "Regeneração e conversão",
            summary: "O novo nascimento, fé e arrependimento.",
            duration_min: 26,
          },
          {
            title: "Justificação pela fé",
            summary: "Declarados justos por causa de Cristo.",
            duration_min: 27,
          },
          {
            title: "Santificação e perseverança",
            summary: "Crescer em santidade até o fim.",
            duration_min: 24,
          },
        ],
      },
    ],
  },
  {
    slug: "pneumatologia",
    title: "Pneumatologia (Doutrina do Espírito Santo)",
    semester: 5,
    area: "Sistemático",
    hours: "60h",
    description:
      "A pessoa e a obra do Espírito Santo, com ênfase pentecostal: batismo no Espírito, dons espirituais e o fruto do Espírito.",
    teachers: ["Gutierres Siqueira", "Ciro Zibordi", "Osiel Gomes"],
    modules: [
      {
        title: "A pessoa do Espírito",
        description: "Divindade e obra do Espírito Santo.",
        lessons: [
          {
            title: "Quem é o Espírito Santo",
            summary: "Divindade e personalidade do Espírito.",
            duration_min: 25,
            videos: [
              v(
                "Gutierres Siqueira",
                "4pAZJ5rAu7g",
                "Gutierres Siqueira — Pneumatologia",
              ),
              s("Osiel Gomes", "quem é o Espírito Santo pneumatologia"),
            ],
          },
        ],
      },
      {
        title: "A obra do Espírito (ênfase pentecostal)",
        description: "Batismo no Espírito, dons e fruto.",
        lessons: [
          {
            title: "Batismo no Espírito Santo",
            summary: "A perspectiva pentecostal e o debate teológico.",
            duration_min: 28,
          },
          {
            title: "Dons e fruto do Espírito",
            summary: "Dons espirituais hoje e o caráter cristão.",
            duration_min: 26,
          },
        ],
      },
    ],
  },
  {
    slug: "cartas-gerais-hebreus",
    title: "Cartas Gerais e Hebreus",
    semester: 5,
    area: "Bíblico",
    hours: "40h",
    description:
      "Hebreus, Tiago, Pedro, João e Judas: fé, obras, sofrimento e perseverança.",
    teachers: ["Hernandes Dias Lopes", "Augustus Nicodemus"],
    modules: [
      {
        title: "Fé que persevera",
        description: "As epístolas gerais.",
        lessons: [
          {
            title: "Hebreus: a superioridade de Cristo",
            summary: "O sumo sacerdote da nova aliança.",
            duration_min: 26,
          },
          {
            title: "Tiago, Pedro, João e Judas",
            summary: "Fé prática e firmeza na verdade.",
            duration_min: 24,
          },
        ],
      },
    ],
  },
  {
    slug: "angelologia-demonologia",
    title: "Angelologia e Demonologia",
    semester: 5,
    area: "Sistemático",
    hours: "40h",
    description:
      "A doutrina dos anjos, de Satanás e dos demônios; a batalha espiritual à luz da Escritura.",
    teachers: ["Sezar Cavalcante", "Elizeu Rodrigues"],
    modules: [
      {
        title: "O mundo espiritual",
        description: "Anjos, demônios e batalha espiritual.",
        lessons: [
          {
            title: "Anjos: natureza e ministério",
            summary: "Seres criados a serviço de Deus.",
            duration_min: 22,
          },
          {
            title: "Satanás, demônios e batalha espiritual",
            summary: "Equilíbrio bíblico sobre o tema.",
            duration_min: 24,
          },
        ],
      },
    ],
  },

  // ======= 6º SEMESTRE — IGREJA, HISTÓRIA E ÚLTIMAS COISAS =======
  {
    slug: "eclesiologia",
    title: "Eclesiologia (Doutrina da Igreja)",
    semester: 6,
    area: "Sistemático",
    hours: "60h",
    description:
      "A natureza, as marcas, o governo, as ordenanças e a missão da Igreja.",
    teachers: ["Augustus Nicodemus", "Presley Camargo"],
    modules: [
      {
        title: "A Igreja de Cristo",
        description: "Natureza, marcas e governo.",
        lessons: [
          {
            title: "O que é a Igreja",
            summary: "Corpo de Cristo, povo de Deus, templo do Espírito.",
            duration_min: 25,
          },
          {
            title: "Batismo e Ceia do Senhor",
            summary: "As ordenanças instituídas por Cristo.",
            duration_min: 24,
          },
        ],
      },
    ],
  },
  {
    slug: "historia-da-igreja-1",
    title: "História da Igreja I (Patrística e Medieval)",
    semester: 6,
    area: "Histórico",
    hours: "60h",
    description:
      "Da Igreja apostólica aos concílios e à Idade Média: pais da Igreja, heresias e desenvolvimento doutrinário.",
    teachers: ["Presley Camargo", "Augustus Nicodemus"],
    modules: [
      {
        title: "A Igreja antiga",
        description: "Pais, concílios e credos.",
        lessons: [
          {
            title: "A era patrística e os concílios",
            summary: "Niceia, Calcedônia e a defesa da fé.",
            duration_min: 27,
            videos: [
              v(
                "Presley Camargo",
                "3S6XM1xRKws",
                "Presley Camargo — A História do Cristianismo no Século II",
              ),
              s("Presley Camargo", "concílios da igreja patrística história"),
            ],
          },
          {
            title: "A Igreja medieval",
            summary: "Agostinho, monasticismo e escolástica.",
            duration_min: 24,
          },
        ],
      },
    ],
  },
  {
    slug: "historia-da-igreja-2",
    title: "História da Igreja II (Reforma e Moderna)",
    semester: 6,
    area: "Histórico",
    hours: "60h",
    description:
      "A Reforma Protestante e a história moderna da Igreja: Lutero, Calvino, avivamentos e missões.",
    teachers: ["Heber Campos Jr", "Presley Camargo"],
    modules: [
      {
        title: "A Reforma e além",
        description: "Reforma, ortodoxia e avivamentos.",
        lessons: [
          {
            title: "A Reforma Protestante",
            summary: "Os cinco solas; Lutero e Calvino.",
            duration_min: 28,
          },
          {
            title: "Avivamentos e missões modernas",
            summary: "Wesley, Edwards e o movimento missionário.",
            duration_min: 24,
          },
        ],
      },
    ],
  },
  {
    slug: "historia-do-pentecostalismo",
    title: "História do Movimento Pentecostal",
    semester: 6,
    area: "Histórico",
    hours: "40h",
    description:
      "As origens e o desenvolvimento do pentecostalismo mundial e brasileiro; ondas pentecostais e neopentecostalismo.",
    teachers: ["Gutierres Siqueira", "Presley Camargo"],
    modules: [
      {
        title: "O avivamento pentecostal",
        description: "De Azusa ao Brasil.",
        lessons: [
          {
            title: "Azusa Street e as origens",
            summary: "O avivamento de 1906 e sua expansão.",
            duration_min: 24,
          },
          {
            title: "O pentecostalismo no Brasil",
            summary:
              "Assembleia de Deus, Congregação Cristã e as ondas seguintes.",
            duration_min: 26,
          },
        ],
      },
    ],
  },
  {
    slug: "escatologia",
    title: "Escatologia",
    semester: 6,
    area: "Sistemático",
    hours: "60h",
    description:
      "As últimas coisas: morte, estado intermediário, segunda vinda, ressurreição, milênio, juízo e a nova criação.",
    teachers: ["Ciro Zibordi", "Juliano Fraga"],
    modules: [
      {
        title: "A esperança cristã",
        description: "Escatologia individual e cósmica.",
        lessons: [
          {
            title: "Morte e estado intermediário",
            summary: "O que acontece após a morte.",
            duration_min: 24,
            videos: [
              v(
                "Ciro Zibordi",
                "_Oylb6-ktK0",
                "Ciro Zibordi — EBD e Escatologia",
              ),
              s("Juliano Fraga", "escatologia estado intermediário"),
            ],
          },
          {
            title: "Segunda vinda e ressurreição",
            summary: "A volta de Cristo e a esperança da ressurreição.",
            duration_min: 26,
          },
          {
            title: "As posições sobre o milênio",
            summary: "Pré, pós e amilenismo apresentados com equilíbrio.",
            duration_min: 25,
          },
        ],
      },
    ],
  },

  // ======= 7º SEMESTRE — MINISTÉRIO E DEFESA DA FÉ =======
  {
    slug: "homiletica",
    title: "Homilética (Arte da Pregação)",
    semester: 7,
    area: "Prático",
    hours: "60h",
    description:
      "Preparo e entrega de sermões bíblicos: exegese, estrutura, ilustração e comunicação eficaz.",
    teachers: ["Hernandes Dias Lopes", "Presley Camargo"],
    modules: [
      {
        title: "Do texto ao sermão",
        description: "Como preparar uma pregação expositiva.",
        lessons: [
          {
            title: "O que é pregação expositiva",
            summary: "Deixar o texto falar.",
            duration_min: 24,
          },
          {
            title: "Estrutura e entrega do sermão",
            summary: "Introdução, corpo, aplicação e conclusão.",
            duration_min: 26,
          },
        ],
      },
    ],
  },
  {
    slug: "apologetica",
    title: "Apologética Cristã",
    semester: 7,
    area: "Prático",
    hours: "60h",
    description:
      "A defesa racional da fé: existência de Deus, confiabilidade da Bíblia, ressurreição e resposta às objeções.",
    teachers: ["Sezar Cavalcante", "Augustus Nicodemus"],
    modules: [
      {
        title: "Defesa da fé",
        description: "Razões para crer.",
        lessons: [
          {
            title: "Existe Deus? Argumentos clássicos",
            summary: "Cosmológico, teleológico e moral.",
            duration_min: 27,
          },
          {
            title: "A confiabilidade da Bíblia e a ressurreição",
            summary: "Evidências históricas da fé cristã.",
            duration_min: 26,
          },
          {
            title: "Respondendo a seitas e heresias",
            summary: "Discernindo os desvios doutrinários.",
            duration_min: 24,
          },
        ],
      },
    ],
  },
  {
    slug: "missiologia",
    title: "Missiologia",
    semester: 7,
    area: "Prático",
    hours: "40h",
    description:
      "A missão de Deus, missões transculturais, contextualização e a Grande Comissão.",
    teachers: ["Augustus Nicodemus", "Presley Camargo"],
    modules: [
      {
        title: "A missão da Igreja",
        description: "Da Grande Comissão às missões hoje.",
        lessons: [
          {
            title: "A base bíblica das missões",
            summary: "A missio Dei e a Grande Comissão.",
            duration_min: 24,
          },
          {
            title: "Missões transculturais e contextualização",
            summary: "Levar o evangelho a todos os povos.",
            duration_min: 23,
          },
        ],
      },
    ],
  },
  {
    slug: "aconselhamento-pastoral",
    title: "Aconselhamento Pastoral",
    semester: 7,
    area: "Prático",
    hours: "40h",
    description:
      "Cuidado pastoral e aconselhamento bíblico: escuta, sabedoria e aplicação das Escrituras à vida.",
    teachers: ["Hernandes Dias Lopes", "Augustus Nicodemus"],
    modules: [
      {
        title: "Cuidar de pessoas",
        description: "Fundamentos do aconselhamento bíblico.",
        lessons: [
          {
            title: "Fundamentos do aconselhamento bíblico",
            summary: "A suficiência da Escritura no cuidado da alma.",
            duration_min: 24,
          },
          {
            title: "Temas comuns no aconselhamento",
            summary: "Sofrimento, culpa, ansiedade e conflitos.",
            duration_min: 23,
          },
        ],
      },
    ],
  },
  {
    slug: "etica-crista",
    title: "Ética Cristã",
    semester: 7,
    area: "Prático",
    hours: "60h",
    description:
      "Fundamentos da ética cristã e aplicação a temas contemporâneos: bioética, sexualidade, trabalho e sociedade.",
    teachers: ["Augustus Nicodemus", "Hernandes Dias Lopes"],
    modules: [
      {
        title: "Viver diante de Deus",
        description: "Ética fundamentada na Escritura.",
        lessons: [
          {
            title: "Fundamentos da ética cristã",
            summary: "A lei de Deus e o caráter cristão.",
            duration_min: 25,
          },
          {
            title: "Ética e temas contemporâneos",
            summary: "Bioética, sexualidade e vida pública.",
            duration_min: 26,
          },
        ],
      },
    ],
  },

  // ======= 8º SEMESTRE — PRÁTICA MINISTERIAL E SÍNTESE =======
  {
    slug: "teologia-pastoral-lideranca",
    title: "Teologia Pastoral e Liderança",
    semester: 8,
    area: "Prático",
    hours: "60h",
    description:
      "O ministério pastoral: chamado, caráter, liderança servidora e administração da igreja local.",
    teachers: ["Hernandes Dias Lopes", "Augustus Nicodemus"],
    modules: [
      {
        title: "O ministério pastoral",
        description: "Chamado, caráter e liderança.",
        lessons: [
          {
            title: "O chamado e o caráter do pastor",
            summary: "Requisitos bíblicos para a liderança.",
            duration_min: 24,
          },
          {
            title: "Liderança servidora e gestão da igreja",
            summary: "Pastorear como Cristo pastoreia.",
            duration_min: 23,
          },
        ],
      },
    ],
  },
  {
    slug: "educacao-crista-discipulado",
    title: "Educação Cristã e Discipulado",
    semester: 8,
    area: "Prático",
    hours: "40h",
    description:
      "Ensino e formação de discípulos: EBD, pedagogia cristã e formação de novos líderes.",
    teachers: ["Presley Camargo", "Elizeu Rodrigues"],
    modules: [
      {
        title: "Fazer discípulos",
        description: "Ensino e formação na igreja.",
        lessons: [
          {
            title: "Princípios do discipulado",
            summary: "Formar seguidores de Cristo.",
            duration_min: 22,
          },
          {
            title: "Educação cristã e EBD",
            summary: "Ensinar com método e propósito.",
            duration_min: 22,
          },
        ],
      },
    ],
  },
  {
    slug: "adoracao-louvor-liturgia",
    title: "Adoração, Louvor e Liturgia",
    semester: 8,
    area: "Prático",
    hours: "40h",
    description:
      "A teologia da adoração e a prática do culto cristão: elementos, música e ordem no culto.",
    teachers: ["Augustus Nicodemus", "Hernandes Dias Lopes"],
    modules: [
      {
        title: "Adorar em espírito e verdade",
        description: "Teologia e prática do culto.",
        lessons: [
          {
            title: "Teologia da adoração",
            summary: "O que é adorar segundo a Bíblia.",
            duration_min: 23,
          },
          {
            title: "Elementos e ordem do culto",
            summary: "Palavra, oração, cânticos e ordenanças.",
            duration_min: 22,
          },
        ],
      },
    ],
  },
  {
    slug: "evangelismo-plantacao-igrejas",
    title: "Evangelismo e Plantação de Igrejas",
    semester: 8,
    area: "Prático",
    hours: "40h",
    description:
      "Evangelismo pessoal e comunitário e os princípios bíblicos da plantação de novas igrejas.",
    teachers: ["Augustus Nicodemus", "Presley Camargo"],
    modules: [
      {
        title: "Anunciar e plantar",
        description: "Evangelismo e novas comunidades.",
        lessons: [
          {
            title: "Evangelismo bíblico",
            summary: "O conteúdo e os métodos da evangelização.",
            duration_min: 23,
          },
          {
            title: "Plantação de igrejas",
            summary: "Multiplicar comunidades saudáveis.",
            duration_min: 24,
          },
        ],
      },
    ],
  },
  {
    slug: "sintese-confissao-de-fe",
    title: "Teologia Sistemática: Síntese e Confissão de Fé (TCC)",
    semester: 8,
    area: "Síntese",
    hours: "60h",
    description:
      "Integração de todo o curso: revisão sistemática e elaboração da própria confissão de fé comentada como trabalho final.",
    teachers: ["Augustus Nicodemus", "Elizeu Rodrigues"],
    modules: [
      {
        title: "Amarrando tudo",
        description: "Síntese e trabalho final.",
        lessons: [
          {
            title: "Revisão sistemática das doutrinas",
            summary: "Um mapa de toda a teologia estudada.",
            duration_min: 28,
          },
          {
            title: "Trabalho final: minha confissão de fé comentada",
            summary: "Redigir e fundamentar a própria confissão de fé.",
            duration_min: 20,
          },
        ],
      },
    ],
  },
];

// ----------------------------------------------------------------------------
// Execução do seed (upsert idempotente)
// ----------------------------------------------------------------------------

async function upsertReturningId(knex, table, row, mergeCols) {
  const q = knex(table).insert(row).onConflict("slug");
  const [r] = await (mergeCols ? q.merge(mergeCols) : q.merge()).returning("id");
  return r.id;
}

exports.seed = async function seed(knex) {
  // curso "faculdade" (idempotente)
  const [course] = await knex("courses")
    .insert({
      slug: "bacharelado-em-teologia",
      title: "Bacharelado em Teologia",
      description:
        "Formação completa em Teologia (perspectiva evangélica pentecostal), do fundamento à prática ministerial, em 8 semestres.",
      kind: "faculdade",
      emoji: "🎓",
      sort_order: 0,
    })
    .onConflict("slug")
    .merge(["title", "description", "kind", "emoji"])
    .returning("id");
  const courseId = course.id;

  for (let si = 0; si < CURRICULUM.length; si++) {
    const subj = CURRICULUM[si];
    const subjectId = await upsertReturningId(knex, "subjects", {
      slug: subj.slug,
      title: subj.title,
      description: subj.description,
      semester: subj.semester,
      area: subj.area,
      hours: subj.hours,
      course_id: courseId,
      sort_order: si,
    });

    for (let mi = 0; mi < subj.modules.length; mi++) {
      const mod = subj.modules[mi];
      const moduleSlug = `${subj.slug}__m${mi + 1}`;
      const moduleId = await upsertReturningId(knex, "modules", {
        subject_id: subjectId,
        slug: moduleSlug,
        title: mod.title,
        description: mod.description ?? null,
        sort_order: mi,
      });

      for (let li = 0; li < mod.lessons.length; li++) {
        const les = mod.lessons[li];
        const lessonSlug = `${subj.slug}__m${mi + 1}__a${li + 1}`;
        // NÃO sobrescreve content (gerado/curado depois): faz merge só destes campos.
        const lessonId = await upsertReturningId(
          knex,
          "lessons",
          {
            module_id: moduleId,
            slug: lessonSlug,
            title: les.title,
            summary: les.summary ?? null,
            content: les.content ?? null,
            duration_min: les.duration_min ?? null,
            sort_order: li,
          },
          ["module_id", "title", "summary", "duration_min", "sort_order"],
        );

        // Só cria vídeos padrão se a aula ainda não tiver vídeos (preserva curadoria).
        const [{ c: vcount }] = await knex("videos")
          .where({ lesson_id: lessonId })
          .count("* as c");
        if (Number(vcount) === 0) {
          const videos =
            les.videos ?? subj.teachers.slice(0, 2).map((t) => s(t, les.title));
          await knex("videos").insert(
            videos.map((vid, vi) => ({
              lesson_id: lessonId,
              title: vid.title,
              teacher: vid.teacher ?? null,
              url: vid.url,
              youtube_id: vid.youtube_id ?? null,
              kind: vid.kind ?? "search",
              sort_order: vi,
            })),
          );
        }

        // Só cria materiais padrão se a aula ainda não tiver nenhum.
        const [{ c: rcount }] = await knex("resources")
          .where({ lesson_id: lessonId })
          .count("* as c");
        if (Number(rcount) === 0 && les.resources && les.resources.length) {
          await knex("resources").insert(
            les.resources.map((r, ri) => ({
              lesson_id: lessonId,
              title: r.title,
              url: r.url,
              type: r.type ?? "artigo",
              sort_order: ri,
            })),
          );
        }
      }
    }
  }

  const counts = {
    subjects: (await knex("subjects").count("* as c"))[0].c,
    modules: (await knex("modules").count("* as c"))[0].c,
    lessons: (await knex("lessons").count("* as c"))[0].c,
    videos: (await knex("videos").count("* as c"))[0].c,
  };
  console.log("Seed do currículo concluído:", counts);
};
