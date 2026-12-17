import {Readable} from 'stream';
import {cloudinary} from '../config/cloudinary.js';

export const uploadToCloudinary = (buffer, folder = 'cafe_spot_hn') => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            {
                folder,
                resource_type: 'image',
                transformation: [
                    {
                        width: 1200,
                        crop: 'limit',
                        quality: 'auto',
                        fetch_format: 'auto',
                    },
                ],
            },
            (error, result) => {
                if (error) {
                    return reject(error);
                }

                resolve(result);
            }
        );

        Readable.from(buffer).pipe(stream);
    });
};

export default uploadToCloudinary;