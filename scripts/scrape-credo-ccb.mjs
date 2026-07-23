/**
 * Scraper Credo CCB — extrai conteúdo teológico do site oficial da
 * Congregação Cristã no Brasil via Playwright.
 *
 * Uso: node scripts/scrape-credo-ccb.mjs
 * Saída: data/credo-ccb/*.json
 */
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  isTheological,
  yearFromDateText,
  isYearFrom,
} from "./lib/credo-filter.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUT_DIR = path.join(ROOT, "data", "credo-ccb");
const BASE = "https://congregacaocristanobrasil.org.br";
const MIN_YEAR = 2022;
const CURRENT_YEAR = new Date().getFullYear();

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function withRetry(fn, { tries = 3, delay = 1500 } = {}) {
  let last;
  for (let i = 0; i < tries; i++) {
    try {
      return await fn();
    } catch (e) {
      last = e;
      console.warn(`  retry ${i + 1}/${tries}: ${e.message}`);
      await sleep(delay * (i + 1));
    }
  }
  throw last;
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function writeJson(name, data) {
  const file = path.join(OUT_DIR, name);
  fs.writeFileSync(file, JSON.stringify(data, null, 2), "utf8");
  console.log(`→ ${file}`);
}

function attributionFooter(url) {
  return `\n\n---\n\n*Fonte oficial: [${url}](${url}) — Congregação Cristã no Brasil.*`;
}

function htmlToMarkdownish(text) {
  return String(text || "")
    .replace(/\r\n/g, "\n")
    // Linhas só com espaços (artefato de innerText/HTML) → vazias
    .replace(/^[ \t]+$/gm, "")
    // Indentação residual do DOM vira bloco de código no markdown — flatten
    .replace(/^[ \t]{2,}(?![*\-+] |\d+\. )/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

async function dismissCookies(page) {
  try {
    const btn = page.getByRole("button", { name: /aceitar|concordo|ok|fechar/i });
    if (await btn.first().isVisible({ timeout: 1500 }).catch(() => false)) {
      await btn.first().click({ timeout: 2000 }).catch(() => {});
    }
  } catch {
    /* ignore */
  }
}

async function scrapeStaticPage(page, urlPath) {
  const url = `${BASE}${urlPath}`;
  await withRetry(() => page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 }));
  await dismissCookies(page);
  await sleep(800);

  const data = await page.evaluate(() => {
    const main =
      document.querySelector("main") ||
      document.querySelector(".container") ||
      document.body;

    const title =
      document.querySelector("h1")?.innerText?.trim() ||
      document.title.replace(/\s*-\s*Congregação.*$/i, "").trim();

    // Remove nav/footer noise inside clone
    const clone = main.cloneNode(true);
    clone
      .querySelectorAll(
        "nav, header, footer, script, style, .cookie-consent, form, .slick-slider, aside",
      )
      .forEach((el) => el.remove());

    // LIBRAS links add noise — strip "LIBRAS" labels
    clone.querySelectorAll("a").forEach((a) => {
      if (/libras/i.test(a.textContent || "")) a.remove();
    });

    const paragraphs = [...clone.querySelectorAll("p, li, h1, h2, h3")]
      .map((el) => el.innerText.trim())
      .filter(Boolean);

    return {
      title,
      text: clone.innerText.replace(/\n{3,}/g, "\n\n").trim(),
      paragraphs,
    };
  });

  return {
    url,
    title: data.title,
    // Preferir parágrafos estruturados (sem indentação de layout)
    content:
      htmlToMarkdownish(
        data.paragraphs?.length
          ? data.paragraphs.join("\n\n")
          : data.text,
      ) + attributionFooter(url),
    paragraphs: data.paragraphs,
  };
}

async function scrapeDoutrina(page) {
  const url = `${BASE}/institucional/doutrina`;
  await withRetry(() => page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 }));
  await dismissCookies(page);
  await sleep(800);

  const points = await page.evaluate(() => {
    const items = [];
    const listItems = [...document.querySelectorAll("main ol li, main ul li, .container ol li")];
    const candidates =
      listItems.length >= 10
        ? listItems
        : [...document.querySelectorAll("main li, .container li")].filter((li) =>
            /n[oó]s cremos/i.test(li.innerText || ""),
          );

    for (const li of candidates) {
      const clone = li.cloneNode(true);
      clone.querySelectorAll("a").forEach((a) => {
        if (/libras/i.test(a.textContent || "")) a.remove();
      });
      let text = clone.innerText.replace(/\s+/g, " ").trim();
      text = text.replace(/^LIBRAS\s*/i, "").trim();
      // strip leading number if present separately
      text = text.replace(/^\d+\.\s*/, "");
      if (!/n[oó]s cremos/i.test(text)) continue;
      items.push(text);
    }

    // Fallback: parse numbered blocks from main text
    if (items.length < 10) {
      const main = document.querySelector("main") || document.body;
      const raw = main.innerText;
      const re = /(\d+)\.\s*(?:LIBRAS\s*)?(Nós cremos[\s\S]*?)(?=\n\s*\d+\.\s*(?:LIBRAS\s*)?Nós cremos|\nPáginas principais|\nÚltimas publicações|$)/gi;
      let m;
      const found = [];
      while ((m = re.exec(raw)) !== null) {
        found.push(m[2].replace(/\s+/g, " ").trim());
      }
      if (found.length > items.length) return found;
    }

    return items;
  });

  return {
    url,
    title: "Pontos de Doutrina",
    points: points.map((text, i) => {
      const refs = text.match(/\([^)]*(?:Pedro|Timóteo|Romanos|Efésios|Mateus|João|Lucas|Atos|Coríntios|Tessalonicenses)[^)]*\)\s*$/i);
      const summary = text.slice(0, 140) + (text.length > 140 ? "…" : "");
      return {
        number: i + 1,
        text,
        summary,
        references: refs ? refs[0] : null,
        content: `## Ponto ${i + 1}\n\n${text}${attributionFooter(url)}`,
      };
    }),
  };
}

