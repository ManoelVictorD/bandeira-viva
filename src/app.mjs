// app.mjs, interface. Sem HTML injetado: textContent + createElement.
import {
  ano2026, cenariosJaneiro, corPorId, diasParaAnuncio, formatarAdicional100,
  formatarBRL, formatarNumero, formatarPct, fracaoBarra, gerarCsvCenarios,
  gerarResumoTexto, validarSimulacao,
} from "./analytics.mjs";
import {
  ANUNCIO_JANEIRO, AVISO, CORES, FONTE_ANEEL, KPIS, MESES_2026, PADRAO,
  TARIFAS_EXEMPLO,
} from "./data.mjs";
import { analisarConsumoCsv } from "./pipeline.mjs";
import { montarCarregando, linhaVazia } from "./estados.mjs";

// Frame-buster (Pages não permite header frame-ancestors; A39/A7).
if (window.top !== window.self) {
  try { window.top.location.href = window.self.location.href; } catch { /* cross-origin: segue */ }
}

/** @returns {HTMLElement & HTMLInputElement} */
const $ = (id) => /** @type {any} */ (document.getElementById(id));
function el(tag, classe, texto) {
  const no = document.createElement(tag);
  if (classe) no.className = classe;
  if (texto !== undefined) no.textContent = texto;
  return no;
}

// --- Contagem para o anúncio e fonte do hero -------------------------------
const hojeISO = new Date().toISOString().slice(0, 10);
const dias = diasParaAnuncio(hojeISO, ANUNCIO_JANEIRO.dataISO);
$("contagem").textContent = dias > 1
  ? `Faltam ${dias} dias para o anúncio da bandeira de janeiro/2027 (${ANUNCIO_JANEIRO.data})`
  : dias === 1
    ? `Falta 1 dia para o anúncio da bandeira de janeiro/2027 (${ANUNCIO_JANEIRO.data})`
    : dias === 0
      ? `Hoje (${ANUNCIO_JANEIRO.data}) a ANEEL anuncia a bandeira de janeiro/2027`
      : `O anúncio de janeiro/2027 estava previsto para ${ANUNCIO_JANEIRO.data}, confira a cor oficial na ANEEL`;
$("hero-fonte").textContent =
  `Fonte dos números do ano: ${FONTE_ANEEL.nome}, ${FONTE_ANEEL.data} (período: ${FONTE_ANEEL.periodo}).`;

// --- KPIs oficiais -----------------------------------------------------------
const kpis = $("kpis");
kpis.replaceChildren(); // estado inicial pré-renderizado no HTML (CLS AUD-04)
for (const k of KPIS) {
  const card = el("article", "kpi");
  card.append(
    el("div", "kpi-valor", k.valor),
    el("div", "kpi-rotulo", k.rotulo),
    el("p", "kpi-detalhe", k.detalhe),
    el("p", "kpi-fonte", `Fonte: ${k.fonte} · ${k.dataFonte}`),
  );
  kpis.append(card);
}

// --- Ano mês a mês -------------------------------------------------------------
const meses = $("meses");
meses.replaceChildren();
for (const m of MESES_2026) {
  const cor = corPorId(m.corId);
  const bloco = el("article", "mes");
  bloco.dataset.cor = m.corId;
  bloco.append(
    el("div", "mes-nome", m.mes),
    el("div", "mes-cor", `Bandeira ${cor.nome.toLowerCase()}`),
    el("div", "mes-valor", `${formatarAdicional100(cor.adicional100)} por 100 kWh`),
  );
  meses.append(bloco);
}

