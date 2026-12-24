// Regressões de nascimento (18/12/2026): os números da dor real e as
// travas que o painel promete — se um destes quebrar, o painel mente.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { adicionalBandeira, ano2026 } from "../src/analytics.mjs";
import { ANUNCIO_JANEIRO, CORES, MESES_2026 } from "../src/data.mjs";

test("dezembro/2026 verde, terceiro mês seguido sem acréscimo", () => {
  assert.deepEqual(MESES_2026.slice(9).map((m) => m.corId), ["verde", "verde", "verde"]);
  assert.equal(MESES_2026[11].mes, "dezembro");
});

test("2026 sem vermelha: verde jan–abr e out–dez, amarela mai–set", () => {
  assert.deepEqual(MESES_2026.map((m) => m.corId), [
    "verde", "verde", "verde", "verde", "amarela", "amarela",
    "amarela", "amarela", "amarela", "verde", "verde", "verde",
  ]);
});

test("anúncio de janeiro/2027 em 23/12/2026 registrado como cenário, não fato", () => {
  assert.equal(ANUNCIO_JANEIRO.data, "23/12/2026");
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  assert.match(html, /23\/12\/2026/);
  assert.match(html, /cenário/);
});

test("300 kWh: amarela R$ 5,66 e vermelha patamar 2 R$ 23,63 (antes de tributos)", () => {
  assert.equal(adicionalBandeira(300, "amarela").toFixed(2), "5.66");
  assert.equal(adicionalBandeira(300, "vermelha-2").toFixed(2), "23.63");
  const ano = ano2026(300);
  assert.ok(ano.custoEvitado > 250, "custo evitado do ano sem vermelha é relevante");
});

test("cor nunca é o único sinal: nome escrito em cada bloco e linha", () => {
  const app = readFileSync(new URL("../src/app.mjs", import.meta.url), "utf8");
  assert.match(app, /Bandeira \$\{cor\.nome/);
  assert.match(app, /cor-nome/);
  for (const cor of CORES) assert.ok(cor.nome.length > 2);
});

test("tarifas de exemplo rotuladas como editáveis, nunca oficiais", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  assert.match(html, /exemplos editáveis/);
  const dados = readFileSync(new URL("../src/data.mjs", import.meta.url), "utf8");
  assert.match(dados, /confira a tarifa na sua fatura/);
});

test("região rolável focável por teclado (axe scrollable-region-focusable, auditoria cética 18/12/2026)", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const regioes = html.match(/<div class="tabela-rolavel"[^>]*>/g) ?? [];
  assert.equal(regioes.length, 2);
  for (const regiao of regioes) {
    assert.match(regiao, /tabindex="0"/);
    assert.match(regiao, /role="region"/);
    assert.match(regiao, /aria-label="Tabela rolável:/);
  }
  const axe = readFileSync(new URL("../scripts/axe-check.mjs", import.meta.url), "utf8");
  assert.match(axe, /width: 390/);
  assert.match(axe, /width: 768/);
  assert.match(axe, /width: 1440/);
});

test("rótulo do semáforo nunca parte no meio da palavra (auditoria cética 18/12/2026)", () => {
  const css = readFileSync(new URL("../styles.css", import.meta.url), "utf8");
  const regra = css.match(/\.semaforo-rotulo \{[^}]*\}/)?.[0] ?? "";
  assert.match(regra, /white-space: nowrap/);
  assert.doesNotMatch(regra, /overflow-wrap: anywhere/);
});

test("celular: leitura da cor em largura total, sem palavra por linha (auditoria quíntupla 18/12/2026)", () => {
  const css = readFileSync(new URL("../styles.css", import.meta.url), "utf8");
  const mobile = css.slice(css.indexOf("@media (max-width: 760px)"));
  const regraCor = mobile.match(/\.cor \{[^}]*\}/)?.[0] ?? "";
  assert.match(regraCor, /grid-template-columns: minmax\(0, 1fr\)/);
  assert.doesNotMatch(regraCor, /minmax\(0, auto\)/);
  const regraValor = mobile.match(/\.cor-valor \{[^}]*\}/)?.[0] ?? "";
  assert.match(regraValor, /text-align: left/);
});

test("CLS AUD-04: estado inicial pré-renderizado no HTML, sem expansão pós-pintura (auditoria especializada 20/12/2026)", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  // Contêineres que o JS preenche já nascem com o conteúdo inicial:
  // sem isso o módulo (defer) expandia a página após a primeira pintura
  // e deslocava MAIN/seções (CLS local medido 0,418 desktop / 0,590 mobile).
  assert.equal((html.match(/class="kpi"/g) ?? []).length, 5);
  assert.equal((html.match(/class="mes"/g) ?? []).length, 12);
  assert.equal((html.match(/class="cor"/g) ?? []).length, 4);
  assert.match(html, /id="sim-resultado"[^>]*aria-busy="false"><div class="destaque">/);
  assert.match(html, /id="checklist" class="checklist"><li>/);
  assert.doesNotMatch(html, /style="width:/); // CSP style-src 'self' bloqueia inline
  const app = readFileSync(new URL("../src/app.mjs", import.meta.url), "utf8");
  for (const alvo of ["kpis", "meses", "cores", "lista"]) {
    assert.match(app, new RegExp(`${alvo}\\.replaceChildren\\(\\)`));
  }
});

test("visual determinístico: relógio congelado na data da baseline (24/12/2026)", () => {
  // A contagem para o anúncio muda com a data real; sem congelar o
  // relógio, a regressão visual reprova por calendário (tablet 8,89%
  // e celular 15,33% em 24/12/2026), não por quebra de layout.
  const visual = readFileSync(new URL("../scripts/visual-check.mjs", import.meta.url), "utf8");
  assert.match(visual, /page\.clock\.setFixedTime\(new Date\(DATA_BASELINE\)\)/);
  assert.match(visual, /DATA_BASELINE = "2026-12-18T12:00:00\.000Z"/);
  assert.match(visual, /contagem fora da data congelada da baseline/);
  // Teto do CI intacto: congelar a data não afrouxa a comparação.
  assert.match(visual, /process\.env\.CI \? 0\.02 : 0\.13/);
});
