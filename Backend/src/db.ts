import mysql from "mysql2/promise";
import { config } from "./config.js";

export const db = mysql.createPool({
    ...config.db,
    dateStrings: true,      // Keep DATE columns as "YYYY-MM-DD", with no time zone shifts
    decimalNumbers: true
});
