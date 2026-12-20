# Auditoria especializada — AUD-01 a AUD-09 (baseline A98–A106)

Nascimento em 18/12/2026 (lote GitHub 18/12, BI & Dashboards, aprovado
em 16/12/2026). Auditor que reprova corrige e re-verifica na mesma
passada; evidência abaixo é do nascimento, antes da declaração de
publicado (CI do HEAD final conferido ao vivo).

| Auditor | Veredito | Evidência |
|---|---|---|
| AUD-01 Design/personalidade | PASSA | Identidade semáforo energético sobre creme: hero editorial com semáforo desenhado (verde aceso de dezembro/2026), KPI como manchetes serifadas, ano em 12 blocos de mês, gráfico de cores com valor fora da barra, simulador com sombra amarela. Diferenciação estrutural dos dashboards anteriores (não é grade genérica nem Power BI tradicional); sem paleta Armadaine; tokens em `docs/DESIGN.md` |
| AUD-02 Layout visual | PASSA | Screenshots desktop 1440×900, tablet 768×1024 e celular 390×844 olhados (baselines versionadas + tela do simulador): zero sobreposição, zero corte, zero overflow horizontal, gráficos legíveis nos 3 viewports |
| AUD-03 UX/navegação | PASSA | Percurso contagem do anúncio → KPI → ano mês a mês → cores → simulador (presets editáveis) → cenários decompostos → CSV local → checklist exercitado no console-check; estados carregando (skeleton aria-busy), vazio com próxima ação e erro role=alert testados |
| AUD-04 Acessibilidade/performance | PASSA | Axe-core real no Chromium 0 violações critical/serious; cor nunca é o único sinal (nome escrito em bloco, linha e tabela); performance budget medido 53.887 bytes (teto 59.000, ratchet), foco visível, alvos ≥44px, prefers-reduced-motion |
| AUD-05 Front-end | PASSA | Console zero no carregamento+interação, zero innerHTML (teste trava), suíte verde com coverage threshold, maior arquivo de UI 312 linhas, dados extremos validados por campo |
| AUD-06 Back-end/dados | PASSA | Superfície de dados auditada: números oficiais ANEEL 27/11/2026 com fonte+data e validade de 20 dias, tarifa de distribuidora rotulada como exemplo editável (nunca oficial sem fonte), pipeline CSV com rejeição nomeada e teto de 1 MB, nenhum dado sai do navegador (CSP connect-src 'none'), fuzz de 10.000 casos verde |
| AUD-07 Full-stack | N/A | Superfície inexistente: sem servidor nem integração cliente-servidor (painel estático); contrato interno CSV/JSON validado na importação/exportação com testes |
| AUD-08 Arsenal/referências | PASSA | Referência→decisão→evidência em `docs/ARSENAL-2026-12-18.md`: BI como código reproduzível → data/ gerado de src/; tokens como fonte única → CSS custom properties + DESIGN.md; gráfico leve próprio sem dependência pesada → barras com rótulo fora e gate de bounding boxes |
| AUD-09 Cético independente | PASSA | Refutação tentada: conta conferida à mão (300 kWh, tarifa média de exemplo R$ 0,85/kWh, tributos 25% por dentro: verde R$ 340,00; vermelha patamar 2 R$ 371,51 = +R$ 31,51; bandeira R$ 23,63 antes de tributos = 8,5% da conta); ano sem vermelha evitou R$ 255,30 a 300 kWh/mês; janeiro tratado como cenário até o anúncio de 23/12/2026; CSV hostil rejeitado por linha; canário A49 plantado em 18/12/2026, URL nunca acessada |

## Passada cética independente — 18/12/2026 (auditoria especializada 05:30)

Auditor diferente do construtor, sem herdar veredito, sobre o HEAD
`c879368` (demo ao vivo conferida byte a byte contra o clone: index,
styles.css e src/app.mjs com sha256 idênticos aos do GitHub Pages).
Ferramentas: Chromium headless (Playwright) em 1440×900, 768×1024 e
390×844 com screenshots olhados com rubrica (sobreposição, fora de
card, corte, overflow, colisão, contraste, identidade), console
capturado (erros+avisos+pageerror+requestfailed), axe-core real nos
três tamanhos, suíte completa local, interação adversarial (consumo
−500 e 999.999.999 recusados com alerta nomeado; CSV com payload
`<script>` rejeitado por linha, sem diálogo, sem innerHTML).

