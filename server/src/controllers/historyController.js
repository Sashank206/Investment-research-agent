import * as historyService from "../services/historyService.js";

/**
 * GET /api/history
 */
export const getHistory = async (req, res, next) => {
  try {
    const history = await historyService.fetchHistory();
    return res.status(200).json({
      success: true,
      data: history
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/report/:id
 */
export const getReportById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const report = await historyService.fetchReportById(id);
    
    if (!report) {
      const error = new Error(`Report not found for ID: ${id}`);
      error.status = 404;
      return next(error);
    }

    return res.status(200).json({
      success: true,
      data: report
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/history/:id
 */
export const deleteReport = async (req, res, next) => {
  try {
    const { id } = req.params;
    const deleted = await historyService.removeReportById(id);
    
    if (!deleted) {
      const error = new Error(`Report not found for ID: ${id} or already deleted.`);
      error.status = 404;
      return next(error);
    }

    return res.status(200).json({
      success: true,
      message: "Report successfully deleted from history."
    });
  } catch (error) {
    next(error);
  }
};
