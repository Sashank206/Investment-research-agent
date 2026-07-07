/**
 * Request Validation Middleware
 */

export const validateCompanyAnalysis = (req, res, next) => {
  const { company } = req.body;

  if (!company || typeof company !== "string" || company.trim() === "") {
    const error = new Error("Validation Error: 'company' field is required and must be a non-empty string.");
    error.status = 400;
    return next(error);
  }

  req.body.company = company.trim();
  next();
};

export const validateReportId = (req, res, next) => {
  const { id } = req.params;

  if (!id || isNaN(Number(id))) {
    const error = new Error("Validation Error: 'id' parameter must be a valid number.");
    error.status = 400;
    return next(error);
  }

  next();
};