// --- Quanto custa cada cor ------------------------------------------------------
const teto = Math.max(...CORES.map((c) => c.adicional100));
const cores = $("cores");
cores.replaceChildren();
for (const c of CORES) {
  const linha = el("div", "cor");
  linha.dataset.cor = c.id;
  const texto = el("div");
  const nome = el("div", "cor-nome");
  const ponto = el("span", "cor-ponto");
  ponto.setAttribute("aria-hidden", "true");
  nome.append(ponto, el("span", null, c.nome));
  texto.append(nome, el("p", "cor-leitura", c.leitura));
  const trilho = el("div", "cor-trilho");
  trilho.setAttribute("role", "img");
  trilho.setAttribute("aria-label", `${c.nome}: ${formatarAdicional100(c.adicional100)} por 100 kWh`);
  const barra = el("div", "cor-barra");
  barra.style.width = `${(fracaoBarra(c.adicional100, teto) * 100).toFixed(1)}%`;
  trilho.append(barra);
  const valor = el("div", "cor-valor", formatarAdicional100(c.adicional100));
  valor.append(el("small", null, `por 100 kWh · fonte ANEEL ${c.dataFonte}`));
  linha.append(texto, trilho, valor);
  cores.append(linha);
}

// --- Simulador ------------------------------------------------------------------
const campos = {
  consumoKwh: $("in-consumo"), energiaKwh: $("in-energia"),
  distribuicaoKwh: $("in-distribuicao"), tributosPct: $("in-tributos"), cip: $("in-cip"),
};
campos.consumoKwh.value = String(PADRAO.consumoKwh);
campos.energiaKwh.value = String(PADRAO.energiaKwh);
campos.distribuicaoKwh.value = String(PADRAO.distribuicaoKwh);
campos.tributosPct.value = String(PADRAO.tributosPct);
campos.cip.value = String(PADRAO.cip);
$("aviso").textContent = AVISO;

let cenariosAtuais = null;
let entradaAtual = null;

function lerEntrada() {
  return {
    consumoKwh: Number(campos.consumoKwh.value),
    energiaKwh: Number(campos.energiaKwh.value),
    distribuicaoKwh: Number(campos.distribuicaoKwh.value),
    tributosPct: Number(campos.tributosPct.value),
    cip: Number(campos.cip.value),
  };
}

function renderizarAno(consumoKwh) {
  const ano = ano2026(consumoKwh);
  $("ano-resumo").textContent =
    `No seu consumo de ${formatarNumero(consumoKwh)} kWh por mês, a bandeira somou ` +
    `${formatarBRL(ano.totalReal)} em 2026 (antes de tributos), só os ${ano.mesesAmarelos} meses amarelos. ` +
    `Se o ano inteiro fosse vermelha patamar 2, seriam ${formatarBRL(ano.totalVermelha2)}: ` +
    `o ano sem vermelha evitou ${formatarBRL(ano.custoEvitado)} de acréscimo.`;
}

function renderizarSimulacao() {
  const entrada = lerEntrada();
  const erro = $("sim-erro");
  const caixa = $("sim-resultado");
  const erros = validarSimulacao(entrada);
  caixa.replaceChildren();
  if (erros.length) {
    cenariosAtuais = null;
    entradaAtual = null;
    erro.textContent = erros.join(" ");
    erro.hidden = false;
    renderizarCenarios(null);
    return;
  }
  erro.hidden = true;
  const cenarios = cenariosJaneiro(entrada);
  cenariosAtuais = cenarios;
  entradaAtual = entrada;
  renderizarAno(entrada.consumoKwh);

  const verde = cenarios[0];
  const pior = cenarios[cenarios.length - 1];
  const faixa = el("div", "destaque");
  faixa.append(
    el("span", "rotulo", "Janeiro/2027 na bandeira verde: conta estimada de"),
    el("span", "grande", formatarBRL(verde.total)),
    el("span", "rotulo",
      `Se vier vermelha patamar 2, sobe para ${formatarBRL(pior.total)} ` +
      `(+${formatarBRL(pior.diferencaVerde)}). A bandeira seria ${formatarPct(pior.pesoBandeiraPct, 1)} da conta, ` +
      "a tarifa da distribuidora pesa mais."),
  );
  caixa.append(faixa);

  const partes = el("div", "decomposicao");
  for (const c of cenarios.slice(1)) {
    const card = el("article", "parte");
    card.dataset.cor = c.corId;
    card.append(
      el("p", null, `Janeiro na bandeira ${c.nome.toLowerCase()}`),
      el("div", "valor", formatarBRL(c.total)),
      el("p", null, `Bandeira: ${formatarBRL(c.bandeira)} antes de tributos (+${formatarBRL(c.diferencaVerde)} contra a verde)`),
    );
    partes.append(card);
  }
  caixa.append(partes);
  renderizarCenarios(cenarios);
}

