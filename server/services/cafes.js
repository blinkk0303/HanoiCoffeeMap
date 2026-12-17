import CafeModel from "../models/cafes.js"
import UserModel from "../models/users.js";
import generateSlug from "../utils/slug.js";


const cafeService = {
    // tao quan - service gan slug truoc khi goi model 
    async createSluCafe(data){
        await cafeService.validateOwner(data.owner_id);
        await cafeService.validatePriceRange(
            data.price_min,data.price_max
        )
        const slug = await cafeService.generateUniqueSlug(data.name)
        return CafeModel.createCafe({...data,slug})
    },

        //tao slug tu ten cua quan cafe
    async generateUniqueSlug(name,excludeId = null) {
        const baseSlug = generateSlug(name)
        //truong hop generateSlug tra ve chuoi rong 
        if(!baseSlug){
            throw new Error("Không thể tạo slug từ tên quán");
        }
        let slug = baseSlug
        let counter = 2

        while (await CafeModel.slugExists(slug,excludeId)){
            slug = `${baseSlug}-${counter}`
            counter++
        }
        return slug;
    },

    //cap nhat quan - neu ten thay doi thi gen ra slug moi 
    async updateCafe(id, fields){
        if(fields.name) {
            fields.slug = await cafeService.generateUniqueSlug(fields.name, id)
        }

        return CafeModel.updateCafe(id, fields)
    },

    // check gia tien min va max
    async validatePriceRange(price_min, price_max){
        if(price_min != null && price_max != null && price_min > price_max){
            throw new Error("Giá tối thiểu không được lớn hơn giá tối đa")
        }
    },

    //check owner_id co ton tai khong ?
    async validateOwner(owner_id){
        const owner = UserModel.findOwnerById(owner_id);
        if(!owner){
            throw new Error("Người dùng được chọn không tồn tại hoặc không có quyền OWNER")
        }
        return owner;
    }

}

export default cafeService;