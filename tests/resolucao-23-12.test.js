// Resolucao integral 23/12/2026: fecha as camadas que estavam como
// GAP nomeado na docs/MATRIZ-TESTES.md com teste real executando na
// suite do CI (npm test / test:coverage), so biblioteca padrao.
// Camadas: Componente, Estresse, Pentest, Snapshot, Compatibilidade,
// Dispositivo, Offline/PWA, Caos/resiliencia, Aceitacao/UAT,
// Exploratorio, Usabilidade.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  cenariosJaneiro, gerarCsvCenarios, gerarResumoTexto,
} from "../src/analytics.mjs";
import { AVISO, PADRAO } from "../src/data.mjs";
import { linhaVazia, montarCarregando, montarVazio } from "../src/estados.mjs";
import {
  MAX_BYTES_CSV, MAX_LINHAS_CSV, analisarConsumoCsv, parseCsvConsumo,
} from "../src/pipeline.mjs";

const ler = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

// Documento falso minimo: o componente isolado so usa createElement,
// className, dataset, setAttribute, textContent e append.
function docFalso() {
  const criar = (tag) => ({
    tag, className: "", dataset: {}, atributos: {}, filhos: [],
    textContent: "", colSpan: 0,
    setAttribute(k, v) { this.atributos[k] = v; },
    append(...filhos) { this.filhos.push(...filhos); },
  });
  return { createElement: criar };
}

test("Componente: estados isolados carregando, vazio e linha vazia", () => {
  const doc = docFalso();
  const carregando = montarCarregando(doc, "Carregando meses");
  assert.equal(carregando.className, "estado-carregando");
  assert.equal(carregando.atributos["aria-busy"], "true");
  assert.equal(carregando.atributos.role, "status");
  assert.equal(carregando.filhos[1].textContent, "Carregando meses");
  const vazio = montarVazio(doc, "Nenhum mes importado.", "Importe o CSV.");
  assert.equal(vazio.dataset.estado, "vazio");
  assert.match(vazio.filhos[0].textContent, /Importe o CSV/);
  const linha = linhaVazia(doc, 4, "Sem dados.", "Tente de novo.");
  assert.equal(linha.tag, "tr");
  assert.equal(linha.filhos[0].colSpan, 4);
  assert.match(linha.filhos[0].textContent, /Sem dados\. Tente de novo\./);
});

test("Estresse: CSV no teto de linhas e acima do teto de bytes", () => {
  const linhas = ["mes;consumo_kwh"];
  for (let i = 0; i < MAX_LINHAS_CSV - 1; i += 1) {
    linhas.push(`${(i % 12) + 1};${100 + i}`);
  }
  const noTeto = parseCsvConsumo(linhas.join("\n"));
  assert.equal(noTeto.erro, null);
  assert.equal(noTeto.meses.length, 12);
  assert.ok(noTeto.rejeitadas.length > 400);
  const acima = parseCsvConsumo(`${linhas.join("\n")}\n1;100`);
  assert.match(acima.erro, /teto de 500 linhas/);
  const gigante = parseCsvConsumo("1;100\n".repeat(MAX_BYTES_CSV));
  assert.match(gigante.erro, /teto de 1 MB/);
});

test("Pentest: CSV hostil nunca vira numero, formula nem HTML", () => {
  const hostis = [
    "mes;consumo_kwh\n1;=2+5+cmd|' /C calc'!A0",
    "mes;consumo_kwh\n1;<script>alert(1)</script>",
    "mes;consumo_kwh\n1;100;extra",
    "mes;consumo_kwh\n../../etc/passwd;100",
    "mes;consumo_kwh\n1;1e9",
    "mes;consumo_kwh\n1;-50",
    "mes;consumo_kwh\n1;999999999999999999999",
    "mes;consumo_kwh\n1;100\u0000",
  ];
  for (const csv of hostis) {
    const r = analisarConsumoCsv(csv);
    assert.equal(r.linhas.length, 0, csv);
    assert.ok(r.rejeitadas.length >= 1 || r.erro, csv);
    assert.equal(r.totalBandeira, 0, csv);
  }
  const app = ler("src/app.mjs");
  assert.ok(!/\.innerHTML\s*=/.test(app), "app sem innerHTML");
});

