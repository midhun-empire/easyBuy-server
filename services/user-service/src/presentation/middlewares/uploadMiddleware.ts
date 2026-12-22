import multer from "multer";

import { AppError } from "../../domain/errors/AppError";

const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp"
];

export const uploadProfileImage = multer({

    storage: multer.memoryStorage(),

    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1,
        fields: 0,
        parts: 2
    },

    fileFilter: (_req, file, callback) => {

        if (!allowedTypes.includes(file.mimetype)) {

            return callback(
                new AppError(
                    "Only JPG, PNG and WebP images are allowed",
                    "INVALID_FILE_TYPE",
                    400
                )
            );
        }

        callback(null, true);
    }

}).single("image");