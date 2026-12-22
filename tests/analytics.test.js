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

// Mutação (A83, fechamento 22/12): mensagens exatas e fronteiras, para
// mutante de string/operador/condição não sobreviver trocando o texto
// que a pessoa lê ou aceitando/rejeitando o valor da borda.
const semNbsp = (s) => s.replace(/\u00a0/g, " ");
const erroExato = (fn, mensagem) =>
  assert.throws(fn, (e) => e instanceof RangeError && e.message === mensagem);

test("mutação: mensagens exatas de erro de domínio", () => {
  erroExato(() => corPorId("roxa"), "cor de bandeira desconhecida: roxa");
  erroExato(() => adicionalBandeira(-1, "verde"), "consumo não pode ser negativo");
  erroExato(() => adicionalBandeira(NaN, "verde"), "consumo não pode ser negativo");
  erroExato(() => ano2026(-1), "consumo não pode ser negativo");
  erroExato(() => ano2026(NaN), "consumo não pode ser negativo");
  erroExato(() => diasParaAnuncio("lixo", "2026-12-23"), "data inválida");
  erroExato(() => diasParaAnuncio("2026-12-18", "lixo"), "data inválida");
  erroExato(() => fracaoBarra(-1, 10), "valor não pode ser negativo");
  erroExato(() => fracaoBarra(NaN, 10), "valor não pode ser negativo");
  erroExato(() => fracaoBarra(1, 0), "teto deve ser positivo");
  erroExato(() => fracaoBarra(1, NaN), "teto deve ser positivo");
  erroExato(() => formatarBRL(NaN), "valor não finito");
  erroExato(() => formatarNumero(Infinity), "valor não finito");
  erroExato(() => formatarPct(NaN), "valor não finito");
  erroExato(() => formatarAdicional100(undefined), "valor não finito");
  assert.equal(formatarNumero(1.6), "2");
  assert.equal(formatarNumero(1.4), "1");
});

test("mutação: validarSimulacao nas fronteiras exatas, mensagem por campo", () => {
  assert.deepEqual(validarSimulacao({ ...PADRAO, consumoKwh: 1 }), []);
  assert.deepEqual(validarSimulacao({ ...PADRAO, consumoKwh: 100000 }), []);
  assert.deepEqual(validarSimulacao({ ...PADRAO, consumoKwh: 0.999 }),
    ["Consumo deve ficar entre 1 e 100.000 kWh."]);
  assert.deepEqual(validarSimulacao({ ...PADRAO, consumoKwh: 100001 }),
    ["Consumo deve ficar entre 1 e 100.000 kWh."]);
  assert.deepEqual(validarSimulacao({ ...PADRAO, energiaKwh: 0, distribuicaoKwh: 5 }), []);
  assert.deepEqual(
    validarSimulacao({ ...PADRAO, energiaKwh: -0.01 }).map(semNbsp),
    ["Tarifa de energia deve ficar entre R$ 0,00 e R$ 5,00 por kWh."]);
  assert.deepEqual(
    validarSimulacao({ ...PADRAO, energiaKwh: 5.01 }).map(semNbsp),
    ["Tarifa de energia deve ficar entre R$ 0,00 e R$ 5,00 por kWh."]);
  assert.deepEqual(
    validarSimulacao({ ...PADRAO, distribuicaoKwh: -0.01 }).map(semNbsp),
    ["Tarifa de distribuição deve ficar entre R$ 0,00 e R$ 5,00 por kWh."]);
  assert.deepEqual(
    validarSimulacao({ ...PADRAO, distribuicaoKwh: 5.01 }).map(semNbsp),
    ["Tarifa de distribuição deve ficar entre R$ 0,00 e R$ 5,00 por kWh."]);
  assert.deepEqual(validarSimulacao({ ...PADRAO, tributosPct: 0 }), []);
  assert.deepEqual(validarSimulacao({ ...PADRAO, tributosPct: 60 }), []);
  for (const tributosPct of [-1, 61, NaN, Infinity]) {
    assert.deepEqual(validarSimulacao({ ...PADRAO, tributosPct }),
      ["Tributos estimados devem ficar entre 0% e 60%."]);
  }
  assert.deepEqual(validarSimulacao({ ...PADRAO, cip: 10000 }), []);
  for (const cip of [-1, 10001, NaN]) {
    assert.deepEqual(validarSimulacao({ ...PADRAO, cip }).map(semNbsp),
      ["CIP deve ficar entre R$ 0,00 e R$ 10.000,00."]);
  }
  erroExato(
    () => decomporConta({ ...PADRAO, consumoKwh: 0, tributosPct: 61 }, "verde"),
    "Consumo deve ficar entre 1 e 100.000 kWh. Tributos estimados devem ficar entre 0% e 60%.");
});

