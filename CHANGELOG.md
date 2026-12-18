# Changelog — Bandeira Viva

## 1.0.1 — 2026-12-18

- Auditoria quíntupla pós-publicação: no celular, o cartão de cada cor
  empilha nome/leitura em largura total, valor abaixo e trilho por
  último (antes a leitura quebrava a uma palavra por linha), com teste
  de regressão nomeado e re-screenshot nos três viewports. Vereditos
  dos nove auditores registrados em `docs/AUDITORIA-ESPECIALIZADA.md`.

## 1.0.0 — 2026-12-18

- Nascimento do projeto (lote GitHub 18/12, BI & Dashboards, aprovado
  em 16/12/2026): painel imersivo das bandeiras tarifárias de 2026 —
  dezembro verde pela ANEEL em 27/11/2026 (terceiro mês seguido sem
  acréscimo), 7 meses verdes, 5 amarelos (R$ 1,885/100 kWh) e nenhuma
  vermelha (patamar 1 R$ 4,463; patamar 2 R$ 7,877 por 100 kWh) — cada
  número com fonte e data; simulador da conta de janeiro/2027 em cada
  cenário de cor (anúncio em 23/12/2026, com contagem), conta
  decomposta (energia, distribuição, bandeira, tributos estimados por
  dentro, CIP), tarifas de distribuidora editáveis rotuladas como
  exemplo, custo evitado no ano sem vermelha, consumo de 2026 via CSV
  local defensivo, exportação CSV/resumo e checklist. Aviso honesto de
  estimativa fixo.
- Identidade própria: semáforo energético sobre creme, tipografia
  editorial, cor sempre com rótulo (tokens em `docs/DESIGN.md`).
- Nascimento completo do piso: coverage com threshold, mutação
  Stryker agendada com `break`, axe real no navegador, regressão
  visual em 3 viewports (1440×900, 768×1024, 390×844) com baselines
  pixelmatch e screenshots olhados, orçamento de performance, frescor
  com validade de 20 dias, zero `innerHTML`, UI abaixo de 500 linhas
  por arquivo, estados completos.
- Segurança de nascimento: CI bloqueante completo (Gitleaks+trava A51,
  TruffleHog validade, Semgrep+CodeQL SARIF, Trivy, zizmor, SBOM,
  actions.lock, console A39, canary-trava), ZAP DAST, Socket,
  pre-commit, Dependabot com cooldown, CODEOWNERS, INCIDENT-RESPONSE,
  THREAT-MODEL A57–A64, matriz de testes, AUD-01–09, ESP-01–21,
  security.txt, placeholder em pedaços desde o primeiro commit.
- Canário A49 plantado em 18/12/2026 (README + THREAT-MODEL, URL nunca
  acessada).
