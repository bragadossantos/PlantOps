# Arquitetura e Decisões Técnicas — PlantOps

## 1. Visão Geral

Monorepo com duas aplicações independentes comunicando via REST/JSON:

- `backend/`: API Django + DRF com PostgreSQL gerido (`DATABASE_URL`).
- `frontend/`: PWA React + TypeScript + Vite + Tailwind CSS v4.

## 2. Convenções de Nomes

- Todo o domínio (apps Django, modelos, campos, endpoints da API, componentes e interface) usa nomes em **português** sem acentos em identificadores de código e URLs.
- Exemplos de rotas previstas:
  - `GET /api/saude/`
  - `POST /api/auth/token/` · `/refresh/`
  - `GET/POST /api/equipamentos/`
  - `GET/POST /api/ordens/`
  - `POST /api/sync/`
  - `GET /api/indicadores/?area=&de=&ate=`

## 3. Fluxo de Estados da Ordem de Serviço

Estados válidos: `aberta` → `atribuida` → `em_execucao` → `concluida` → `aprovada`.

- Cancelamento (`cancelada`) permitido apenas até à conclusão.
- Todas as transições ficam registadas na tabela `ordem_estado_historico` com:
  - `ordem_id`
  - `estado_anterior`
  - `estado_novo`
  - `alterado_por`
  - `alterado_em`
  - `observacao` (opcional)

## 4. Regras de Cálculo dos Indicadores

Calculados no servidor para um equipamento ou área, num período `[de, ate]`, considerando apenas ordens **corretivas** com paragem (`houve_paragem = True`):

- **Base de tempo do período:** 24 horas × número de dias do período (em minutos).
- **Tempo em funcionamento:** tempo total do período − soma de `minutos_paragem`.
- **MTBF:** `tempo em funcionamento / número de avarias`.
- **MTTR:** `tempo total de reparação / número de reparações`.
- **Disponibilidade:** `(MTBF / (MTBF + MTTR)) * 100%`.

### Caso especial: 0 avarias no período

- `mtbf`: `null` (sem avarias registadas)
- `mttr`: `null`
- `disponibilidade`: `100.0` (sem paragens corretivas registadas no período)

## 5. Sincronização Offline

- `ordem_servico.id` é um **UUID** gerado no cliente para suportar criação offline.
- Cada alteração colocada na fila local (IndexedDB/Dexie) possui um identificador único de operação (`operacao_id`).
- O endpoint `POST /api/sync/` aplica cada operação apenas uma vez (idempotência), evitando duplicados quando a ligação oscila.

## 6. Estratégia de Base de Dados

- Produção e desenvolvimento utilizam PostgreSQL gerido configurado via variável de ambiente `DATABASE_URL` (com SSL obrigatório por padrão).
- Os testes automatizados em CI utilizam `USE_SQLITE_FOR_TESTS=True` para rapidez e isolamento sem depender de segredos externos.
