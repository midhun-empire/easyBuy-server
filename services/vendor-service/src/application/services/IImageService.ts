import type { StoreLogo } from "../../domain/entities/vendor";

export interface IImageService {
  upload(buffer: Buffer): Promise<StoreLogo>;

  delete(publicId: string): Promise<void>;
}
