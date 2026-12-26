# SLO e recuperação — Bandeira Viva

- **Objetivo:** demonstração/serviço disponível e íntegro; orçamento
  de erro mensal de 1% das verificações de uptime (quando há uptime).
- **Detecção:** workflow de uptime/console do CI; falha abre alerta e
  só fecha com recuperação verificada, nunca por silêncio.
- **Recuperação:** rollback pela release anterior (docs/ROLLBACK.md);
  dado local do usuário não é tocado pela recuperação.
- **Revisão:** SLO e orçamento revistos a cada rotação de especialistas.

## Quando chamar uma pessoa (ESP-20, 2026-12-26)

Chama pessoa a página fora do ar perto da virada de bandeira ou da conta
de janeiro, quando a decisão de consumo está sendo tomada e o simulador
precisa responder; a ação é republicar e conferir a sonda horária voltar
a verde. Fora dessas janelas, uma sonda falha isolada que se recupera na
hora seguinte fica só na issue de monitoramento, sem acordar ninguém.
Divergência entre a cor anunciada e a série versionada chama na hora em
qualquer época, porque número errado aqui induz a conta errada.
