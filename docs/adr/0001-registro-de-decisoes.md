# ADR 0001 — Registro de decisões de arquitetura

Status: aceito (2026-12-18, elevação ESP-02).

## Contexto
Painel imersivo das bandeiras tarifárias de 2026 e simulador da conta de janeiro/2027: dezembro verde pela ANEEL (27/11/2026), 7 meses verdes, 5 amarelos e nenhuma vermelha; conta decomposta por cenário de cor, com fonte e data em cada número. Site estático, zero dependência de runtime. evolui com auditorias recorrentes de especialistas
(ESP-01–21). Decisão relevante sem registro vira retrabalho e regressão.

## Decisão
Toda decisão estrutural (fronteira de módulo, dependência, formato de
dado, controle de segurança, superfície pública) ganha um ADR numerado
nesta pasta, com contexto, decisão, alternativas e consequência.
Núcleo de regra de negócio fica puro e testável; borda (UI, rede, disco)
depende do núcleo, nunca o contrário (fitness conferida nos testes).

## Consequência
Histórico auditável; revisão de arquitetura compara código × ADR.
