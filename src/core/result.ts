type ResultData = {
    content: {
        type: "text",
        text: string;
    }[]
    isError: boolean
}

export class Result {
    private readonly _resolvedResult: ResultData = {
        content: [],
        isError: false
    };

    private constructor() {

    }

    private static instance() {
        return new Result();
    }

    static asError(error: Error) {
        const result = this.instance();
        result._resolvedResult.isError = true;
        result._resolvedResult.content.push({
            type: "text",
            text: error.message,
        })

        return result;
    }

    static asText(text: string) {
        const result = this.instance();

        result._resolvedResult.content.push({
            type: "text",
            text,
        })

        return result;
    }
}
