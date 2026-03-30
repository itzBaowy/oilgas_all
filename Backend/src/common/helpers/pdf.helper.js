import PDFDocument from 'pdfkit';
import { formatVietnamDateTime } from './function.helper.js';

const TABLE_COLUMNS = [
  { key: 'no', label: '#', width: 35 },
  { key: 'createdAt', label: 'Time', width: 80 },
  { key: 'method', label: 'Method', width: 42 },
  { key: 'path', label: 'Path', width: 135 },
  { key: 'statusCode', label: 'Status', width: 40 },
  { key: 'userEmail', label: 'User', width: 80 },
  { key: 'ipAddress', label: 'IP', width: 55 },
  { key: 'responseTime', label: 'RT', width: 30 },
];

const AUDIT_TABLE_COLUMNS = [
  { key: 'no', label: '#', width: 30 },
  { key: 'createdAt', label: 'Time', width: 80 },
  { key: 'userName', label: 'User', width: 72 },
  { key: 'userEmail', label: 'Email', width: 85 },
  { key: 'action', label: 'Action', width: 65 },
  { key: 'entityType', label: 'Entity', width: 55 },
  { key: 'entityName', label: 'Entity Name', width: 95 },
  { key: 'roleName', label: 'Role', width: 55 },
  { key: 'ipAddress', label: 'IP', width: 55 },
];

const EQUIPMENT_MAINTENANCE_COLUMNS = [
  { key: 'no', label: '#', width: 30 },
  { key: 'date', label: 'Date', width: 70 },
  { key: 'equipmentId', label: 'Equipment ID', width: 75 },
  { key: 'equipmentName', label: 'Equipment', width: 95 },
  { key: 'type', label: 'Type', width: 70 },
  { key: 'status', label: 'Status', width: 65 },
  { key: 'cost', label: 'Cost (USD)', width: 65 },
  { key: 'performedBy', label: 'Performed By', width: 80 },
];

const INSTRUMENT_MAINTENANCE_COLUMNS = [
  { key: 'no', label: '#', width: 24 },
  { key: 'date', label: 'Date', width: 64 },
  { key: 'instrumentId', label: 'Instrument ID', width: 74 },
  { key: 'instrumentName', label: 'Instrument', width: 82 },
  { key: 'equipmentName', label: 'Equipment', width: 74 },
  { key: 'type', label: 'Type', width: 62 },
  { key: 'status', label: 'Status', width: 52 },
  { key: 'cost', label: 'Cost', width: 52 },
  { key: 'performedBy', label: 'By', width: 48 },
];

const ROW_HEIGHT = 20;

const truncateText = (value, maxLength) => {
  const text = String(value ?? 'N/A');
  if (text.length <= maxLength) return text;
  return `${text.slice(0, Math.max(0, maxLength - 3))}...`;
};

const sanitizeCellText = (value) => String(value ?? 'N/A').replace(/[\r\n\t]+/g, ' ').replace(/\s{2,}/g, ' ').trim();

const mapLogToRow = (log, index) => ({
  no: index + 1,
  createdAt: formatVietnamDateTime(log.createdAt),
  method: truncateText(sanitizeCellText(log.method || 'N/A'), 8),
  path: truncateText(sanitizeCellText(log.path || 'N/A'), 42),
  statusCode: log.statusCode ?? 'N/A',
  userEmail: truncateText(sanitizeCellText(log.userEmail || 'Anonymous'), 20),
  ipAddress: truncateText(sanitizeCellText(log.ipAddress || 'N/A'), 15),
  responseTime: `${log.responseTime ?? 'N/A'}`,
});

const mapAuditLogToRow = (log, index) => ({
  no: index + 1,
  createdAt: formatVietnamDateTime(log.createdAt),
  userName: truncateText(sanitizeCellText(log.userName || 'Unknown'), 16),
  userEmail: truncateText(sanitizeCellText(log.userEmail || 'N/A'), 18),
  action: truncateText(sanitizeCellText(log.action || 'N/A'), 14),
  entityType: truncateText(sanitizeCellText(log.entityType || 'N/A'), 12),
  entityName: truncateText(sanitizeCellText(log.entityName || 'N/A'), 20),
  roleName: truncateText(sanitizeCellText(log.roleName || 'N/A'), 12),
  ipAddress: truncateText(sanitizeCellText(log.ipAddress || 'N/A'), 15),
});

