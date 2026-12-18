// Frescor de dados (A85): contexto oficial com fonte/data em cada
// número e validade declarada — o teto obriga revisar a fonte (o
// anúncio da bandeira de janeiro/2027 em 23/12/2026) em vez de exibir
// cenário como se fosse a cor oficial.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { CORES, FRESCOR, KPIS, MESES_2026 } from "../src/data.mjs";

test("frescor: dentro da validade declarada", () => {
  const idade = (Date.now() - Date.parse(FRESCOR.coletadoEm)) / 86400000;
  assert.ok(idade >= 0 && idade <= FRESCOR.validadeDias,
    `dados com ${Math.floor(idade)} dias (validade ${FRESCOR.validadeDias}, revisar até ${FRESCOR.revisarAte}): buscar o anúncio da ANEEL de janeiro/2027`);
});

test("frescor: data/ gerado bate com src/ e carrega fonte/data", () => {
  const contexto = JSON.parse(
    readFileSync(new URL("../data/contexto-oficial.json", import.meta.url), "utf8"),
  );
  assert.equal(contexto.frescor.coletadoEm, FRESCOR.coletadoEm);
  assert.equal(contexto.kpis.length, KPIS.length);
  assert.equal(contexto.cores.length, CORES.length);
  assert.equal(contexto.meses2026.length, MESES_2026.length);
  for (const item of [...contexto.kpis, ...contexto.cores, ...contexto.meses2026]) {
    assert.ok(item.fonte && item.dataFonte, `item sem fonte/data: ${item.id ?? item.mes}`);
  }
});
