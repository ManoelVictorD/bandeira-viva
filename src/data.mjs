// data.mjs — dados oficiais das bandeiras tarifárias de 2026 (ANEEL),
// com fonte e data em cada número. Fonte única: o painel, os testes e
// o exportador leem daqui; data/ é gerado a partir deste arquivo.
//
// Origem: anúncio da ANEEL de 27/11/2026 (bandeira verde em dezembro,
// terceiro mês seguido sem acréscimo), registrado na análise de mercado
// de 16/12/2026. Valores adicionais por 100 kWh conforme a tabela de
// bandeiras vigente citada na mesma análise. A cor de janeiro/2027 é
// anunciada em 23/12/2026 — até lá, janeiro é cenário, nunca fato.

export const FONTE_ANEEL = Object.freeze({
  nome: "ANEEL — anúncio das bandeiras tarifárias (bandeira verde em dezembro/2026)",
  data: "27/11/2026",
  periodo: "janeiro a dezembro de 2026",
  tipo: "primaria",
  url: "https://www.gov.br/aneel/pt-br/assuntos/tarifas/bandeiras-tarifarias",
});

// Frescor (A85): a cor de janeiro/2027 sai em 23/12/2026; validade
// curta (20 dias da coleta) obriga atualizar o painel com o anúncio em
// vez de exibir cenário como se fosse a cor oficial.
export const FRESCOR = Object.freeze({
  coletadoEm: "2026-12-18",
  validadeDias: 20,
  revisarAte: "2027-01-07",
});

export const ANUNCIO_JANEIRO = Object.freeze({
  dataISO: "2026-12-23",
  data: "23/12/2026",
  rotulo: "Anúncio da bandeira de janeiro/2027 pela ANEEL",
});

// Adicionais por 100 kWh de cada cor (antes de tributos).
export const CORES = Object.freeze([
  {
    id: "verde",
    nome: "Verde",
    adicional100: 0,
    leitura: "Condições favoráveis de geração: nenhum acréscimo na conta.",
    fonte: FONTE_ANEEL.nome,
    dataFonte: FONTE_ANEEL.data,
  },
  {
    id: "amarela",
    nome: "Amarela",
    adicional100: 1.885,
    leitura: "Condições menos favoráveis: acréscimo moderado por 100 kWh.",
    fonte: FONTE_ANEEL.nome,
    dataFonte: FONTE_ANEEL.data,
  },
  {
    id: "vermelha-1",
    nome: "Vermelha patamar 1",
    adicional100: 4.463,
    leitura: "Geração mais cara: acréscimo alto por 100 kWh.",
    fonte: FONTE_ANEEL.nome,
    dataFonte: FONTE_ANEEL.data,
  },
  {
    id: "vermelha-2",
    nome: "Vermelha patamar 2",
    adicional100: 7.877,
    leitura: "Pior cenário: o maior acréscimo por 100 kWh.",
    fonte: FONTE_ANEEL.nome,
    dataFonte: FONTE_ANEEL.data,
  },
]);

// Bandeira mês a mês de 2026: verde jan–abr e out–dez, amarela
// mai–set, nenhuma vermelha no ano (análise de mercado de 16/12/2026
// sobre os anúncios mensais da ANEEL).
const MESES = [
  "janeiro", "fevereiro", "março", "abril", "maio", "junho",
  "julho", "agosto", "setembro", "outubro", "novembro", "dezembro",
];
const COR_DO_MES = [
  "verde", "verde", "verde", "verde", "amarela", "amarela",
  "amarela", "amarela", "amarela", "verde", "verde", "verde",
];
export const MESES_2026 = Object.freeze(MESES.map((mes, i) => Object.freeze({
  numero: i + 1,
  mes,
  corId: COR_DO_MES[i],
  fonte: FONTE_ANEEL.nome,
  dataFonte: FONTE_ANEEL.data,
})));

