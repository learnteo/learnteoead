/**
 * Filtro teológico para circulares/tópicos da CCB.
 * Denylist bloqueia administrativo/logístico; allowlist exige sinal teológico.
 */

const DENY = [
  /m[uú]sic/i,
  /m[uú]sico/i,
  /organista/i,
  /parte musical/i,
  /coleta/i,
  /calamidad/i,
  /constru[cç]/i,
  /seminovos/i,
  /pr[eé]-?fabricad/i,
  /departamento/i,
  /daind|damig|darpe|\bdcr\b|depac|deres|\bebi\b/i,
  /carta de apresenta[cç]/i,
  /\bcap\b/i,
  /transmiss[aã]o/i,
  /direitos autorais/i,
  /afastamento/i,
  /viajante/i,
  /fundo gestor/i,
  /sigla ccb/i,
  /alerta/i,
  /hor[aá]rio/i,
  /suspens[aã]o do culto/i,
  /culto online/i,
  /cultos?\s+online/i,
  /cultos?\s+e\s+reuni/i,
  /culto para jovens/i,
  /cultos para jovens/i,
  /durante a semana/i,
  /hospedag/i,
  /anexo para/i,
  /reuni[aã]o para a mocidade/i,
  /\brmo\b/i,
  /\brcm\b/i,
  /cooperadores de jovens/i,
  /\bcjm\b/i,
  /novos irm[aã]os para o minist/i,
  /novos encarregados/i,
  /indispon[ií]vel/i,
  /arrecada[cç]/i,
  /casa de apoio/i,
  /ofertas?/i,
  /estatuto/i,
  /batismos?\s+no\s+br[aá]s/i,
];

const ALLOW = [
  /doutrin/i,
  /\bf[eé]\b/i,
  /posicionamento.*batismo|batismo.*posicionamento/i,
  /\bbatismo\b/i,
  /b[ií]blia/i,
  /escritura/i,
  /heresia/i,
  /v[eé]u/i,
  /salva[cç]/i,
  /sacramento/i,
  /ora[cç][aã]o/i,
  /jejum/i,
  /d[ií]zimo/i,
  /esp[ií]rito/i,
  /ensinamento/i,
  /posicionamento/i,
  /elei[cç][aã]o de deus/i,
  /avivamento/i,
  /pecado/i,
  /fruto do esp[ií]rito/i,
  /santa ceia/i,
  /homossex/i,
  /homoafetiv/i,
  /ideologia de g[eê]nero/i,
  /mentira/i,
  /engano/i,
  /viol[eê]ncia dom[eé]stica/i,
  /minist[eé]rio da palavra/i,
  /requisitos b[ií]blicos/i,
  /conselhos para a boa conviv[eê]ncia/i,
  /pais e filhos/i,
  /t[oó]picos?\b/i,
  /\brge\b.*t[oó]pico|t[oó]pico.*\brge\b/i,
  /reuni[aã]o geral.*ensinamento/i,
  /aconselhamento ministerial/i,
  /\bram\b/i,
  /disciplina.*servi[cç]os|servi[cç]os.*disciplina/i,
  /fundamento da f[eé]/i,
  /simplicidade da igreja/i,
  /examina?r? a escritura/i,
  /responsabilidade ministerial/i,
  /ecumenismo/i,
  /halloween/i,
  /carnaval/i,
  /desinforma[cç]/i,
  /comp[eê]ndio de t[oó]picos/i,
];

/** Extra: tópicos RGE musicais mesmo com "tópicos" na allowlist */
const DENY_OVERRIDE = [
  /parte musical/i,
  /m[uú]sicos? e organistas/i,
  /cumprimento da disciplina dos cargos/i,
];

/**
 * @param {{ title?: string, subtitle?: string, type?: string }} item
 * @returns {{ ok: boolean, reason: string }}
 */
export function isTheological(item) {
  const title = `${item.title || ""} ${item.subtitle || ""}`.trim();
  if (!title) return { ok: false, reason: "sem-titulo" };

  for (const re of DENY_OVERRIDE) {
    if (re.test(title)) return { ok: false, reason: `deny-override:${re}` };
  }
  for (const re of DENY) {
    if (re.test(title)) return { ok: false, reason: `deny:${re}` };
  }

  const allowed = ALLOW.some((re) => re.test(title));
  if (!allowed) return { ok: false, reason: "fora-allowlist" };

  return { ok: true, reason: "ok" };
}

export function yearFromDateText(text) {
  if (!text) return null;
  const m = String(text).match(/\b(20\d{2})\b/);
  return m ? Number(m[1]) : null;
}

export function isYearFrom(year, minYear = 2022) {
  if (year == null) return false;
  return year >= minYear;
}
