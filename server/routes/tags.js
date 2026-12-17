import express from "express";

import {getAllTags, deleteTag,createTag,assignTagsToCafe} from "../controller/tagController.js";
import authenticate from "../middleware/authenticate.js";
import requireRole from "../middleware/requireRole.js";
const adminOnly = [authenticate, requireRole("ADMIN")];
const router = express.Router();


//public 
router.get("/",getAllTags);

//admin
router.post("/create", ...adminOnly, createTag);
router.put("/:cafeId",...adminOnly,assignTagsToCafe)
// router.patch("/update", ...adminOnly, updateTag);
router.delete("/:id", ...adminOnly, deleteTag);

export default router;