# People Analytics (Aspire)

Aplicação de people analytics orquestrada com .NET Aspire: API .NET, frontend Vite/React e PostgreSQL (externo ou gerenciado). Um único comando sobe a stack e o dashboard de observabilidade.

## Estrutura

- **PeopleAnalyticsAspire.AppHost** – orquestrador (Postgres opcional, API, frontend Vite)
- **PeopleAnalyticsAspire.ServiceDefaults** – health checks, OpenTelemetry, service discovery
- **Api** – backend .NET (EF Core, JWT, Swagger)
- **frontend** – app Vite/React (cópia de people-analytics-web)

## Pré-requisitos

- .NET 10 SDK
- Node.js 18+ e npm
- (Opcional) Aspire CLI para `aspire run`

## Primeira vez

1. Instalar dependências do frontend:
   ```bash
   cd frontend && npm install && cd ..
   ```
2. Subir a aplicação:
   ```bash
   dotnet run --project PeopleAnalyticsAspire.AppHost
   ```
   Ou, com Aspire CLI: `aspire run`

## Endpoints

Após iniciar, você terá acesso a:

- **Aspire Dashboard** – URL exibida no terminal (ex: `http://localhost:15133`)
  - Logs, métricas, traces de todos os serviços
  - Health checks em tempo real
  - Service discovery e configuração
  
- **API** – `http://localhost:3000`
  - Swagger UI: `http://localhost:3000/swagger`
  - Health: `http://localhost:3000/health`
  - Endpoints: `/api/auth/login`, `/api/departments`, `/api/projects`, `/api/notifications`, `/api/employee`
  
- **Frontend** – `http://localhost:5173`
  - App React/Vite completo
  - Configurado para usar API em `http://localhost:3000/api` (via `VITE_API_URL` injetado pelo Aspire)

- **PgAdmin** – só quando o Postgres sobe pelo Aspire; URL no Aspire Dashboard (credenciais: usuário `postgres`, senha `postgres`)

## Banco de dados

Comportamento condicional:

- **Sem URL externa**: não defina `ConnectionStrings:people-analytics`. O Aspire sobe o PostgreSQL (e PgAdmin) e injeta a connection string na API.
- **Com URL externa**: defina `ConnectionStrings:people-analytics`. O Aspire não sobe o Postgres e usa essa connection string na API.

### Usar Postgres externo (não subir pelo Aspire)

Defina a connection string de uma das formas:

1. **User Secrets** (recomendado para desenvolvimento):
   ```bash
   dotnet user-secrets set "ConnectionStrings:people-analytics" "Host=seu-host;Port=5432;Database=people_analytics;Username=seu-user;Password=seu-pass" --project PeopleAnalyticsAspire.AppHost
   ```

2. **Variável de ambiente**:
   ```powershell
   $env:ConnectionStrings__people-analytics = "Host=seu-host;Port=5432;Database=people_analytics;Username=seu-user;Password=seu-pass"
   ```

3. **appsettings.json** no AppHost (evitar em produção).

### Usar Postgres gerenciado pelo Aspire

Não defina `ConnectionStrings:people-analytics`. O AppHost sobe o Postgres e o PgAdmin; a connection string é injetada automaticamente na API.

### Aplicar migrations

Para aplicar migrations (quando existirem):
```bash
dotnet ef database update --project Api
```

## Variáveis de ambiente

O AppHost injeta automaticamente:
- **API**: `ConnectionStrings__people-analytics` (do Postgres gerenciado pelo Aspire ou da URL externa, conforme acima)
- **Frontend**: `VITE_API_URL=http://localhost:3000/api` e `VITE_USE_MOCK=false`
