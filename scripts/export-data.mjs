// export-data.mjs — gera data/ a partir de src/ (fonte única):
// contexto oficial (KPIs + cores + meses), exemplo de cenários e
// modelo CSV de consumo.
import { writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  cenariosJaneiro, gerarCsvCenarios, gerarResumoTexto,
  validarCores, validarKpis, validarMeses,
} from "../src/analytics.mjs";
import { AVISO, CORES, FRESCOR, KPIS, MESES_2026, PADRAO } from "../src/data.mjs";

const problemas = [...validarKpis(KPIS), ...validarCores(CORES), ...validarMeses(MESES_2026)];
if (problemas.length) {
  console.error("Dados inválidos:\n" + problemas.join("\n"));
  process.exit(1);
}
const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
mkdirSync(join(raiz, "data"), { recursive: true });
const contexto = { frescor: FRESCOR, kpis: KPIS, cores: CORES, meses2026: MESES_2026 };
writeFileSync(join(raiz, "data", "contexto-oficial.json"), JSON.stringify(contexto, null, 2) + "\n", "utf8");
const cenarios = cenariosJaneiro(PADRAO);
writeFileSync(join(raiz, "data", "cenarios-exemplo.csv"), gerarCsvCenarios(cenarios), "utf8");
writeFileSync(join(raiz, "data", "cenarios-exemplo.txt"), gerarResumoTexto(PADRAO, cenarios, AVISO) + "\n", "utf8");
const modelo = [
  "mes;consumo_kwh",
  "1;280",
  "5;310",
  "12;295",
].join("\n") + "\n";
writeFileSync(join(raiz, "data", "modelo-consumo.csv"), modelo, "utf8");
console.log("data/contexto-oficial.json, data/cenarios-exemplo.csv/.txt e data/modelo-consumo.csv gerados.");
