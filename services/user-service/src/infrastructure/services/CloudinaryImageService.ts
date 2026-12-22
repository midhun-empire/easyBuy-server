import { injectable } from "tsyringe";

import { v2 as cloudinary } from "cloudinary";

import type {
    IImageService
} from "../../application/services/IImageService";

import type {
    ProfileImage
} from "../../domain/entities/User";

import { env } from "../config/env";

cloudinary.config({

    cloud_name: env.CLOUDINARY_CLOUD_NAME,

    api_key: env.CLOUDINARY_API_KEY,

    api_secret: env.CLOUDINARY_API_SECRET,

    secure: true
});

@injectable()
export class CloudinaryImageService
    implements IImageService {

    async upload(
        buffer: Buffer
    ): Promise<ProfileImage> {

        return new Promise((resolve, reject) => {

            const stream =
                cloudinary.uploader.upload_stream(
                    {
                        folder: "easybuy/user-profiles",

                        resource_type: "image",

                        unique_filename: true,

                        overwrite: false,

                        allowed_formats: [
                            "jpg",
                            "jpeg",
                            "png",
                            "webp"
                        ],

                        transformation: [
                            {
                                width: 500,
                                height: 500,
                                crop: "limit"
                            }
                        ]
                    },

                    (error, result) => {

                        if (error || !result) {

                            reject(
                                error ??
                                new Error("Image upload failed")
                            );

                            return;
                        }

                        resolve({
                            url: result.secure_url,
                            publicId: result.public_id
                        });
                    }
                );

            stream.end(buffer);
        });
    }

    async delete(
        publicId: string
    ): Promise<void> {

        const result =
            await cloudinary.uploader.destroy(
                publicId,
                {
                    resource_type: "image",
                    invalidate: true
                }
            );

        if (!["ok", "not found"].includes(result.result)) {

            throw new Error("Cloudinary image deletion failed");
        }
    }
}