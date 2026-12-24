import { Router } from "express";
import multer from "multer";
import { HttpError } from "../errors.js";
import { requireLogin, requireRole } from "../middleware/auth.js";
import { addVacationSchema, editVacationSchema, idSchema, listQuerySchema } from "../models.js";
import * as vacations from "../services/vacations.js";

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024, files: 1 } });

export const vacationsRouter = Router();
vacationsRouter.use(requireLogin);

vacationsRouter.get("/", async (req, res) => {
    const { page, filter } = listQuerySchema.parse(req.query);
    res.json(await vacations.getVacationsPage(req.user!.userId, filter, page));
});

vacationsRouter.get("/:id", async (req, res) => {
    res.json(await vacations.getVacation(idSchema.parse(req.params.id), req.user!.userId));
});

// Users only
vacationsRouter.post("/:id/like", requireRole("user"), async (req, res) => {
    await vacations.addLike(req.user!.userId, idSchema.parse(req.params.id));
    res.sendStatus(204);
});

vacationsRouter.delete("/:id/like", requireRole("user"), async (req, res) => {
    await vacations.removeLike(req.user!.userId, idSchema.parse(req.params.id));
    res.sendStatus(204);
});

// Admins only
vacationsRouter.post("/", requireRole("admin"), upload.single("image"), async (req, res) => {
    const input = addVacationSchema.parse(req.body ?? {});
    if (!req.file) throw new HttpError(400, "Image is required");
    const vacationId = await vacations.addVacation(input, req.file.buffer);
    res.status(201).json(await vacations.getVacation(vacationId, req.user!.userId));
});

vacationsRouter.put("/:id", requireRole("admin"), upload.single("image"), async (req, res) => {
    const vacationId = idSchema.parse(req.params.id);
    await vacations.updateVacation(vacationId, editVacationSchema.parse(req.body ?? {}), req.file?.buffer);
    res.json(await vacations.getVacation(vacationId, req.user!.userId));
});

vacationsRouter.delete("/:id", requireRole("admin"), async (req, res) => {
    await vacations.deleteVacation(idSchema.parse(req.params.id));
    res.sendStatus(204);
});
