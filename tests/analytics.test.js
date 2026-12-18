import assert from "node:assert/strict";
import test from "node:test";
import {
  adicionalBandeira, ano2026, cenariosJaneiro, corPorId, decomporConta,
  diasParaAnuncio, formatarAdicional100, formatarBRL, formatarNumero,
  formatarPct, fracaoBarra, gerarCsvCenarios, gerarResumoTexto,
  validarCores, validarKpis, validarMeses, validarSimulacao,
} from "../src/analytics.mjs";
import { CORES, KPIS, MESES_2026, PADRAO } from "../src/data.mjs";

const perto = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) < tol, `${a} != ${b}`);

test("adicionais oficiais por 100 kWh (ANEEL 27/11/2026)", () => {
  assert.equal(corPorId("verde").adicional100, 0);
  assert.equal(corPorId("amarela").adicional100, 1.885);
  assert.equal(corPorId("vermelha-1").adicional100, 4.463);
  assert.equal(corPorId("vermelha-2").adicional100, 7.877);
  assert.throws(() => corPorId("roxa"), RangeError);
});

test("exemplo da dor: 300 kWh na vermelha patamar 2 = R$ 23,63 antes de tributos", () => {
  perto(adicionalBandeira(300, "vermelha-2"), 23.631);
  assert.equal(formatarBRL(adicionalBandeira(300, "vermelha-2")).replace(/\s/g, " "), "R$ 23,63");
  perto(adicionalBandeira(300, "amarela"), 5.655);
  assert.equal(adicionalBandeira(300, "verde"), 0);
  assert.equal(adicionalBandeira(0, "vermelha-2"), 0);
  assert.throws(() => adicionalBandeira(-1, "verde"), RangeError);
  assert.throws(() => adicionalBandeira(NaN, "verde"), RangeError);
});

test("decomposição: energia + distribuição + bandeira + tributos por dentro + CIP", () => {
  const conta = decomporConta(PADRAO, "vermelha-2");
  perto(conta.energia, 126);
  perto(conta.distribuicao, 129);
  perto(conta.bandeira, 23.631);
  perto(conta.subtotal, 278.631);
  // Tributos por dentro a 25%: total = subtotal / 0,75.
  perto(conta.total, 278.631 / 0.75);
  perto(conta.tributos, conta.total - conta.subtotal);
  perto(conta.energia + conta.distribuicao + conta.bandeira + conta.tributos + conta.cip, conta.total);
  const comCip = decomporConta({ ...PADRAO, cip: 12.5 }, "verde");
  perto(comCip.total, 255 / 0.75 + 12.5);
  const semTributo = decomporConta({ ...PADRAO, tributosPct: 0 }, "amarela");
  perto(semTributo.tributos, 0);
  perto(semTributo.total, semTributo.subtotal);
});

test("peso da bandeira: tarifa da distribuidora pesa mais que a cor", () => {
  const conta = decomporConta(PADRAO, "vermelha-2");
  assert.ok(conta.pesoBandeiraPct > 0 && conta.pesoBandeiraPct < 10,
    `peso ${conta.pesoBandeiraPct}% deveria ser pequeno perto da tarifa`);
  perto(conta.pesoBandeiraPct, (23.631 / 0.75) / conta.total * 100);
});

test("cenários de janeiro/2027: 4 cores em ordem, diferença contra a verde", () => {
  const cenarios = cenariosJaneiro(PADRAO);
  assert.deepEqual(cenarios.map((c) => c.corId), ["verde", "amarela", "vermelha-1", "vermelha-2"]);
  assert.equal(cenarios[0].diferencaVerde, 0);
  for (let i = 1; i < cenarios.length; i += 1) {
    assert.ok(cenarios[i].total > cenarios[i - 1].total);
    perto(cenarios[i].diferencaVerde, cenarios[i].total - cenarios[0].total);
  }
  // Diferença da vermelha 2 = bandeira com tributos por dentro.
  perto(cenarios[3].diferencaVerde, 23.631 / 0.75);
});

test("ano de 2026: 7 verdes, 5 amarelos, nenhuma vermelha; custo evitado", () => {
  const ano = ano2026(300);
  assert.equal(ano.mesesVerdes, 7);
  assert.equal(ano.mesesAmarelos, 5);
  assert.equal(ano.mesesVermelhos, 0);
  perto(ano.totalReal, 5 * 5.655);
  perto(ano.totalVermelha2, 12 * 23.631);
  perto(ano.custoEvitado, 12 * 23.631 - 5 * 5.655);
  assert.deepEqual(ano.meses.map((m) => m.corId), MESES_2026.map((m) => m.corId));
  assert.equal(ano2026(0).custoEvitado, 0);
  assert.throws(() => ano2026(-5), RangeError);
});

