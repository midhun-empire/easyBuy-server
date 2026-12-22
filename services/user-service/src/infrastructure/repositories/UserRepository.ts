import { injectable } from "tsyringe";

import type {
    User,
    ProfileImage
} from "../../domain/entities/User";

import type {
    IUserRepository,
    CreateUserData,
    UpdateUserData
} from "../../domain/repositories/IUserRepository";

import type { Gender } from "../../domain/enums/Gender";

import { UserModel } from "../models/UserModel";

type UserDocument =
    InstanceType<typeof UserModel>;

@injectable()
export class UserRepository implements IUserRepository {

    private toDomain(doc: UserDocument): User {

        return {
            id: doc._id.toString(),

            accountId: doc.accountId,

            name: doc.name,

            email: doc.email,

            phone: doc.phone ?? null,

            gender: (doc.gender as Gender) ?? null,

            dateOfBirth: doc.dateOfBirth ?? null,

            profileImage: doc.profileImage
                ? {
                    url: doc.profileImage.url,
                    publicId: doc.profileImage.publicId
                }
                : null,

            createdAt: doc.createdAt,

            updatedAt: doc.updatedAt
        };
    }

    async createIfNotExists(
        data: CreateUserData
    ): Promise<User> {

        try {

            const now = new Date();

            const user = await UserModel.findOneAndUpdate(
                {
                    accountId: data.accountId
                },
                {
                    $setOnInsert: {
                        ...data,
                        createdAt: now,
                        updatedAt: now
                    }
                },
                {
                    upsert: true,
                    new: true,
                    runValidators: true,
                    setDefaultsOnInsert: true,
                    timestamps: false
                }
            );

            if (!user) {
                throw new Error("Profile creation failed");
            }

            return this.toDomain(user);

        } catch (error) {

            if (
                (error as { code?: number }).code === 11000
            ) {

                const existing =
                    await this.findByAccountId(data.accountId);

                if (existing) return existing;
            }

            throw error;
        }
    }

    async syncContact(data: {
    accountId: string;
    type: "email" | "phone";
    value: string;
    updatedAt: Date;
}): Promise<void> {

    const field = data.type === "email"
        ? "email"
        : "phone";

    const syncedField = data.type === "email"
        ? "emailSyncedAt"
        : "phoneSyncedAt";

    const result = await UserModel.updateOne(
        {
            accountId: data.accountId,

            $or: [
                { [syncedField]: null },
                {
                    [syncedField]: {
                        $lt: data.updatedAt
                    }
                }
            ]
        },
        {
            $set: {
                [field]: data.value,
                [syncedField]: data.updatedAt
            }
        },
        {
            runValidators: true
        }
    );

    if (result.matchedCount === 0) {

        const exists = await UserModel.exists({
            accountId: data.accountId
        });

        if (!exists) {

            throw new Error(
                "Profile does not exist for contact synchronization"
            );
        }
    }
}

    async findByAccountId(
        accountId: string
    ): Promise<User | null> {

        const user = await UserModel.findOne({
            accountId
        });

        return user
            ? this.toDomain(user)
            : null;
    }

    async updateProfile(
        accountId: string,
        data: UpdateUserData
    ): Promise<User | null> {

        const user = await UserModel.findOneAndUpdate(
            {
                accountId
            },
            {
                $set: data
            },
            {
                new: true,
                runValidators: true
            }
        );

        return user
            ? this.toDomain(user)
            : null;
    }

    async replaceProfileImage(
        accountId: string,
        expectedPublicId: string | null,
        image: ProfileImage | null
    ): Promise<User | null> {

        const filter = expectedPublicId === null
            ? {
                accountId,
                profileImage: null
            }
            : {
                accountId,
                "profileImage.publicId": expectedPublicId
            };

        const user = await UserModel.findOneAndUpdate(
            filter,
            {
                $set: {
                    profileImage: image
                }
            },
            {
                new: true,
                runValidators: true
            }
        );

        return user
            ? this.toDomain(user)
            : null;
    }
}