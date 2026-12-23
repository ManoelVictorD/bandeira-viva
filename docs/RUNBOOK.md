# Runbook de operação: Bandeira Viva

Procedimento de operação derivado do README, dos workflows em
`.github/workflows/` e de `docs/ROLLBACK.md` e `docs/SLO.md` deste
repositório. Sem endpoint, contato ou etapa inventados: o que não
existe aqui não está neste roteiro.

## Escopo

Painel das bandeiras tarifárias de 2026 e simulador da conta de janeiro/2027 em cada cenário de cor. Site estático, sem backend próprio.

## Subida local

- `npm ci` e `npm run serve` servem o site em `http://127.0.0.1:4173/`.
- `npm test` roda a suíte completa; `npm run console-check` confere o
  console silencioso e `npm run export-data` regenera os dados.

## Publicação

- Push na `main` dispara `.github/workflows/pages.yml` (Deploy GitHub
  Pages), publicando https://manoelvictord.github.io/bandeira-viva/ .
- Release sai por tag, pelo workflow `release.yml`.

## Saúde e verificação

- `uptime.yml` roda de hora em hora contra o site publicado.
- Antes de publicar: `npm test`, `npm run console-check` e conferência
  visual do semáforo e dos meses, pois a cor da bandeira é o dado
  central e precisa vir sempre acompanhada do rótulo em texto.

## Incidente

- Site fora do ar ou dado tarifário errado: confira `pages.yml` e a fonte citada no próprio painel antes de corrigir; dado errado se corrige na fonte versionada, com teste, nunca só no HTML publicado.
- Registre o que foi observado, o commit em produção e o horário
  antes de corrigir; correção entra pelo fluxo normal, com CI verde,
  nunca por edição direta no artefato publicado.
- Vulnerabilidade ou segredo exposto nunca vai para issue pública:
  siga o canal privado de `SECURITY.md` e o roteiro de
  `INCIDENT-RESPONSE.md` quando ele existir na raiz.

## Rollback

- Identifique a última release ou tag boa em GitHub Releases.
- Restaure o artefato dela (no Pages, redeploy do commit da tag; em
  serviço ou binário, a imagem ou o instalador da release), sem tocar
  dado do usuário, conforme `docs/ROLLBACK.md`.
- Verifique depois da restauração: página ou serviço abrindo, console
  limpo e suíte verde no commit restaurado.
- Registre causa e correção no `CHANGELOG.md` antes de nova release.

## Contatos e papéis

- Mantenedor: conta `ManoelVictorD` no GitHub, dona deste repositório.
- Dúvida de uso e bug: templates de issue do repositório, sem dado
  pessoal nem segredo, conforme `SUPPORT.md`.
- Segurança: somente o relato privado descrito em `SECURITY.md`.
- Não há plantão, telefone nem e-mail de suporte publicados neste
  repositório; não prometa prazo de resposta que não esteja em
  `SUPPORT.md` ou `docs/SLO.md`.
