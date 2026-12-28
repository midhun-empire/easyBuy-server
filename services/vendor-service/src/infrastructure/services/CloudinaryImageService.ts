import { v2 as cloudinary } from "cloudinary";

import { injectable } from "tsyringe";

import { env } from "../config/env";

import type { IImageService } from "../../application/services/IImageService";

import type { StoreLogo } from "../../domain/entities/vendor";

cloudinary.config({
  cloud_name: env.CLOUDINARY_CLOUD_NAME,

  api_key: env.CLOUDINARY_API_KEY,

  api_secret: env.CLOUDINARY_API_SECRET,
});

@injectable()
export class CloudinaryImageService implements IImageService {
  async upload(buffer: Buffer): Promise<StoreLogo> {
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "easybuy/vendor-logos",

          resource_type: "image",

          allowed_formats: ["jpg", "jpeg", "png", "webp"],

          unique_filename: true,

          overwrite: false,

          transformation: [
            {
              width: 500,
              height: 500,
              crop: "limit",
            },
          ],
        },

        (error, result) => {
          if (error || !result) {
            reject(error ?? new Error("Image upload failed"));

            return;
          }

          resolve({
            url: result.secure_url,

            publicId: result.public_id,
          });
        },
      );

      stream.end(buffer);
    });
  }

  async delete(publicId: string): Promise<void> {
    await cloudinary.uploader.destroy(publicId, {
      resource_type: "image",

      invalidate: true,
    });
  }
}
