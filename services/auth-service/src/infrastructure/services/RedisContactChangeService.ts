import { injectable } from "tsyringe";

import {
    randomInt,
    randomUUID,
    createHmac
} from "node:crypto";

import type {
    ContactChangeChallenge,
    ContactChangeContext
} from "../../application/dto/contactChangeDto";

import type {
    IContactChangeService
} from "../../application/services/IContactChangeService";

import { AppError } from "../../domain/errors/AppError";

import { env } from "../config/env";
import { redisClient } from "../database/redis";

@injectable()
export class RedisContactChangeService
    implements IContactChangeService {

    private readonly ttl = env.CONTACT_CHANGE_OTP_TTL;

    private readonly cooldown =
        env.CONTACT_CHANGE_RESEND_COOLDOWN;

    private readonly maxAttempts =
        env.CONTACT_CHANGE_MAX_ATTEMPTS;

    private key(context: ContactChangeContext): string {

        return `auth:contact-change:${context.accountId}:${context.type}`;
    }

    private cooldownKey(
        context: ContactChangeContext
    ): string {

        return `${this.key(context)}:cooldown`;
    }

    private generateOtp(): string {

        return randomInt(0, 1000000)
            .toString()
            .padStart(6, "0");
    }

    private hashOtp(
        requestId: string,
        otp: string
    ): string {

        return createHmac(
            "sha256",
            env.OTP_SECRET
        )
            .update(`${requestId}:${otp}`)
            .digest("hex");
    }

    private response(requestId: string) {

        return {
            requestId,
            expiresIn: this.ttl,
            resendAfter: this.cooldown
        };
    }

    async create(
        data: Omit<ContactChangeChallenge, "requestId">
    ) {

        const requestId = randomUUID();
        const otp = this.generateOtp();

        const challenge: ContactChangeChallenge = {
            ...data,
            requestId
        };

        const payload = JSON.stringify({
            ...challenge,
            otpHash: this.hashOtp(requestId, otp),
            attempts: 0
        });

        const result = await redisClient.eval(
            `
            if redis.call("EXISTS", KEYS[2]) == 1 then
                return 0
            end

            redis.call(
                "SET", KEYS[1], ARGV[1],
                "EX", ARGV[2]
            )

            redis.call(
                "SET", KEYS[2], "1",
                "EX", ARGV[3]
            )

            return 1
            `,
            2,
            this.key(data),
            this.cooldownKey(data),
            payload,
            this.ttl,
            this.cooldown
        );

        if (Number(result) !== 1) {

            throw new AppError(
                "Please wait before requesting another OTP",
                "CONTACT_CHANGE_COOLDOWN"
            );
        }

        return {
            challenge,
            otp,
            response: this.response(requestId)
        };
    }

    async get(
        context: ContactChangeContext,
        requestId: string
    ): Promise<ContactChangeChallenge> {

        const raw = await redisClient.get(
            this.key(context)
        );

        if (!raw) {

            throw new AppError(
                "Verification request expired",
                "CONTACT_CHANGE_EXPIRED"
            );
        }

        const data = JSON.parse(raw);

        if (
            data.requestId !== requestId ||
            data.sessionId !== context.sessionId ||
            data.accountId !== context.accountId ||
            data.type !== context.type
        ) {
            throw new AppError(
                "Invalid verification request",
                "INVALID_CONTACT_CHANGE_REQUEST"
            );
        }

        const {
            otpHash,
            attempts,
            ...challenge
        } = data;

        return challenge;
    }

    async verify(
        context: ContactChangeContext,
        requestId: string,
        otp: string
    ): Promise<ContactChangeChallenge> {

        const result = await redisClient.eval(
            `
            local raw = redis.call("GET", KEYS[1])

            if not raw then
                return "EXPIRED"
            end

            local data = cjson.decode(raw)

            if data.requestId ~= ARGV[1]
                or data.sessionId ~= ARGV[2] then
                return "INVALID_REQUEST"
            end

            if data.attempts >= tonumber(ARGV[4]) then
                return "MAX_ATTEMPTS"
            end

            if data.otpHash ~= ARGV[3] then

                data.attempts = data.attempts + 1

                redis.call(
                    "SET",
                    KEYS[1],
                    cjson.encode(data),
                    "KEEPTTL"
                )

                if data.attempts >= tonumber(ARGV[4]) then
                    return "MAX_ATTEMPTS"
                end

                return "INVALID_OTP"
            end

            redis.call("DEL", KEYS[1])

            data.otpHash = nil
            data.attempts = nil

            return cjson.encode(data)
            `,
            1,
            this.key(context),
            requestId,
            context.sessionId,
            this.hashOtp(requestId, otp),
            this.maxAttempts
        );

        const value = String(result);

        switch (value) {

            case "EXPIRED":
                throw new AppError(
                    "Verification request expired",
                    "CONTACT_CHANGE_EXPIRED"
                );

            case "INVALID_REQUEST":
                throw new AppError(
                    "Invalid verification request",
                    "INVALID_CONTACT_CHANGE_REQUEST"
                );

            case "MAX_ATTEMPTS":
                throw new AppError(
                    "Maximum OTP attempts exceeded",
                    "OTP_MAX_ATTEMPTS"
                );

            case "INVALID_OTP":
                throw new AppError(
                    "Invalid OTP",
                    "INVALID_OTP"
                );
        }

        return JSON.parse(value);
    }

    async resend(
        context: ContactChangeContext,
        requestId: string
    ) {

        const challenge = await this.get(
            context,
            requestId
        );

        const otp = this.generateOtp();

        const result = await redisClient.eval(
            `
            local raw = redis.call("GET", KEYS[1])

            if not raw then
                return "EXPIRED"
            end

            local data = cjson.decode(raw)

            if data.requestId ~= ARGV[1]
                or data.sessionId ~= ARGV[2] then
                return "INVALID_REQUEST"
            end

            if data.attempts >= tonumber(ARGV[6]) then
                return "MAX_ATTEMPTS"
            end

            if redis.call("EXISTS", KEYS[2]) == 1 then
                return "COOLDOWN"
            end

            data.otpHash = ARGV[3]

            redis.call(
                "SET",
                KEYS[1],
                cjson.encode(data),
                "EX", ARGV[4]
            )

            redis.call(
                "SET", KEYS[2], "1",
                "EX", ARGV[5]
            )

            return "OK"
            `,
            2,
            this.key(context),
            this.cooldownKey(context),
            requestId,
            context.sessionId,
            this.hashOtp(requestId, otp),
            this.ttl,
            this.cooldown,
            this.maxAttempts
        );

        if (result !== "OK") {

            throw new AppError(
                "Unable to resend OTP. Wait or start a new request.",
                result === "COOLDOWN"
                    ? "CONTACT_CHANGE_COOLDOWN"
                    : "CONTACT_CHANGE_RESEND_FAILED"
            );
        }

        return {
            challenge,
            otp,
            response: this.response(requestId)
        };
    }
}