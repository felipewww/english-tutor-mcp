type ResultContent = { type: "text"; text: string };

export class Result {
    private constructor(
        public readonly content: ResultContent[],
        public readonly isError: boolean,
    ) {}

    /** Successful tool result. */
    static asText(text: string): Result {
        return new Result([{ type: "text", text }], false);
    }

    /** Expected/validation failure to report to the caller. Not an exception — no logging. */
    static asFailure(message: string): Result {
        return new Result([{ type: "text", text: message }], true);
    }

    /** Unexpected exception. Logs (console.error now, pino later) and reports it to the caller. */
    static asError(error: Error): Result {
        console.error(error);
        return new Result([{ type: "text", text: error.message }], true);
    }
}
