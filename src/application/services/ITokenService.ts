import { Role } from "@easybuy/common";

export interface AccessTokenPayload {
    sub: string;
    role: Role;
    sid: string;
}

export interface ITokenService {
    generateAccessToken( payload: AccessTokenPayload ): string;

    verifyAccessToken(token: string ): AccessTokenPayload;
}