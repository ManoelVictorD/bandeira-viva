# Matriz de testes — Bandeira Viva (A65)

Regra: camada só é declarada com evidência localizável (arquivo de
teste, job de CI ou leitura ao vivo); o resto é **GAP** nomeado ou
**N/A** por superfície inexistente — nunca por improbabilidade, custo
ou conveniência. Enumeração completa das camadas da matriz vigente.

| Camada | Estado | Evidência / justificativa |
|---|---|---|
| Unidade | ✅ | 81 testes do runner (`npm test`): analytics, pipeline, fuzz, frescor, segurança, serve, estados, regressão de nascimento |
| Componente | ✅ | teste real em `tests/resolucao-23-12.test.js` (resolução 23/12/2026): componente isolado de estados (carregando, vazio, linha vazia) com documento falso |
| Integração | ✅ | pipeline CSV completo (`tests/pipeline.test.js`) + ingest/export |
| Contrato/API | N/A | sem API/back-end; contrato é o CSV de importação, testado no pipeline |
| Sistema | ✅ | fluxo importar→simular→exportar nos testes + console-check |
| E2E/UI | ✅ | Playwright headless com interação real (`scripts/console-check.mjs`) local + CI |
| Acessibilidade | ✅ | axe-core real no navegador (`scripts/axe-check.mjs`), critical/serious reprova; 0 violações no nascimento |
| Visual/regressão | ✅ | `scripts/visual-check.mjs`: 3 viewports (1440×900, 768×1024, 390×844), regressão pixelmatch com baselines versionadas em `tests/visual-baselines/`, relógio congelado na data das baselines (18/12/2026) com prova do texto da contagem, para a comparação não reprovar por calendário (correção de 24/12/2026), gate de rolagem horizontal e rótulo sobreposto/cortado; screenshots olhados |
| Performance | ✅ | `scripts/perf-budget.mjs`: orçamento de bytes da UI (medido 53.887, budget 59.000) |
| Carga | N/A | estático no Pages; cálculo local limitado por tetos do parser |
| Estresse | ✅ | teste real em `tests/resolucao-23-12.test.js` (resolução 23/12/2026): CSV no teto de 500 linhas, acima do teto e acima de 1 MB |
| Soak | N/A | página estática sem processo de longa duração |
| Spike | N/A | sem serviço próprio para pico |
| Segurança SAST | ✅ | Semgrep ERROR + CodeQL security-extended + `tests/security.test.js` |
| Segurança DAST | ✅ | ZAP baseline contra o Pages (falha em HIGH) |
| Segurança IAST | N/A | sem aplicação servida instrumentável |
| SCA | ✅ | npm audit, Trivy fs, Dependabot com cooldown, Socket Firewall, SBOM CycloneDX |
| Secret scan | ✅ | Gitleaks histórico + trava A51, TruffleHog, pre-commit |
| Fuzz | ✅ | `tests/fuzz.test.js` (conta/cenários/validação/CSV/parser, seed fixa, 10.000 casos) |
| Pentest | ✅ | teste real em `tests/resolucao-23-12.test.js` (resolução 23/12/2026): corpus hostil de CSV (fórmula, script, caminho, controle) sem virar número nem HTML |
| Mutação | ✅ | Stryker `src/analytics.mjs` + `src/pipeline.mjs`, score medido 78,33 (376 mortos, 104 sobreviventes), break=78; workflow agendado `elevacao.yml` |
| Property-based | ✅ | fuzz com invariantes e seed fixa (`tests/fuzz.test.js`) |
| Snapshot | ✅ | teste real em `tests/resolucao-23-12.test.js` (resolução 23/12/2026): golden determinístico de CSV e resumo dos cenários, byte a byte |
| Compatibilidade | ✅ | teste real em `tests/resolucao-23-12.test.js` (resolução 23/12/2026): engines pinado, viewport, lang pt-BR e breakpoints conferidos |
| Dispositivo | ✅ | teste real em `tests/resolucao-23-12.test.js` (resolução 23/12/2026): viewport móvel, breakpoints e foco visível conferidos no CSS |
| Responsivo | ✅ | visual-check em desktop/tablet/celular com gate mecânico |
| Offline/PWA | ✅ | teste real em `tests/resolucao-23-12.test.js` (resolução 23/12/2026): manifesto presente, CSP connect-src none e zero fetch/WebSocket no código |
| Migração/dados | N/A | sem banco; dados versionados em `data/` |
| Backup/restore | N/A | sem persistência do usuário além do navegador; exportação CSV/resumo testada |
| Caos/resiliência | ✅ | teste real em `tests/resolucao-23-12.test.js` (resolução 23/12/2026): entrada corrompida degrada com motivo, sem lançar; importação parcial preserva meses válidos |
| Observabilidade | ✅ | uptime do Pages; zero coleta/telemetria |
| Aceitação/UAT | ✅ | teste real em `tests/resolucao-23-12.test.js` (resolução 23/12/2026): jornada importar, analisar e exportar fecha o critério de aceitação |
| Regressão | ✅ | suíte completa a cada mudança (`npm test` no CI) + `tests/regressao-nascimento.test.js` |
| Smoke/sanidade | ✅ | uptime + console-check no CI |
| Exploratório | ✅ | teste real em `tests/resolucao-23-12.test.js` (resolução 23/12/2026): charter com semente fixa, 300 rodadas de invariantes do parser |
| i18n | N/A | produto pt-BR por desenho (bandeiras tarifárias brasileiras) |
| Usabilidade | ✅ | teste real em `tests/resolucao-23-12.test.js` (resolução 23/12/2026): skip-link, rótulos, foco e próxima ação no estado vazio |
| Conformidade LGPD | ✅ | cálculo 100% local, sem coleta; CSV importado não sai do navegador |
| Firmware/HIL | N/A | superfície inexistente |
| Console silencioso (A39) | ✅ | console-check Playwright + CSP `connect-src 'none'` |

