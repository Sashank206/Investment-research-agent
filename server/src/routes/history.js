import express from "express";
import { getHistory, deleteReport } from "../controllers/historyController.js";
import { validateReportId } from "../middleware/validator.js";

const router = express.Router();

router.get("/", getHistory);
router.delete("/:id", validateReportId, deleteReport);

export default router;