async function collectListingCards(page, listUrl) {
  await withRetry(() => page.goto(listUrl, { waitUntil: "domcontentloaded", timeout: 60000 }));
  await dismissCookies(page);
  await sleep(1000);

  return page.evaluate(() => {
    const cards = [];
    const seen = new Set();
    const anchors = [...document.querySelectorAll('a[href*="id="]')];
    for (const a of anchors) {
      const href = a.href;
      if (!href || seen.has(href)) continue;
      if (!/[?&]id=\d+/i.test(href)) continue;
      // skip nav noise
      if (/lista-topicos|esclarecimentos|carta-apresentacao/i.test(href) && !/[?&]id=/.test(href))
        continue;
      seen.add(href);

      const box = a.closest(".circular, .box, .card") || a;
      const titleEl = box.querySelector("h2, h3, .title") || a;
      let title = (titleEl.innerText || a.innerText || "").trim();
      title = title.split("\n").map((l) => l.trim()).filter(Boolean)[0] || title;
      const lines = (box.innerText || "")
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);
      const dateLine =
        lines.find((l) =>
          /\b(de )?(janeiro|fevereiro|março|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)\b/i.test(
            l,
          ) || /\b20\d{2}\b/.test(l),
        ) || "";
      const typeMatch = href.match(/[?&]t=([^&]+)/i);
      cards.push({
        url: href,
        title,
        subtitle: lines.slice(1, 3).join(" — "),
        dateText: dateLine,
        type: typeMatch ? decodeURIComponent(typeMatch[1]) : "circular",
      });
    }
    return cards;
  });
}

async function scrapeDetail(page, item) {
  await withRetry(() =>
    page.goto(item.url, { waitUntil: "domcontentloaded", timeout: 60000 }),
  );
  await dismissCookies(page);
  await sleep(600);

  const detail = await page.evaluate(() => {
    const h1 = document.querySelector("h1");
    const title = h1?.innerText?.trim() || document.title;
    const published =
      [...document.querySelectorAll("p, span, div")]
        .map((el) => el.innerText.trim())
        .find((t) => /^Publicad/i.test(t)) || null;

    const pdfLink = [...document.querySelectorAll("a")].find((a) =>
      /pdf/i.test(a.textContent || "") || /\.pdf(\?|$)/i.test(a.href || ""),
    );

    const main = document.querySelector("main") || document.body;
    const clone = main.cloneNode(true);
    clone
      .querySelectorAll(
        "nav, header, footer, script, style, .cookie-consent, form, aside, .slick-slider",
      )
      .forEach((el) => el.remove());
    // remove share/toolbar
    clone.querySelectorAll("a").forEach((a) => {
      const t = a.textContent || "";
      if (/diminuir|aumentar|redefinir|áudio|whatsapp|compartilhar|pdf/i.test(t)) {
        a.remove();
      }
    });

    // Prefer paragraphs after the title
    const paras = [...clone.querySelectorAll("p")]
      .map((p) => p.innerText.trim())
      .filter((t) => t && t.length > 2 && !/^Publicad/i.test(t));

    const body = paras.length
      ? paras.join("\n\n")
      : clone.innerText.replace(/\n{3,}/g, "\n\n").trim();

    return {
      title,
      published,
      body,
      pdfUrl: pdfLink?.href || null,
    };
  });

  const title = detail.title || item.title;
  const content =
    `## ${title}\n\n` +
    (detail.published ? `*${detail.published}*\n\n` : "") +
    htmlToMarkdownish(detail.body) +
    attributionFooter(item.url);

  return {
    ...item,
    title,
    published: detail.published || item.dateText,
    pdfUrl: detail.pdfUrl,
    content,
    summary: htmlToMarkdownish(detail.body).slice(0, 180) + "…",
  };
}

