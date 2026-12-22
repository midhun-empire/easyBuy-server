import jwt from "jsonwebtoken";

import type { SignOptions } from "jsonwebtoken";

import { randomUUID } from "node:crypto";

import { injectable } from "tsyringe";

import { Role } from "@easybuy/common";

import type {ITokenService, AccessTokenPayload} from "../../application/services/ITokenService";

import { AppError } from "../../domain/errors/AppError";

import { env } from "../config/env";

@injectable()

export class TokenService implements ITokenService {

    private readonly privateKey =
        env.JWT_PRIVATE_KEY.replace(/\\n/g, "\n");

    private readonly publicKey =
        env.JWT_PUBLIC_KEY.replace(/\\n/g, "\n");

    generateAccessToken( payload: AccessTokenPayload ): string {

        const options: SignOptions = {

            algorithm: "RS256",

            expiresIn:
                env.JWT_ACCESS_EXPIRY as
                SignOptions["expiresIn"],

            issuer: env.JWT_ISSUER,

            audience: env.JWT_AUDIENCE,

            jwtid: randomUUID()
        };

        return jwt.sign(
            payload,
            this.privateKey,
            options
        );
    }

    verifyAccessToken( token: string ): AccessTokenPayload {

        try {

            const decoded = jwt.verify(
                token,
                this.publicKey,
                {
                    algorithms: ["RS256"],

                    issuer: env.JWT_ISSUER,

                    audience: env.JWT_AUDIENCE
                }
            );

            if (
                typeof decoded === "string" ||

                typeof decoded.sub !== "string" ||

                typeof decoded.sid !== "string" ||

                !Object.values(Role).includes(decoded.role)
            ) {

                throw new Error("Invalid token payload");
            }

            return {
                sub: decoded.sub,

                role: decoded.role as Role,

                sid: decoded.sid
            };

        } catch {

            throw new AppError(
                "Invalid or expired access token",
                "INVALID_ACCESS_TOKEN"
            );
        }
    }
}