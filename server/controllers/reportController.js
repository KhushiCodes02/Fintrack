const reportService = require('../services/reportService');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');

exports.getMonthlyReport = async (req, res, next) => {
  try {
    const now = new Date();
    const month = parseInt(req.query.month) || now.getMonth() + 1;
    const year = parseInt(req.query.year) || now.getFullYear();

    const report = await reportService.generateMonthlyReport(req.userId, year, month);
    ApiResponse.success('Monthly report generated', report).send(res);
  } catch (error) {
    next(error);
  }
};

exports.exportPDF = async (req, res, next) => {
  try {
    const now = new Date();
    const month = parseInt(req.query.month) || now.getMonth() + 1;
    const year = parseInt(req.query.year) || now.getFullYear();

    const pdfBuffer = await reportService.generatePDF(req.userId, year, month);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=fintrack-report-${month}-${year}.pdf`);
    res.setHeader('Content-Length', pdfBuffer.length);
    res.send(pdfBuffer);
  } catch (error) {
    next(error);
  }
};

exports.exportCSV = async (req, res, next) => {
  try {
    const { startDate, endDate, type } = req.query;

    const csv = await reportService.generateCSV(req.userId, startDate, endDate, type);

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=fintrack-transactions.csv`);
    res.send(csv);
  } catch (error) {
    if (error.message.includes('No transactions found')) {
      throw ApiError.notFound(error.message);
    }
    next(error);
  }
};
