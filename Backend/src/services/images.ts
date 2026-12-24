import { randomUUID } from "node:crypto";
import { unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { config } from "../config.js";
import { HttpError } from "../errors.js";

/** Finds the image type from the file's first bytes, because a file name can lie. */
function detectExtension(file: Buffer): string | null {
    if (file.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return ".jpg";
    if (file.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return ".png";
    if (file.toString("latin1", 0, 4) === "RIFF" && file.toString("latin1", 8, 12) === "WEBP") return ".webp";
    return null;
}

/** Saves the image in the images folder and returns its file name. */
export async function saveImage(file: Buffer): Promise<string> {
    const extension = detectExtension(file);
    if (!extension) throw new HttpError(400, "The image must be a JPG, PNG or WebP file");
    const imageName = randomUUID() + extension;
    await writeFile(path.join(config.imagesDir, imageName), file);
    return imageName;
}

export async function deleteImage(imageName: string): Promise<void> {
    try {
        await unlink(path.join(config.imagesDir, path.basename(imageName)));
    }
    catch (err) {
        console.warn(`Could not delete image ${imageName}`, err);
    }
}
