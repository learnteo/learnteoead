/**
 * Curso de EBD (Escola Bíblica Dominical) — pentecostal, com toques da
 * Congregação Cristã no Brasil (santidade, reverência, uso do véu, batismo no
 * Espírito com evidência de línguas). Formato de revista trimestral (13 lições).
 *
 * Seed aditivo e não-destrutivo (course-aware). Conteúdo e vídeos são
 * preenchidos depois pelos scripts/agentes.
 */

const YT = "https://www.youtube.com/results?search_query=";
const s = (teacher, query) => ({
  teacher,
  kind: "search",
  title: `${teacher} — ${query}`,
  url: YT + encodeURIComponent(`${teacher} ${query}`),
});
const TEACHERS = ["Elizeu Rodrigues", "Juliano Fraga"];

const TRIMESTRES = [
  {
    title: "1º Trimestre — Fundamentos da Fé Cristã",
    description: "As verdades essenciais da fé para todo cristão.",
    licoes: [
      ["A Bíblia: a Palavra de Deus", "Inspiração, autoridade e suficiência das Escrituras."],
      ["Quem é Deus: o Deus Trino", "Um só Deus em três pessoas: Pai, Filho e Espírito Santo."],
      ["A criação e o ser humano", "Criados à imagem de Deus, com propósito e dignidade."],
      ["O pecado e suas consequências", "A queda, a separação de Deus e a necessidade de salvação."],
      ["Jesus Cristo: verdadeiro Deus e verdadeiro homem", "A encarnação e a pessoa do Salvador."],
      ["A obra da cruz: salvação em Cristo", "A morte e ressurreição de Jesus pela nossa redenção."],
      ["Arrependimento e fé", "A resposta do pecador ao chamado do evangelho."],
      ["O novo nascimento", "Nascer de novo pela ação do Espírito Santo."],
      ["Justificação pela graça", "Declarados justos por meio da fé em Cristo."],
      ["A segurança da salvação", "A certeza da vida eterna em Cristo."],
      ["O batismo nas águas", "Ordenança do Senhor: batismo por imersão dos crentes."],
      ["A Santa Ceia do Senhor", "Memorial da morte de Cristo e comunhão dos santos."],
      ["A oração e a vida devocional", "A comunhão diária com Deus."],
    ],
  },
  {
    title: "2º Trimestre — Vida no Espírito e Santidade",
    description:
      "A vida cheia do Espírito e a santidade prática, com ênfases da tradição pentecostal e da CCB.",
    licoes: [
      ["O Espírito Santo: pessoa e obra", "A divindade e a atuação do Consolador."],
      ["O batismo no Espírito Santo", "A promessa do Pai e o revestimento de poder."],
      ["O falar em línguas", "A evidência inicial e o valor do dom de línguas."],
      ["Os dons do Espírito", "Dons para a edificação da igreja (1Co 12)."],
      ["O fruto do Espírito", "O caráter de Cristo formado no crente (Gl 5)."],
      ["Santidade: chamados para ser santos", "Sede santos, porque eu sou santo (1Pe 1.16)."],
      ["Separação do mundo e testemunho", "No mundo, mas não do mundo."],
      ["A reverência e a ordem no culto", "Adorar a Deus em espírito e em verdade, com temor."],
      ["O uso do véu e a mulher cristã", "O ensino de 1Coríntios 11 e a prática do véu."],
      ["A família cristã", "O lar segundo os princípios das Escrituras."],
      ["Mordomia cristã e generosidade", "A boa administração da vida e dos bens."],
      ["A esperança bendita: a volta de Cristo", "A segunda vinda e a vigilância do crente."],
      ["Perseverança e fidelidade até o fim", "Guardar a fé e correr a carreira cristã."],
    ],
  },
];

exports.seed = async function seed(knex) {
  const [course] = await knex("courses")
    .insert({
      slug: "ebd",
      title: "Escola Bíblica Dominical (EBD)",
      description:
        "Lições de EBD em formato de revista trimestral, na perspectiva pentecostal com toques da Congregação Cristã no Brasil (santidade, reverência, batismo no Espírito).",
      kind: "ebd",
      emoji: "📗",
      sort_order: 2,
    })
    .onConflict("slug")
    .merge(["title", "description", "kind", "emoji"])
    .returning("id");
  const courseId = course.id;

  const subjectSlug = "ebd-licoes";
  const [subj] = await knex("subjects")
    .insert({
      slug: subjectSlug,
      title: "Lições da EBD",
      description:
        "Revista de lições bíblicas para a Escola Bíblica Dominical — fundamentos da fé e vida no Espírito.",
      semester: 1,
      area: "EBD",
      hours: "—",
      course_id: courseId,
      sort_order: 200,
    })
    .onConflict("slug")
    .merge(["title", "description", "area", "course_id", "sort_order"])
    .returning("id");
  const subjectId = subj.id;

  for (let mi = 0; mi < TRIMESTRES.length; mi++) {
    const tri = TRIMESTRES[mi];
    const moduleSlug = `${subjectSlug}__m${mi + 1}`;
    const [mod] = await knex("modules")
      .insert({
        subject_id: subjectId,
        slug: moduleSlug,
        title: tri.title,
        description: tri.description,
        sort_order: mi,
      })
      .onConflict("slug")
      .merge(["title", "description", "sort_order"])
      .returning("id");
    const moduleId = mod.id;

    for (let li = 0; li < tri.licoes.length; li++) {
      const [titulo, resumo] = tri.licoes[li];
      const lessonSlug = `${subjectSlug}__m${mi + 1}__a${li + 1}`;
      const [les] = await knex("lessons")
        .insert({
          module_id: moduleId,
          slug: lessonSlug,
          title: `Lição ${li + 1} — ${titulo}`,
          summary: resumo,
          sort_order: li,
        })
        .onConflict("slug")
        .merge(["module_id", "title", "summary", "sort_order"])
        .returning("id");
      const lessonId = les.id;

      const [{ c }] = await knex("videos").where({ lesson_id: lessonId }).count("* as c");
      if (Number(c) === 0) {
        await knex("videos").insert(
          TEACHERS.map((t, i) => ({
            lesson_id: lessonId,
            title: `${t} — ${titulo}`,
            teacher: t,
            url: YT + encodeURIComponent(`${t} ${titulo}`),
            kind: "search",
            sort_order: i,
          })),
        );
      }
    }
  }

  console.log(
    `EBD: curso criado com ${TRIMESTRES.reduce((n, t) => n + t.licoes.length, 0)} lições.`,
  );
};
