import type { Gender } from "../enums/Gender";

export interface ProfileImage {
    url: string;
    publicId: string;
}

export interface User {
    id: string;
    accountId: string;

    name: string;
    email: string;
    phone: string | null;

    gender: Gender | null;
    dateOfBirth: Date | null;

    profileImage: ProfileImage | null;

    createdAt: Date;
    updatedAt: Date;
}