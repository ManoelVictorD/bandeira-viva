# Pipeline de dados — Bandeira Viva

1. **Fonte oficial (manual, versionada):** cores, adicionais por
   100 kWh e bandeira mês a mês de 2026 entram em `src/data.mjs` com
   fonte e data por número (ANEEL, anúncio de 27/11/2026, registrado na
   análise de mercado de 16/12/2026). `validarKpis`/`validarCores`/
   `validarMeses` reprovam item sem fonte/data — em teste e no
   `export-data`. Tarifa de distribuidora não entra como oficial: é
   exemplo editável rotulado, para conferir na fatura.
2. **Frescor:** `FRESCOR` declara coleta (18/12/2026) e validade
   (20 dias, revisar até 07/01/2027); `tests/frescor.test.js` reprova
   após o teto, obrigando atualizar com a cor oficial de janeiro/2027
   anunciada em 23/12/2026 em vez de exibir cenário como fato.
3. **Exportação:** `npm run export-data` gera
   `data/contexto-oficial.json`, `data/cenarios-exemplo.csv|.txt` e
   `data/modelo-consumo.csv` a partir de `src/` — dado derivado nunca é
   editado à mão.
4. **Ingestão do usuário:** CSV `mes;consumo_kwh` lido localmente
   (navegador ou `scripts/ingest.mjs`), com tetos de 1 MB/500 linhas,
   mês único por linha e rejeição contada com motivo. Linha inválida
   nunca vira zero silencioso; nada é enviado a servidor.
5. **Atualização:** anúncio da ANEEL de 23/12/2026 → registrar a cor
   oficial de janeiro/2027 em `src/data.mjs` com nova fonte/data e
   frescor, rodar testes (que travam os valores), regenerar `data/` e
   registrar no CHANGELOG.
