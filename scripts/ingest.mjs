// ingest.mjs — valida CSV de consumo mensal do usuário
// (mes;consumo_kwh) e grava JSON local.
// Uso: node scripts/ingest.mjs caminho/consumo.csv [saida.json]
import { closeSync, fstatSync, openSync, readFileSync, writeFileSync } from "node:fs";
import { MAX_BYTES_CSV, parseCsvConsumo } from "../src/pipeline.mjs";

const [entrada, saida = "data/consumo-importado.json"] = process.argv.slice(2);
if (!entrada) {
  console.error("Uso: node scripts/ingest.mjs caminho/consumo.csv [saida.json]");
  process.exit(2);
}
// descritor único: fstat+leitura no mesmo fd (sem corrida stat→read)
const fd = openSync(entrada, "r");
let conteudo;
try {
  if (fstatSync(fd).size > MAX_BYTES_CSV) {
    console.error("Ingestão recusada: arquivo acima do teto de 1 MB.");
    process.exit(1);
  }
  conteudo = readFileSync(fd, "utf8");
} finally {
  closeSync(fd);
}
const { meses, rejeitadas, erro } = parseCsvConsumo(conteudo);
if (erro) {
  console.error(`Ingestão recusada: ${erro}`);
  process.exit(1);
}
writeFileSync(saida, JSON.stringify(meses, null, 2) + "\n", "utf8");
console.log(`${meses.length} meses válidos gravados em ${saida}; ${rejeitadas.length} linhas rejeitadas.`);
for (const r of rejeitadas.slice(0, 20)) console.log(`  linha ${r.numero}: ${r.motivo}`);