const formatDateCell = (value) => {
  if (!value) return 'N/A';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return 'N/A';
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${mm}/${dd}/${yyyy}`;
};

const formatCostCell = (value) => {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '-';
  return Number(value).toFixed(2);
};

const mapEquipmentMaintenanceToRow = (record, index) => ({
  no: index + 1,
  date: formatDateCell(record.date),
  equipmentId: truncateText(sanitizeCellText(record?.equipment?.equipmentId || 'N/A'), 16),
  equipmentName: truncateText(sanitizeCellText(record?.equipment?.name || 'N/A'), 22),
  type: truncateText(sanitizeCellText(record.type || 'N/A'), 14),
  status: truncateText(sanitizeCellText(record.status || 'N/A'), 14),
  cost: formatCostCell(record.cost),
  performedBy: truncateText(sanitizeCellText(record.performedBy || 'N/A'), 20),
});

const mapInstrumentMaintenanceToRow = (record, index) => ({
  no: index + 1,
  date: formatDateCell(record.date),
  instrumentId: truncateText(sanitizeCellText(record?.instrument?.instrumentId || 'N/A'), 14),
  instrumentName: truncateText(sanitizeCellText(record?.instrument?.name || 'N/A'), 18),
  equipmentName: truncateText(sanitizeCellText(record?.equipment?.name || 'N/A'), 18),
  type: truncateText(sanitizeCellText(record.type || 'N/A'), 12),
  status: truncateText(sanitizeCellText(record.status || 'N/A'), 12),
  cost: formatCostCell(record.cost),
  performedBy: truncateText(sanitizeCellText(record.performedBy || 'N/A'), 10),
});

const drawTableHeader = (doc, startX, y, columns) => {
  const tableWidth = columns.reduce((sum, col) => sum + col.width, 0);
  doc.save();
  doc.rect(startX, y, tableWidth, ROW_HEIGHT).fill('#f2f4f7');
  doc.restore();

  doc.fontSize(8).fillColor('#111827').font('Helvetica-Bold');
  let x = startX;
  columns.forEach((col) => {
    doc.rect(x, y, col.width, ROW_HEIGHT).stroke('#d1d5db');
    doc.text(col.label, x + 4, y + 6, {
      width: col.width - 8,
      align: 'left',
      lineBreak: false,
    });
    x += col.width;
  });

  doc.font('Helvetica').fillColor('#000000');
};

const drawTableRow = (doc, startX, y, rowData, isEvenRow, columns) => {
  const tableWidth = columns.reduce((sum, col) => sum + col.width, 0);

  if (isEvenRow) {
    doc.save();
    doc.rect(startX, y, tableWidth, ROW_HEIGHT).fill('#fafafa');
    doc.restore();
  }

  doc.fontSize(8).fillColor('#111827').font('Helvetica');
  let x = startX;
  columns.forEach((col) => {
    const value = rowData[col.key] ?? 'N/A';
    doc.rect(x, y, col.width, ROW_HEIGHT).stroke('#e5e7eb');
    doc.text(sanitizeCellText(value), x + 4, y + 6, {
      width: col.width - 8,
      height: ROW_HEIGHT - 8,
      align: 'left',
      ellipsis: true,
    });
    x += col.width;
  });
};

export const generateApiLogsPdfBuffer = async (logs = []) => {
  const doc = new PDFDocument({ margin: 40, size: 'A4' });
  const chunks = [];

  doc.on('data', (chunk) => chunks.push(chunk));

  doc.fontSize(18).text('API Logs Export', { align: 'left' });
  doc.moveDown(0.3);
  doc.fontSize(10).fillColor('#555').text(`Generated at (VN): ${formatVietnamDateTime(new Date())}`);
  doc.text(`Total logs: ${logs.length}`);
  doc.moveDown(0.8);
  doc.fillColor('#000');

  if (logs.length === 0) {
    doc.fontSize(10).text('No logs found for current filters.');
  } else {
    const startX = doc.page.margins.left;
    const bottomLimit = doc.page.height - doc.page.margins.bottom;
    let currentY = doc.y;

    drawTableHeader(doc, startX, currentY, TABLE_COLUMNS);
    currentY += ROW_HEIGHT;

    logs.forEach((log, index) => {
      if (currentY + ROW_HEIGHT > bottomLimit) {
        doc.addPage();
        currentY = doc.page.margins.top;
        drawTableHeader(doc, startX, currentY, TABLE_COLUMNS);
        currentY += ROW_HEIGHT;
      }

      const rowData = mapLogToRow(log, index);
      drawTableRow(doc, startX, currentY, rowData, index % 2 === 1, TABLE_COLUMNS);
      currentY += ROW_HEIGHT;
    });

    doc.y = currentY;
  }

  const pdfBuffer = await new Promise((resolve, reject) => {
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
    doc.end();
  });

  return pdfBuffer;
};

export const generateAuditLogsPdfBuffer = async (logs = []) => {
  const doc = new PDFDocument({ margin: 40, size: 'A4' });
  const chunks = [];

  doc.on('data', (chunk) => chunks.push(chunk));

  doc.fontSize(18).text('Audit Logs Export', { align: 'left' });
  doc.moveDown(0.3);
  doc.fontSize(10).fillColor('#555').text(`Generated at (VN): ${formatVietnamDateTime(new Date())}`);
  doc.text(`Total logs: ${logs.length}`);
  doc.moveDown(0.8);
  doc.fillColor('#000');

  if (logs.length === 0) {
    doc.fontSize(10).text('No audit logs found for current filters.');
  } else {
    const startX = doc.page.margins.left;
    const bottomLimit = doc.page.height - doc.page.margins.bottom;
    let currentY = doc.y;

    drawTableHeader(doc, startX, currentY, AUDIT_TABLE_COLUMNS);
    currentY += ROW_HEIGHT;

    logs.forEach((log, index) => {
      if (currentY + ROW_HEIGHT > bottomLimit) {
        doc.addPage();
        currentY = doc.page.margins.top;
        drawTableHeader(doc, startX, currentY, AUDIT_TABLE_COLUMNS);
        currentY += ROW_HEIGHT;
      }

      const rowData = mapAuditLogToRow(log, index);
      drawTableRow(doc, startX, currentY, rowData, index % 2 === 1, AUDIT_TABLE_COLUMNS);
      currentY += ROW_HEIGHT;
    });

    doc.y = currentY;
  }

  const pdfBuffer = await new Promise((resolve, reject) => {
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
    doc.end();
  });

  return pdfBuffer;
};

export const generateEquipmentMaintenancePdfBuffer = async (records = []) => {
  const doc = new PDFDocument({ margin: 40, size: 'A4' });
  const chunks = [];

  doc.on('data', (chunk) => chunks.push(chunk));

  doc.fontSize(18).text('Equipment Maintenance History', { align: 'left' });
  doc.moveDown(0.3);
  doc.fontSize(10).fillColor('#555').text(`Generated at (VN): ${formatVietnamDateTime(new Date())}`);
  doc.text(`Total records: ${records.length}`);
  doc.moveDown(0.8);
  doc.fillColor('#000');

  if (records.length === 0) {
    doc.fontSize(10).text('No maintenance records found for current filters.');
  } else {
    const startX = doc.page.margins.left;
    const bottomLimit = doc.page.height - doc.page.margins.bottom;
    let currentY = doc.y;

    drawTableHeader(doc, startX, currentY, EQUIPMENT_MAINTENANCE_COLUMNS);
    currentY += ROW_HEIGHT;

    records.forEach((record, index) => {
      if (currentY + ROW_HEIGHT > bottomLimit) {
        doc.addPage();
        currentY = doc.page.margins.top;
        drawTableHeader(doc, startX, currentY, EQUIPMENT_MAINTENANCE_COLUMNS);
        currentY += ROW_HEIGHT;
      }

      const rowData = mapEquipmentMaintenanceToRow(record, index);
      drawTableRow(doc, startX, currentY, rowData, index % 2 === 1, EQUIPMENT_MAINTENANCE_COLUMNS);
      currentY += ROW_HEIGHT;
    });
  }

  const pdfBuffer = await new Promise((resolve, reject) => {
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
    doc.end();
  });

  return pdfBuffer;
};

export const generateInstrumentMaintenancePdfBuffer = async (records = []) => {
  const doc = new PDFDocument({ margin: 40, size: 'A4' });
  const chunks = [];

  doc.on('data', (chunk) => chunks.push(chunk));

  doc.fontSize(18).text('Instrument Maintenance History', { align: 'left' });
  doc.moveDown(0.3);
  doc.fontSize(10).fillColor('#555').text(`Generated at (VN): ${formatVietnamDateTime(new Date())}`);
  doc.text(`Total records: ${records.length}`);
  doc.moveDown(0.8);
  doc.fillColor('#000');

  if (records.length === 0) {
    doc.fontSize(10).text('No maintenance records found for current filters.');
  } else {
    const startX = doc.page.margins.left;
    const bottomLimit = doc.page.height - doc.page.margins.bottom;
    let currentY = doc.y;

    drawTableHeader(doc, startX, currentY, INSTRUMENT_MAINTENANCE_COLUMNS);
    currentY += ROW_HEIGHT;

    records.forEach((record, index) => {
      if (currentY + ROW_HEIGHT > bottomLimit) {
        doc.addPage();
        currentY = doc.page.margins.top;
        drawTableHeader(doc, startX, currentY, INSTRUMENT_MAINTENANCE_COLUMNS);
        currentY += ROW_HEIGHT;
      }

      const rowData = mapInstrumentMaintenanceToRow(record, index);
      drawTableRow(doc, startX, currentY, rowData, index % 2 === 1, INSTRUMENT_MAINTENANCE_COLUMNS);
      currentY += ROW_HEIGHT;
    });
  }

  const pdfBuffer = await new Promise((resolve, reject) => {
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
    doc.end();
  });

  return pdfBuffer;
};
