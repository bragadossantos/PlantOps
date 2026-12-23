# PlantOps

Sistema web (PWA) de gestão de manutenção industrial com funcionamento offline, planos preventivos e indicadores automáticos de fiabilidade (MTBF, MTTR e disponibilidade).

> **Nota de dados:** Todos os equipamentos, locais e ordens de serviço utilizados neste repositório são 100% fictícios.

## Funcionalidades (MVP)

- Autenticação JWT com 4 perfis (`tecnico`, `supervisor`, `gestor`, `admin`)
- Hierarquia de locais e equipamentos (`Site → Área → Equipamento`)
- Ordens de serviço corretivas e preventivas com histórico auditável de transições de estado
- Procedimentos padronizados (checklist por tipo de equipamento) e registo de execução com fotos
- Planos preventivos automáticos por intervalo de dias
- Modo offline (PWA + IndexedDB) com fila local e sincronização idempotente (`POST /api/sync/`)
- Dashboard com disponibilidade, MTBF, MTTR e ordens em atraso
- Importação de equipamentos via Excel e exportação de relatórios (Excel/PDF)

## Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS v4, TanStack Query, React Hook Form + Zod, Dexie (IndexedDB), Recharts
- **Backend:** Django, Django REST Framework, SimpleJWT, `django-filter`, `drf-spectacular`
- **Base de dados:** PostgreSQL gerido (ex.: Neon) via `DATABASE_URL`
- **Qualidade & CI:** Ruff, pytest, ESLint, Vitest, GitHub Actions

## Estrutura do Monorepo

```text
PlantOps/
├── backend/              # API REST Django/DRF
│   ├── apps/             # Apps de domínio em português (nucleo, ...)
│   ├── config/           # Configuração Django (settings, urls, wsgi/asgi)
│   └── tests/            # Testes pytest
├── frontend/             # SPA / PWA React + TypeScript + Vite
│   └── src/
│       ├── app/          # Providers e rotas
│       ├── componentes/  # Componentes reutilizáveis
│       ├── funcionalidades/ # Módulos por domínio
│       ├── servicos/     # Cliente HTTP e serviços
│       └── tipos/        # Tipos TypeScript partilhados
├── docs/                 # Arquitetura e decisões técnicas
└── .github/              # CI e templates de PR/issue
```

## Como Correr em Local

### Backend

```bash
cd backend
python -m venv .venv
# Windows (PowerShell): .venv\Scripts\Activate.ps1
# Linux/macOS: source .venv/bin/activate
pip install -r requirements-dev.txt
cp .env.example .env   # Configura DATABASE_URL da base de dados gerida
python manage.py migrate
python manage.py runserver
```

- Verificação de estado: `http://localhost:8000/api/saude/`
- Documentação Swagger: `http://localhost:8000/api/docs/`

### Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

## Fluxo de Branches

- `main`: código estável e releases (`v0.1.0`, `v0.2.0`, `v1.0.0`, ...).
- `develop`: integração contínua.
- Cada funcionalidade ou correção é feita numa branch própria (`feat/...`, `fix/...`, `chore/...`) aberta via Pull Request para `develop`.

Consulta [CONTRIBUTING.md](CONTRIBUTING.md) e [docs/arquitetura.md](docs/arquitetura.md) para mais detalhes.

## Licença

[MIT](LICENSE)