async function gatherListings(page) {
  const all = [];
  const exclusions = [];
  const seen = new Set();

  for (let year = MIN_YEAR; year <= CURRENT_YEAR; year++) {
    console.log(`Listando circulares ano ${year}…`);
    const cards = await collectListingCards(page, `${BASE}/circular?a=${year}`);
    for (const card of cards) {
      const y = yearFromDateText(card.dateText) || year;
      if (!isYearFrom(y, MIN_YEAR)) {
        exclusions.push({ ...card, year: y, reason: "ano-antigo" });
        continue;
      }
      const verdict = isTheological(card);
      if (!verdict.ok) {
        exclusions.push({ ...card, year: y, reason: verdict.reason });
        continue;
      }
      const key = card.url;
      if (seen.has(key)) continue;
      seen.add(key);
      all.push({ ...card, year: y, source: "circular" });
    }
    await sleep(400);
  }

  console.log("Listando tópicos…");
  for (let year = MIN_YEAR; year <= CURRENT_YEAR; year++) {
    const cards = await collectListingCards(
      page,
      `${BASE}/circular/lista-topicos?a=${year}`,
    );
    // lista-topicos may ignore ?a= — filter client-side
    for (const card of cards) {
      const y = yearFromDateText(card.dateText) || yearFromDateText(card.title) || year;
      if (!isYearFrom(y, MIN_YEAR)) {
        exclusions.push({ ...card, year: y, reason: "ano-antigo", source: "topico" });
        continue;
      }
      const verdict = isTheological({ ...card, type: "topico" });
      if (!verdict.ok) {
        exclusions.push({ ...card, year: y, reason: verdict.reason, source: "topico" });
        continue;
      }
      if (seen.has(card.url)) continue;
      seen.add(card.url);
      all.push({ ...card, year: y, source: "topico", type: card.type || "topico" });
    }
    await sleep(400);
  }

  return { candidates: all, exclusions };
}

async function main() {
  ensureDir(OUT_DIR);
  console.log("Iniciando scraper Credo CCB…");

  const launchOpts = {
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  };

  // Prefer system Chrome (channel) when Playwright's bundled Chromium is missing
  let browser;
  try {
    browser = await chromium.launch({ ...launchOpts, channel: "chrome" });
  } catch (e1) {
    console.warn("channel=chrome falhou, tentando Chromium Playwright…", e1.message);
    browser = await chromium.launch(launchOpts);
  }

  const page = await browser.newPage({
    userAgent:
      "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    locale: "pt-BR",
  });

  try {
    console.log("Home…");
    const home = await scrapeStaticPage(page, "/");
    console.log("Quem Somos…");
    const quemSomos = await scrapeStaticPage(page, "/institucional/quemsomos");
    console.log("Histórico…");
    const historico = await scrapeStaticPage(page, "/institucional/historico");

    writeJson("institucional.json", {
      scrapedAt: new Date().toISOString(),
      home: { url: home.url, title: home.title, content: home.content },
      quemSomos: {
        url: quemSomos.url,
        title: quemSomos.title,
        content: quemSomos.content,
      },
      historico: {
        url: historico.url,
        title: historico.title,
        content: historico.content,
      },
    });

    console.log("Doutrina…");
    const doutrina = await scrapeDoutrina(page);
    writeJson("doutrina.json", doutrina);
    console.log(`  ${doutrina.points.length} pontos`);

    const { candidates, exclusions } = await gatherListings(page);
    console.log(
      `Candidatos teológicos: ${candidates.length}; excluídos: ${exclusions.length}`,
    );

    const topicos = [];
    const circulares = [];

    for (let i = 0; i < candidates.length; i++) {
      const c = candidates[i];
      console.log(`  [${i + 1}/${candidates.length}] ${c.title.slice(0, 70)}`);
      try {
        const detail = await scrapeDetail(page, c);
        const verdict = isTheological(detail);
        if (!verdict.ok) {
          exclusions.push({ ...detail, reason: `pos-detalhe:${verdict.reason}` });
          continue;
        }
        if (c.source === "topico" || /t[oó]pico/i.test(detail.title) || c.type === "topico") {
          topicos.push(detail);
        } else {
          circulares.push(detail);
        }
      } catch (e) {
        console.warn(`  falha detalhe: ${c.url} — ${e.message}`);
        exclusions.push({ ...c, reason: `erro-detalhe:${e.message}` });
      }
      await sleep(500);
    }

    writeJson("topicos.json", topicos);
    writeJson("circulares.json", circulares);
    writeJson("manifest.json", {
      scrapedAt: new Date().toISOString(),
      minYear: MIN_YEAR,
      counts: {
        doutrinaPoints: doutrina.points.length,
        topicos: topicos.length,
        circulares: circulares.length,
        exclusions: exclusions.length,
        candidates: candidates.length,
      },
      exclusions: exclusions.map((e) => ({
        title: e.title,
        url: e.url,
        year: e.year,
        reason: e.reason,
      })),
    });

    console.log("Concluído.");
    console.log(JSON.stringify({ topicos: topicos.length, circulares: circulares.length }, null, 2));
  } finally {
    await browser.close();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
