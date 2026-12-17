import generateSlug from "../utils/slug.js";
import tagModel from "../models/tags.js";


const tagService = {
    async createSlugTag(data) {
        const slug = generateSlug(data.name);
        if(!slug){
            throw new Error("Không thể tạo slug từ tên tag");
        }
        return tagModel.createTag({ ...data, slug });
    }
};

export default tagService;

