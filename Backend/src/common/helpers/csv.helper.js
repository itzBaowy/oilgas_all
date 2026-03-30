import { formatVietnamDateTime } from './function.helper.js';

const CSV_COLUMNS = [
  { key: 'no', label: '#' },
  { key: 'createdAt', label: 'Time' },
  { key: 'method', label: 'Method' },
  { key: 'path', label: 'Path' },
  { key: 'statusCode', label: 'Status' },
  { key: 'userEmail', label: 'User' },
  { key: 'ipAddress', label: 'IP' },
  { key: 'responseTime', label: 'RT(ms)' },
];

const AUDIT_CSV_COLUMNS = [
  { key: 'no', label: '#' },
  { key: 'createdAt', label: 'Time' },
  { key: 'userName', label: 'User Name' },
  { key: 'userEmail', label: 'User Email' },
  { key: 'action', label: 'Action' },
  { key: 'description', label: 'Description' },
  { key: 'entityType', label: 'Entity Type' },
  { key: 'entityName', label: 'Entity Name' },
  { key: 'roleName', label: 'Role' },
  { key: 'ipAddress', label: 'IP Address' },
];

const EQUIPMENT_MAINTENANCE_CSV_COLUMNS = [
  { key: 'no', label: '#' },
  { key: 'date', label: 'Date' },
  { key: 'equipmentId', label: 'Equipment ID' },
  { key: 'equipmentName', label: 'Equipment' },
  { key: 'type', label: 'Type' },
  { key: 'status', label: 'Status' },
  { key: 'cost', label: 'Cost (USD)' },
  { key: 'performedBy', label: 'Performed By' },
  { key: 'description', label: 'Description' },
];

const INSTRUMENT_MAINTENANCE_CSV_COLUMNS = [
  { key: 'no', label: '#' },
  { key: 'date', label: 'Date' },
  { key: 'instrumentId', label: 'Instrument ID' },
  { key: 'instrumentName', label: 'Instrument' },
  { key: 'equipmentName', label: 'Equipment' },
  { key: 'type', label: 'Type' },
  { key: 'status', label: 'Status' },
  { key: 'cost', label: 'Cost (USD)' },
  { key: 'performedBy', label: 'Performed By' },
  { key: 'description', label: 'Description' },
];

const sanitizeCsvValue = (value) => {
  const normalized = String(value ?? '').replace(/\r\n|\n|\r/g, ' ').trim();
  const escaped = normalized.replace(/"/g, '""');

  if (/[",]/.test(escaped)) {
    return `"${escaped}"`;
  }

  return escaped;
};

const mapLogToCsvRow = (log, index) => ({
  no: index + 1,
  createdAt: formatVietnamDateTime(log.createdAt),
  method: log.method || '',
  path: log.path || '',
  statusCode: log.statusCode ?? '',
  userEmail: log.userEmail || 'Anonymous',
  ipAddress: log.ipAddress || '',
  responseTime: log.responseTime ?? '',
});

const mapAuditLogToCsvRow = (log, index) => ({
  no: index + 1,
  createdAt: formatVietnamDateTime(log.createdAt),
  userName: log.userName || 'Unknown',
  userEmail: log.userEmail || 'N/A',
  action: log.action || '',
  description: log.description || '',
  entityType: log.entityType || '',
  entityName: log.entityName || '',
  roleName: log.roleName || '',
  ipAddress: log.ipAddress || '',
});

const formatDateCell = (value) => {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${mm}/${dd}/${yyyy}`;
};

const formatCostCell = (value) => {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '';
  return Number(value).toFixed(2);
};

const mapEquipmentMaintenanceToCsvRow = (record, index) => ({
  no: index + 1,
  date: formatDateCell(record.date),
  equipmentId: record?.equipment?.equipmentId || '',
  equipmentName: record?.equipment?.name || '',
  type: record.type || '',
  status: record.status || '',
  cost: formatCostCell(record.cost),
  performedBy: record.performedBy || '',
  description: record.description || '',
});

const mapInstrumentMaintenanceToCsvRow = (record, index) => ({
  no: index + 1,
  date: formatDateCell(record.date),
  instrumentId: record?.instrument?.instrumentId || '',
  instrumentName: record?.instrument?.name || '',
  equipmentName: record?.equipment?.name || '',
  type: record.type || '',
  status: record.status || '',
  cost: formatCostCell(record.cost),
  performedBy: record.performedBy || '',
  description: record.description || '',
});

export const generateApiLogsCsvBuffer = (logs = []) => {
  const headerRow = CSV_COLUMNS.map((column) => sanitizeCsvValue(column.label)).join(',');

  const dataRows = logs.map((log, index) => {
    const row = mapLogToCsvRow(log, index);
    return CSV_COLUMNS.map((column) => sanitizeCsvValue(row[column.key])).join(',');
  });

  const csvContent = [headerRow, ...dataRows].join('\r\n');

  // UTF-8 BOM for Excel compatibility.
  return Buffer.from(`\uFEFF${csvContent}`, 'utf8');
};

export const generateAuditLogsCsvBuffer = (logs = []) => {
  const headerRow = AUDIT_CSV_COLUMNS.map((column) => sanitizeCsvValue(column.label)).join(',');

  const dataRows = logs.map((log, index) => {
    const row = mapAuditLogToCsvRow(log, index);
    return AUDIT_CSV_COLUMNS.map((column) => sanitizeCsvValue(row[column.key])).join(',');
  });

  const csvContent = [headerRow, ...dataRows].join('\r\n');

  return Buffer.from(`\uFEFF${csvContent}`, 'utf8');
};

export const generateEquipmentMaintenanceCsvBuffer = (records = []) => {
  const headerRow = EQUIPMENT_MAINTENANCE_CSV_COLUMNS.map((column) => sanitizeCsvValue(column.label)).join(',');

  const dataRows = records.map((record, index) => {
    const row = mapEquipmentMaintenanceToCsvRow(record, index);
    return EQUIPMENT_MAINTENANCE_CSV_COLUMNS.map((column) => sanitizeCsvValue(row[column.key])).join(',');
  });

  const csvContent = [headerRow, ...dataRows].join('\r\n');
  return Buffer.from(`\uFEFF${csvContent}`, 'utf8');
};

export const generateInstrumentMaintenanceCsvBuffer = (records = []) => {
  const headerRow = INSTRUMENT_MAINTENANCE_CSV_COLUMNS.map((column) => sanitizeCsvValue(column.label)).join(',');

  const dataRows = records.map((record, index) => {
    const row = mapInstrumentMaintenanceToCsvRow(record, index);
    return INSTRUMENT_MAINTENANCE_CSV_COLUMNS.map((column) => sanitizeCsvValue(row[column.key])).join(',');
  });

  const csvContent = [headerRow, ...dataRows].join('\r\n');
  return Buffer.from(`\uFEFF${csvContent}`, 'utf8');
};
