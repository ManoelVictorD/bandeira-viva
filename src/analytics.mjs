// analytics.mjs — matemática da conta de luz do bandeira-viva.
//
// Conta estimada = energia + distribuição + bandeira, com tributos
// estimados "por dentro" (total = subtotal / (1 - t), como ICMS e
// PIS/COFINS incidem na fatura) + CIP fixa opcional. A bandeira é o
// adicional por 100 kWh da cor × consumo/100, antes de tributos.
// Toda entrada é validada contra LIMITES; valor fora do limite ou não
// finito lança RangeError — a interface mostra o erro em texto, nunca
// um número silenciosamente errado.
import { CORES, LIMITES, MESES_2026 } from "./data.mjs";

function exigir(condicao, mensagem) {
  if (!condicao) throw new RangeError(mensagem);
}

export function corPorId(id) {
  const cor = CORES.find((c) => c.id === id);
  exigir(Boolean(cor), `cor de bandeira desconhecida: ${id}`);
  return cor;
}

export function validarSimulacao({ consumoKwh, energiaKwh, distribuicaoKwh, tributosPct, cip }) {
  const erros = [];
  if (!Number.isFinite(consumoKwh) || consumoKwh < LIMITES.consumoMin || consumoKwh > LIMITES.consumoMax) {
    erros.push(`Consumo deve ficar entre ${LIMITES.consumoMin} e ${formatarNumero(LIMITES.consumoMax)} kWh.`);
  }
  for (const [nome, tarifa] of [["Tarifa de energia", energiaKwh], ["Tarifa de distribuição", distribuicaoKwh]]) {
    if (!Number.isFinite(tarifa) || tarifa < LIMITES.tarifaMin || tarifa > LIMITES.tarifaMax) {
      erros.push(`${nome} deve ficar entre ${formatarBRL(LIMITES.tarifaMin)} e ${formatarBRL(LIMITES.tarifaMax)} por kWh.`);
    }
  }
  if (!Number.isFinite(tributosPct) || tributosPct < LIMITES.tributosMin || tributosPct > LIMITES.tributosMax) {
    erros.push(`Tributos estimados devem ficar entre ${LIMITES.tributosMin}% e ${LIMITES.tributosMax}%.`);
  }
  if (!Number.isFinite(cip) || cip < LIMITES.cipMin || cip > LIMITES.cipMax) {
    erros.push(`CIP deve ficar entre ${formatarBRL(LIMITES.cipMin)} e ${formatarBRL(LIMITES.cipMax)}.`);
  }
  return erros;
}

// Acréscimo da bandeira antes de tributos: adicional/100 kWh × consumo.
export function adicionalBandeira(consumoKwh, corId) {
  exigir(Number.isFinite(consumoKwh) && consumoKwh >= 0, "consumo não pode ser negativo");
  return (consumoKwh / 100) * corPorId(corId).adicional100;
}

// Decomposição da conta num cenário de cor. Tributos "por dentro":
// se a alíquota estimada é t, o total com tributos é subtotal/(1-t) e
// a parcela de tributos é a diferença. CIP entra depois, sem tributo.
export function decomporConta(entrada, corId) {
  const erros = validarSimulacao(entrada);
  exigir(erros.length === 0, erros.join(" "));
  const { consumoKwh, energiaKwh, distribuicaoKwh, tributosPct, cip } = entrada;
  const energia = consumoKwh * energiaKwh;
  const distribuicao = consumoKwh * distribuicaoKwh;
  const bandeira = adicionalBandeira(consumoKwh, corId);
  const subtotal = energia + distribuicao + bandeira;
  const t = tributosPct / 100;
  const comTributos = subtotal / (1 - t);
  const tributos = comTributos - subtotal;
  const total = comTributos + cip;
  return {
    corId,
    consumoKwh,
    energia,
    distribuicao,
    bandeira,
    subtotal,
    tributos,
    cip,
    total,
    // Peso da bandeira na conta final: a leitura central do painel.
    pesoBandeiraPct: total > 0 ? (bandeira / (1 - t) / total) * 100 : 0,
  };
}

// Janeiro/2027 em cada cenário de cor, do melhor ao pior, com a
// diferença contra a bandeira verde (o "quanto a cor custa").
export function cenariosJaneiro(entrada) {
  const verde = decomporConta(entrada, "verde");
  return CORES.map((cor) => {
    const conta = decomporConta(entrada, cor.id);
    return { ...conta, nome: cor.nome, adicional100: cor.adicional100, diferencaVerde: conta.total - verde.total };
  });
}

// O ano de 2026 no consumo informado: acréscimo real mês a mês e o
// custo evitado contra o contrafactual de vermelha patamar 2 o ano
// inteiro (o pior cenário que 2026 não teve).
export function ano2026(consumoKwh) {
  exigir(Number.isFinite(consumoKwh) && consumoKwh >= 0, "consumo não pode ser negativo");
  const meses = MESES_2026.map((m) => ({
    ...m,
    nomeCor: corPorId(m.corId).nome,
    adicional: adicionalBandeira(consumoKwh, m.corId),
  }));
  const totalReal = meses.reduce((s, m) => s + m.adicional, 0);
  const totalVermelha2 = 12 * adicionalBandeira(consumoKwh, "vermelha-2");
  const mesesVerdes = meses.filter((m) => m.corId === "verde").length;
  const mesesAmarelos = meses.filter((m) => m.corId === "amarela").length;
  return {
    meses,
    totalReal,
    totalVermelha2,
    custoEvitado: totalVermelha2 - totalReal,
    mesesVerdes,
    mesesAmarelos,
    mesesVermelhos: 12 - mesesVerdes - mesesAmarelos,
  };
}

