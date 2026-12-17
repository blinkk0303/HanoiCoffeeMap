import pool from '../config/db.js';

const cafeImageModel = {
    async createManyImages(cafeId, images, primaryIndex = -1) {
        const client = await pool.connect();
        try{
            await client.query('begin');
            const orderResult = await client.query(`select coalesce(max(display_order), -1) as max_order from cafe_images where cafe_id = $1`, [cafeId]);
            let displayOrder = orderResult.rows[0].max_order + 1;

            if(primaryIndex >= 0) {
                // Xử lý ảnh chính
                await client.query(`update cafe_images SET is_primary = false where cafe_id = $1`, [cafeId]);
            }

            const createdImages = [];

            for (let i = 0; i < images.length; i++) {
                const image = images[i];
                const result = await client.query(`insert into cafe_images(cafe_id,image_url,is_primary,display_order,cloudinary_public_id) values ($1,$2,$3,$4,$5) returning id,cafe_id,image_url,is_primary,display_order,cloudinary_public_id`, [cafeId, image.secure_url,i=== primaryIndex, displayOrder++,image.public_id]);
                createdImages.push(result.rows[0]);
            }
            await client.query('commit');
            return createdImages;
        }catch (error) {
            await client.query('rollback');
            throw error;
        }finally {
            client.release();
        }
    }
};

export default cafeImageModel;