test("validação: extremos e lixo viram erro em texto, nunca número errado", () => {
  assert.deepEqual(validarSimulacao(PADRAO), []);
  assert.ok(validarSimulacao({ ...PADRAO, consumoKwh: 0 }).length >= 1);
  assert.ok(validarSimulacao({ ...PADRAO, consumoKwh: 100001 }).length >= 1);
  assert.ok(validarSimulacao({ ...PADRAO, energiaKwh: -0.1 }).length >= 1);
  assert.ok(validarSimulacao({ ...PADRAO, distribuicaoKwh: 5.01 }).length >= 1);
  assert.ok(validarSimulacao({ ...PADRAO, tributosPct: 61 }).length >= 1);
  assert.ok(validarSimulacao({ ...PADRAO, cip: -1 }).length >= 1);
  assert.ok(validarSimulacao({ consumoKwh: NaN, energiaKwh: "x", distribuicaoKwh: null, tributosPct: undefined, cip: Infinity }).length >= 4);
  assert.throws(() => decomporConta({ ...PADRAO, consumoKwh: 0 }, "verde"), RangeError);
});

test("contagem para o anúncio de 23/12/2026", () => {
  assert.equal(diasParaAnuncio("2026-12-18", "2026-12-23"), 5);
  assert.equal(diasParaAnuncio("2026-12-23", "2026-12-23"), 0);
  assert.equal(diasParaAnuncio("2026-12-24", "2026-12-23"), -1);
  assert.throws(() => diasParaAnuncio("lixo", "2026-12-23"), RangeError);
});

test("formatação pt-BR: moeda, número, percentual e adicional com 3 casas", () => {
  assert.equal(formatarBRL(1234.5).replace(/\s/g, " "), "R$ 1.234,50");
  assert.equal(formatarNumero(100000), "100.000");
  assert.equal(formatarPct(8.49, 1), "8,5%");
  assert.equal(formatarAdicional100(1.885), "R$ 1,885");
  assert.equal(formatarAdicional100(0), "R$ 0,000");
  assert.throws(() => formatarBRL(NaN), RangeError);
  assert.throws(() => formatarNumero(Infinity), RangeError);
  assert.throws(() => formatarPct("x"), RangeError);
  assert.throws(() => formatarAdicional100(undefined), RangeError);
});

test("fração da barra limitada a 0..1", () => {
  assert.equal(fracaoBarra(0, 7.877), 0);
  perto(fracaoBarra(1.885, 7.877), 1.885 / 7.877);
  assert.equal(fracaoBarra(99, 7.877), 1);
  assert.throws(() => fracaoBarra(-1, 7.877), RangeError);
  assert.throws(() => fracaoBarra(1, 0), RangeError);
});

test("dados oficiais íntegros: fonte e data em cada número", () => {
  assert.deepEqual(validarKpis(KPIS), []);
  assert.deepEqual(validarCores(CORES), []);
  assert.deepEqual(validarMeses(MESES_2026), []);
  assert.ok(validarKpis([{ id: "x" }]).length >= 2);
  assert.ok(validarKpis([...KPIS, KPIS[0]]).length >= 1);
  assert.ok(validarCores([{ id: "verde", adicional100: 1, fonte: "f", dataFonte: "d" }]).length >= 1);
  assert.ok(validarCores([{ id: "amarela", adicional100: 99 }]).length >= 2);
  assert.ok(validarMeses(MESES_2026.slice(0, 11)).length >= 1);
  assert.ok(validarMeses(MESES_2026.map((m, i) => (i === 0 ? { ...m, corId: "roxa", fonte: "" } : m))).length >= 2);
});

test("exportações: resumo e CSV com vírgula decimal pt-BR", () => {
  const cenarios = cenariosJaneiro(PADRAO);
  const resumo = gerarResumoTexto(PADRAO, cenarios, "AVISO-X");
  assert.match(resumo, /BANDEIRA VIVA/);
  assert.match(resumo, /Vermelha patamar 2/);
  assert.match(resumo, /AVISO-X/);
  const csv = gerarCsvCenarios(cenarios);
  const linhas = csv.trim().split("\n");
  assert.equal(linhas.length, 5);
  assert.match(linhas[0], /^cenario;adicional_100kwh_brl;/);
  assert.match(linhas[4], /^Vermelha patamar 2;7,88;/);
});
