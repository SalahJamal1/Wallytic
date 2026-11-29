# Wallytic

Wallytic is a full-stack wallet application with an AI-assisted chat interface. It uses React and Vite for the web client, FastAPI for the API, MySQL for persistence, Keycloak for identity, Ollama for local language-model inference, Stripe for payments, and Docker Compose for local orchestration.

## AI agent flow

```mermaid
flowchart LR
    browser["Wallet chat UI"]
    api["POST /api/v1/chats/"]
    auth["Validate bearer token"]
    workflow["LangGraph workflow"]
    router["Intent router"]

    general["General chat node"]
    generation["Answer generation"]
    deposit["Deposit node"]
    transfer["Transfer node"]
    review["Hallucination check"]
    response["Chat response"]

    browser -->|"message + bearer token"| api
    api --> auth
    auth -->|"authenticated user"| workflow
    workflow --> router
    router -->|"general chat"| general
    router -->|"deposit intent"| deposit
    router -->|"transfer intent"| transfer
    general --> response
    deposit --> generation
    transfer --> generation
    generation --> review
    review -->|"useful / failed"| response
    review -->|"not useful (retry)"| generation
    response -->|"answer / tools / checkout"| browser

    ollama["Ollama<br/>qwen3:1.7b"]
    wallet["Wallet services"]

    router -.-> ollama
    general -.-> ollama
    generation -.-> ollama
    review -.-> ollama
    deposit --> wallet
    transfer --> wallet
```

### LangGraph diagram

Generated from [`server/graph/graph.py`](server/graph/graph.py) via `app.get_graph().draw_mermaid()`:

```mermaid
---
config:
  flowchart:
    curve: linear
---
graph TD;
    __start__([<p>__start__</p>]):::first
    generate(generate)
    deposit(deposit)
    transfer(transfer)
    general_chat(general_chat)
    __end__([<p>__end__</p>]):::last
    __start__ -.-> deposit;
    __start__ -.-> general_chat;
    __start__ -.-> transfer;
    deposit --> generate;
    generate -. &nbsp;failed&nbsp; .-> __end__;
    transfer --> generate;
    general_chat --> __end__;
    generate -. &nbsp;not useful&nbsp; .-> generate;
```

To regenerate the graph image (`graph.png`), run from `server/`:

```bash
uv run python -m graph.graph
```

Main areas:

- `client/src/features` - screens and wallet UI flows
- `client/src/api` - HTTP API clients
- `client/src/context` - authentication and theme state
- `server/src/api/routes` - FastAPI route definitions
- `server/src/services` - application and payment services
- `server/src/repository` - database access
- `server/src/models` - SQLAlchemy and Pydantic models
- `server/src/security` - Keycloak token verification
- `server/graph` - LangGraph intent routing and chat nodes
- `docker/keycloak/wallet-realm.json` - local Keycloak realm
- `docker/mysql/init/01-keycloak.sh` - local Keycloak database bootstrap

## Local setup

### Prerequisites

- Docker with Docker Compose
- Node.js 24 or compatible for direct client development
- Python 3.13 and `uv` for direct server development

### 1. Configure environment variables

```bash
cp .env.example .env
```

Update secrets before using anything beyond local development. The example file includes local MySQL, Keycloak, Stripe, and server values.

### 2. Start the full stack

```bash
docker compose up --build
```

The services and ports are:

| Service           | URL                        |
| ----------------- | -------------------------- |
| Web client        | http://localhost:3000      |
| FastAPI / Swagger | http://localhost:8000/docs |
| Keycloak          | http://localhost:8080      |
| MySQL             | localhost:3306             |
| Ollama            | http://localhost:11434     |

Demo Keycloak user:

- Username: `demo`
- Password: `demo`

For Docker Compose to rebuild while developing, use:

```bash
docker compose watch
```

The server watches `server/src`, and the client rebuilds for source and configuration changes.

### 3. Load the Ollama model

The chat graph defaults to `qwen3:1.7b`:

```bash
docker compose exec ollama ollama pull qwen3:1.7b
```

## Direct development

### Client

```bash
cd client
npm ci
npm run dev
```

The Vite development server normally runs at http://localhost:5173 and proxies `/api` to `http://localhost:8000`.

Validation:

```bash
cd client
npm run lint
npm run build
```

### Server

Create and activate the environment:

```bash
cd server
uv sync
```

Run the API:

```bash
cd server
uv run uvicorn src.main:app --reload --host 0.0.0.0 --port 8000
```

Run tests:

```bash
cd server
uv run python -m pytest
```

Run formatting tools if changed code requires it:

```bash
cd server
uv run black .
uv run isort .
```

Database migrations:

```bash
cd server
uv run alembic upgrade head
```

> The repository currently does not have a first migration that creates every application table. For a new database, ensure the SQLAlchemy schema is initialized or add the missing baseline migration before relying on `alembic upgrade head`.

## Useful API routes

