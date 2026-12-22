import type { Gender } from "../../domain/enums/Gender";
import type { User } from "../../domain/entities/User";

export interface CreateProfileDTO {
    accountId: string;
    name: string;
    email: string;
    phone?: string | null;
}

export interface UpdateProfileDTO {
    name?: string;
    gender?: Gender | null;
    dateOfBirth?: string | null;
}

export interface UserProfileDTO {
    id: string;
    accountId: string;
    name: string;
    email: string;
    phone: string | null;
    gender: Gender | null;
    dateOfBirth: string | null;
    profileImage: string | null;
    createdAt: string;
    updatedAt: string;
}

export function toUserProfileDTO(
    user: User
): UserProfileDTO {

    return {
        id: user.id,
        accountId: user.accountId,
        name: user.name,
        email: user.email,
        phone: user.phone,
        gender: user.gender,

        dateOfBirth: user.dateOfBirth
            ? user.dateOfBirth.toISOString().slice(0, 10)
            : null,

        profileImage: user.profileImage?.url ?? null,

        createdAt: user.createdAt.toISOString(),
        updatedAt: user.updatedAt.toISOString()
    };
}