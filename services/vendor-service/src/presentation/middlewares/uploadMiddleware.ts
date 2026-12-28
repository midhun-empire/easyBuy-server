import multer from "multer";

import { AppError } from "../../domain/errors/AppError";

const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: 5 * 1024 * 1024,

    files: 1,

    fields: 0,

    parts: 2,
  },

  fileFilter: (_req, file, callback) => {
    if (!allowedTypes.includes(file.mimetype)) {
      callback(
        new AppError(
          "Only JPEG, PNG and WebP images are allowed",

          "INVALID_FILE_TYPE",

          400,
        ),
      );

      return;
    }

    callback(null, true);
  },
});

export const uploadStoreLogo = upload.single("logo");
