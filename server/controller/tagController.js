import tagModel from '../models/tags.js';
import tagService from '../services/tags.js';
import catchAsync from '../utils/Errors/catchAsync.js';

export const getAllTags = catchAsync(async (req, res) => {
    const tags = await tagModel.findAllTags();
    res.status(201).json({
        success: true,
        message: 'Lấy danh sách tag thành công',
        data: tags
    });
});

export const deleteTag = catchAsync(async (req, res) => {
    const { id } = req.params;
    const deletedTag = await tagModel.deleteTag(id);
    res.status(200).json({
        success: true,
        message: 'Xóa tag thành công',
        data: deletedTag
    });
});

export const createTag = catchAsync(async (req, res) => {
    const { name,slug,icon } = req.body;
    const newTag = await tagService.createSlugTag({ name,slug,icon });
    res.status(201).json({
        success: true,
        message: 'Tạo tag thành công',
        data: newTag
    });
});


export const assignTagsToCafe = catchAsync(async(req,res) => {
    const {cafeId} = req.params;
    const {tagIds} = req.body;

    if(!Array.isArray(tagIds)){
        return res.status(400).json({
            success: false,
            message: "tagIds phải là một mảng các ID"
        })
    }
    const updatedTags = await tagModel.assignTagsToCafe(cafeId,tagIds);
    res.status(200).json({
        success: true,
        message: 'Cập nhật tags cho quán cafe thành công',
        data: updatedTags,
    })
})