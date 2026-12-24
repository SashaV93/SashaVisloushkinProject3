import type { NextFunction, Request, Response } from "express";
import multer from "multer";
import { ZodError } from "zod";
import { HttpError } from "../errors.js";

export function notFound(): never {
    throw new HttpError(404, "Route not found");
}

export function handleErrors(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
    if (err instanceof HttpError) {
        res.status(err.status).json({ message: err.message });
    }
    else if (err instanceof ZodError) {
        res.status(400).json({ message: err.issues[0].message });
    }
    else if (err instanceof multer.MulterError) {
        const message = err.code === "LIMIT_FILE_SIZE" ? "The image can be up to 5 MB" : "The image upload is not valid";
        res.status(400).json({ message });
    }
    else if (err instanceof SyntaxError && "status" in err) {
        res.status(400).json({ message: "The request body is not valid JSON" });
    }
    else {
        console.error(err);
        res.status(500).json({ message: "Something went wrong. Please try again later" });
    }
}
