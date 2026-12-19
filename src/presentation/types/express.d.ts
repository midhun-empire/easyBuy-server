import type {
    AccessTokenPayload
} from "../../application/services/ITokenService";

declare global {

    namespace Express {

        interface Request {

            user?: AccessTokenPayload;

        }
    }
}

export {};