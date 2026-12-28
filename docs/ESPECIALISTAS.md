# Especialistas por disciplina — bandeira-viva (A110)

Camada adicional aos 9 auditores AUD-01–09 e à auditoria
mecânica/quíntupla: nenhum substitui o outro, ambos crescem, nada
diminui. Achado de especialista que vira critério geral entra também no
auditor/detector correspondente na mesma passada.

**Amarração:** nascimento em 18/12/2026; vereditos conferidos sobre o
código do nascimento e re-verificados no CI do HEAD publicado.
Referência (arsenal/skill da disciplina + baseline vigente) → decisão →
evidência em cada linha; departamento sem superfície é N/A justificado,
nunca pulado.

| ID | Departamento | Veredito | Referência → decisão → evidência |
|---|---|---|---|
| ESP-01 | Produto/requisitos | PASSA | dor real da análise de mercado 16/12 → bandeiras de 2026 + conta de janeiro/2027 por cenário, anúncio de 23/12/2026 com contagem |
| ESP-02 | Arquitetura de software | PASSA | site estático zero-dep runtime: data/analytics/pipeline/estados/app em módulos puros |
| ESP-03 | UX/UI/design system | PASSA | identidade semáforo sobre creme, tokens versionados, cor sempre com rótulo, estados completos |
| ESP-04 | Front-end | PASSA | JS com typecheck checkJs, textContent-only, CSP connect-src none, console zero |
| ESP-05 | Back-end/API | N/A | sem servidor/API/banco: superfície inexistente; o aplicável (validação local, contratos internos) está em ESP-02/11/14 |
| ESP-06 | Dados/BI | PASSA | fonte+data em cada número, validade de 20 dias que faz teste falhar, data/ gerado de src/ |
| ESP-07 | Mobile | PASSA | responsivo 390×844 conferido visualmente; sem loja por desenho web |
| ESP-08 | Desktop | N/A | sem app desktop empacotado: superfície inexistente |
| ESP-09 | IoT/embarcado | N/A | sem firmware/hardware: superfície inexistente |
| ESP-10 | Cloud/DevOps/SRE | PASSA | Pages + CI completo + uptime; custo zero |
| ESP-11 | Segurança ofensiva | PASSA | CSV hostil rejeitado por linha, extremos/NaN viram erro em texto, fuzz 10.000 casos |
| ESP-12 | Segurança defensiva/AppSec | PASSA | serve local com realpath+denylist de dotfiles e anti-rebinding, canário A49 plantado |
| ESP-13 | Privacidade/LGPD/governança IA | PASSA | CSV só no aparelho; sem conta nem envio |
| ESP-14 | QA/testes todas camadas | PASSA | cobertura com threshold, mutação com break, axe, regressão visual 3 viewports, matriz completa |
| ESP-15 | Performance | PASSA | budget de bytes medido e gate visual 3 viewports |
| ESP-16 | Acessibilidade | PASSA | axe 0 critical/serious, cor com rótulo, foco visível, aria-busy liberado |
| ESP-17 | Código limpo/higiene | PASSA | lint + typecheck checkJs reais; maior arquivo de UI 312 linhas |
| ESP-18 | Documentação/DX | PASSA | arquitetura, pipeline, design, matriz, adversarial, auditoria especializada, arsenal |
| ESP-19 | Release/supply chain | PASSA | lockfile com integrity, SBOM, actions pinadas por SHA + actions.lock |
| ESP-20 | Observabilidade/incidente | PASSA | uptime com issue de alerta, status de importação visível com motivo; sem telemetria externa |
| ESP-21 | Dados/ML/IA | N/A | sem modelo/ML/IA própria: superfície inexistente |

Canário A49: presente em README.md e THREAT-MODEL.md, conferido por
leitura de arquivo; URL nunca acessada.

## ESP-17 Código limpo: knip como gate (2026-12-23)

- Veredito: PASSA. Código morto e dependência sem uso viraram gate
  executável: knip 6.57.0 fixado em devDependencies, configuração em
  `knip.json` com as entradas reais do projeto, script `npm run knip` e
  passo próprio no CI (`.github/workflows/ci.yml`) que reprova em
  qualquer achado. Gate rodado localmente com dependências instaladas
  antes do commit.
- Achados da primeira rodada e destino de cada um: 1 dependência apontada, axe-core, carregada por leitura de node_modules/axe-core/axe.min.js em scripts/axe-check.mjs, exceção nomeada em ignoreDependencies ao lado de k6 (binário externo do teste de carga). Nenhum arquivo, export ou tipo morto.
- Exceção nomeada na configuração, quando existe, é só para dependência
  carregada fora de import (leitura do arquivo em `node_modules` ou
  `requireTools`), uso real que o knip não enxerga. Nenhum achado foi
  silenciado sem justificativa e o gate não foi enfraquecido.

## ESP-15 a ESP-21 (2026-12-26)

- ESP-15 N/A: o painel das bandeiras tarifárias desenha cenários e conta
  simulada com CSS, SVG e canvas. As capturas em `screenshots/` são prova
  de QA fora da página; imagem de conteúdo raster na página não existe
  para montar `srcset`.
- ESP-16 PASSA: título único que nomeia as bandeiras de 2026 e a conta
  de janeiro de 2027. Página única com simulador embutido, sem troca de
  vista que peça título novo.
- ESP-17 PASSA: varredura executada no aplicativo e nos scripts. Os
  blocos só com comentário são a queda para o próximo navegador candidato
  quando o cache falta e o resumo que não pôde ser copiado, este com aviso
  visível para a pessoa. Nenhuma captura vazia sem justificativa restou.
- ESP-18 PASSA, criado nesta passada: painel estático não lê variável de
  ambiente de produto; o `.env.example` registra a ausência e lista a
  variável opcional de ferramenta e a `CI` fornecida pela plataforma.
- ESP-19 PASSA, conferido no arquivo: `dependency-review` no `ci.yml`,
  disparado em pull request, action fixada por SHA completo no
  `actions.lock` e `fail-on-severity: high`.
- ESP-20 PASSA: `docs/SLO.md` liga o chamado de pessoa à página fora do
  ar perto da virada de bandeira e à divergência de cor anunciada,
  separando a sonda isolada que se recupera sozinha.
- ESP-21 N/A: a conta simulada é aritmética tarifária sobre série
  versionada, sem treino nem serviço de modelo. Não há esquema de treino
  para validar.
- Correção pós-cético (2026-12-26, mesma passada): a verificação
  independente achou o registro do service worker em
  `sw-register.js` com captura vazia, contra a afirmação desta seção.
  O arquivo agora nomeia no lugar o motivo de não agir, offline como
  bônus e console do produto silencioso, e a varredura refeita não
  deixou captura vazia sem justificativa neste repositório.

## Correção semanal de 28/12/2026: skip-link único

A varredura profunda semanal dos especialistas de 28/12/2026 achou dois links de pular sobrepostos no mesmo ponto nas dez larguras capturadas. Ficou um só, para o conteúdo principal, com foco visível ao tabular e altura mínima de 44 px. O destino secundário segue alcançável pela navegação e pela rolagem da página, sem segundo link escondido competindo pelo mesmo ponto. Identidade, layout e o restante da página foram preservados.
