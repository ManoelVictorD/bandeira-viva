# Produto: Bandeira Viva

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

## Produto, persona e métricas (ESP-01)

Jobs-to-be-done (JTBD): quando a ANEEL anuncia a cor da bandeira, quero traduzir a cor em reais na minha conta e comparar os cenários do mês seguinte, para saber o que muda no bolso sem confundir bandeira com a tarifa inteira.

Métrica North Star: simulações da conta concluídas com cenário de cor comparado e diferença contra a verde lida até o fim. Definição registrada neste documento; o site é estático e não coleta telemetria, então nenhum valor é afirmado sem medição própria declarada.

Métrica de guarda: todo número oficial tem fonte e data, todo número calculado é marcado como estimativa e cor nunca aparece sem nome escrito.

## Árvore de oportunidade e solução (ESP-01, baseline A131)

Método de Teresa Torres (Product Talk): resultado mensurável no topo, oportunidades do cliente no meio, soluções comparadas embaixo e teste de suposição antes de construir a próxima evolução.

Resultado: aumentar as simulações concluídas com cenário comparado, que é a North Star acima, com fonte e data em cada número oficial.

Oportunidades derivadas da dor documentada no README:

- Quase ninguém traduz a cor anunciada em reais na própria conta, e o susto ou o alívio vem sem número.
- A bandeira pesa menos que a tarifa da distribuidora, mas a conversa pública trata a cor como se fosse a conta inteira.
- O ano sem vermelha teve custo evitado que ninguém enxerga, porque contrafactual não aparece na fatura.
- Quem quer conferir o próprio ano precisa somar mês a mês na mão, sem ler o consumo real da fatura.

Soluções comparadas:

| Solução | Como ataca a oportunidade | Custo e risco | Decisão |
|---|---|---|---|
| Painel das bandeiras de 2026 com simulador da conta de janeiro de 2027 por cenário de cor | Mostra o ano mês a mês, decompõe a conta e compara cada cor contra a verde com o consumo de quem usa | Dado oficial envelhece e pede atualização no anúncio; frescor vigiado com validade declarada | Adotada: responde em reais, com fonte, antes da conta chegar |
| Notícia do anúncio da cor, sem simulador | Informa a cor do mês rápido | Não traduz em reais nem compara cenário; é o estado atual da dor | Descartada como rota única: notícia avisa, não calcula |
| Planilha pessoal de conta de luz | Cada um monta a própria conta | Fórmula errada em tributo por dentro e CIP passa despercebida; sem fonte nem frescor | Descartada: liberdade sem guarda de número |
| Aplicativo da distribuidora com fatura detalhada | Número oficial da própria conta | Mostra o passado da fatura, não o cenário do mês seguinte nem o ano em cores | Descartada como substituto: complementa a conferência, não antecipa o anúncio |

Teste de suposição da próxima evolução (atualização do painel com a cor oficial de janeiro de 2027 depois do anúncio de 23/12/2026, com revisão até 07/01/2027): hipótese declarada de que, anunciado o mês, quem simulou volta para conferir o cenário que se confirmou. Método barato antes de construir qualquer aviso automático: registrar pedidos e perguntas recebidos sobre a cor de janeiro entre o anúncio e a primeira fatura, e conferir se o painel atualizado responde sem nova simulação. Limiar declarado antes, como hipótese e não como fato: só construir aviso de anúncio se a pergunta repetida sobre a cor oficial aparecer de forma recorrente nesse intervalo; sem recorrência, atualizar o dado e o frescor basta.

## Classificação de Kano das funcionalidades (ESP-01, baseline A158)

Método de Kano e outros (1984): cada funcionalidade é classificada pelo efeito assimétrico de presença e ausência sobre a satisfação. Origem desta classificação: hipótese registrada com evidência do uso documentado no README, sem amostra de leitores; por isso nenhum coeficiente de satisfação ou de insatisfação é afirmado. Quando houver amostra, aplica-se o par de perguntas funcional e disfuncional e registram-se os coeficientes.

| Funcionalidade | Situação | Classe | Justificativa |
|---|---|---|---|
| Cor de cada mês de 2026 com acréscimo por 100 kWh, fonte e data | Existente | Obrigatória | Número oficial sem fonte e data não sustenta confiança nenhuma |
| Aviso honesto de estimativa em todo número calculado | Existente | Obrigatória | Estimativa disfarçada de fatura reprova o painel inteiro |
| Simulador da conta de janeiro de 2027 por cenário, com diferença contra a verde | Existente | Desempenho | Quanto mais fiel o consumo e as tarifas de quem usa, mais útil a comparação |
| Custo evitado no ano sem vermelha contra o contrafactual | Existente | Atrativa | Quem entra espera a cor do mês; enxergar o que o ano sem vermelha economizou surpreende |
| Leitura do consumo de 2026 por CSV local, com rejeição nomeada por linha | Existente | Atrativa | Usar a própria fatura sem enviar arquivo para servidor não é esperado de painel estático |
| Contagem para o anúncio de 23/12/2026 | Existente | Desempenho | Ajuda a voltar na data certa; valor cai a zero depois do anúncio e pede atualização |
| Atualização com a cor oficial de janeiro e novo frescor | Candidata | Obrigatória | Painel vencido depois do anúncio vira desinformação; incompleta, reprova manter o painel no ar |
| Aviso de anúncio da cor do mês | Candidata | Atrativa | Agrada quem acompanha, mas só se o teste de suposição acima mostrar demanda recorrente |
| Histórico de anos anteriores em cores | Candidata | Desempenho | Contexto cresce com os anos cobertos, sem mudar a conta do mês seguinte |
| Previsão da cor do mês seguinte como certeza | Candidata | Reversa | Prometer o anúncio da ANEEL fere a guarda de estimativa honesta; cenário se mostra, certeza não; fora sem justificativa registrada |
| Tema visual do painel por distribuidora | Candidata | Indiferente | Não muda cor, conta nem fonte; fora do plano sem justificativa registrada |

Regra de decisão: funcionalidade obrigatória incompleta reprova o lançamento, mesmo com atrativas prontas. Indiferente e reversa não entram sem justificativa registrada neste documento.
