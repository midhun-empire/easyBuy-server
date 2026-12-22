export class GatewayError extends Error {

    constructor(

        public readonly statusCode: number,

        public readonly code: string,

        message: string

    ) {

        super(message);

        this.name = "GatewayError";

        Error.captureStackTrace(this, GatewayError);

    }

}