- `POST /api/v1/auth/signup`
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/refresh-token`
- `GET /api/v1/auth/me`
- `POST /api/v1/account/new-account`
- `GET /api/v1/account/my-account`
- `POST /api/v1/account/transfer`
- `POST /api/v1/chats/`
- `GET /api/v1/beneficiary/`
- `GET /api/v1/transactions/`

Swagger/OpenAPI is available at http://localhost:8000/docs.

## Environment reference

| Variable                                     | Purpose                                                     |
| -------------------------------------------- | ----------------------------------------------------------- |
| `MYSQL_ROOT_PASSWORD`                        | MySQL root password                                         |
| `MYSQL_DATABASE`                             | Wallytic application database                               |
| `MYSQL_USER` / `MYSQL_PASSWORD`              | Application database credentials                            |
| `KEYCLOAK_DB`                                | Keycloak database name                                      |
| `KEYCLOAK_DB_USER` / `KEYCLOAK_DB_PASSWORD`  | Keycloak database credentials                               |
| `KEYCLOAK_ADMIN` / `KEYCLOAK_ADMIN_PASSWORD` | Keycloak bootstrap administrator                            |
| `KEYCLOAK_REALM`                             | Realm name, normally `wallet`                               |
| `KEYCLOAK_CLIENT_ID`                         | OIDC client name                                            |
| `KEYCLOAK_ADMIN_CLIENT_SECRET`               | Keycloak client secret, when a confidential client is used  |
| `KEYCLOAK_URL`                               | Keycloak URL reachable by FastAPI                           |
| `KEYCLOAK_ISSUER`                            | Public issuer URL used to validate tokens                   |
| `DATABASE_URL`                               | SQLAlchemy application database URL                         |
| `SERVER_URL`                                 | SQLAlchemy URL with access to MySQL server-level operations |
| `STRIPE_API_KEY`                             | Stripe server API key                                       |
| `STRIPE_WEBHOOK_SECRET`                      | Stripe webhook signing secret                               |
| `OLLAMA_BASE_URL`                            | Ollama service URL                                          |

## Agent workflow

Use this workflow for autonomous or paired changes:

```mermaid
flowchart TD
    request["Understand the request"] --> trace["Trace the affected flow"]
    trace --> inspect["Inspect nearby patterns"]
    inspect --> edit["Make focused changes"]
    edit --> validate["Run targeted validation"]
    validate --> review{"Does validation pass?"}
    review -->|"No"| diagnose["Diagnose and fix"]
    diagnose --> validate
    review -->|"Yes"| report["Report changes and evidence"]

    subgraph frontend["Frontend path"]
        react["React screen or hook"]
        api["API client"]
        react --> api
    end

    subgraph backend["Backend path"]
        router["FastAPI route"]
        service["Service"]
        repository["Repository"]
        model["Schema or SQLAlchemy model"]
        router --> service --> repository --> model
    end

    trace -.-> frontend
    trace -.-> backend
```

1. **Read the request and identify the affected area.**
   Trace the route from `client/src` to `server/src/api/routes`, the relevant service/repository, and any SQLAlchemy or Pydantic models.

2. **Inspect existing patterns before editing.**
   Match FastAPI router, dependency, service, and repository conventions. Match React hooks, context, and API client conventions in the frontend.

3. **Keep changes scoped.**
   Preserve existing behavior unless the request explicitly changes it. Do not rename or move unrelated files.

4. **Never commit secrets or real credentials.**
   Use `.env.example` for new configuration fields and keep `.env` local.

5. **Use the smallest relevant validation.**
   - Frontend: `npm run lint` and `npm run build`
   - Backend: `uv run python -m pytest` and focused manual API checks
   - Database: `uv run alembic upgrade head` for migration changes
   - Integration: `docker compose up --build` and exercise the affected flow

6. **Report evidence and residual risks.**
   Summaries should include changed files, commands run, results, and any setup or behavior that could not be verified.

## Repository-specific cautions

- The local wallet client expects Keycloak at port `8080`; the API uses a public issuer at `http://localhost:8080`.
- Inside Docker, services communicate on the Compose network, while browser-facing URLs remain `localhost`.
- FastAPI OAuth is configured through Keycloak PKCE.
- The chat endpoint requires both an authenticated user and a bearer token.
- The chat workflow depends on Ollama and is not fully usable until `qwen3:1.7b` is available.
- CORS allows `http://localhost:3000` and `http://localhost:5173`.
- `server/tests` currently contains a focused intent-routing test rather than a complete backend suite.
- There is no application CI workflow in the repository at present.
- The current frontend lint command is blocked by the installed TypeScript 7 / `typescript-eslint` incompatibility.
- Run backend tests with `uv run python -m pytest` from `server` (bare `uv run pytest` fails collection because `graph` is not on the default pytest import path unless `PYTHONPATH=.` is set).
- The production frontend build passes, with a bundle-size warning for the main JavaScript chunk.
