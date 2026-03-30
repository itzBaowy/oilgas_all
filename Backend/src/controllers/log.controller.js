import { responseSuccess } from '../common/helpers/function.helper.js';
import { logService } from '../services/log.service.js';

export const logController = {
  async getLogs(req, res, next) {
    const result = await logService.getLogs(req);
    const response = responseSuccess(result, `Get logs successfully`);
    res.status(response.statusCode).json(response);
  },

  async getLogById(req, res, next) {
    const result = await logService.getLogById(req);
    const response = responseSuccess(result, `Get log detail successfully`);
    res.status(response.statusCode).json(response);
  },

  async deleteLog(req, res, next) {
    const result = await logService.deleteLog(req);
    const response = responseSuccess(result, `Delete log successfully`);
    res.status(response.statusCode).json(response);
  },

  async exportLogsPdf(req, res, next) {
    const pdfBuffer = await logService.exportLogsToPdf(req);
    const fileName = `api-logs-${Date.now()}.pdf`;

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
    res.status(200).send(pdfBuffer);
  },

  async exportLogsCsv(req, res, next) {
    const csvBuffer = await logService.exportLogsToCsv(req);
    const fileName = `api-logs-${Date.now()}.csv`;

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
    res.status(200).send(csvBuffer);
  },

};
