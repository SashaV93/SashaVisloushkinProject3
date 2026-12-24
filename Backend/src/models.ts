import { z } from "zod";
import { today } from "./config.js";

export type Role = "user" | "admin";

export interface User {
    userId: number;
    firstName: string;
    lastName: string;
    email: string;
    role: Role;
}

export interface Vacation {
    vacationId: number;
    destination: string;
    description: string;
    startDate: string;
    endDate: string;
    price: number;
    imageName: string;
    likesCount: number;
    isLiked: boolean;
}

const text = (name: string, max: number) =>
    z.string(`${name} is required`).trim().min(1, `${name} is required`).max(max, `${name} can have up to ${max} characters`);

const email = z.string("Email is required").trim().toLowerCase().max(254).pipe(z.email("Email is not valid"));

// bcrypt only uses the first 72 bytes of a password
const password = z.string("Password is required")
    .min(4, "Password must have at least 4 characters")
    .refine(p => Buffer.byteLength(p) <= 72, "Password is too long");

export const loginSchema = z.object({ email, password });

export const registerSchema = z.object({
    firstName: text("First name", 50),
    lastName: text("Last name", 50),
    email,
    password
});

export const editVacationSchema = z.object({
    destination: text("Destination", 100),
    description: text("Description", 2000),
    startDate: z.iso.date("Start date is not valid"),
    endDate: z.iso.date("End date is not valid"),
    price: z.string("Price is required").trim().min(1, "Price is required")
        .pipe(z.coerce.number("Price must be a number"))
        .pipe(z.number().min(0, "Price cannot be negative").max(10000, "Price cannot be more than 10,000"))
}).refine(v => v.endDate >= v.startDate, "End date cannot be before the start date");

export const addVacationSchema = editVacationSchema
    .refine(v => v.startDate >= today(), "Dates cannot be in the past");

export type VacationInput = z.infer<typeof editVacationSchema>;

export const vacationFilters = ["all", "liked", "active", "upcoming"] as const;
export type VacationFilter = typeof vacationFilters[number];

export const listQuerySchema = z.object({
    page: z.coerce.number().int().min(1).max(100000).default(1),
    filter: z.enum(vacationFilters).default("all")
});

export const idSchema = z.coerce.number("Vacation id is not valid").int().positive();

export const recommendationSchema = z.object({ destination: text("Destination", 100) });
export const questionSchema = z.object({ question: text("Question", 500) });
