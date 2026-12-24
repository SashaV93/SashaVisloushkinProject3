import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import type { Request, Response } from "express";
import type { RowDataPacket } from "mysql2";
import { z } from "zod";
import { today } from "../config.js";
import { db } from "../db.js";

const filters = {
    status: z.enum(["past", "active", "upcoming"]).optional()
        .describe("past = already ended, active = started and not ended yet, upcoming = not started yet"),
    destination: z.string().max(100).optional().describe("Part of the destination name"),
    minPrice: z.number().optional(),
    maxPrice: z.number().optional(),
    startsFrom: z.iso.date().optional().describe("Earliest start date, YYYY-MM-DD"),
    startsUntil: z.iso.date().optional().describe("Latest start date, YYYY-MM-DD")
};
type Filters = z.infer<z.ZodObject<typeof filters>>;

// Each vacation with its status, length and number of likes
const vacationsView = `(
    SELECT v.vacationId, v.destination, v.description, v.startDate, v.endDate, v.price,
        DATEDIFF(v.endDate, v.startDate) + 1 AS days,
        IF(v.endDate < ?, 'past', IF(v.startDate > ?, 'upcoming', 'active')) AS status,
        (SELECT COUNT(*) FROM likes l WHERE l.vacationId = v.vacationId) AS likes
    FROM vacations v
) AS x`;

function buildFrom(f: Filters) {
    const conditions = ["TRUE"];
    const params: (string | number)[] = [today(), today()];
    const add = (sql: string, value?: string | number) => {
        if (value === undefined) return;
        conditions.push(sql);
        params.push(value);
    };
    add("status = ?", f.status);
    add("LOCATE(?, destination) > 0", f.destination);
    add("price >= ?", f.minPrice);
    add("price <= ?", f.maxPrice);
    add("startDate >= ?", f.startsFrom);
    add("startDate <= ?", f.startsUntil);
    return { from: `FROM ${vacationsView} WHERE ${conditions.join(" AND ")}`, params };
}

const asResult = (data: unknown) => ({ content: [{ type: "text" as const, text: JSON.stringify(data) }] });

/** Every tool is read-only, and none returns personal details of users. */
function createMcpServer(): McpServer {
    const server = new McpServer({ name: "vacations", version: "1.0.0" });
    const annotations = { readOnlyHint: true };

    server.registerTool("search_vacations", {
        description: "Lists vacations with destination, description, dates, length in days, price in USD, status and number of likes. " +
            "There is no country or continent column: for questions about a region, list the vacations and pick by destination.",
        inputSchema: {
            ...filters,
            sortBy: z.enum(["startDate", "price", "likes", "days"]).default("startDate"),
            descending: z.boolean().default(false),
            limit: z.number().int().min(1).max(100).default(100)
        },
        annotations
    }, async ({ sortBy, descending, limit, ...f }) => {
        const { from, params } = buildFrom(f);
        const [[{ total }]] = await db.query<RowDataPacket[]>(`SELECT COUNT(*) AS total ${from}`, params);
        // sortBy is safe to place in the SQL: the schema allows only the listed column names
        const [vacations] = await db.query<RowDataPacket[]>(
            `SELECT * ${from} ORDER BY ${sortBy} ${descending ? "DESC" : "ASC"}, vacationId LIMIT ?`, [...params, limit]);
        return asResult({ today: today(), totalMatching: total, vacations });
    });

    server.registerTool("get_vacation_statistics", {
        description: "Calculates the number of vacations, average / lowest / highest / total price in USD, average length in days " +
            "and total likes, for all vacations or only those that match the filters.",
        inputSchema: filters,
        annotations
    }, async f => {
        const { from, params } = buildFrom(f);
        const [[statistics]] = await db.query<RowDataPacket[]>(`
            SELECT COUNT(*) AS vacations, ROUND(AVG(price), 2) AS averagePrice, MIN(price) AS lowestPrice,
                MAX(price) AS highestPrice, SUM(price) AS totalPrice, ROUND(AVG(days), 1) AS averageDays,
                COALESCE(SUM(likes), 0) AS totalLikes ${from}`, params);
        return asResult({ today: today(), ...statistics });
    });

    server.registerTool("get_user_statistics", {
        description: "Returns how many users and admins are registered, and how many users liked at least one vacation.",
        annotations
    }, async () => {
        const [[statistics]] = await db.query<RowDataPacket[]>(`
            SELECT COUNT(IF(role = 'user', 1, NULL)) AS users, COUNT(IF(role = 'admin', 1, NULL)) AS admins,
                (SELECT COUNT(DISTINCT userId) FROM likes) AS usersWithLikes
            FROM users`);
        return asResult(statistics);
    });

    return server;
}

/** Handles POST /mcp. Stateless: each request gets its own server and transport. */
export async function handleMcpRequest(req: Request, res: Response): Promise<void> {
    const server = createMcpServer();
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
    res.on("close", () => {
        void transport.close();
        void server.close();
    });
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
}