// KPIs do ano. Todo item carrega fonte + data (validado em analytics).
export const KPIS = Object.freeze([
  {
    id: "dezembro-verde",
    rotulo: "Dezembro/2026: bandeira verde",
    valor: "R$ 0,00",
    detalhe: "Terceiro mês seguido sem acréscimo (outubro, novembro e dezembro verdes).",
    fonte: FONTE_ANEEL.nome,
    dataFonte: FONTE_ANEEL.data,
  },
  {
    id: "meses-verdes",
    rotulo: "Meses verdes em 2026",
    valor: "7 de 12",
    detalhe: "Verde de janeiro a abril e de outubro a dezembro; amarela de maio a setembro.",
    fonte: FONTE_ANEEL.nome,
    dataFonte: FONTE_ANEEL.data,
  },
  {
    id: "sem-vermelha",
    rotulo: "Meses em bandeira vermelha em 2026",
    valor: "nenhum",
    detalhe: "O ano inteiro sem patamar 1 (R$ 4,463/100 kWh) nem patamar 2 (R$ 7,877/100 kWh).",
    fonte: FONTE_ANEEL.nome,
    dataFonte: FONTE_ANEEL.data,
  },
  {
    id: "amarela-300",
    rotulo: "Amarela em 300 kWh (antes de tributos)",
    valor: "R$ 5,66",
    detalhe: "5 meses de amarela a R$ 1,885 por 100 kWh: é o único acréscimo de bandeira de 2026.",
    fonte: FONTE_ANEEL.nome,
    dataFonte: FONTE_ANEEL.data,
  },
  {
    id: "vermelha2-300",
    rotulo: "Vermelha patamar 2 em 300 kWh (antes de tributos)",
    valor: "R$ 23,63",
    detalhe: "O cenário que janeiro/2027 pode trazer: a tarifa da distribuidora pesa mais que a bandeira.",
    fonte: FONTE_ANEEL.nome,
    dataFonte: FONTE_ANEEL.data,
  },
]);

// Tarifas de exemplo da distribuidora (energia + distribuição, sem
// tributos), editáveis no simulador. São valores iniciais de referência
// para o cálculo — a tarifa real é a da fatura de cada consumidor, por
// isso o painel manda conferir e editar, nunca afirma uma tarifa
// oficial de distribuidora específica sem fonte própria.
export const TARIFAS_EXEMPLO = Object.freeze([
  {
    id: "baixa",
    nome: "Exemplo tarifa baixa",
    energiaKwh: 0.34,
    distribuicaoKwh: 0.31,
    fonte: "Valor inicial editável de referência — confira a tarifa na sua fatura",
    dataFonte: "18/12/2026",
  },
  {
    id: "media",
    nome: "Exemplo tarifa média",
    energiaKwh: 0.42,
    distribuicaoKwh: 0.43,
    fonte: "Valor inicial editável de referência — confira a tarifa na sua fatura",
    dataFonte: "18/12/2026",
  },
  {
    id: "alta",
    nome: "Exemplo tarifa alta",
    energiaKwh: 0.52,
    distribuicaoKwh: 0.53,
    fonte: "Valor inicial editável de referência — confira a tarifa na sua fatura",
    dataFonte: "18/12/2026",
  },
]);

// Padrão do simulador: o exemplo da dor (300 kWh, tarifa média de
// exemplo, tributos estimados de 25% por dentro, sem CIP).
export const PADRAO = Object.freeze({
  consumoKwh: 300,
  energiaKwh: 0.42,
  distribuicaoKwh: 0.43,
  tributosPct: 25,
  cip: 0,
});

// Limites do simulador (validação e estados extremos).
export const LIMITES = Object.freeze({
  consumoMin: 1,
  consumoMax: 100000,
  tarifaMin: 0,
  tarifaMax: 5,
  tributosMin: 0,
  tributosMax: 60,
  cipMin: 0,
  cipMax: 10000,
});

export const AVISO =
  "Estimativa educativa: a conta real depende da tarifa da sua distribuidora, " +
  "da classe de consumo, dos tributos do seu estado e de encargos como a CIP. " +
  "A cor de janeiro/2027 só é oficial no anúncio da ANEEL de 23/12/2026 — " +
  "confira a sua fatura e o anúncio antes de decidir qualquer coisa.";
