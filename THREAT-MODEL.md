# Modelo de ameaças — Bandeira Viva

Site estático (GitHub Pages), cálculo 100% local no navegador, sem
back-end, sem conta, sem coleta. Superfícies: página publicada,
repositório/CI, CSV importado pelo usuário e servidor local de
desenvolvimento (`scripts/serve.mjs`).

- **Canary token (A49) plantado em 18/12/2026:** https://4rvj83gbpcmvb9y7vpvowx8p8.canarytokens.com/ —
  tripwire de detecção (web bug); se alguém acessar, o alerta chega
  ao e-mail do mantenedor. Nunca acessada por nós; a trava
  `canary-trava` confere a presença sem acessar a URL.
Canário A49: tripwire de detecção de acesso indevido a este repositório
— a URL do canário nunca deve ser acessada por quem mantém o projeto.

## Ameaças e controles (A57–A64)

| Item | Ameaça | Controle |
|---|---|---|
| A57 | XSS pelo CSV importado ou por campo do simulador | Só `textContent`/`createElement`; zero `innerHTML`/`eval` travado em `tests/security.test.js`; CSP `script-src 'self'`, `connect-src 'none'` |
| A58 | CSV hostil (tamanho, linhas, mês repetido, número ambíguo) | Tetos duros de 1 MB/500 linhas, validação por linha com motivo, parser pt-BR estrito, fuzz de 1.000 CSVs |
| A59 | Número oficial errado ou velho exibido como atual | Fonte+data em cada número, validação estrutural, frescor com validade que faz teste falhar (revisar até 07/01/2027, após o anúncio de 23/12/2026) |
| A60 | Cenário de janeiro/2027 lido como cor oficial | Rótulo "cenário" em toda a interface, contagem para o anúncio e aviso de estimativa; tarifa de distribuidora rotulada como exemplo editável |
| A61 | Segredo vazado no repo ou no histórico | Gitleaks com trava A51, TruffleHog verified/unknown, secret scanning + push protection, pre-commit |
| A62 | Cadeia de suprimentos (dependência/action comprometida) | Actions fixadas por SHA + `actions.lock`, Dependabot com cooldown, npm audit, Trivy, Socket Firewall, SBOM, dependency-review, Scorecard, zizmor |
| A63 | Servidor local lido por site externo (DNS rebinding) ou path traversal | Trava de Host/Origin loopback, confinamento com separador + realpath, dotfiles nunca servidos (só `.well-known`), testes dedicados |
| A64 | Clickjacking / incorporação da página | Frame-buster no `app.mjs` (Pages não permite `frame-ancestors`); CSP via meta sem diretiva que gere ruído no console |

## Fora de escopo (superfície inexistente)

Autenticação, banco de dados, API, pagamento, upload para servidor,
modelo de IA: não existem neste produto. Dado do usuário (consumo,
tarifas) nunca sai do navegador; exportação é arquivo local gerado na
hora.

## Risco residual conhecido

O GitHub Pages não permite headers de segurança próprios; a compensação
é CSP via meta + frame-buster + ZAP baseline no CI (falha em HIGH).
Tributos são estimativa por dentro com alíquota informada pelo usuário:
a conta real varia por estado, classe e distribuidora — o aviso de
estimativa é parte do controle, não rodapé decorativo.
