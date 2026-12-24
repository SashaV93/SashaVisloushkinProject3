import cors from "cors";
import express from "express";
import { rateLimit } from "express-rate-limit";
import helmet from "helmet";
import { config } from "./config.js";
import { handleMcpRequest } from "./mcp/server.js";
import { requireLogin } from "./middleware/auth.js";
import { handleErrors, notFound } from "./middleware/errors.js";
import { aiRouter } from "./routes/ai.js";
import { authRouter } from "./routes/auth.js";
import { reportsRouter } from "./routes/reports.js";
import { vacationsRouter } from "./routes/vacations.js";

const limitPerMinute = (limit: number) => rateLimit({
    windowMs: 60_000,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Too many requests. Please wait a minute and try again" }
});

const app = express();
app.set("trust proxy", 1);      // Behind nginx: take the client's address from X-Forwarded-For
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({ origin: ["http://localhost:3000", "http://localhost:5173"] }));
app.use(express.json());

app.get("/api/health", (_req, res) => { res.json({ status: "ok" }); });
app.use("/api/images", express.static(config.imagesDir));
app.use("/api/auth", limitPerMinute(30), authRouter);
app.use("/api/vacations", vacationsRouter);
app.use("/api/reports", reportsRouter);
app.use("/api/ai", limitPerMinute(20), aiRouter);
app.post("/mcp", requireLogin, handleMcpRequest);

app.use(notFound);
app.use(handleErrors);

app.listen(config.port, () => console.log(`Server is listening on http://localhost:${config.port}`));