Refutações que prosperaram (reprova e corrige na mesma passada):
AUD-04 NÃO PASSA → corrigido: axe `scrollable-region-focusable`
(serious, 2 nós) no celular — as duas `.tabela-rolavel` não eram
focáveis por teclado; causa raiz: o gate axe só rodava em desktop
1280, onde a tabela cabe e a região não rola. Correção: `tabindex=0`
+ `role=region` + `aria-label` nas duas regiões, foco visível no CSS
e gate axe ampliado para os três viewports. AUD-02 NÃO PASSA →
corrigido: rótulo do semáforo partia no meio do ano no celular
("dezembro/202 6: verde", `overflow-wrap: anywhere`); correção:
`white-space: nowrap`, luzes menores e gap/padding ajustados no
mobile. Regressões nomeadas em `tests/regressao-nascimento.test.js`
travam as duas correções e o gate em 3 viewports. Re-verificação:
axe 0 violações nos três tamanhos, console 0, overflow horizontal 0,
screenshot do celular relido com o rótulo íntegro numa linha, suíte
55/55, perf-budget dentro do teto.

Vereditos após correção e re-verificação: AUD-01 PASSA (semáforo
editorial sobre creme, arquétipo próprio, sem gêmeo com o outro repo
da frente — laboratório milimetrado), AUD-02 PASSA, AUD-03 PASSA
(simulador/presets/CSV/checklist exercitados, foco de teclado chega
aos controles), AUD-04 PASSA, AUD-05 PASSA (console zero, zero
innerHTML, extremos validados), AUD-06 PASSA (CSP connect-src none,
CSV local com rejeição nomeada, fonte ANEEL com data), AUD-07 N/A
(sem servidor, superfície inexistente), AUD-08 PASSA (elos
referência→decisão→evidência conferidos no repo), AUD-09 PASSA
(duas refutações prosperaram, foram corrigidas e re-verificadas;
nenhuma outra se sustentou).

## Auditoria quíntupla pós-publicação — 18/12/2026

Base auditada: HEAD remoto `6d1246aeb86b` (a correção desta seção é o
commit que a contém). A falha de CI do HEAD anterior `e596235c0372`
(job de UI, passo de console/visual) era a baseline visual do celular
divergente após o ajuste do semáforo; a baseline foi regenerada no
ambiente do CI e todos os workflows do HEAD `6d1246aeb86b` fecharam
verdes (CI, Pages, ZAP, Scorecard, TruffleHog, socket, pre-commit e
canary-trava). Nesta passada os screenshots foram recapturados do
código do HEAD base servido localmente, nos três viewports, topo e
página inteira, e olhados com rubrica (sobreposição, fora de card,
corte, overflow, colisão, contraste, identidade). Um defeito real
prosperou na refutação e foi corrigido na mesma passada: no celular, o
cartão de cada cor em duas colunas espremia nome e leitura a uma
palavra por linha ("Condições / favoráveis / de / geração"); a correção
empilha nome/leitura em largura total, valor abaixo e trilho por
último, com teste de regressão nomeado e re-screenshot conferido.
Suíte local completa verde após a correção (testes, coverage com
threshold, lint, typecheck, console silencioso, axe nos três
viewports, orçamento de performance).

