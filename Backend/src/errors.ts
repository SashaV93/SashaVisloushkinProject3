export class HttpError extends Error {
    public constructor(public readonly status: number, message: string) {
        super(message);
    }
}

/** Checks the "code" of an error thrown by MySQL. */
export function isDbError(err: unknown, code: string): boolean {
    return err instanceof Error && "code" in err && err.code === code;
}
