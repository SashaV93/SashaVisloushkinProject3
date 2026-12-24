import bcrypt from "bcryptjs";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import type { z } from "zod";
import { db } from "../db.js";
import { HttpError, isDbError } from "../errors.js";
import type { loginSchema, registerSchema, User } from "../models.js";

export async function register(input: z.infer<typeof registerSchema>): Promise<User> {
    const { firstName, lastName, email, password } = input;
    const hash = await bcrypt.hash(password, 10);
    try {
        const [result] = await db.execute<ResultSetHeader>(
            "INSERT INTO users (firstName, lastName, email, password, role) VALUES (?, ?, ?, ?, 'user')",
            [firstName, lastName, email, hash]
        );
        return { userId: result.insertId, firstName, lastName, email, role: "user" };
    }
    catch (err) {
        if (isDbError(err, "ER_DUP_ENTRY")) throw new HttpError(409, "This email is already in use");
        throw err;
    }
}

export async function login(input: z.infer<typeof loginSchema>): Promise<User> {
    const [rows] = await db.execute<(User & { password: string } & RowDataPacket)[]>(
        "SELECT userId, firstName, lastName, email, role, password FROM users WHERE email = ?",
        [input.email]
    );
    if (!rows[0] || !await bcrypt.compare(input.password, rows[0].password)) {
        throw new HttpError(401, "Incorrect email or password");
    }
    const { password: _password, ...user } = rows[0];
    return user as User;
}
