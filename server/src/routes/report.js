import express from "express";
import { getReportById } from "../controllers/historyController.js";
import { validateReportId } from "../middleware/validator.js";

const router = express.Router();

router.get("/:id", validateReportId, getReportById);

export default router;
