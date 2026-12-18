# Produto — Bandeira Viva

Painel imersivo das bandeiras tarifárias de 2026 e simulador da conta de janeiro/2027: dezembro verde pela ANEEL (27/11/2026), 7 meses verdes, 5 amarelos e nenhuma vermelha; conta decomposta por cenário de cor, com fonte e data em cada número. Site estático, zero dependência de runtime.

## Persona
Quem sente a dor que este projeto resolve, no contexto de uso real
descrito no README. Sem persona inventada além do uso documentado.

## Métrica de sucesso
A tarefa principal conclui sem erro e sem vazamento: suíte verde,
console limpo, demonstração abrindo e fluxo principal executável de
ponta a ponta por um usuário novo seguindo o "Como usar".

## Critérios de aceite
- Fluxo principal funciona como documentado, com estados de erro claros.
- Nenhum dado sai do dispositivo/serviço sem necessidade declarada
  (ver PRIVACY.md quando aplicável).
- Acessível por teclado, com foco visível e movimento reduzido.
- Regressão coberta por teste automatizado no CI.
