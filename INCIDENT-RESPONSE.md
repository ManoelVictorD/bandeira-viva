# Resposta a Incidentes — Bandeira Viva

Site estático sem dado de usuário: incidente aqui é **integridade** (site alterado, cor/valor oficial errado ou estimativa induzindo decisão errada), **disponibilidade** (Pages fora) ou **cadeia de suprimentos** (action/pacote/segredo comprometido).

## Detecção

- Uptime horário (workflow `uptime`) — Pages fora de 200 abre issue de alerta (uma por vez).
- Secret scanning + push protection, Gitleaks/TruffleHog no CI e semanal, Dependabot alerts, ZAP DAST semanal/push, canary-trava a cada push.
- Teste de frescor: dado da ANEEL vencido (revisar até 07/01/2027) reprova o CI em vez de envelhecer em silêncio — em especial após o anúncio de 23/12/2026.
- Reporte externo via Private Vulnerability Reporting ou `security.txt`.

## Triagem (primeira hora)

1. Confirmar o fato na fonte: site ao vivo, HEAD do repo, run do CI — nunca só pelo alerta.
2. Classificar: conteúdo alterado? cor/valor oficial errado? conta errada? segredo exposto? dependência comprometida? só indisponibilidade?
3. Se houver segredo exposto: **revogar/rotacionar primeiro**, limpar depois — histórico reescrito não desfaz vazamento.

## Contenção e correção

- **Conteúdo/dado/conta errados:** corrigir em commit novo (nunca apagar histórico sem decisão registrada), republicar via Pages, conferir ao vivo (conteúdo + console silencioso + simulador) e registrar a correção no CHANGELOG. Número oficial só muda com nova fonte/data da ANEEL.
- **Dependência/action comprometida:** pinar versão limpa conhecida ou remover, rodar CI completo, revisar `actions.lock` e SBOM; se o comprometimento tocou o site publicado, tratar como conteúdo alterado.
- **Conta/CI:** revisar permissões, CODEOWNERS, branch protection e runs recentes; rotacionar credenciais do mantenedor fora do repo.
- **Indisponibilidade do Pages:** confirmar status do GitHub, aguardar/redeploy via `workflow_dispatch` do deploy; fechar a issue de uptime só com 200 confirmado.

## Pós-incidente

Registrar linha do tempo, causa raiz e controle novo (baseline/checklist/CI) na mesma passada — gap encontrado vira item rastreado até zerar, sem exceção silenciosa. Evidência amarrada ao SHA corrigido: CI verde no HEAD novo + site conferido ao vivo.
