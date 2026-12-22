import { injectable } from "tsyringe";

import type {
    Request,
    Response
} from "express";

import {
    GetProfileUseCase
} from "../../application/use-cases/GetProfileUseCase";

import {
    UpdateProfileUseCase
} from "../../application/use-cases/UpdateProfileUseCase";

import {
    UploadProfileImageUseCase
} from "../../application/use-cases/UploadProfileImageUseCase";

import {
    DeleteProfileImageUseCase
} from "../../application/use-cases/DeleteProfileImageUseCase";

import {
    updateProfileSchema
} from "../validators/userValidator";

import { AppError } from "../../domain/errors/AppError";

@injectable()
export class UserController {

    constructor(
        private readonly getProfileUseCase: GetProfileUseCase,

        private readonly updateProfileUseCase: UpdateProfileUseCase,

        private readonly uploadProfileImageUseCase:
            UploadProfileImageUseCase,

        private readonly deleteProfileImageUseCase:
            DeleteProfileImageUseCase
    ) {}

    getProfile = async (
        req: Request,
        res: Response
    ): Promise<void> => {

        const accountId = req.user!.sub;

        const result =
            await this.getProfileUseCase.execute(accountId);

        res.status(200).json({

            success: true,

            message: "Profile retrieved successfully",

            data: result
        });
    };

    updateProfile = async (
        req: Request,
        res: Response
    ): Promise<void> => {

        const accountId = req.user!.sub;

        const data =
            updateProfileSchema.parse(req.body);

        const result =
            await this.updateProfileUseCase.execute(
                accountId,
                data
            );

        res.status(200).json({

            success: true,

            message: "Profile updated successfully",

            data: result
        });
    };

    uploadProfileImage = async (
        req: Request,
        res: Response
    ): Promise<void> => {

        if (!req.file || req.file.size === 0) {

            throw new AppError(
                "Profile image is required",
                "IMAGE_REQUIRED",
                400
            );
        }

        const result =
            await this.uploadProfileImageUseCase.execute(
                req.user!.sub,
                req.file.buffer
            );

        res.status(200).json({

            success: true,

            message: "Profile image uploaded successfully",

            data: result
        });
    };

    deleteProfileImage = async (
        req: Request,
        res: Response
    ): Promise<void> => {

        const result =
            await this.deleteProfileImageUseCase.execute(
                req.user!.sub
            );

        res.status(200).json({

            success: true,

            message: "Profile image deleted successfully",

            data: result
        });
    };
}