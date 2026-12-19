# Bandeira Viva

Painel imersivo das **bandeiras tarifárias de 2026** e simulador da
**conta de janeiro/2027** em cada cenário de cor.

**Site:** https://manoelvictord.github.io/bandeira-viva/

## Captura de tela

![Captura de tela da interface do projeto](tests/visual-baselines/desktop.png)

## A dor real

A ANEEL anunciou em **27/11/2026** bandeira **verde em dezembro**, o
terceiro mês seguido sem acréscimo. O ano de 2026 teve verde de janeiro
a abril e de outubro a dezembro, amarela de maio a setembro
(R$ 1,885 por 100 kWh) e **nenhuma vermelha** (patamar 1:
R$ 4,463/100 kWh; patamar 2: R$ 7,877/100 kWh). A cor de janeiro/2027 é
anunciada em **23/12/2026** — e quase ninguém sabe traduzir a cor em
reais na própria conta: num consumo de 300 kWh, a vermelha patamar 2
soma cerca de **R$ 23,63 antes de tributos**, enquanto a tarifa da
distribuidora pesa muito mais que a bandeira.

## O que o painel mostra

- **2026 mês a mês**: os 12 meses com a cor anunciada e o acréscimo por
  100 kWh — cor sempre com nome escrito, nunca só cor.
- **Custo evitado no ano sem vermelha**: o que o seu consumo pagou de
  bandeira em 2026 contra o contrafactual de vermelha patamar 2 o ano
  inteiro.
- **Quanto custa cada cor**: adicional por 100 kWh na escala da
  vermelha patamar 2, valor fora da barra.
- **Simulador da conta de janeiro/2027**: consumo, tarifas de energia e
  distribuição editáveis (exemplos de referência com fonte e data —
  confira na sua fatura), tributos estimados por dentro e CIP, com a
  conta decomposta em cada cenário de cor e a diferença contra a verde.
- **Seu consumo de 2026 (CSV local)**: `mes;consumo_kwh` lido só no
  navegador, com rejeição nomeada por linha.
- **Contagem para o anúncio de 23/12/2026** e aviso honesto de
  estimativa em todo número calculado.

Fonte e data em cada número oficial. Dados com validade declarada
(frescor): revisados em 18/12/2026, revisar até 07/01/2027 — depois do
anúncio de 23/12/2026, o painel tem que ser atualizado com a cor
oficial de janeiro.

## Como rodar

Site estático, zero dependência de runtime (HTML + CSS + JS vanilla):

```bash
npm ci
npm run serve        # http://127.0.0.1:4173/
npm test             # suíte completa
npm run test:coverage
npm run test:mutation
node scripts/export-data.mjs   # regenera data/ a partir de src/
node scripts/ingest.mjs data/modelo-consumo.csv
```

## Estrutura

- `src/data.mjs` — dados oficiais com fonte/data (fonte única).
- `src/analytics.mjs` — matemática da conta (decomposição, cenários,
  ano de 2026, formatação pt-BR).
- `src/pipeline.mjs` — ingestão defensiva do CSV de consumo.
- `src/estados.mjs` — estados carregando/vazio da interface.
- `src/app.mjs` — interface (só `textContent`/`createElement`).
- `data/` — contexto oficial e exemplos gerados de `src/`.
- `docs/MATRIZ-TESTES.md` — matriz de testes e piso de nascimento.
- `docs/DESIGN.md` — identidade e tokens. `docs/AUDITORIA-ESPECIALIZADA.md`
  — AUD-01–09. `docs/ESPECIALISTAS.md` — ESP-01–21.
- `THREAT-MODEL.md`, `SECURITY.md`, `INCIDENT-RESPONSE.md`.

## Segurança e privacidade

Cálculo 100% local: nenhum dado sai do navegador (CSP
`connect-src 'none'`), sem conta, sem coleta, sem telemetria. CI com
testes, cobertura com threshold, CodeQL, Semgrep, Gitleaks, TruffleHog,
Trivy, Scorecard, dependency-review, zizmor, axe, regressão visual em
3 viewports e console silencioso.

- **Canary token (A49) plantado em 18/12/2026:** https://4rvj83gbpcmvb9y7vpvowx8p8.canarytokens.com/ —
  tripwire de detecção (web bug); se alguém acessar, o alerta chega
  ao e-mail do mantenedor. Nunca acessada por nós; a trava
  `canary-trava` confere a presença sem acessar a URL.
Canário A49: tripwire de detecção de acesso indevido a este repositório
— a URL do canário nunca deve ser acessada por quem mantém o projeto.

## Licença

MIT — veja [LICENSE](LICENSE).

## Como usar

```bash
npm ci --ignore-scripts
npm run serve
```

Testes: rode a suíte do repositório antes de qualquer mudança (comando no `package.json`/CI). Contribuição: veja `CONTRIBUTING.md`.
