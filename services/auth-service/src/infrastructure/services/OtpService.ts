import { randomInt, createHmac} from "node:crypto";

import { injectable } from "tsyringe";

import type { IOtpService,OtpPurpose} from "../../application/services/IOtpService";

import { AppError } from "../../domain/errors/AppError";

import { redisClient } from "../redis/redisCLient";

import { env } from "../config/env";

@injectable()
export class OtpService implements IOtpService {

    private getKeys( email: string,purpose: OtpPurpose) {

        const identifier = createHmac(
            "sha256",
            env.OTP_SECRET
        )
            .update(email.trim().toLowerCase())
            .digest("hex");

        const baseKey =
            `auth:otp:${purpose}:${identifier}`;

        return {
            otpKey: `${baseKey}:value`,

            cooldownKey: `${baseKey}:cooldown`,

            attemptsKey: `${baseKey}:attempts`
        };
    }

    private hashOtp( email: string, otp: string, purpose: OtpPurpose): string {

        return createHmac(
            "sha256",
            env.OTP_SECRET
        )
            .update(
                JSON.stringify([
                    email.trim().toLowerCase(),
                    purpose,
                    otp
                ])
            )
            .digest("hex");
    }

    async generate( email: string,purpose: OtpPurpose): Promise<string> {

        const {
            otpKey,
            cooldownKey,
            attemptsKey
        } = this.getKeys(email, purpose);

        const otp = randomInt(
            100000,
            1000000
        ).toString();

        const hashedOtp = this.hashOtp(
            email,
            otp,
            purpose
        );

        const script = `
            if redis.call("EXISTS", KEYS[2]) == 1 then
                return 0
            end

            redis.call(
                "SET",
                KEYS[1],
                ARGV[1],
                "EX",
                ARGV[2]
            )

            redis.call(
                "SET",
                KEYS[2],
                "1",
                "EX",
                ARGV[3]
            )

            redis.call(
                "SET",
                KEYS[3],
                "0",
                "EX",
                ARGV[2]
            )

            return 1
        `;

        const result = await redisClient.eval(
            script,
            3,
            otpKey,
            cooldownKey,
            attemptsKey,
            hashedOtp,
            env.OTP_TTL.toString(),
            env.OTP_RESEND_COOLDOWN.toString()
        );

        if (Number(result) !== 1) {

            throw new AppError(
                "Please wait before requesting another OTP",
                "OTP_COOLDOWN"
            );
        }

        return otp;
    }

    async verify(
        email: string,
        otp: string,
        purpose: OtpPurpose
    ): Promise<boolean> {

        const {
            otpKey,
            attemptsKey
        } = this.getKeys(email, purpose);

        const hashedOtp = this.hashOtp(
            email,
            otp,
            purpose
        );

        const script = `
            local storedOtp =
                redis.call("GET", KEYS[1])

            if not storedOtp then
                return 0
            end

            local attempts = tonumber(
                redis.call("GET", KEYS[2]) or "0"
            )

            local maxAttempts = tonumber(ARGV[2])

            if attempts >= maxAttempts then
                return 0
            end

            if storedOtp == ARGV[1] then

                redis.call("DEL", KEYS[1], KEYS[2])

                return 1
            end

            attempts = redis.call("INCR", KEYS[2])

            local ttl = redis.call("TTL", KEYS[1])

            if ttl > 0 then
                redis.call("EXPIRE", KEYS[2], ttl)
            end

            if attempts >= maxAttempts then

                redis.call("DEL", KEYS[1], KEYS[2])
            end

            return 0
        `;

        const result = await redisClient.eval(
            script,
            2,
            otpKey,
            attemptsKey,
            hashedOtp,
            env.OTP_MAX_ATTEMPTS.toString()
        );

        return Number(result) === 1;
    }

    async remove(
        email: string,
        purpose: OtpPurpose
    ): Promise<void> {

        const {
            otpKey,
            attemptsKey
        } = this.getKeys(email, purpose);

        await redisClient.del(
            otpKey,
            attemptsKey
        );
    }
}