import nodemailer from "nodemailer";

import { injectable } from "tsyringe";

import type { IEmailService } from "../../application/services/IEmailService";

import type { OtpPurpose } from "../../application/services/IOtpService";

import { env } from "../config/env";

@injectable()
export class EmailService implements IEmailService {

    private readonly transporter =
        nodemailer.createTransport({

            host: env.SMTP_HOST,

            port: env.SMTP_PORT,

            secure: env.SMTP_PORT === 465,

            auth: {
                user: env.SMTP_USER,

                pass: env.SMTP_PASS
            },

            connectionTimeout: 10000,

            socketTimeout: 15000
        });

    async sendOtp(
        email: string,
        otp: string,
        purpose: OtpPurpose
    ): Promise<void> {

        const isVerification =
            purpose === "EMAIL_VERIFICATION";

        const subject = isVerification
            ? "EasyBuy - Verify your email"
            : "EasyBuy - Reset your password";

        const title = isVerification
            ? "Verify your email address"
            : "Reset your password";

        const expiryMinutes =
            Math.ceil(env.OTP_TTL / 60);

        await this.transporter.sendMail({

            from: env.SMTP_FROM,

            to: email,

            subject,

            text: `
                ${title}

                Your OTP is ${otp}.

                This OTP expires in
                ${expiryMinutes} minutes.

                Do not share this OTP with anyone.
            `,

            html: `
                <div style="
                    font-family: Arial, sans-serif;
                    max-width: 500px;
                    margin: auto;
                    padding: 30px;
                ">

                    <h1 style="color: #15803d;">
                        EasyBuy
                    </h1>

                    <h2>${title}</h2>

                    <p>Your verification code is:</p>

                    <div style="
                        background: #f3f4f6;
                        padding: 20px;
                        font-size: 32px;
                        letter-spacing: 8px;
                        text-align: center;
                        font-weight: bold;
                        border-radius: 8px;
                    ">
                        ${otp}
                    </div>

                    <p>
                        This OTP expires in
                        ${expiryMinutes} minutes.
                    </p>

                    <p>
                        Do not share this OTP
                        with anyone.
                    </p>

                    <p>
                        If you did not request this,
                        you can ignore this email.
                    </p>

                    <hr />

                    <p>EasyBuy Support Team</p>

                </div>
            `
        });
    }
}