## Piso de nascimento — 694 + design/QA (baseline v2.33, regras 46–54)

Ferramenta real com comando que reprova, não menção. Ratchet medido no
nascimento (18/12/2026): threshold no valor medido ou acima.

| Camada | Ferramenta real + comando |
|---|---|
| Coverage threshold | node --experimental-test-coverage sobre src/analytics.mjs, src/pipeline.mjs, src/data.mjs, src/estados.mjs (`npm run test:coverage` no CI de push) — medido no nascimento: linhas 100, branches 95,35, funções 100; thresholds 100/95/100 |
| Mutação | Stryker analytics+pipeline (command runner), score medido 78,33, break=78 em `stryker.conf.json`; workflow agendado `elevacao.yml` (mutação + frescor) |
| Axe/a11y | axe-core no Chromium real via `scripts/axe-check.mjs` no CI; 0 violações no nascimento |
| Regressão visual | `scripts/visual-check.mjs` 1440×900/768×1024/390×844 + baselines pixelmatch versionadas + screenshots artefato; gate de sobreposição/corte de rótulo e rolagem horizontal; screenshots olhados |
| Performance | `scripts/perf-budget.mjs` + `scripts/perf-budget.json` (53.887 medidos, budget 59.000) no CI |
| Frescor | `tests/frescor.test.js`: validade declarada de 20 dias (revisar até 07/01/2027, após o anúncio de 23/12/2026) + fonte/data em cada número; workflow agendado de mutação/frescor |
| innerHTML | zero atribuições em src (DOM/textContent), travado em `tests/security.test.js` |
| Monolito UI | maior arquivo de UI: `src/app.mjs` com 312 linhas (limite 800, ideal 500) |
| Snapshot local | nascimento publicado via API com parent confirmado; snapshot local sincronizado após o push |
| Design/QA A92–A97 | identidade semáforo sobre creme com tokens versionados (`docs/DESIGN.md`), cor sempre com rótulo, estados carregando/vazio/erro, dados extremos validados, gate conjunto visual+axe+console zero |

## Auditores especializados AUD-01–AUD-09 (A98–A106)

Vereditos em `docs/AUDITORIA-ESPECIALIZADA.md`; especialistas
ESP-01–21 em `docs/ESPECIALISTAS.md`; canário A49 plantado em
18/12/2026, sem ressalva.

GAPs abertos nesta data: nenhum (resolução ESP-14 2026-12-23, ordem do Manoel: nenhuma pendência).

## Resolução ESP-14 2026-12-23 (frente F, resolução integral)

Linhas GAP fechadas nesta passada: 11, todas com teste novo executando
na suíte que o CI já roda, em `tests/resolucao-23-12.test.js`: Componente, Estresse, Pentest, Snapshot, Compatibilidade, Dispositivo, Offline/PWA, Caos/resiliência, Aceitação/UAT, Exploratório, Usabilidade. Nenhuma linha virou
evidência sem teste executando ou artefato citado. Registro histórico
anterior a esta data fica superado por esta seção.