function renderizarCenarios(cenarios) {
  const corpo = $("tabela-cenarios").querySelector("tbody");
  corpo.replaceChildren();
  if (!cenarios) {
    corpo.append(linhaVazia(document, 7, "Nenhum cenário para mostrar.",
      "Corrija os valores do simulador para ver os cenários."));
    return;
  }
  for (const c of cenarios) {
    const tr = el("tr");
    for (const texto of [
      c.nome, formatarBRL(c.energia), formatarBRL(c.distribuicao), formatarBRL(c.bandeira),
      formatarBRL(c.tributos), formatarBRL(c.total),
      c.diferencaVerde === 0 ? "R$ 0,00" : `+${formatarBRL(c.diferencaVerde)}`,
    ]) tr.append(el("td", null, texto));
    corpo.append(tr);
  }
}

for (const campo of Object.values(campos)) campo.addEventListener("input", renderizarSimulacao);
/** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll(".preset")).forEach((botao) => {
  botao.addEventListener("click", () => {
    const tarifa = TARIFAS_EXEMPLO.find((t) => t.id === botao.dataset.tarifa);
    if (!tarifa) return;
    campos.energiaKwh.value = String(tarifa.energiaKwh);
    campos.distribuicaoKwh.value = String(tarifa.distribuicaoKwh);
    renderizarSimulacao();
  });
});
$("form-sim").addEventListener("submit", (evento) => evento.preventDefault());
renderizarSimulacao();
$("sim-resultado").setAttribute("aria-busy", "false");

// --- Exportações ------------------------------------------------------------------
$("btn-copiar").addEventListener("click", async () => {
  const status = $("acao-status");
  if (!cenariosAtuais) { status.textContent = "Corrija a simulação antes de copiar."; return; }
  try {
    await navigator.clipboard.writeText(gerarResumoTexto(entradaAtual, cenariosAtuais, AVISO));
    status.textContent = "Resumo copiado.";
  } catch {
    status.textContent = "Não foi possível copiar neste navegador.";
  }
});
$("btn-csv").addEventListener("click", () => {
  const status = $("acao-status");
  if (!cenariosAtuais) { status.textContent = "Corrija a simulação antes de baixar."; return; }
  const blob = new Blob([gerarCsvCenarios(cenariosAtuais)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = el("a");
  a.href = url;
  a.download = "bandeira-viva-cenarios-janeiro-2027.csv";
  a.click();
  URL.revokeObjectURL(url);
  status.textContent = "CSV baixado.";
});

// --- Consumo de 2026 via CSV ---------------------------------------------------------
function analisarConsumo(texto) {
  const status = $("csv-status");
  const corpo = $("tabela-consumo").querySelector("tbody");
  const { linhas, rejeitadas, erro, totalBandeira } = analisarConsumoCsv(texto);
  corpo.replaceChildren();
  if (erro) {
    status.textContent = `Importação recusada: ${erro}.`;
    corpo.append(linhaVazia(document, 4, "Nenhum consumo analisado.",
      "Confira o CSV e tente de novo."));
    return;
  }
  for (const linha of linhas) {
    const tr = el("tr");
    for (const textoCelula of [
      linha.mes, linha.nomeCor, formatarNumero(linha.consumoKwh), formatarBRL(linha.adicional),
    ]) tr.append(el("td", null, textoCelula));
    corpo.append(tr);
  }
  if (!linhas.length) {
    corpo.append(linhaVazia(document, 4, "Nenhum mês válido no CSV.",
      "Confira o cabeçalho mes;consumo_kwh e tente de novo."));
  }
  const rejeitadasTxt = rejeitadas.length
    ? ` ${rejeitadas.length} linha(s) rejeitada(s): ${rejeitadas.map((r) => `linha ${r.numero} (${r.motivo})`).join("; ")}.`
    : "";
  status.textContent = linhas.length
    ? `${linhas.length} mês(es) analisado(s); a bandeira somou ${formatarBRL(totalBandeira)} no seu 2026 (antes de tributos).${rejeitadasTxt}`
    : `Nenhum mês válido.${rejeitadasTxt}`;
}
$("btn-importar").addEventListener("click", () => analisarConsumo($("csv-texto").value));
$("csv-arquivo").addEventListener("change", async (evento) => {
  const arquivo = /** @type {HTMLInputElement} */ (evento.target).files?.[0];
  if (!arquivo) return;
  if (arquivo.size > 1_000_000) {
    $("csv-status").textContent = "Importação recusada: arquivo acima do teto de 1 MB.";
    return;
  }
  const corpo = $("tabela-consumo").querySelector("tbody");
  const tr = el("tr");
  const td = el("td");
  td.colSpan = 4;
  td.append(montarCarregando(document, "Carregando o consumo do arquivo…"));
  tr.append(td);
  corpo.replaceChildren(tr);
  $("tabela-consumo").setAttribute("aria-busy", "true");
  try {
    const texto = await arquivo.text();
    analisarConsumo(texto);
  } catch {
    $("csv-status").textContent = "Não foi possível ler o arquivo. Confira o CSV e tente de novo.";
  } finally {
    $("tabela-consumo").setAttribute("aria-busy", "false");
  }
});

