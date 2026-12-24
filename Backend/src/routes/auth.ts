import { Router } from "express";
import { createToken } from "../middleware/auth.js";
import { loginSchema, registerSchema } from "../models.js";
import { login, register } from "../services/users.js";

export const authRouter = Router();

authRouter.post("/register", async (req, res) => {
    const user = await register(registerSchema.parse(req.body));
    res.status(201).json({ user, token: createToken(user) });
});

authRouter.post("/login", async (req, res) => {
    const user = await login(loginSchema.parse(req.body));
    res.json({ user, token: createToken(user) });
});
