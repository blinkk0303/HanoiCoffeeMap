import express from "express";


import { getCafes, getCafeById ,createCafe , updateCafe, deleteCafe,createCafeMenuItems,uploadCafeImages } from "../controller/cafeController.js";
import { validateCreateCafe,validateUpdateCafe,validateCreateMenuItems } from "../middleware/cafeValidator.js";
import authenticate from "../middleware/authenticate.js";
import requireRole from "../middleware/requireRole.js";
import {upload} from "../config/cloudinary.js"

const router = express.Router();
const adminOnly = [authenticate, requireRole("ADMIN")];

// Public
router.get("/",getCafes); 
router.get("/:id",getCafeById);

// Admin
router.post("/create",validateCreateCafe, ...adminOnly, createCafe);
router.post("/:cafeId/images", ...adminOnly,upload.array('images',10), uploadCafeImages);
router.post("/:cafeId/menu-items", ...adminOnly,validateCreateMenuItems,createCafeMenuItems);
router.put('/:id',validateUpdateCafe, ...adminOnly, updateCafe);
router.delete('/:id', ...adminOnly, deleteCafe);
// router.patch('/:id/approve', ...adminOnly, cafeController.approveCafe);

export default router;