| Auditor | Veredito | Evidência |
|---|---|---|
| AUD-01 design/personalidade | PASSA | Folha de contato comparativa conferida com os vizinhos do lote (caixa-que-avisa: painel de instrumento azul-petróleo; canal-oficial: vinho jurídico com selo; mcp-cve-dados: laboratório milimetrado): este repo é o semáforo editorial sobre creme, serifa de manchete, ano em 12 blocos de mês e simulador com sombra amarela — diferenciação estrutural, não só de paleta, sem arquétipo repetido nem paleta Armadaine |
| AUD-02 layout visual | PASSA | Screenshot topo e página inteira nos 3 viewports (1440×900, 768×1024, 390×844) olhados com rubrica após a correção do cartão de cor no celular: zero sobreposição, zero corte, zero elemento fora de card e overflow horizontal zero (scrollWidth igual ao innerWidth nos três tamanhos) |
| AUD-03 UX/navegação | PASSA | Percurso exercitado nos 3 viewports: contagem do anúncio, KPI, ano mês a mês, custo de cada cor, simulador com presets e campos editáveis (consumo alterado na captura), cenários decompostos, CSV local e checklist; estados carregando, vazio com próxima ação e erro nomeado cobertos por teste |
| AUD-04 acessibilidade/performance | PASSA | Axe-core real no Chromium com 0 violações critical/serious nos 3 viewports, cor nunca como único sinal (nome escrito em bloco, linha e tabela), regiões roláveis focáveis por teclado e performance budget medido dentro do teto com ratchet |
| AUD-05 front-end/código | PASSA | Console zero no carregamento e na interação nos 3 viewports (gate A39), zero innerHTML travado por teste, suíte completa verde com coverage threshold e dados extremos validados por campo |
| AUD-06 back-end/dados/segurança | PASSA | Superfície de dados conferida: números oficiais ANEEL de 27/11/2026 com fonte e data em cada valor, tarifa de distribuidora rotulada como exemplo editável, CSV local com rejeição nomeada e teto de tamanho, CSP connect-src 'none' e fuzz verde na suíte |
| AUD-07 full-stack/contratos | PASSA | N/A justificado por superfície inexistente: sem servidor nem integração cliente-servidor (painel estático); o contrato interno CSV/JSON é validado por teste na importação e na exportação |
| AUD-08 arsenal/referências | PASSA | Cadeia referência, decisão e evidência conferida em docs/ARSENAL-2026-12-18.md: evidence-dev (BI como código) aplicado em src/data.mjs com data/ gerado e teste de frescor; style-dictionary aplicado nos tokens CSS com docs/DESIGN.md; lightweight-charts recusado com motivo próprio em favor de barras leves com valor fora da barra e gate geométrico; unprompted aplicado no arquétipo nomeado anti-genérico |
| AUD-09 cético independente | PASSA | Refutação do zero sobre o HEAD base: o defeito do cartão de cor no celular prosperou, foi corrigido e re-verificado com re-screenshot e regressão; conta conferida à mão (300 kWh: verde R$ 340,00 e vermelha patamar 2 R$ 371,51 com tributos de 25% por dentro); nenhuma outra refutação se sustentou e a URL do canário A49 nunca foi acessada |

## Auditoria especializada — confirmação CLS AUD-04 — 20/12/2026

AUD-04 NÃO PASSA → corrigido na mesma passada. A captura viva
interceptada apontou CLS alto; a regra da passada anterior exige
confirmação servindo local sem interceptação. Confirmação local
(artefato da raiz servido em 127.0.0.1, Playwright/Chromium headless,
3 repetições por viewport, soma de `layout-shift` sem entrada do
usuário): desktop 1440×900 CLS 0,418 e mobile 390×844 CLS 0,590,
deslocando MAIN/seções. Causa raiz: o estado inicial (contagem,
fonte do hero, KPIs, meses, cores, resultado da simulação, cenários,
checklist e fontes) só era renderizado pelo módulo JS deferido após a
primeira pintura, expandindo contêineres vazios e empurrando o
conteúdo visível. Correção na causa: estado inicial pré-renderizado
no `index.html` (idêntico ao que o JS monta; valores padrão nos
campos), JS substituindo com `replaceChildren()` sem duplicar,
larguras das barras de cor em CSS (a CSP `style-src 'self'` bloqueia
`style` inline) e orçamento de bytes recalibrado com nota datada
(65.497 bytes medidos, teto 66.500). Regressão nomeada em
`tests/regressao-nascimento.test.js` ("CLS AUD-04: estado inicial
pré-renderizado no HTML") e contrato de estados atualizado em
`tests/ui-estados.test.js`. Re-verificação local sem interceptação:
CLS 0,000 desktop e 0,000 mobile nas 3 repetições, console zero,
suíte 58/58, lint e format-check verdes, perf-budget dentro do teto.
AUD-04 acessibilidade/performance PASSA após correção, evidência: CLS desktop 0,418 para 0,000 e mobile 0,590 para 0,000 (re-verificação local sem interceptação, 3 repetições por viewport, 20/12/2026, console zero), regressão em `tests/regressao-nascimento.test.js` ("CLS AUD-04: estado inicial pré-renderizado no HTML"); demais auditores sem alteração nesta
frente (disciplinas A98–A106 mantidas). A URL do canário A49 nunca
foi acessada.
