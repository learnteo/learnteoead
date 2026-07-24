/**
 * Gera e grava o texto de estudo (markdown) das lições da EBD.
 * Não cria vídeos, links de busca nem resources — só `lessons.content`.
 *
 * Uso: node scripts/gerar-conteudo-ebd.js [--dry-run]
 */
require("dotenv").config();
const knex = require("knex")(require("../knexfile"));
const ENRIQUECIMENTO = require("./data/ebd-enriquecimento");

/**
 * @typedef {{ titulo: string, resumo: string, pontos: string[], textos: string[], aplicacao: string, reflexao: string[], nota?: string }} Licao
 */

/** @type {Record<string, Licao>} */
const LICOES = {
  "ebd-licoes__m1__a1": {
    titulo: "A Bíblia: a Palavra de Deus",
    resumo: "Inspiração, autoridade e suficiência das Escrituras.",
    pontos: [
      "A Bíblia é a revelação escrita de Deus, inspirada pelo Espírito Santo (2Tm 3.16-17; 2Pe 1.20-21).",
      "Ela é a regra suficiente de fé e prática: nada se acrescenta nem se tira do cânon bíblico para governar a igreja.",
      "A Escritura interpreta a Escritura; tradição e experiência se submetem à Palavra, nunca o contrário.",
      "O poder da Bíblia está em apontar Cristo e conduzir à salvação pela fé (Rm 1.16; Jo 5.39).",
    ],
    textos: ["2 Timóteo 3.16-17", "2 Pedro 1.20-21", "Salmo 119.105", "Hebreus 4.12"],
    aplicacao:
      "Estabeleça um plano simples de leitura diária. Antes de ouvir opiniões sobre um tema, abra a Bíblia. Em dúvidas doutrinárias, pergunte: o que dizem as Escrituras?",
    reflexao: [
      "Você trata a Bíblia como autoridade final ou apenas como inspiração opcional?",
      "Que hábito concreto pode fortalecer sua meditação na Palavra esta semana?",
    ],
  },
  "ebd-licoes__m1__a2": {
    titulo: "Quem é Deus: o Deus Trino",
    resumo: "Um só Deus em três pessoas: Pai, Filho e Espírito Santo.",
    pontos: [
      "Há um só Deus verdadeiro, eterno e soberano (Dt 6.4; Is 45.5).",
      "Esse único Deus subsiste eternamente em três Pessoas distintas: Pai, Filho e Espírito Santo (Mt 28.19; 2Co 13.13).",
      "O Pai planeja, o Filho realiza a redenção, o Espírito aplica a salvação — sem divisão de essência.",
      "Negar a Trindade ou confundir as Pessoas distorce o evangelho e a oração cristã.",
    ],
    textos: ["Deuteronômio 6.4", "Mateus 28.19", "João 1.1-3", "2 Coríntios 13.13"],
    aplicacao:
      "Ore ao Pai, em nome de Jesus, na dependência do Espírito. Ao adorar, evite fórmulas que tratem o Filho ou o Espírito como criaturas.",
    reflexao: [
      "Como a Trindade aparece na sua vida de oração e culto?",
      "Você conseguiria explicar, com simplicidade bíblica, por que cremos em um só Deus em três Pessoas?",
    ],
  },
  "ebd-licoes__m1__a3": {
    titulo: "A criação e o ser humano",
    resumo: "Criados à imagem de Deus, com propósito e dignidade.",
    pontos: [
      "Deus criou todas as coisas pela sua Palavra; o mundo não é acaso (Gn 1; Hb 11.3).",
      "O ser humano foi feito à imagem de Deus — dignidade, responsabilidade e capacidade de comunhão (Gn 1.26-27).",
      "Homem e mulher foram criados com igualdade de valor e papéis distintos no propósito divino.",
      "A criação declara a glória de Deus e exige gratidão, cuidado e obediência (Sl 19.1; Rm 1.20).",
    ],
    textos: ["Gênesis 1.1", "Gênesis 1.26-28", "Salmo 8", "Salmo 139.13-16"],
    aplicacao:
      "Rejeite visões que reduzam a pessoa a produto biológico sem alma. Honre a vida, o trabalho e o próximo como portadores da imagem de Deus.",
    reflexao: [
      "De que modo a doutrina da criação molda sua ética no trabalho e nos relacionamentos?",
      "Você reconhece seu corpo e sua vocação como dádivas do Criador?",
    ],
  },
  "ebd-licoes__m1__a4": {
    titulo: "O pecado e suas consequências",
    resumo: "A queda, a separação de Deus e a necessidade de salvação.",
    pontos: [
      "O pecado entrou no mundo pela desobediência de Adão e se espalhou a todos (Gn 3; Rm 5.12).",
      "Pecado é transgressão da lei de Deus e também natureza caída — inclinada ao mal (1Jo 3.4; Jr 17.9).",
      "Consequências: culpa, morte espiritual, corrupção moral e julgamento (Rm 6.23; Ef 2.1-3).",
      "Nenhuma reforma moral humana cancela a dívida; precisamos de um Salvador.",
    ],
    textos: ["Gênesis 3.1-19", "Romanos 3.23", "Romanos 5.12", "Romanos 6.23"],
    aplicacao:
      "Nomeie o pecado pelo nome bíblico, sem eufemismos. Confesse a Deus (1Jo 1.9) e fuja das ocasiões de queda.",
    reflexao: [
      "Há áreas em que você minimiza o pecado chamando-o de “fraqueza” ou “jeito de ser”?",
      "Como a doutrina do pecado aumenta sua gratidão pela cruz?",
    ],
  },
  "ebd-licoes__m1__a5": {
    titulo: "Jesus Cristo: verdadeiro Deus e verdadeiro homem",
    resumo: "A encarnação e a pessoa do Salvador.",
    pontos: [
      "Jesus é o Verbo eterno, Deus verdadeiro (Jo 1.1; Cl 2.9; Tt 2.13).",
      "Ele se fez verdadeiramente homem: nasceu de mulher, sentiu fome, cansaço e dor, porém sem pecado (Hb 2.14-17; 4.15).",
      "Só alguém plenamente Deus e plenamente homem pode mediar entre Deus e os homens (1Tm 2.5).",
      "Negar a divindade ou a humanidade de Cristo é abandonar o evangelho histórico.",
    ],
    textos: ["João 1.1-14", "Filipenses 2.5-11", "Colossenses 1.15-20", "Hebreus 4.14-16"],
    aplicacao:
      "Adore a Cristo como Senhor. Confie nele como o único mediador. Imitem sua humildade e obediência.",
    reflexao: [
      "Sua fé confessa Jesus apenas como “exemplo” ou também como Deus encarnado e Salvador?",
      "Como a humanidade de Cristo anima você a buscar o trono da graça?",
    ],
  },
  "ebd-licoes__m1__a6": {
    titulo: "A obra da cruz: salvação em Cristo",
    resumo: "A morte e ressurreição de Jesus pela nossa redenção.",
    pontos: [
      "Na cruz, Cristo carregou nossos pecados e satisfez a justiça de Deus (Is 53; 1Pe 2.24).",
      "Sua morte foi substitutiva e suficiente; não precisa ser repetida (Hb 10.12-14).",
      "A ressurreição confirma a vitória sobre o pecado e a morte (1Co 15.3-4, 17).",
      "Salvação é pela graça, mediante a fé, não por obras (Ef 2.8-9).",
    ],
    textos: ["Isaías 53.4-6", "Romanos 5.6-11", "1 Coríntios 15.1-4", "Efésios 2.8-9"],
    aplicacao:
      "Pregue a si mesmo o evangelho diariamente. Afaste-se de qualquer mensagem que acrescente méritos humanos à cruz.",
    reflexao: [
      "Você confia plenamente na obra concluída de Cristo ou ainda tenta “completar” a salvação?",
      "Como a ressurreição muda sua esperança diante da morte?",
    ],
  },
  "ebd-licoes__m1__a7": {
    titulo: "Arrependimento e fé",
    resumo: "A resposta do pecador ao chamado do evangelho.",
    pontos: [
      "Arrependimento é mudança de mente e direção: abandonar o pecado e voltar-se a Deus (At 3.19; 17.30).",
      "Fé salvadora é confiar em Cristo e em sua obra, não mera concordância intelectual (Jo 3.16; Rm 10.9-10).",
      "Arrependimento e fé são dons da graça e respostas inseparáveis ao evangelho.",
      "Sem arrependimento não há conversão genuína; sem fé não há justificação.",
    ],
    textos: ["Marcos 1.15", "Atos 20.21", "Romanos 10.9-13", "2 Coríntios 7.10"],
    aplicacao:
      "Examine se há pecados acariciados. Exercite a fé ouvindo a Palavra e obedecendo-a (Rm 10.17).",
    reflexao: [
      "Seu arrependimento produz frutos ou apenas remorso passageiro?",
      "Em que áreas você precisa confiar mais em Cristo e menos em si mesmo?",
    ],
  },
  "ebd-licoes__m1__a8": {
    titulo: "O novo nascimento",
    resumo: "Nascer de novo pela ação do Espírito Santo.",
    pontos: [
      "Ninguém entra no Reino sem nascer de novo (Jo 3.3-8).",
      "A regeneração é obra soberana do Espírito: vida nova, coração novo (Ez 36.26-27; Tt 3.5).",
      "O novo nascimento precede e produz a vida de fé e santidade; não é reforma externa.",
      "Sinais do nascido de Deus: amor aos irmãos, obediência e vitória sobre o mundo (1Jo 3–5).",
    ],
    textos: ["João 3.1-8", "Ezequiel 36.26-27", "Tito 3.4-7", "1 João 5.1"],
    aplicacao:
      "Não confunda tradição religiosa com regeneração. Peça ao Espírito sensibilidade à Palavra e ódio ao pecado.",
    reflexao: [
      "Há evidências de vida nova em você, ou apenas costumes religiosos?",
      "Como você cultiva dependência do Espírito no dia a dia?",
    ],
  },
  "ebd-licoes__m1__a9": {
    titulo: "Justificação pela graça",
    resumo: "Declarados justos por meio da fé em Cristo.",
    pontos: [
      "Justificação é declaração forense de Deus: o pecador é declarado justo em Cristo (Rm 3.21-26).",
      "A base é a justiça de Cristo imputada; o meio é a fé, não as obras da lei (Rm 4; Gl 2.16).",
      "Justificados pela fé, temos paz com Deus (Rm 5.1).",
      "Boas obras seguem a justificação como fruto, nunca como causa (Ef 2.10).",
    ],
    textos: ["Romanos 3.21-28", "Romanos 5.1", "Gálatas 2.16", "Filipenses 3.8-9"],
    aplicacao:
      "Descanse na justiça de Cristo quando a consciência acusar. Sirva a Deus por gratidão, não para “ganhar” aceitação.",
    reflexao: [
      "Você vive como alguém já justificado ou como alguém ainda tentando se justificar?",
      "Que obras de gratidão podem fluir da sua justificação esta semana?",
    ],
  },
  "ebd-licoes__m1__a10": {
    titulo: "A segurança da salvação",
    resumo: "A certeza da vida eterna em Cristo.",
    pontos: [
      "A salvação verdadeira é obra de Deus do início ao fim (Fp 1.6; Jo 10.28-29).",
      "A certeza se apoia nas promessas de Deus, no testemunho do Espírito e nos frutos da regeneração (Rm 8.16; 1Jo 5.13).",
      "Segurança não é presunção: quem permanece no pecado deliberado deve examinar-se (Hb 10.26-31; 2Co 13.5).",
      "A perseverança dos santos é preservada por Deus e evidenciada na fé que continua.",
    ],
    textos: ["João 10.27-30", "Romanos 8.31-39", "1 João 5.11-13", "Filipenses 1.6"],
    aplicacao:
      "Alimente a certeza pela Palavra e pela comunhão. Fuja tanto do desespero quanto da soberba espiritual.",
    reflexao: [
      "Sua certeza está em sentimentos ou nas promessas de Cristo?",
      "Há frutos que confirmam que você pertence ao Senhor?",
    ],
  },
  "ebd-licoes__m1__a11": {
    titulo: "O batismo nas águas",
    resumo: "Ordenança do Senhor: batismo por imersão dos crentes.",
    pontos: [
      "O batismo é ordenança de Cristo para os que creram (Mt 28.19; At 2.41).",
      "Simboliza união com a morte e ressurreição de Cristo (Rm 6.3-4).",
      "É para crentes confessos; não regenera por si, mas obedece e testemunha publicamente.",
      "A forma bíblica aponta para imersão, coerente com o sentido de “batizar” e com os exemplos do NT.",
    ],
    textos: ["Mateus 28.18-20", "Atos 8.36-39", "Romanos 6.3-4", "1 Pedro 3.21"],
    aplicacao:
      "Se você crê e ainda não foi batizado, busque a igreja para obedecer. Se já foi, viva de modo coerente com essa identificação com Cristo.",
    reflexao: [
      "O batismo em sua vida foi obediência viva ou apenas rito social?",
      "Como sua vida pública testemunha a fé confessada no batismo?",
    ],
  },
  "ebd-licoes__m1__a12": {
    titulo: "A Santa Ceia do Senhor",
    resumo: "Memorial da morte de Cristo e comunhão dos santos.",
    pontos: [
      "A Ceia foi instituída por Jesus na noite em que foi traído (Mt 26.26-29; 1Co 11.23-26).",
      "É memorial da sua morte, proclamação do evangelho e antecipação de sua volta.",
      "Exige autoexame: participar indignamente atrai disciplina do Senhor (1Co 11.27-32).",
      "Une a igreja em comunhão ao redor da cruz, em reverência e amor fraternal.",
    ],
    textos: ["Mateus 26.26-29", "1 Coríntios 10.16-17", "1 Coríntios 11.23-32"],
    aplicacao:
      "Prepare o coração antes da Ceia: confesse pecados, reconcilie-se com os irmãos, medite na cruz.",
    reflexao: [
      "Você participa da Ceia com reverência ou por costume?",
      "Há alguém com quem você precisa se reconciliar antes de partir o pão?",
    ],
  },
  "ebd-licoes__m1__a13": {
    titulo: "A oração e a vida devocional",
    resumo: "A comunhão diária com Deus.",
    pontos: [
      "Oração é comunhão com o Pai, pelo Filho, no Espírito (Mt 6.5-13; Ef 6.18).",
      "Inclui adoração, confissão, ações de graças e súplicas.",
      "A vida devocional une Palavra, oração e obediência; sem isso a fé esfria.",
      "Perserverança na oração é marca de discípulos (Lc 18.1; 1Ts 5.17).",
    ],
    textos: ["Mateus 6.5-15", "João 15.7", "Filipenses 4.6-7", "Colossenses 4.2"],
    aplicacao:
      "Defina horário e lugar para orar. Ore a Palavra. Inclua intercessão pela igreja e pelos perdidos.",
    reflexao: [
      "Sua oração é diálogo com Deus ou lista apressada de pedidos?",
      "Que ajuste prático fortalecerá sua vida devocional nesta semana?",
    ],
  },
  "ebd-licoes__m2__a1": {
    titulo: "O Espírito Santo: pessoa e obra",
    resumo: "A divindade e a atuação do Consolador.",
    pontos: [
      "O Espírito Santo é Pessoa divina, não força impessoal (At 5.3-4; Jo 14.16-17).",
      "Ele convence do pecado, regenera, habita, ensina, consola e glorifica a Cristo (Jo 16.7-14).",
      "Toda a vida cristã depende da presença e do poder do Espírito.",
      "Não entristeçamos nem apaguemos o Espírito (Ef 4.30; 1Ts 5.19).",
    ],
    textos: ["João 14.16-26", "João 16.7-15", "Atos 5.3-4", "Romanos 8.9-16"],
    aplicacao:
      "Peça sensibilidade à voz do Espírito pela Palavra. Fuja do que entristece o Espírito: amargura, impureza, mentira.",
    reflexao: [
      "Você relaciona-se com o Espírito como Pessoa ou como “energia”?",
      "Em que área precisa de mais dependência do Consolador?",
    ],
  },
  "ebd-licoes__m2__a2": {
    titulo: "O batismo no Espírito Santo",
    resumo: "A promessa do Pai e o revestimento de poder.",
    pontos: [
      "Jesus prometeu o revestimento de poder do alto para testemunhar (Lc 24.49; At 1.8).",
      "No Pentecostes, a igreja foi batizada no Espírito para missão e ousadia (At 2).",
      "Na perspectiva pentecostal, buscamos o batismo no Espírito como experiência de poder e consagração, distinta da regeneração.",
      "O alvo não é sensacionalismo, mas capacitar para santidade, serviço e evangelização.",
    ],
    textos: ["Atos 1.4-8", "Atos 2.1-4", "Atos 2.38-39", "Efésios 5.18"],
    aplicacao:
      "Busque a plenitude do Espírito com fome santa, em oração e obediência. Permaneça cheio do Espírito diariamente.",
    reflexao: [
      "Você busca o poder do Espírito para testemunhar ou apenas para experiências?",
      "Há áreas de temor em que precisa do revestimento do alto?",
    ],
    nota: "Ênfase pentecostal: o batismo no Espírito capacita para o testemunho, em continuidade com Atos.",
  },
  "ebd-licoes__m2__a3": {
    titulo: "O falar em línguas",
    resumo: "A evidência inicial e o valor do dom de línguas.",
    pontos: [
      "Em Atos, o derramamento do Espírito veio acompanhado de línguas (At 2; 10; 19).",
      "Na tradição pentecostal, o falar em línguas é entendido como evidência inicial do batismo no Espírito.",
      "Em 1 Coríntios 12–14, línguas edificam o próprio crente e, com interpretação, edificam a igreja.",
      "Tudo deve ocorrer com ordem, amor e submissão à Palavra — sem orgulho espiritual.",
    ],
    textos: ["Atos 2.1-11", "Atos 10.44-46", "1 Coríntios 14.1-5", "1 Coríntios 14.39-40"],
    aplicacao:
      "Deseje os dons espirituais com amor. No culto, priorize a edificação de todos. Em particular, ore no Espírito com gratidão.",
    reflexao: [
      "Seu interesse por línguas está ligado ao amor e à edificação?",
      "Como você guarda a ordem bíblica no exercício dos dons?",
    ],
    nota: "Perspectiva pentecostal clássica, com equilíbrio pastoral de 1 Coríntios 14.",
  },
  "ebd-licoes__m2__a4": {
    titulo: "Os dons do Espírito",
    resumo: "Dons para a edificação da igreja (1Co 12).",
    pontos: [
      "O Espírito distribui dons soberanamente para o bem comum (1Co 12.4-11).",
      "Há diversidade de operações, mas um só corpo em Cristo.",
      "Dons sem amor nada aproveitam (1Co 13).",
      "Os dons não são para status, mas para serviço, consolo e edificação mútua.",
    ],
    textos: ["1 Coríntios 12.1-11", "1 Coríntios 12.27-31", "1 Coríntios 13.1-3", "Romanos 12.6-8"],
    aplicacao:
      "Identifique como você pode servir no corpo. Valorize os dons dos outros. Busque os melhores dons com motivação de amor.",
    reflexao: [
      "Você inveja dons alheios ou celebra a diversidade do corpo?",
      "Que serviço concreto o Espírito tem colocado diante de você?",
    ],
  },
  "ebd-licoes__m2__a5": {
    titulo: "O fruto do Espírito",
    resumo: "O caráter de Cristo formado no crente (Gl 5).",
    pontos: [
      "O fruto do Espírito é o caráter de Cristo produzido em nós (Gl 5.22-23).",
      "Contrasta com as obras da carne; quem é de Cristo crucificou a carne (Gl 5.19-24).",
      "Fruto cresce por permanência em Cristo e caminhada no Espírito (Jo 15; Gl 5.16).",
      "Dons sem fruto geram desastre; o caráter autentica o ministério.",
    ],
    textos: ["Gálatas 5.16-25", "João 15.1-8", "Efésios 5.8-10", "Colossenses 3.12-15"],
    aplicacao:
      "Escolha um aspecto do fruto (paciência, domínio próprio, amor…) e pratique-o de propósito esta semana, em oração.",
    reflexao: [
      "O que as pessoas mais próximas diriam do seu “fruto”?",
      "Quais obras da carne ainda precisam ser crucificadas?",
    ],
  },
  "ebd-licoes__m2__a6": {
    titulo: "Santidade: chamados para ser santos",
    resumo: "Sede santos, porque eu sou santo (1Pe 1.16).",
    pontos: [
      "Santidade é separação para Deus e pureza de vida (1Pe 1.15-16; Hb 12.14).",
      "Somos santificados em Cristo e chamados a progredir em santificação prática.",
      "Sem santidade ninguém verá o Senhor; a graça treina para negar a impiedade (Tt 2.11-14).",
      "Santidade abrange pensamentos, palavras, olhos, relacionamentos e hábitos.",
    ],
    textos: ["1 Pedro 1.13-16", "Hebreus 12.14", "1 Tessalonicenses 4.3-7", "Tito 2.11-14"],
    aplicacao:
      "Faça uma “faxina santa”: mídias, conversas e ambientes que alimentam a carne. Busque companhia que edifique.",
    reflexao: [
      "Há alguma área “negociada” com o pecado?",
      "Como a santidade de Deus motiva sua santidade prática?",
    ],
    nota: "Ênfase compartilhada com a tradição de santidade e reverência da CCB.",
  },
  "ebd-licoes__m2__a7": {
    titulo: "Separação do mundo e testemunho",
    resumo: "No mundo, mas não do mundo.",
    pontos: [
      "Amizade com o mundo é inimizade contra Deus (Tg 4.4; 1Jo 2.15-17).",
      "Separação não é isolamento odiador, mas recusa dos valores e práticas que se opõem a Cristo.",
      "Somos luz e sal: presença santa que testemunha (Mt 5.13-16).",
      "O testemunho autêntico une lábios e vida — coerência evangelística.",
    ],
    textos: ["Romanos 12.1-2", "1 João 2.15-17", "João 17.14-18", "Mateus 5.13-16"],
    aplicacao:
      "Identifique pressões do mundo sobre você (ambição, impureza, entretenimento). Substitua por hábitos do Reino e compartilhe Cristo com alguém.",
    reflexao: [
      "Em que ponto você está mais “conformado” do que transformado?",
      "Seu testemunho é visível no trabalho/escola/família?",
    ],
  },
  "ebd-licoes__m2__a8": {
    titulo: "A reverência e a ordem no culto",
    resumo: "Adorar a Deus em espírito e em verdade, com temor.",
    pontos: [
      "Deus deve ser adorado em espírito e em verdade (Jo 4.23-24).",
      "O culto exige reverência: Deus é fogo consumidor (Hb 12.28-29).",
      "“Tudo aconteça com decência e ordem” (1Co 14.40) — sem confusão nem irreverência.",
      "A centralidade do culto é a glória de Deus e a edificação da igreja pela Palavra.",
    ],
    textos: ["João 4.23-24", "Hebreus 12.28-29", "1 Coríntios 14.26-40", "Salmo 95.1-7"],
    aplicacao:
      "Chegue ao culto preparado. Guarde o silêncio reverente quando apropriado. Participe com o coração, não como espectador.",
    reflexao: [
      "Seu comportamento no culto comunica temor a Deus ou casualidade?",
      "Como você pode edificar os irmãos no próximo culto?",
    ],
    nota: "Toque de reverência e ordem, valorizados na tradição da CCB.",
  },
  "ebd-licoes__m2__a9": {
    titulo: "O uso do véu e a mulher cristã",
    resumo: "O ensino de 1Coríntios 11 e a prática do véu.",
    pontos: [
      "Em 1 Coríntios 11, Paulo trata de ordem, autoridade e decoro no culto.",
      "O texto fala de cobertura da cabeça da mulher ao orar ou profetizar, ligado à criação e aos anjos (1Co 11.2-16).",
      "Na tradição que observa o véu, a prática expressa obediência, modéstia e distinção dos papéis no culto.",
      "Independentemente do debate externo, o espírito do texto é reverência, ordem e submissão a Cristo.",
    ],
    textos: ["1 Coríntios 11.2-16", "1 Timóteo 2.9-10", "1 Pedro 3.3-4"],
    aplicacao:
      "Busque entender o texto com humildade. Pratique modéstia e temor a Deus. Evite debates orgulhosos; priorize santidade e unidade.",
    reflexao: [
      "Sua postura no culto reflete reverência e decoro bíblicos?",
      "Como homens e mulheres podem honrar juntos a ordem de Deus na igreja?",
    ],
    nota: "Lição alinhada à prática e ênfase de santidade/reverência da Congregação Cristã no Brasil.",
  },
  "ebd-licoes__m2__a10": {
    titulo: "A família cristã",
    resumo: "O lar segundo os princípios das Escrituras.",
    pontos: [
      "A família foi instituída por Deus (Gn 2.24).",
      "Maridos amam como Cristo; esposas respeitam; filhos obedecem; pais não provocam (Ef 5.22–6.4).",
      "O lar é primeira igreja: culto doméstico, disciplina amorosa e hospitalidade.",
      "Famílias quebradas encontram restauração na graça, sem abandonar o padrão bíblico.",
    ],
    textos: ["Gênesis 2.18-24", "Efésios 5.22–6.4", "Colossenses 3.18-21", "Salmo 127"],
    aplicacao:
      "Estabeleça um momento de Palavra e oração em família. Peça perdão onde houver feridas. Priorize presença amorosa sobre “coisas”.",
    reflexao: [
      "Qual papel bíblico você mais precisa viver melhor em casa?",
      "Como sua família pode ser testemunho do evangelho?",
    ],
  },
  "ebd-licoes__m2__a11": {
    titulo: "Mordomia cristã e generosidade",
    resumo: "A boa administração da vida e dos bens.",
    pontos: [
      "Tudo pertence a Deus; somos mordomos (Sl 24.1; 1Co 4.2).",
      "Mordomia abrange tempo, talentos, corpo e recursos financeiros.",
      "A generosidade é graça que glorifica a Deus e socorre os santos (2Co 8–9).",
      "Dar com alegria, proporcionalidade e propósito — não por manipulação.",
    ],
    textos: ["Malaquias 3.8-10", "2 Coríntios 9.6-8", "Provérbios 3.9-10", "Lucas 16.10-13"],
    aplicacao:
      "Faça um orçamento simples diante de Deus. Pratique generosidade planejada. Elimine dívidas tolas e desperdício.",
    reflexao: [
      "Seu dinheiro revela o que seu coração ama?",
      "Como você pode ser mais fiel no pouco?",
    ],
  },
  "ebd-licoes__m2__a12": {
    titulo: "A esperança bendita: a volta de Cristo",
    resumo: "A segunda vinda e a vigilância do crente.",
    pontos: [
      "Jesus voltará visível e glorioso (At 1.11; Tt 2.13).",
      "Essa esperança purifica e motiva à vigilância (1Jo 3.2-3; Mt 24.42).",
      "Haverá ressurreição, juízo e consumação do Reino.",
      "Não vivemos de especulação sensacionalista, mas de fidelidade até ele vir.",
    ],
    textos: ["Tito 2.11-14", "1 Tessalonicenses 4.13-18", "Mateus 24.29-44", "Apocalipse 22.12-20"],
    aplicacao:
      "Viva cada dia pronto para encontrar o Senhor. Invista no que é eterno: evangelho, santidade e amor.",
    reflexao: [
      "A volta de Cristo é esperança viva para você ou doutrina distante?",
      "O que mudaria amanhã se você levasse a sério “eis que venho sem demora”?",
    ],
  },
  "ebd-licoes__m2__a13": {
    titulo: "Perseverança e fidelidade até o fim",
    resumo: "Guardar a fé e correr a carreira cristã.",
    pontos: [
      "A vida cristã é corrida que exige perseverança (Hb 12.1-3).",
      "Fidelidade é obediência constante no pouco e no muito (Ap 2.10).",
      "Deus preserva os seus, e os seus perseveram na fé (Jd 24; Cl 1.21-23).",
      "Até o fim: na doutrina, no amor, no serviço e na esperança.",
    ],
    textos: ["Hebreus 12.1-3", "2 Timóteo 4.7-8", "Apocalipse 2.10", "1 Coríntios 15.58"],
    aplicacao:
      "Não desista no cansaço. Busque comunhão, Palavra e accountability. Termine bem o que Deus confiou a você.",
    reflexao: [
      "Onde a tentação de desistir tem sido mais forte?",
      "Que passo de fidelidade você dará esta semana, mesmo sem “ânimo”?",
    ],
  },
};

