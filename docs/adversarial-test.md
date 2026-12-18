# Teste adversarial — Bandeira Viva

Superfície de entrada: campos do simulador e CSV de consumo importado.
Sem servidor, o adversário realista é o arquivo/valores hostis tentando
quebrar a conta, injetar script ou fazer cenário parecer cor oficial.

Casos cobertos (testes + fuzz determinístico):

- CSV com HTML/script, colunas erradas, mês repetido/fora de 1–12,
  consumo absurdo, arquivo gigante, linhas demais — rejeitado/contado
  com motivo, nunca executado (`tests/pipeline.test.js`,
  `tests/fuzz.test.js`).
- Valores extremos/NaN/infinito no simulador — validação por campo com
  erro em texto; resultado válido sempre finito e decomposto sem perda
  (energia+distribuição+bandeira+tributos+CIP = total).
- XSS por conteúdo importado — impossível por construção: DOM só com
  `textContent`; teste proíbe `innerHTML`/`eval`/`document.write`.
- Confusão cenário × oficial — testes travam os adicionais
  (0 / 1,885 / 4,463 / 7,877), o ano mês a mês, o anúncio de
  23/12/2026, a exigência de fonte+data e o aviso de estimativa na
  interface e nas exportações; tarifa de exemplo rotulada editável.
- Conta errada — valores de referência calculados à mão (300 kWh:
  amarela R$ 5,66, vermelha patamar 2 R$ 23,63 antes de tributos;
  tributos por dentro conferidos) em `tests/analytics.test.js`.
- Placeholder/segredo no histórico — URI de teste só em pedaços;
  Gitleaks+TruffleHog no CI.
- Serve local — trava Host/Origin anti-rebinding, confinamento de
  caminho com separador e realpath, dotfiles bloqueados
  (`tests/serve.test.js`).

Nenhum achado confirmado em aberto nesta versão.
