import type {
    User,
    ProfileImage
} from "../entities/User";

import type { Gender } from "../enums/Gender";

export interface CreateUserData {
    accountId: string;
    name: string;
    email: string;
    phone: string | null;
}

export interface UpdateUserData {
    name?: string;
    gender?: Gender | null;
    dateOfBirth?: Date | null;
}

export interface IUserRepository {

    createIfNotExists(
        data: CreateUserData
    ): Promise<User>;

    findByAccountId(
        accountId: string
    ): Promise<User | null>;

    updateProfile(
        accountId: string,
        data: UpdateUserData
    ): Promise<User | null>;

    replaceProfileImage(
        accountId: string,
        expectedPublicId: string | null,
        image: ProfileImage | null
    ): Promise<User | null>;

    syncContact(data: {
    accountId: string;
    type: "email" | "phone";
    value: string;
    updatedAt: Date;
}): Promise<void>;
}