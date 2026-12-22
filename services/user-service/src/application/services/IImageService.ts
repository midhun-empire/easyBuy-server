import type {
    ProfileImage
} from "../../domain/entities/User";

export interface IImageService {

    upload(
        buffer: Buffer
    ): Promise<ProfileImage>;

    delete(
        publicId: string
    ): Promise<void>;
}