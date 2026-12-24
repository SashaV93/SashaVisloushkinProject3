import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { config } from "../config.js";
import { HttpError } from "../errors.js";
import type { Role, User } from "../models.js";

declare global {
    namespace Express {
        interface Request {
            user?: User;
        }
    }
}

export function createToken(user: User): string {
    return jwt.sign({ user }, config.jwtSecret, { expiresIn: "8h" });
}

export function requireLogin(req: Request, _res: Response, next: NextFunction): void {
    const token = req.headers.authorization?.replace(/^Bearer /, "");
    if (!token) throw new HttpError(401, "Please log in");
    try {
        const payload = jwt.verify(token, config.jwtSecret, { algorithms: ["HS256"] }) as { user: User };
        req.user = payload.user;
    }
    catch {
        throw new HttpError(401, "Your session has ended. Please log in again");
    }
    next();
}

/** Use after requireLogin. */
export function requireRole(role: Role) {
    return (req: Request, _res: Response, next: NextFunction): void => {
        if (req.user?.role !== role) throw new HttpError(403, "You are not allowed to do this");
        next();
    };
}