test("mutação: peso da bandeira com total zero é zero, nunca NaN", () => {
  const conta = decomporConta(
    { consumoKwh: 1, energiaKwh: 0, distribuicaoKwh: 0, tributosPct: 0, cip: 0 },
    "verde");
  assert.equal(conta.total, 0);
  assert.equal(conta.pesoBandeiraPct, 0);
});

test("mutação: validarKpis/Cores/Meses com problema exato por causa", () => {
  const kpi = { id: "a", rotulo: "r", valor: "v", fonte: "f", dataFonte: "d" };
  assert.deepEqual(validarKpis([kpi, kpi]), ["KPI com id ausente/duplicado: a"]);
  assert.deepEqual(validarKpis([{ rotulo: "r", valor: "v", fonte: "f", dataFonte: "d" }]),
    ["KPI com id ausente/duplicado: undefined"]);
  assert.deepEqual(validarKpis([{ ...kpi, rotulo: "" }]), ["KPI a sem rótulo/valor"]);
  assert.deepEqual(validarKpis([{ ...kpi, valor: "" }]), ["KPI a sem rótulo/valor"]);
  assert.deepEqual(validarKpis([{ ...kpi, fonte: "" }]), ["KPI a sem fonte/data"]);
  assert.deepEqual(validarKpis([{ ...kpi, dataFonte: "" }]), ["KPI a sem fonte/data"]);

  const verde = { id: "verde", adicional100: 0, fonte: "f", dataFonte: "d" };
  const amarela = { id: "amarela", adicional100: 1.885, fonte: "f", dataFonte: "d" };
  assert.deepEqual(validarCores([amarela, verde]), []);
  assert.deepEqual(validarCores([verde, verde]), ["Cor com id ausente/duplicado: verde"]);
  assert.deepEqual(validarCores([{ adicional100: 0, fonte: "f", dataFonte: "d" }, verde]),
    ["Cor com id ausente/duplicado: undefined"]);
  assert.deepEqual(validarCores([verde, { ...amarela, adicional100: 20 }]), []);
  for (const adicional100 of [-0.1, 20.1, NaN]) {
    assert.deepEqual(validarCores([verde, { ...amarela, adicional100 }]),
      [`Adicional fora da faixa plausível: amarela ${adicional100}`]);
  }
  assert.deepEqual(validarCores([verde, { ...amarela, fonte: "" }]),
    ["Cor amarela sem fonte/data"]);
  assert.deepEqual(validarCores([verde, { ...amarela, dataFonte: "" }]),
    ["Cor amarela sem fonte/data"]);
  assert.deepEqual(validarCores([{ ...verde, adicional100: 1 }]),
    ["Bandeira verde tem que ter adicional zero"]);
  assert.deepEqual(validarCores([amarela]), ["Bandeira verde tem que ter adicional zero"]);

  const meses = Array.from({ length: 12 }, (_, i) => ({
    numero: i + 1, mes: `m${i + 1}`, corId: "verde", fonte: "f", dataFonte: "d",
  }));
  assert.deepEqual(validarMeses(meses), []);
  assert.deepEqual(validarMeses(meses.slice(0, 11)), ["Esperados 12 meses, vieram 11"]);
  assert.deepEqual(
    validarMeses(meses.map((m, i) => (i === 0 ? { ...m, numero: 2 } : m))),
    ["Mês fora de ordem: m1"]);
  assert.deepEqual(
    validarMeses(meses.map((m, i) => (i === 0 ? { ...m, corId: "roxa" } : m))),
    ["Mês m1 com cor desconhecida: roxa"]);
  assert.deepEqual(
    validarMeses(meses.map((m, i) => (i === 0 ? { ...m, fonte: "" } : m))),
    ["Mês m1 sem fonte/data"]);
  assert.deepEqual(
    validarMeses(meses.map((m, i) => (i === 0 ? { ...m, dataFonte: "" } : m))),
    ["Mês m1 sem fonte/data"]);
});

test("mutação: resumo e CSV exatos, linha a linha", () => {
  const cenario = {
    nome: "Verde", adicional100: 0, energia: 126, distribuicao: 129,
    bandeira: 0, tributos: 85, cip: 0, total: 340, diferencaVerde: 0,
  };
  assert.equal(
    semNbsp(gerarResumoTexto({ consumoKwh: 1000 }, [cenario], "AVISO")),
    "BANDEIRA VIVA: conta de janeiro/2027 por cenário de bandeira (estimativa)\n" +
    "Consumo: 1.000 kWh\n" +
    "Verde: conta estimada R$ 340,00 (bandeira R$ 0,00 antes de tributos; " +
    "+R$ 0,00 contra a verde)\nAVISO");
  assert.equal(
    gerarCsvCenarios([cenario]),
    "cenario;adicional_100kwh_brl;energia_brl;distribuicao_brl;bandeira_brl;" +
    "tributos_estimados_brl;cip_brl;total_brl;diferenca_contra_verde_brl\n" +
    "Verde;0,00;126,00;129,00;0,00;85,00;0,00;340,00;0,00\n");
});
