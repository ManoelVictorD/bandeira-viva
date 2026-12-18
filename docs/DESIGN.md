# Design — Bandeira Viva

Identidade própria (nunca a paleta Armadaine, nunca repetir layout de
dashboard anterior): **semáforo energético sobre creme** — verde
bandeira, amarelo sinal e vermelho patamar são a linguagem de dados,
sempre com o nome da cor escrito ao lado (cor nunca é o único sinal);
tipografia editorial forte (serifa de display + sans de leitura),
hero com semáforo desenhado e a luz verde acesa de dezembro/2026.
Não é grade genérica de cards iguais nem Power BI tradicional.

## Tokens (`styles.css` `:root`)

| Token | Valor | Uso |
|---|---|---|
| `--creme` | `#faf3e3` | fundo da página, texto sobre tinta |
| `--papel` | `#fffaf0` | superfícies de seção/tabela |
| `--tinta` | `#241f14` | texto principal, semáforo, faixas |
| `--tinta-suave` | `#5c5340` | texto secundário |
| `--linha` | `#e3d5b8` | bordas e trilhos |
| `--verde` | `#0b6b3a` | texto verde sobre creme (contraste AA) |
| `--verde-vivo` | `#1e9e57` | luz/barra verde (estado, com rótulo) |
| `--verde-fundo` | `#dff2e2` | bloco de mês verde |
| `--amarelo` | `#7a5200` | texto amarelo sobre creme (contraste AA) |
| `--amarelo-vivo` | `#e6a817` | luz/barra amarela, sombra do simulador |
| `--amarelo-fundo` | `#fdf0cd` | bloco de mês amarelo |
| `--vermelho` | `#a51f16` | texto de aviso/erro sobre fundo claro |
| `--vermelho-vivo` | `#c0392b` | luz/barra vermelha patamar 2 |
| `--vermelho-fundo` | `#fbe3df` | fundo de estado vermelho |
| `--raio` | `16px` | raio padrão de superfícies |
| `--fonte-display` | Georgia, serif | títulos, KPI, valores grandes |
| `--fonte` | pilha do sistema | leitura — zero fonte externa |

## Regras de layout

- **Ano mês a mês:** 12 blocos com nome do mês, "Bandeira verde/amarela"
  escrito e adicional por 100 kWh; a cor do bloco reforça, nunca
  substitui o rótulo.
- **Gráfico de cores:** cada linha é grade de três colunas (rótulo com
  ponto de cor | trilho | valor). O valor fica **fora** da barra, em
  coluna própria; no celular o trilho desce para a linha de baixo.
  Rótulo nunca sobrepõe nem é cortado — provado pelo gate
  `scripts/visual-check.mjs` (bounding boxes) e pelos screenshots dos
  3 viewports (1440×900, 768×1024, 390×844).
- **Hierarquia:** hero editorial com semáforo, KPI como manchetes
  assimétricas (o primeiro ocupa duas colunas), simulador com borda
  tinta e sombra amarela como peça central, tabelas com rolagem
  horizontal contida.
- **Estados:** carregando com skeleton aria-busy (boot do resultado e
  importação de CSV, sem salto de layout), vazio com próxima ação
  (cenários/consumo), erro de validação em texto com `role="alert"`,
  foco visível vermelho, alvos de toque ≥44px, `prefers-reduced-motion`
  respeitado, skip-link para o simulador.
- **Acessibilidade:** axe-core real no navegador reprova violação
  critical/serious; contraste AA conferido pelo próprio axe.
