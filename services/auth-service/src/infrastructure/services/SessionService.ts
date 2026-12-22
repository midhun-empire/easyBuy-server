import {
    randomBytes,
    randomUUID,
    createHash
} from "node:crypto";

import { injectable } from "tsyringe";

import type {
    ISessionService,
    Session,
    CreatedSession
} from "../../application/services/ISessionService";

import { redisClient } from "../redis/redisCLient";

import { env } from "../config/env";

interface StoredSession {

    id: string;

    accountId: string;

    refreshTokenHash: string;

    expiresAt: number;
}

@injectable()
export class SessionService implements ISessionService {

    private sessionKey(
        sessionId: string
    ): string {

        return `auth:session:${sessionId}`;
    }

    private accountSessionsKey(
        accountId: string
    ): string {

        return `auth:account-sessions:${accountId}`;
    }

    private generateRefreshToken(
        sessionId: string
    ): string {

        const secret = randomBytes(32)
            .toString("hex");

        return `${sessionId}.${secret}`;
    }

    private hashToken(
        token: string
    ): string {

        return createHash("sha256")
            .update(token)
            .digest("hex");
    }

    private extractSessionId(
        refreshToken: string
    ): string | null {

        const parts = refreshToken.split(".");

        if (parts.length !== 2) {
            return null;
        }

        const [sessionId, secret] = parts;

        if (
            !/^[0-9a-f-]{36}$/i.test(sessionId) ||
            !/^[0-9a-f]{64}$/i.test(secret)
        ) {
            return null;
        }

        return sessionId;
    }

    private toSession(
        storedSession: StoredSession
    ): Session {

        return {
            id: storedSession.id,

            accountId: storedSession.accountId,

            expiresAt: new Date(
                storedSession.expiresAt
            )
        };
    }

    async create(
        accountId: string
    ): Promise<CreatedSession> {

        const sessionId = randomUUID();

        const refreshToken =
            this.generateRefreshToken(sessionId);

        const expiresAt =
            Date.now() +
            env.REFRESH_TOKEN_TTL * 1000;

        const storedSession: StoredSession = {

            id: sessionId,

            accountId,

            refreshTokenHash:
                this.hashToken(refreshToken),

            expiresAt
        };

        const transaction = redisClient.multi();

        transaction.set(
            this.sessionKey(sessionId),

            JSON.stringify(storedSession),

            "EX",

            env.REFRESH_TOKEN_TTL
        );

        transaction.sadd(
            this.accountSessionsKey(accountId),

            sessionId
        );

        transaction.expire(
            this.accountSessionsKey(accountId),

            env.REFRESH_TOKEN_TTL
        );

        const results = await transaction.exec();

        if (
            !results ||
            results.some(([error]) => error !== null)
        ) {

            throw new Error(
                "Failed to create authentication session"
            );
        }

        return {
            session: this.toSession(storedSession),

            refreshToken
        };
    }

    async findByRefreshToken(
        refreshToken: string
    ): Promise<Session | null> {

        const sessionId =
            this.extractSessionId(refreshToken);

        if (!sessionId) {
            return null;
        }

        const data = await redisClient.get(
            this.sessionKey(sessionId)
        );

        if (!data) {
            return null;
        }

        const storedSession: StoredSession =
            JSON.parse(data);

        if (
            storedSession.refreshTokenHash !==
            this.hashToken(refreshToken)
        ) {

            return null;
        }

        if (storedSession.expiresAt <= Date.now()) {

            return null;
        }

        return this.toSession(storedSession);
    }

    async rotate(
        refreshToken: string
    ): Promise<CreatedSession | null> {

        const sessionId =
            this.extractSessionId(refreshToken);

        if (!sessionId) {
            return null;
        }

        const newRefreshToken =
            this.generateRefreshToken(sessionId);

        const oldTokenHash =
            this.hashToken(refreshToken);

        const newTokenHash =
            this.hashToken(newRefreshToken);

        const script = `
            local data =
                redis.call("GET", KEYS[1])

            if not data then
                return nil
            end

            local session = cjson.decode(data)

            if session.refreshTokenHash ~= ARGV[1] then
                return nil
            end

            if tonumber(session.expiresAt)
                <= tonumber(ARGV[3]) then

                return nil
            end

            session.refreshTokenHash = ARGV[2]

            local updatedSession =
                cjson.encode(session)

            redis.call(
                "SET",
                KEYS[1],
                updatedSession,
                "KEEPTTL"
            )

            return updatedSession
        `;

        const result = await redisClient.eval(
            script,

            1,

            this.sessionKey(sessionId),

            oldTokenHash,

            newTokenHash,

            Date.now().toString()
        );

        if (typeof result !== "string") {

            return null;
        }

        const storedSession: StoredSession =
            JSON.parse(result);

        return {
            session: this.toSession(storedSession),

            refreshToken: newRefreshToken
        };
    }

    async revoke(
        sessionId: string
    ): Promise<void> {

        const script = `
            local data =
                redis.call("GET", KEYS[1])

            if not data then
                return 0
            end

            local session = cjson.decode(data)

            redis.call("DEL", KEYS[1])

            redis.call(
                "SREM",
                ARGV[1] .. session.accountId,
                session.id
            )

            return 1
        `;

        await redisClient.eval(
            script,

            1,

            this.sessionKey(sessionId),

            "auth:account-sessions:"
        );
    }

    async revokeAll(
        accountId: string
    ): Promise<void> {

        const script = `
            local sessionIds =
                redis.call("SMEMBERS", KEYS[1])

            for _, sessionId in ipairs(sessionIds) do

                redis.call(
                    "DEL",
                    ARGV[1] .. sessionId
                )
            end

            redis.call("DEL", KEYS[1])

            return #sessionIds
        `;

        await redisClient.eval(
            script,

            1,

            this.accountSessionsKey(accountId),

            "auth:session:"
        );
    }
}