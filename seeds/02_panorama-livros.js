/**
 * Disciplina: "Panorama dos Livros da Bíblia" — um panorama (texto + vídeo) de
 * cada um dos 66 livros, agrupados por blocos.
 *
 * Seed aditivo e não-destrutivo: cria a matéria/módulos/aulas por slug e só
 * insere vídeos padrão em aulas que ainda não têm vídeo (a curadoria e o
 * conteúdo são preenchidos depois pelos scripts/agentes).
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

// Professores de referência para exposição livro a livro.
const TEACHERS = ["Hernandes Dias Lopes", "Luiz Sayão"];

// Blocos → livros (título + resumo curto).
const BLOCOS = [
  {
    title: "Pentateuco",
    description: "Os cinco livros da Lei (Torá).",
    livros: [
      ["Gênesis", "As origens: criação, queda, aliança e os patriarcas."],
      ["Êxodo", "A libertação do Egito, a Lei e o Tabernáculo."],
      ["Levítico", "Santidade, sacrifícios e o sistema de culto."],
      ["Números", "A peregrinação de Israel no deserto."],
      ["Deuteronômio", "A renovação da aliança antes de entrar na terra."],
    ],
  },
  {
    title: "Livros Históricos",
    description: "De Josué a Ester: a história de Israel na terra.",
    livros: [
      ["Josué", "A conquista e a divisão da terra prometida."],
      ["Juízes", "Ciclos de apostasia, opressão e libertação."],
      ["Rute", "Fidelidade e redenção na linhagem do Messias."],
      ["1 Samuel", "De Samuel e Saul à ascensão de Davi."],
      ["2 Samuel", "O reinado de Davi: glórias e quedas."],
      ["1 Reis", "Salomão, o Templo e a divisão do reino."],
      ["2 Reis", "A queda de Israel e de Judá no exílio."],
      ["1 Crônicas", "A história de Davi sob a ótica do culto."],
      ["2 Crônicas", "Os reis de Judá e o Templo."],
      ["Esdras", "O retorno do exílio e a reconstrução do Templo."],
      ["Neemias", "A reconstrução dos muros de Jerusalém."],
      ["Ester", "A providência de Deus na proteção do seu povo."],
    ],
  },
  {
    title: "Poéticos e Sapienciais",
    description: "A literatura de sabedoria e adoração.",
    livros: [
      ["Jó", "O sofrimento do justo e a soberania de Deus."],
      ["Salmos", "O hinário de Israel: oração e louvor."],
      ["Provérbios", "Sabedoria prática para a vida diária."],
      ["Eclesiastes", "O sentido da vida debaixo do sol."],
      ["Cantares", "O amor conjugal e o amor de Deus por seu povo."],
    ],
  },
  {
    title: "Profetas Maiores",
    description: "Os grandes livros proféticos.",
    livros: [
      ["Isaías", "Juízo e consolação; o Servo Sofredor."],
      ["Jeremias", "O profeta chorão e a nova aliança."],
      ["Lamentações", "O lamento pela queda de Jerusalém."],
      ["Ezequiel", "A glória de Deus e a restauração de Israel."],
      ["Daniel", "Fidelidade no exílio e a soberania de Deus na história."],
    ],
  },
  {
    title: "Profetas Menores",
    description: "Os doze profetas menores.",
    livros: [
      ["Oseias", "O amor fiel de Deus diante da infidelidade."],
      ["Joel", "O dia do Senhor e o derramamento do Espírito."],
      ["Amós", "Justiça social e o juízo de Deus."],
      ["Obadias", "O juízo sobre Edom."],
      ["Jonas", "A misericórdia de Deus para as nações."],
      ["Miqueias", "Juízo, esperança e o Messias de Belém."],
      ["Naum", "A queda de Nínive."],
      ["Habacuque", "Do questionamento à fé: o justo viverá pela fé."],
      ["Sofonias", "O dia do Senhor e o remanescente."],
      ["Ageu", "A prioridade de reconstruir a casa de Deus."],
      ["Zacarias", "Visões de restauração e o Rei que vem."],
      ["Malaquias", "A última palavra do AT e a promessa do mensageiro."],
    ],
  },
  {
    title: "Evangelhos e Atos",
    description: "A vida de Cristo e o nascimento da Igreja.",
    livros: [
      ["Mateus", "Jesus, o Rei messiânico prometido."],
      ["Marcos", "Jesus, o Servo em ação."],
      ["Lucas", "Jesus, o Salvador de todos."],
      ["João", "Jesus, o Filho de Deus; crer para ter vida."],
      ["Atos", "O Espírito e a expansão da Igreja."],
    ],
  },
  {
    title: "Cartas Paulinas",
    description: "As epístolas do apóstolo Paulo.",
    livros: [
      ["Romanos", "O evangelho da graça e a justificação pela fé."],
      ["1 Coríntios", "Problemas e ordem na vida da igreja."],
      ["2 Coríntios", "O ministério e a fraqueza que glorifica a Deus."],
      ["Gálatas", "A liberdade do evangelho contra o legalismo."],
      ["Efésios", "A Igreja, corpo de Cristo, e a vida no Espírito."],
      ["Filipenses", "A alegria em Cristo em toda circunstância."],
      ["Colossenses", "A supremacia e a suficiência de Cristo."],
      ["1 Tessalonicenses", "Esperança e santidade diante da volta de Cristo."],
      ["2 Tessalonicenses", "Firmeza diante da volta do Senhor."],
      ["1 Timóteo", "Ordem, doutrina e liderança na igreja."],
      ["2 Timóteo", "Fidelidade ao evangelho até o fim."],
      ["Tito", "Sã doutrina e boas obras."],
      ["Filemom", "Perdão e reconciliação em Cristo."],
    ],
  },
  {
    title: "Cartas Gerais",
    description: "Hebreus e as epístolas gerais.",
    livros: [
      ["Hebreus", "A superioridade e suficiência de Cristo."],
      ["Tiago", "A fé que se prova nas obras."],
      ["1 Pedro", "Esperança e perseverança no sofrimento."],
      ["2 Pedro", "Crescimento e alerta contra falsos mestres."],
      ["1 João", "Comunhão, amor e certeza da salvação."],
      ["2 João", "Andar na verdade e no amor."],
      ["3 João", "Hospitalidade e fidelidade cristã."],
      ["Judas", "Contender pela fé contra a apostasia."],
    ],
  },
  {
    title: "Apocalipse",
    description: "A revelação de Jesus Cristo e a consumação.",
    livros: [["Apocalipse", "A vitória final de Cristo e a nova criação."]],
  },
];

exports.seed = async function seed(knex) {
  // curso temático próprio (idempotente)
  const [course] = await knex("courses")
    .insert({
      slug: "panorama-biblico",
      title: "Panorama dos Livros da Bíblia",
      description:
        "Um panorama (texto e vídeo) de cada um dos 66 livros da Bíblia: autor, contexto, tema, estrutura e mensagem.",
      kind: "tematico",
      emoji: "📖",
      sort_order: 1,
    })
    .onConflict("slug")
    .merge(["title", "description", "kind", "emoji"])
    .returning("id");
  const courseId = course.id;

  const subjectSlug = "panorama-dos-livros-da-biblia";
  const [subj] = await knex("subjects")
    .insert({
      slug: subjectSlug,
      title: "Panorama dos Livros da Bíblia",
      description:
        "Um panorama (texto e vídeo) de cada um dos 66 livros da Bíblia: autor, contexto, tema central, estrutura e mensagem para hoje.",
      semester: 1,
      area: "Panorama Bíblico",
      hours: "132h",
      course_id: courseId,
      sort_order: 100,
    })
    .onConflict("slug")
    .merge(["title", "description", "area", "hours", "sort_order", "course_id"])
    .returning("id");
  const subjectId = subj.id;

  for (let mi = 0; mi < BLOCOS.length; mi++) {
    const bloco = BLOCOS[mi];
    const moduleSlug = `${subjectSlug}__m${mi + 1}`;
    const [mod] = await knex("modules")
      .insert({
        subject_id: subjectId,
        slug: moduleSlug,
        title: bloco.title,
        description: bloco.description,
        sort_order: mi,
      })
      .onConflict("slug")
      .merge(["title", "description", "sort_order"])
      .returning("id");
    const moduleId = mod.id;

    for (let li = 0; li < bloco.livros.length; li++) {
      const [nome, resumo] = bloco.livros[li];
      const lessonSlug = `${subjectSlug}__m${mi + 1}__a${li + 1}`;
      const [les] = await knex("lessons")
        .insert({
          module_id: moduleId,
          slug: lessonSlug,
          title: nome,
          summary: resumo,
          sort_order: li,
        })
        .onConflict("slug")
        .merge(["module_id", "title", "summary", "sort_order"])
        .returning("id");
      const lessonId = les.id;

      const [{ c }] = await knex("videos")
        .where({ lesson_id: lessonId })
        .count("* as c");
      if (Number(c) === 0) {
        const videos = TEACHERS.map((t) => s(t, `${nome} panorama bíblico`));
        await knex("videos").insert(
          videos.map((v, vi) => ({
            lesson_id: lessonId,
            title: v.title,
            teacher: v.teacher,
            url: v.url,
            youtube_id: null,
            kind: "search",
            sort_order: vi,
          })),
        );
      }
    }
  }

  console.log(
    `Panorama dos Livros: matéria criada com ${BLOCOS.reduce((n, b) => n + b.livros.length, 0)} livros.`,
  );
};
