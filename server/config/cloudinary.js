import { v2 as cloudinary } from 'cloudinary';
import multer from 'multer';

cloudinary.config({
    cloud_name : process.env.CLOUDINARY_CLOUD_NAME,
    api_key : process.env.CLOUDINARY_API_KEY,
    api_secret : process.env.CLOUDINARY_API_SECRET,
})

// Multer chỉ lưu file tạm trong RAM, không tự upload lên Cloudinary
const storage = multer.memoryStorage();

const upload = multer({
    storage,
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB / file
        files: 10,                 // Tối đa 10 ảnh / request
    },
    fileFilter: (req, file, cb) => {
        const allowedMimeTypes = [
            'image/jpeg',
            'image/jpg',
            'image/png',
            'image/webp',
        ];

        if (!allowedMimeTypes.includes(file.mimetype)) {
            return cb(
                new Error('Chỉ cho phép tải lên ảnh JPG, PNG hoặc WEBP')
            );
        }

        cb(null, true);
    },
});

export { cloudinary, upload };
export default { cloudinary, upload };
