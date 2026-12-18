# Arquitetura — Bandeira Viva

Site estático sem build e sem dependência de runtime. Camadas puras +
interface:

- `src/data.mjs` — fonte única do dado oficial: cores e adicionais por
  100 kWh, bandeira mês a mês de 2026 e KPIs da ANEEL (27/11/2026) com
  fonte+data por número, anúncio de janeiro/2027 (23/12/2026), tarifas
  de exemplo editáveis rotuladas, validade de frescor declarada, padrão
  e limites do simulador, aviso de estimativa.
- `src/analytics.mjs` — núcleo puro e testável: adicional da bandeira,
  decomposição da conta (energia, distribuição, bandeira, tributos por
  dentro, CIP), cenários de janeiro/2027, ano de 2026 com custo
  evitado, contagem para o anúncio, validações estruturais, formatação
  pt-BR e exportações (resumo/CSV).
- `src/pipeline.mjs` — ingestão defensiva do CSV de consumo mensal do
  usuário (tetos de 1 MB/500 linhas, número pt-BR estrito, mês por
  número ou nome, rejeição contada com motivo).
- `src/estados.mjs` — estados carregando/vazio da interface (A95).
- `src/app.mjs` — DOM via `createElement`/`textContent` (zero
  `innerHTML`), estado local, download via Blob, frame-buster, CSP
  `connect-src 'none'`: nada sai do navegador.

Scripts: `export-data.mjs` regenera `data/` de `src/`; `ingest.mjs`
valida CSV fora do navegador; `serve.mjs` (trava Host/Origin
anti-rebinding + confinamento de caminho com realpath) serve localmente
para os gates `console-check.mjs` (A39), `axe-check.mjs` e
`visual-check.mjs` (3 viewports), que compartilham `navegador.mjs`;
`perf-budget.mjs` cobra o orçamento de bytes. Deploy: GitHub Pages via
workflow com actions pinadas por SHA e `actions.lock` verificado.