// Dias até o anúncio de janeiro/2027 (negativo = já passou; a
// interface trata como "atualize os dados", nunca contagem negativa).
export function diasParaAnuncio(hojeISO, anuncioISO) {
  const hoje = Date.parse(`${hojeISO}T12:00:00Z`);
  const anuncio = Date.parse(`${anuncioISO}T12:00:00Z`);
  exigir(Number.isFinite(hoje) && Number.isFinite(anuncio), "data inválida");
  return Math.round((anuncio - hoje) / 86_400_000);
}

// Fração 0..1 da barra de adicional (escala linear até o teto dado).
export function fracaoBarra(valor, teto) {
  exigir(Number.isFinite(valor) && valor >= 0, "valor não pode ser negativo");
  exigir(Number.isFinite(teto) && teto > 0, "teto deve ser positivo");
  return Math.min(1, valor / teto);
}

const BRL = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
export function formatarBRL(valor) {
  exigir(Number.isFinite(valor), "valor não finito");
  return BRL.format(valor);
}

const NUMERO = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 });
export function formatarNumero(valor) {
  exigir(Number.isFinite(valor), "valor não finito");
  return NUMERO.format(valor);
}

export function formatarPct(valor, casas = 2) {
  exigir(Number.isFinite(valor), "valor não finito");
  return `${valor.toFixed(casas).replace(".", ",")}%`;
}

// Adicional por 100 kWh com 3 casas (R$ 1,885 — a casa do milésimo é
// parte do valor oficial, arredondar para 2 esconderia dinheiro).
export function formatarAdicional100(valor) {
  exigir(Number.isFinite(valor), "valor não finito");
  return `R$ ${valor.toFixed(3).replace(".", ",")}`;
}

// Validação estrutural dos dados oficiais: nenhum número sem fonte/data.
export function validarKpis(kpis) {
  const problemas = [];
  const ids = new Set();
  for (const k of kpis) {
    if (!k.id || ids.has(k.id)) problemas.push(`KPI com id ausente/duplicado: ${k.id}`);
    ids.add(k.id);
    if (!k.rotulo || !k.valor) problemas.push(`KPI ${k.id} sem rótulo/valor`);
    if (!k.fonte || !k.dataFonte) problemas.push(`KPI ${k.id} sem fonte/data`);
  }
  return problemas;
}

export function validarCores(cores) {
  const problemas = [];
  const ids = new Set();
  for (const c of cores) {
    if (!c.id || ids.has(c.id)) problemas.push(`Cor com id ausente/duplicado: ${c.id}`);
    ids.add(c.id);
    if (!Number.isFinite(c.adicional100) || c.adicional100 < 0 || c.adicional100 > 20) {
      problemas.push(`Adicional fora da faixa plausível: ${c.id} ${c.adicional100}`);
    }
    if (!c.fonte || !c.dataFonte) problemas.push(`Cor ${c.id} sem fonte/data`);
  }
  const verde = cores.find((c) => c.id === "verde");
  if (!verde || verde.adicional100 !== 0) problemas.push("Bandeira verde tem que ter adicional zero");
  return problemas;
}

export function validarMeses(meses) {
  const problemas = [];
  if (meses.length !== 12) problemas.push(`Esperados 12 meses, vieram ${meses.length}`);
  meses.forEach((m, i) => {
    if (m.numero !== i + 1) problemas.push(`Mês fora de ordem: ${m.mes}`);
    if (!CORES.some((c) => c.id === m.corId)) problemas.push(`Mês ${m.mes} com cor desconhecida: ${m.corId}`);
    if (!m.fonte || !m.dataFonte) problemas.push(`Mês ${m.mes} sem fonte/data`);
  });
  return problemas;
}

// Exportações (texto e CSV com ; e vírgula decimal pt-BR).
export function gerarResumoTexto(entrada, cenarios, aviso) {
  const linhas = [
    "BANDEIRA VIVA — conta de janeiro/2027 por cenário de bandeira (estimativa)",
    `Consumo: ${formatarNumero(entrada.consumoKwh)} kWh`,
    ...cenarios.map((c) =>
      `${c.nome}: conta estimada ${formatarBRL(c.total)} (bandeira ${formatarBRL(c.bandeira)} antes de tributos; +${formatarBRL(c.diferencaVerde)} contra a verde)`),
    aviso,
  ];
  return linhas.join("\n");
}

function csvNumero(valor) {
  return valor.toFixed(2).replace(".", ",");
}

export function gerarCsvCenarios(cenarios) {
  const linhas = [
    "cenario;adicional_100kwh_brl;energia_brl;distribuicao_brl;bandeira_brl;tributos_estimados_brl;cip_brl;total_brl;diferenca_contra_verde_brl",
    ...cenarios.map((c) => [
      c.nome, csvNumero(c.adicional100), csvNumero(c.energia), csvNumero(c.distribuicao),
      csvNumero(c.bandeira), csvNumero(c.tributos), csvNumero(c.cip), csvNumero(c.total),
      csvNumero(c.diferencaVerde),
    ].join(";")),
  ];
  return linhas.join("\n") + "\n";
}
