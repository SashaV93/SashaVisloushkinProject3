import { Router } from "express";
import { requireLogin } from "../middleware/auth.js";
import { questionSchema, recommendationSchema } from "../models.js";
import { askAboutVacations, getRecommendation } from "../services/ai.js";

export const aiRouter = Router();
aiRouter.use(requireLogin);

aiRouter.post("/recommendation", async (req, res) => {
    const { destination } = recommendationSchema.parse(req.body);
    res.json({ answer: await getRecommendation(destination) });
});

aiRouter.post("/ask", async (req, res) => {
    const { question } = questionSchema.parse(req.body);
    res.json({ answer: await askAboutVacations(question, req.headers.authorization!) });
});
