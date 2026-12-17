import pool from '../config/db.js';

const cafeMenuItemModel = {
    async createManyMenuItems(cafeId, menuItems) {
        const client = await pool.connect();

        try{
            await client.query('begin');
            const names = menuItems.map((item) => item.item_name.trim().toLowerCase());
            const existing = await client.query(
                `select item_name from menu_items
                 where cafe_id = $1 and lower(trim(item_name)) = any($2::text[])`,
                [cafeId, names]
            );
            if (existing.rows.length > 0) {
                const err = new Error('Món đã tồn tại');
                err.errorCode = 'MENU_ITEM_ALREADY_EXISTS';
                err.details = existing.rows.map((row) => row.item_name);
                throw err;
            };

            const createdItems = [];

            for (const item of menuItems) {
                const result = await client.query(`insert into menu_items (cafe_id, category, item_name, price, image_url,is_available) values ($1, $2, $3, $4, $5, $6) returning id,cafe_id,category,item_name,price,image_url,is_available`, [cafeId, item.category, item.item_name.trim(), item.price, item.image_url, item.is_available ?? true]);
                createdItems.push(result.rows[0]);
            }
            await client.query('commit');
            return createdItems;
        } catch (error) {
            await client.query('rollback');
            if (error.code === '23505') {
                const err = new Error('Món đã tồn tại');
                err.errorCode = 'MENU_ITEM_ALREADY_EXISTS';
                throw err;
            }
            throw error;
        } finally {
            client.release();
        }
    },
};

export default cafeMenuItemModel;