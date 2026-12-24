import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { config, today } from "../config.js";
import { db } from "../db.js";
import { HttpError, isDbError } from "../errors.js";
import type { Vacation, VacationFilter, VacationInput } from "../models.js";
import { deleteImage, saveImage } from "./images.js";

const selectVacations = `
    SELECT v.vacationId, v.destination, v.description, v.startDate, v.endDate, v.price, v.imageName,
        (SELECT COUNT(*) FROM likes l WHERE l.vacationId = v.vacationId) AS likesCount,
        EXISTS (SELECT 1 FROM likes l WHERE l.vacationId = v.vacationId AND l.userId = ?) AS isLiked
    FROM vacations v`;

const toVacation = (row: RowDataPacket) => ({ ...row, isLiked: Boolean(row.isLiked) }) as Vacation;

export async function getVacationsPage(userId: number, filter: VacationFilter, requestedPage: number) {
    const conditions: Record<VacationFilter, { where: string; params: (string | number)[] }> = {
        all: { where: "", params: [] },
        liked: { where: "WHERE v.vacationId IN (SELECT vacationId FROM likes WHERE userId = ?)", params: [userId] },
        active: { where: "WHERE v.startDate <= ? AND v.endDate >= ?", params: [today(), today()] },
        upcoming: { where: "WHERE v.startDate > ?", params: [today()] }
    };
    const { where, params } = conditions[filter];

    const [[{ total }]] = await db.query<RowDataPacket[]>(`SELECT COUNT(*) AS total FROM vacations v ${where}`, params);
    const pages = Math.max(1, Math.ceil(total / config.pageSize));
    const page = Math.min(requestedPage, pages);    // The last page can disappear after a delete or an unlike

    const [rows] = await db.query<RowDataPacket[]>(
        `${selectVacations} ${where} ORDER BY v.startDate, v.vacationId LIMIT ? OFFSET ?`,
        [userId, ...params, config.pageSize, (page - 1) * config.pageSize]
    );
    return { vacations: rows.map(toVacation), total: total as number, page, pages };
}

export async function getVacation(vacationId: number, userId: number): Promise<Vacation> {
    const [rows] = await db.query<RowDataPacket[]>(`${selectVacations} WHERE v.vacationId = ?`, [userId, vacationId]);
    if (!rows[0]) throw new HttpError(404, "Vacation not found");
    return toVacation(rows[0]);
}

export async function addVacation(input: VacationInput, image: Buffer): Promise<number> {
    const imageName = await saveImage(image);
    try {
        const [result] = await db.execute<ResultSetHeader>(
            "INSERT INTO vacations (destination, description, startDate, endDate, price, imageName) VALUES (?, ?, ?, ?, ?, ?)",
            [input.destination, input.description, input.startDate, input.endDate, input.price, imageName]
        );
        return result.insertId;
    }
    catch (err) {
        await deleteImage(imageName);
        throw err;
    }
}

export async function updateVacation(vacationId: number, input: VacationInput, image?: Buffer): Promise<void> {
    const current = await getVacation(vacationId, 0);
    const imageName = image ? await saveImage(image) : current.imageName;
    try {
        await db.execute(
            "UPDATE vacations SET destination = ?, description = ?, startDate = ?, endDate = ?, price = ?, imageName = ? WHERE vacationId = ?",
            [input.destination, input.description, input.startDate, input.endDate, input.price, imageName, vacationId]
        );
    }
    catch (err) {
        if (image) await deleteImage(imageName);
        throw err;
    }
    if (image) await deleteImage(current.imageName);
}

export async function deleteVacation(vacationId: number): Promise<void> {
    const { imageName } = await getVacation(vacationId, 0);
    await db.execute("DELETE FROM vacations WHERE vacationId = ?", [vacationId]);   // Its likes are deleted by the foreign key
    await deleteImage(imageName);
}

export async function addLike(userId: number, vacationId: number): Promise<void> {
    try {
        await db.execute(
            "INSERT INTO likes (userId, vacationId) VALUES (?, ?) ON DUPLICATE KEY UPDATE userId = userId",
            [userId, vacationId]
        );
    }
    catch (err) {
        if (isDbError(err, "ER_NO_REFERENCED_ROW_2")) throw new HttpError(404, "Vacation not found");
        throw err;
    }
}

export async function removeLike(userId: number, vacationId: number): Promise<void> {
    await db.execute("DELETE FROM likes WHERE userId = ? AND vacationId = ?", [userId, vacationId]);
}

export async function getLikesReport(): Promise<{ vacationId: number; destination: string; likes: number }[]> {
    const [rows] = await db.query<RowDataPacket[]>(`
        SELECT v.vacationId, v.destination, COUNT(l.userId) AS likes
        FROM vacations v LEFT JOIN likes l ON l.vacationId = v.vacationId
        GROUP BY v.vacationId, v.destination, v.startDate
        ORDER BY v.startDate, v.vacationId`);
    return rows as { vacationId: number; destination: string; likes: number }[];
}

export async function getLikesCsv(): Promise<string> {
    const escape = (value: string) => /[",\r\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value;
    const lines = (await getLikesReport()).map(row => `${escape(row.destination)},${row.likes}`);
    return "\uFEFF" + ["Destination,Likes", ...lines].join("\r\n") + "\r\n";    // The BOM lets Excel read Hebrew correctly
}
