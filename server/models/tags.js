import pool from '../config/db.js';

const TagModel = {
    async findAllTags() {
        const result = await pool.query(`select * from tags order by name asc`);
        return result.rows;
    },

    async createTag({ name, slug, icon }) {
        const result = await pool.query(
            `insert into tags (name, slug, icon) values ($1, $2, $3) returning *`,
            [name, slug, icon]
        );
        return result.rows[0];
    },

    async deleteTag(id) {
        const result = await pool.query(
            `delete from tags where id = $1 returning *`,
            [id]
        );
        return result.rows[0];
    },

    async assignTagsToCafe(cafeId, tagIds) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // 1. Xóa toàn bộ tags cũ của quán cafe này
      await client.query(
        `DELETE FROM cafe_tags WHERE cafe_id = $1`,
        [cafeId]
      );

      // 2. Loại bỏ ID trùng lặp và thêm lại các tags mới (nếu mảng không rỗng)
      const uniqueTagIds = [...new Set(tagIds)];
      if (uniqueTagIds.length > 0) {
        await client.query(
          `INSERT INTO cafe_tags (cafe_id, tag_id)
           SELECT $1, unnest($2::uuid[])`, 
          [cafeId, uniqueTagIds]
        );
      }

      // 3. Lấy lại danh sách tags đầy đủ (dạng CafeTag[]) để trả về cho Frontend
      const result = await client.query(
        `SELECT t.*
         FROM tags t
         INNER JOIN cafe_tags ct ON t.id = ct.tag_id
         WHERE ct.cafe_id = $1`,
        [cafeId]
      );

      await client.query('COMMIT');
      return result.rows;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  },
}

export default TagModel;