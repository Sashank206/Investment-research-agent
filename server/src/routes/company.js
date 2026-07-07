import express from "express";
import { analyzeCompany } from "../controllers/companyController.js";
import { validateCompanyAnalysis } from "../middleware/validator.js";

const router = express.Router();

router.post("/analyze", validateCompanyAnalysis, analyzeCompany);

export default router;
