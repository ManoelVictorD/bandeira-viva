import assert from "node:assert/strict";
import test from "node:test";
import { cenariosJaneiro, decomporConta, validarSimulacao } from "../src/analytics.mjs";
import { parseCsvConsumo, parseNumeroBR } from "../src/pipeline.mjs";

// Fuzz determinístico (seed fixa): entrada hostil nunca gera NaN
// silencioso nem exceção fora do contrato (RangeError validado).
function rng(seed) {
  let s = seed;
  return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
}

test("fuzz 3000: conta válida sempre finita e decomposta sem perda", () => {
  const r = rng(42);
  const cores = ["verde", "amarela", "vermelha-1", "vermelha-2"];
  for (let i = 0; i < 3000; i += 1) {
    const entrada = {
      consumoKwh: 1 + r() * 99999,
      energiaKwh: r() * 5,
      distribuicaoKwh: r() * 5,
      tributosPct: r() * 60,
      cip: r() * 10000,
    };
    const conta = decomporConta(entrada, cores[i % 4]);
    for (const v of [conta.energia, conta.distribuicao, conta.bandeira, conta.tributos, conta.total]) {
      assert.ok(Number.isFinite(v), `não finito em ${i}`);
    }
    const soma = conta.energia + conta.distribuicao + conta.bandeira + conta.tributos + conta.cip;
    assert.ok(Math.abs(soma - conta.total) < 1e-6, `decomposição não fecha em ${i}`);
    assert.ok(conta.pesoBandeiraPct >= 0 && conta.pesoBandeiraPct <= 100);
  }
});

test("fuzz 2000: cenários sempre ordenados da verde à vermelha patamar 2", () => {
  const r = rng(7);
  for (let i = 0; i < 2000; i += 1) {
    const cenarios = cenariosJaneiro({
      consumoKwh: 1 + r() * 5000,
      energiaKwh: r() * 2,
      distribuicaoKwh: r() * 2,
      tributosPct: r() * 50,
      cip: r() * 100,
    });
    for (let j = 1; j < cenarios.length; j += 1) {
      assert.ok(cenarios[j].total >= cenarios[j - 1].total);
      assert.ok(cenarios[j].diferencaVerde >= 0);
    }
  }
});

test("fuzz 2000: validarSimulacao nunca lança, sempre lista", () => {
  const r = rng(99);
  const lixo = [NaN, Infinity, -Infinity, "x", null, undefined, {}, []];
  for (let i = 0; i < 2000; i += 1) {
    const pega = () => (r() < 0.4 ? lixo[Math.floor(r() * lixo.length)] : (r() - 0.5) * 2e6);
    const erros = validarSimulacao({
      consumoKwh: pega(), energiaKwh: pega(), distribuicaoKwh: pega(),
      tributosPct: pega(), cip: pega(),
    });
    assert.ok(Array.isArray(erros));
  }
});

test("fuzz 1000: CSV aleatório nunca lança nem gera mês inválido", () => {
  const r = rng(1234);
  const alfabeto = "abcXYZ0123456789;,.\\n<>\"'=R$ ";
  for (let i = 0; i < 1000; i += 1) {
    let texto = "";
    const tamanho = Math.floor(r() * 400);
    for (let j = 0; j < tamanho; j += 1) texto += alfabeto[Math.floor(r() * alfabeto.length)];
    const { meses } = parseCsvConsumo(texto);
    const vistos = new Set();
    for (const m of meses) {
      assert.ok(m.mesNumero >= 1 && m.mesNumero <= 12);
      assert.ok(!vistos.has(m.mesNumero));
      vistos.add(m.mesNumero);
      assert.ok(Number.isFinite(m.consumoKwh) && m.consumoKwh >= 1);
    }
  }
});

test("fuzz 1000: parseNumeroBR só devolve finito ou null", () => {
  const r = rng(555);
  const alfabeto = "0123456789.,-eEabcR$ ";
  for (let i = 0; i < 1000; i += 1) {
    let texto = "";
    const tamanho = Math.floor(r() * 20);
    for (let j = 0; j < tamanho; j += 1) texto += alfabeto[Math.floor(r() * alfabeto.length)];
    const v = parseNumeroBR(texto);
    assert.ok(v === null || Number.isFinite(v), texto);
  }
});
