# Como Contribuir — PlantOps

Este repositório segue um fluxo simples e disciplinado com duas branches principais:

- **`main`**: apenas código estável de releases (`v0.1.0`, `v0.2.0`, `v1.0.0`, ...).
- **`develop`**: branch de integração contínua do dia a dia.

## Fluxo de Trabalho (Git Flow simplificado)

1. Cria sempre uma nova branch a partir de `develop`:
   - `feat/<descricao-curta>` para novas funcionalidades
   - `fix/<descricao-curta>` para correções
   - `chore/<descricao-curta>` para configuração, CI, dependências ou documentação
   - `refactor/<descricao-curta>` para refatorações sem alterar comportamento
   - `test/<descricao-curta>` para testes
2. Faz commits pequenos, claros e em formato convencional (ex.: `feat(ordens): adiciona transicao para em_execucao`).
3. Abre um **Pull Request** para **`develop`** preenchendo o template de PR.
4. O CI (Ruff, pytest, ESLint, Vitest e build) tem de passar antes do merge.
5. Quando uma etapa/semana fechar, abre um PR de **`develop` → `main`** e cria a tag da release correspondente.

## Regras de Organização

- **Idioma**: nomes de apps, modelos, campos, rotas da API e interface em **português**.
- **Sem dados reais**: utilizar apenas equipamentos e registos fictícios.
- **Sem segredos no Git**: nunca fazer commit de `.env`, tokens ou URLs de base de dados com credenciais.
- **Backend**: manter lógica de negócio em serviços (`servicos.py`) e validar transições/fórmulas com testes em `pytest`.
- **Frontend**: organizar por funcionalidade em `src/funcionalidades/` e manter componentes reutilizáveis em `src/componentes/`.
