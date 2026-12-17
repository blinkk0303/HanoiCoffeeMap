import cafeModel from '../models/cafes.js';
import cafeImageModel from '../models/cafeImage.js';
import cafeService from '../services/cafes.js'
import AppError from "../utils/Errors/AppError.js";
import catchAsync from "../utils/Errors/catchAsync.js";
import { cloudinary } from '../config/cloudinary.js';
import uploadToCloudinary from "../utils/uploadToCloudinary.js";
import cafeMenuItemModel from "../models/cafeMenuItem.js"


//GET
// ===============================================
export const getCafes = catchAsync(async (req, res) => {
        const { page, limit } = req.query;
        const result = await cafeModel.findAllCafes({ page, limit });
        res.json({
            success: true,
            message: 'Lấy danh sách quán các quán cafe thành công',
            ...result,
        })    
});


export const getCafeById = catchAsync(async (req, res,next) => {
        const { id } = req.params;  
        const result = await cafeModel.findCafeById(id,req.body);
        if(!result){
            return next(new AppError("Không tìm thấy quán cà phê",404))
        }
        return res.status(201).json({
            success: true,
            message: 'Quán cà phê bạn tìm đây',
            data: result
        })
});

// export const getCafeBySlug = catchAsync(async(req,res,nex) => {

// })

// ===============================================
//POST
export const createCafe = catchAsync(async (req,res) => {
         const { owner_id, name, slug, description, address, district, latitude, longitude, phone, website, open_time, close_time, price_min, price_max, wifi, has_parking } = req.body 

         const cafe = await cafeService.createSluCafe({
             owner_id, name, slug, description, address, district, latitude, longitude, phone, website, open_time, close_time, price_min, price_max, wifi, has_parking 
         })

         return res.status(201).json({
            success: true,
            message: `Thêm quán cafe thành công`,
            data: cafe
         })
});
// ===============================================
//PUT
export const updateCafe = catchAsync(async (req,res,next) =>{
        const { id } = req.params;
        const cafe = await cafeService.updateCafe(id, req.body);

        if(!cafe) {
            return next(new AppError("Không tìm thấy quán cafe",404))
        }
        return res.status(200).json({
            success: true,
            message: `Cập nhật thông tin quán "${cafe.name}" thành công`,
            data: cafe
        });
});
// ===============================================
//DELETE
export const deleteCafe = catchAsync(async (req,res) => {
        const {id} = req.params;
        const cafe = await cafeModel.deleteCafe(id);

        return res.status(200).json({
            success: true,
            message: "Xóa quán cafe thành công",
            data: cafe
        });
});
// ===============================================

export const createCafeMenuItems = catchAsync(async (req, res,next) => {
    const { cafeId } = req.params;
    const {items} = req.body;

    const cafe = await cafeModel.findCafeById(cafeId);
        if(!cafe){
        return next(new AppError("Không tìm thấy quán cà phê", 400));
        }

        if(!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({
            success: false,
            message: "Danh sách thực đơn không hợp lệ hoặc trống",
        })}

        for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (!item.item_name || typeof item.item_name !== "string" || !item.item_name.trim()) {
            return next(new AppError(`Món thứ ${i + 1}: Tên món không được để trống`, 400));
        }
        if (item.price === undefined || item.price === null || Number(item.price) < 0 || isNaN(Number(item.price))) {
            return next(new AppError(`Món "${item.item_name}": Giá tiền không hợp lệ`, 400));
        }
    }

    const createdItems = await cafeMenuItemModel.createManyMenuItems(cafeId, items);
    
    return res.status(201).json({
        success: true,
        message: "Thêm danh sách thực đơn thành công",
        data: createdItems
    });
});

export const uploadCafeImages = catchAsync(async (req, res) => {
    const { cafeId } = req.params;
    const files = req.files;

    if(!files || files.length === 0) {
        return res.status(400).json({
            success: false,
            message: "Vui lòng chọn ít nhất một hình ảnh",
        });
    }
    const primaryIndex = req.body.primaryIndex !== undefined ? Number(req.body.primaryIndex) : -1;
    if(
        !Number.isInteger(primaryIndex) ||
        primaryIndex < -1 ||
        primaryIndex >= files.length
    ){
        return res.status(400).json({
            success: false,
            message: "Vị trí ảnh đại diện không hợp lệ",
        })
    };

    let uploadedImages = [];
    try{
        //upload cac file len Cloudinary
        const uploadResult = await Promise.allSettled(files.map(file => uploadToCloudinary(file.buffer)));

        //lay cac anh da upload thanh cong
        uploadedImages = uploadResult.filter(result => result.status === 'fulfilled').map(result => result.value);
        //neu co it nhat mot file upload that bai thi xoa cac file da upload thanh cong
        const hasUploadError = uploadResult.some(result => result.status === 'rejected');
        if(hasUploadError){
            throw new Error("Có lỗi xảy ra trong quá trình upload hình ảnh lên Cloudinary.");
        }
        

        //luu thong tin anh vao database
        const images = await cafeImageModel.createManyImages(cafeId, uploadedImages, primaryIndex);
        return res.status(201).json({
            success: true,
            message: "Upload hình ảnh thành công",
            data: images
        });
    }catch (error) {
        console.log(error);
        //xoa cac file da upload thanh cong neu co loi
        await Promise.allSettled(uploadedImages.map(image => cloudinary.uploader.destroy(image.public_id)));
        throw error;
    }
})


export default { getCafes, getCafeById,createCafe,updateCafe, deleteCafe,createCafeMenuItems,uploadCafeImages }
