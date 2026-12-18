// pipeline.mjs — ingestão defensiva do consumo mensal do usuário
// (CSV local).
//
// Formato: mes;consumo_kwh  (uma linha por mês de 2026, cabeçalho
// opcional). Nada sai da máquina: o arquivo é lido no navegador ou
// pelo script local e nunca enviado a servidor algum. Limites duros de
// tamanho/linhas e validação por linha: linha inválida é rejeitada com
// motivo, nunca quebra a importação inteira nem vira número errado.
import { LIMITES, MESES_2026 } from "./data.mjs";
import { adicionalBandeira, corPorId } from "./analytics.mjs";

export const MAX_BYTES_CSV = 1_000_000;
export const MAX_LINHAS_CSV = 500;

// Número pt-BR ("1.000,50") ou simples ("1000.50"). Rejeita texto,
// notação científica e qualquer coisa ambígua.
export function parseNumeroBR(texto) {
  if (typeof texto !== "string") return null;
  const limpo = texto.trim().replace(/^R\$\s*/i, "");
  if (!/^-?\d{1,3}(\.\d{3})*(,\d+)?$|^-?\d+(,\d+)?$|^-?\d+\.\d+$/.test(limpo)) return null;
  let normalizado;
  if (limpo.includes(",")) {
    normalizado = limpo.replace(/\./g, "").replace(",", ".");
  } else if (/^-?\d{1,3}(\.\d{3})+$/.test(limpo)) {
    // Milhar pt-BR sem decimal: "1.000" é mil, nunca um.
    normalizado = limpo.replace(/\./g, "");
  } else {
    normalizado = limpo;
  }
  const valor = Number(normalizado);
  return Number.isFinite(valor) ? valor : null;
}

const NOMES_MES = new Map(MESES_2026.map((m) => [m.mes, m.numero]));

export function parseMes(texto) {
  if (typeof texto !== "string") return null;
  const limpo = texto.trim().toLowerCase();
  if (/^\d{1,2}$/.test(limpo)) {
    const numero = Number(limpo);
    return numero >= 1 && numero <= 12 ? numero : null;
  }
  return NOMES_MES.get(limpo) ?? null;
}

export function parseCsvConsumo(conteudo) {
  if (typeof conteudo !== "string") return { meses: [], rejeitadas: [], erro: "conteúdo inválido" };
  if (new TextEncoder().encode(conteudo).length > MAX_BYTES_CSV) {
    return { meses: [], rejeitadas: [], erro: "arquivo acima do teto de 1 MB" };
  }
  const linhas = conteudo.split(/\r?\n/).filter((l) => l.trim() !== "");
  if (linhas.length > MAX_LINHAS_CSV) {
    return { meses: [], rejeitadas: [], erro: `acima do teto de ${MAX_LINHAS_CSV} linhas` };
  }
  const meses = [];
  const rejeitadas = [];
  const vistos = new Set();
  linhas.forEach((linha, indice) => {
    const numero = indice + 1;
    const partes = linha.split(";").map((p) => p.trim());
    if (indice === 0 && /^mes$/i.test(partes[0])) return; // cabeçalho
    if (partes.length !== 2) {
      rejeitadas.push({ numero, motivo: "esperado mes;consumo_kwh" });
      return;
    }
    const mesNumero = parseMes(partes[0]);
    if (mesNumero === null) {
      rejeitadas.push({ numero, motivo: "mês inválido (use 1–12 ou o nome do mês)" });
      return;
    }
    if (vistos.has(mesNumero)) {
      rejeitadas.push({ numero, motivo: "mês repetido" });
      return;
    }
    const consumoKwh = parseNumeroBR(partes[1]);
    if (consumoKwh === null || consumoKwh < LIMITES.consumoMin || consumoKwh > LIMITES.consumoMax) {
      rejeitadas.push({ numero, motivo: "consumo_kwh fora da faixa aceita" });
      return;
    }
    vistos.add(mesNumero);
    meses.push({ mesNumero, consumoKwh });
  });
  meses.sort((a, b) => a.mesNumero - b.mesNumero);
  return { meses, rejeitadas, erro: null };
}

// Análise completa: o que a bandeira de cada mês de 2026 somou no
// consumo real informado, mês a mês, com o total do ano.
export function analisarConsumoCsv(texto) {
  const { meses, rejeitadas, erro } = parseCsvConsumo(texto);
  if (erro) return { linhas: [], rejeitadas, erro, totalBandeira: 0 };
  const linhas = meses.map(({ mesNumero, consumoKwh }) => {
    const mes = MESES_2026[mesNumero - 1];
    return {
      mesNumero,
      mes: mes.mes,
      corId: mes.corId,
      nomeCor: corPorId(mes.corId).nome,
      consumoKwh,
      adicional: adicionalBandeira(consumoKwh, mes.corId),
    };
  });
  const totalBandeira = linhas.reduce((soma, linha) => soma + linha.adicional, 0);
  return { linhas, rejeitadas, erro: null, totalBandeira };
}
