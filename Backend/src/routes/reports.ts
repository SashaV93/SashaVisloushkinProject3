import { Router } from "express";
import { requireLogin, requireRole } from "../middleware/auth.js";
import { getLikesCsv, getLikesReport } from "../services/vacations.js";

export const reportsRouter = Router();
reportsRouter.use(requireLogin, requireRole("admin"));

reportsRouter.get("/likes", async (_req, res) => {
    res.json(await getLikesReport());
});

reportsRouter.get("/likes/csv", async (_req, res) => {
    res.attachment("Vacation Likes.csv").type("text/csv").send(await getLikesCsv());
});
