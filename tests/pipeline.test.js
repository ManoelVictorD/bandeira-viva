import assert from "node:assert/strict";
import test from "node:test";
import {
  MAX_BYTES_CSV, analisarConsumoCsv, parseCsvConsumo, parseMes, parseNumeroBR,
} from "../src/pipeline.mjs";

test("parseNumeroBR: pt-BR, simples, milhar e lixo", () => {
  assert.equal(parseNumeroBR("280"), 280);
  assert.equal(parseNumeroBR("1.000"), 1000);
  assert.equal(parseNumeroBR("1.000,50"), 1000.5);
  assert.equal(parseNumeroBR("310,5"), 310.5);
  assert.equal(parseNumeroBR("310.5"), 310.5);
  assert.equal(parseNumeroBR("R$ 42,00"), 42);
  assert.equal(parseNumeroBR("abc"), null);
  assert.equal(parseNumeroBR("1e3"), null);
  assert.equal(parseNumeroBR(""), null);
  assert.equal(parseNumeroBR(42), null);
  assert.equal(parseNumeroBR("1.2.3"), null);
});

test("parseMes: número, nome e inválido", () => {
  assert.equal(parseMes("1"), 1);
  assert.equal(parseMes("12"), 12);
  assert.equal(parseMes("dezembro"), 12);
  assert.equal(parseMes(" Maio "), 5);
  assert.equal(parseMes("13"), null);
  assert.equal(parseMes("0"), null);
  assert.equal(parseMes("smarch"), null);
  assert.equal(parseMes(5), null);
});

test("CSV válido com cabeçalho: meses ordenados e total do ano", () => {
  const { linhas, rejeitadas, erro, totalBandeira } = analisarConsumoCsv(
    "mes;consumo_kwh\n5;300\n1;300\n12;300",
  );
  assert.equal(erro, null);
  assert.deepEqual(rejeitadas, []);
  assert.deepEqual(linhas.map((l) => l.mesNumero), [1, 5, 12]);
  assert.equal(linhas[0].nomeCor, "Verde");
  assert.equal(linhas[1].nomeCor, "Amarela");
  assert.ok(Math.abs(totalBandeira - 5.655) < 1e-9);
});

test("CSV sem cabeçalho, com nome do mês e vírgula decimal", () => {
  const { linhas, erro } = analisarConsumoCsv("junho;250,5\njulho;250,5");
  assert.equal(erro, null);
  assert.equal(linhas.length, 2);
  assert.ok(Math.abs(linhas[0].adicional - 2.505 * 1.885) < 1e-9);
});

test("linha inválida é rejeitada com motivo, sem quebrar o resto", () => {
  const { linhas, rejeitadas, erro } = analisarConsumoCsv(
    "mes;consumo_kwh\n2;200\n2;210\n99;200\n3;abc\n4\n5;0\n6;999999",
  );
  assert.equal(erro, null);
  assert.equal(linhas.length, 1);
  assert.equal(rejeitadas.length, 6);
  assert.match(rejeitadas[0].motivo, /repetido/);
  assert.match(rejeitadas[1].motivo, /mês inválido/);
  assert.match(rejeitadas[3].motivo, /esperado/);
});

test("tetos duros: tamanho, linhas e conteúdo não-texto", () => {
  assert.match(parseCsvConsumo("x".repeat(MAX_BYTES_CSV + 1)).erro, /1 MB/);
  assert.match(parseCsvConsumo(Array(501).fill("1;100").join("\n")).erro, /500 linhas/);
  assert.equal(parseCsvConsumo(null).erro, "conteúdo inválido");
  const analise = analisarConsumoCsv(null);
  assert.equal(analise.erro, "conteúdo inválido");
  assert.deepEqual(analise.linhas, []);
  assert.equal(analise.totalBandeira, 0);
});

test("CSV vazio: nenhuma linha, nenhum erro, total zero", () => {
  const { linhas, rejeitadas, erro, totalBandeira } = analisarConsumoCsv("mes;consumo_kwh\n");
  assert.equal(erro, null);
  assert.deepEqual(linhas, []);
  assert.deepEqual(rejeitadas, []);
  assert.equal(totalBandeira, 0);
});