// --- Checklist e fontes -----------------------------------------------------------------
const amarela = corPorId("amarela");
const vermelha2 = corPorId("vermelha-2");
const ITENS_CHECKLIST = [
  `Confira o anúncio da ANEEL em ${ANUNCIO_JANEIRO.data}: é ele que define a cor oficial de janeiro/2027, não previsão.`,
  `Compare o acréscimo na sua fatura com os valores oficiais: amarela ${formatarAdicional100(amarela.adicional100)} e vermelha patamar 2 ${formatarAdicional100(vermelha2.adicional100)} por 100 kWh, antes de tributos (ANEEL, ${FONTE_ANEEL.data}).`,
  "Pegue as tarifas de energia e distribuição da sua fatura e rode o simulador com elas, os exemplos do painel são só ponto de partida editável.",
  "Olhe o consumo em kWh, não só o valor em reais: é o consumo que multiplica tarifa e bandeira.",
  "Se a conta subir sem a bandeira mudar, procure reajuste da distribuidora, tributos ou CIP antes de culpar a cor do mês.",
  "Desconfie de mensagem pedindo pagamento para “evitar corte” ou “trocar a bandeira”: a bandeira é definida pela ANEEL e cobrada na fatura, nunca por link.",
];
const lista = $("checklist");
lista.replaceChildren();
for (const item of ITENS_CHECKLIST) {
  const li = el("li");
  const rotulo = el("label");
  const caixa = el("input");
  caixa.type = "checkbox";
  rotulo.append(caixa, el("span", null, item));
  li.append(rotulo);
  lista.append(li);
}
$("fontes").textContent =
  `Fontes: ${FONTE_ANEEL.nome}, ${FONTE_ANEEL.data} (fonte primária oficial: ${FONTE_ANEEL.url}); ` +
  "tarifas de distribuidora do simulador são exemplos editáveis de referência de 18/12/2026, " +
  "para conferir na fatura. Dados revisados em 18/12/2026, validade até 07/01/2027 " +
  `(depois do anúncio de ${ANUNCIO_JANEIRO.data}, o painel tem que ser atualizado com a cor oficial). ` + AVISO;
