# Vacations

A vacation management system. Users browse vacations and like them, and admins manage them and view reports.
Project 3, Full Stack Web Developer course, John Bryce.

**GitHub repository:** https://github.com/SashaV93/SashaVisloushkinProject3

**Developer:** Sasha Visloushkin

## Technologies

- **Database:** MySQL 8.4
- **Backend:** Node.js, Express, TypeScript, MCP server
- **Frontend:** React, TypeScript, Vite
- **Docker:** a container for each of the three parts

## Run with Docker

1. Start Docker Desktop.
2. Only for the two AI pages: copy `.env.example` to `.env`, choose `AI_PROVIDER` (`openai`, `gemini` or `anthropic`)
   and fill in `AI_API_KEY`. The rest of the system works without it.
3. In the project folder run:

   ```
   docker compose up -d --build
   ```

4. Open http://localhost:3000

The database is created and filled automatically on the first run. To stop, run `docker compose down`.
To also reset the data and the uploaded images, run `docker compose down -v`.

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Admin | admin@vacations.com | admin1234 |
| User | user@vacations.com | user1234 |

## Folders

| Folder | Content |
|---|---|
| `Database` | `vacations.sql`, an export of the database (tables and data) |
| `Backend` | REST API, MCP server, vacation images, and the Postman collection |
| `Frontend` | React application |

## How the question page works

1. The page sends the question to `POST /api/ai/ask`.
2. The backend connects as an MCP client to its own MCP server (`/mcp`, in `Backend/src/mcp/server.ts`) and gets its list of tools.
3. The AI model chooses which tools to call. The MCP server reads the database and returns the results.
4. The model writes an answer from these results.

The MCP tools are read-only and never return personal details of users.

## Development without Docker for the code

Requires Node.js 24 or later. Copy `.env.example` to `.env`, then:

```
docker compose up -d database
cd Backend
npm install
npm run dev
```

And in a second terminal:

```
cd Frontend
npm install
npm run dev
```

Open http://localhost:5173

Image credits are in [Backend/images/CREDITS.md](Backend/images/CREDITS.md).
