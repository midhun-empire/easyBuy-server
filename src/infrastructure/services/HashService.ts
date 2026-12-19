import bcrypt from "bcrypt";

import { injectable } from "tsyringe";

import type { IHashService } from "../../application/services/IHashService";

import { env } from "../config/env";

@injectable()
export class HashService implements IHashService {

    async hash( password: string ): Promise<string> {

        return bcrypt.hash(
            password,
            env.BCRYPT_SALT_ROUNDS
        );
    }

    async compare(password: string, hashedPassword: string ): Promise<boolean> {

        return bcrypt.compare(
            password,
            hashedPassword
        );
    }
}