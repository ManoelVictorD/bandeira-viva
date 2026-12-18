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