function renderMarkdown(slug, data) {
  const rico = ENRIQUECIMENTO[slug];
  if (!rico) {
    throw new Error(`Sem enriquecimento para ${slug}`);
  }

  const nota = data.nota ? `\n> **Nota:** ${data.nota}\n` : "";
  const textos = data.textos.map((t) => `> **${t}**`).join("\n\n");
  const secoes = rico.secoes
    .map((s) => `### ${s.titulo}\n\n${s.texto}`)
    .join("\n\n");
  const pontos = data.pontos.map((p) => `- ${p}`).join("\n");
  const reflexao = (rico.reflexao || data.reflexao)
    .map((q, i) => `${i + 1}. ${q}`)
    .join("\n");
  const ensinar = rico.ensinar.map((d) => `- ${d}`).join("\n");

  return `## ${data.titulo}

${data.resumo}
${nota}
${rico.intro}

${secoes}

### Em síntese

${pontos}

### Textos-chave

${textos}

### Aplicação prática

${rico.aplicacao}

### Para refletir

${reflexao}

### Para o professor

${ensinar}

---

*Lição da Escola Bíblica Dominical — perspectiva evangélica pentecostal.*
`;
}

async function main() {
  const dryRun = process.argv.includes("--dry-run");

  // Corrige título do curso se estiver truncado
  if (!dryRun) {
    await knex("courses")
      .where({ slug: "ebd" })
      .update({
        title: "Escola Bíblica Dominical (EBD)",
        description:
          "Lições de EBD em formato de revista trimestral, na perspectiva pentecostal com toques da Congregação Cristã no Brasil (santidade, reverência, batismo no Espírito).",
      });
  }

  const lessons = await knex("lessons")
    .join("modules", "lessons.module_id", "modules.id")
    .join("subjects", "modules.subject_id", "subjects.id")
    .join("courses", "subjects.course_id", "courses.id")
    .where("courses.slug", "ebd")
    .select("lessons.id", "lessons.slug", "lessons.title");

  let updated = 0;
  let missing = 0;

  for (const les of lessons) {
    const data = LICOES[les.slug];
    if (!data) {
      missing++;
      console.log(`MISS sem template: ${les.slug}`);
      continue;
    }
    const content = renderMarkdown(les.slug, data);
    if (dryRun) {
      console.log(`DRY ${les.slug}: ${content.length} chars`);
    } else {
      await knex("lessons").where({ id: les.id }).update({ content });
      updated++;
      console.log(`OK  ${les.slug} (${content.length} chars)`);
    }
  }

  console.log(`\nConcluído: ${updated} conteúdos gravados, ${missing} sem template`);
  await knex.destroy();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