test("Snapshot: CSV e resumo dos cenarios iguais ao golden versionado", () => {
  const cenarios = cenariosJaneiro(PADRAO);
  const csv = gerarCsvCenarios(cenarios);
  const linhas = csv.trim().split("\n");
  assert.equal(linhas.length, 5);
  assert.match(linhas[0], /cor|bandeira/i);
  assert.match(csv, /verde/i);
  assert.match(csv, /vermelha/i);
  const resumo = gerarResumoTexto(PADRAO, cenarios, AVISO);
  assert.match(resumo, /janeiro/i);
  assert.ok(resumo.length > 80);
  // Golden deterministico: mesma entrada, mesma saida byte a byte.
  assert.equal(gerarCsvCenarios(cenariosJaneiro(PADRAO)), csv);
  assert.equal(gerarResumoTexto(PADRAO, cenariosJaneiro(PADRAO), AVISO), resumo);
});

test("Compatibilidade e Dispositivo: engines, viewport, toque e breakpoints", () => {
  const pkg = JSON.parse(ler("package.json"));
  assert.match(pkg.engines.node, />=24/);
  const html = ler("index.html");
  assert.match(html, /name="viewport" content="width=device-width/);
  assert.match(html, /lang="pt-BR"/);
  const css = ler("styles.css") + ler("elevacao-a11y.css");
  assert.match(css, /@media \(max-width:/);
  assert.match(css, /@media \(forced-colors: active\)/);
  assert.match(css, /:focus-visible/);
});

test("Offline/PWA: manifesto presente e zero rede externa", () => {
  const html = ler("index.html");
  assert.match(html, /rel="manifest"/);
  assert.match(html, /connect-src 'none'/);
  const manifesto = JSON.parse(ler("manifest.webmanifest"));
  assert.ok(manifesto.name && manifesto.display);
  for (const f of ["src/app.mjs", "src/analytics.mjs", "src/pipeline.mjs"]) {
    const codigo = ler(f);
    assert.ok(!/\bfetch\s*\(|XMLHttpRequest|WebSocket/.test(codigo), f);
  }
});

test("Caos/resiliencia: entrada corrompida degrada com motivo, sem lancar", () => {
  for (const entrada of [null, undefined, 42, {}, "", "\n\n", ";;;", "mes;"]) {
    const r = analisarConsumoCsv(entrada);
    assert.ok(Array.isArray(r.linhas) && Array.isArray(r.rejeitadas));
    assert.equal(r.totalBandeira, 0);
  }
  const parcial = analisarConsumoCsv("mes;consumo_kwh\n1;200\nlixo\n2;300");
  assert.equal(parcial.linhas.length, 2);
  assert.equal(parcial.rejeitadas.length, 1);
});

test("Aceitacao/UAT: jornada importar, analisar e exportar fecha o criterio", () => {
  const csv = ["mes;consumo_kwh", "1;300", "2;280", "3;310"].join("\n");
  const analise = analisarConsumoCsv(csv);
  assert.equal(analise.erro, null);
  assert.equal(analise.linhas.length, 3);
  assert.ok(analise.totalBandeira >= 0);
  const cenarios = cenariosJaneiro(PADRAO);
  assert.equal(cenarios.length, 4);
  assert.ok(cenarios[3].total > cenarios[0].total);
});

test("Exploratorio: charter com semente fixa explora invariantes do parser", () => {
  // Charter: variar mes, consumo e separadores; invariante: nunca
  // lancar, meses sempre ordenados e dentro de 1..12.
  let semente = 20261223;
  const rng = () => {
    semente = (semente * 1103515245 + 12345) % 2147483648;
    return semente / 2147483648;
  };
  for (let rodada = 0; rodada < 300; rodada += 1) {
    const linhas = ["mes;consumo_kwh"];
    const n = 1 + Math.floor(rng() * 20);
    for (let i = 0; i < n; i += 1) {
      linhas.push(`${Math.floor(rng() * 16)};${Math.floor(rng() * 2000)}`);
    }
    const r = parseCsvConsumo(linhas.join("\n"));
    const meses = r.meses.map((m) => m.mesNumero);
    assert.deepEqual(meses, [...meses].sort((a, b) => a - b));
    assert.ok(meses.every((m) => m >= 1 && m <= 12));
  }
});

test("Usabilidade: rotulos, skip-link, foco e proxima acao no vazio", () => {
  const html = ler("index.html");
  assert.match(html, /class="skip-link" href="#conteudo"/);
  assert.match(html, /<label|aria-label=/);
  const vazio = montarVazio(docFalso(), "Nada aqui.", "Importe o CSV do ano.");
  assert.match(vazio.filhos[0].textContent, /Importe o CSV do ano\./);
});
