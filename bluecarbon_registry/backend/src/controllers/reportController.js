const Report = require('../models/Report');
const CarbonCredit = require('../models/CarbonCredit');
const Project = require('../models/Project');

function toCSV(rows) {
  if (!rows || rows.length === 0) return '';
  const headers = Object.keys(rows[0]);
  const escape = (v) => {
    if (v === null || v === undefined) return '';
    const s = String(v).replace(/"/g, '""');
    return /[",\n]/.test(s) ? `"${s}"` : s;
  };
  const lines = [headers.join(',')];
  for (const row of rows) {
    lines.push(headers.map((h) => escape(row[h])).join(','));
  }
  return lines.join('\n');
}

const exportCredits = async (req, res) => {
  try {
    const { project_id, status, format = 'csv' } = req.query;
    const filter = {};
    if (project_id) filter.project_id = project_id;
    if (status) filter.status = status;

    const credits = await CarbonCredit.find(filter)
      .select('credit_id amount status vintage_year credit_type methodology issued_at owner_id project_id blockchain');

    const rows = credits.map(c => ({
      credit_id: c.credit_id,
      amount: c.amount,
      status: c.status,
      vintage_year: c.vintage_year,
      credit_type: c.credit_type,
      methodology: c.methodology,
      issued_at: c.issued_at,
      owner_id: c.owner_id,
      project_id: c.project_id,
      tx_hash: c.blockchain?.transaction_hash,
      contract: c.blockchain?.contract_address,
      network: c.blockchain?.network
    }));

    if (format === 'csv') {
      const csv = toCSV(rows);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="credits.csv"');
      return res.send(csv);
    }

    if (format === 'pdf') {
      // Minimal PDF via jspdf or pdfkit would require deps; return JSON for now
      return res.json({ success: true, data: rows, note: 'PDF generation requires adding a PDF library' });
    }

    return res.json({ success: true, data: rows });
  } catch (e) {
    res.status(500).json({ success: false, message: 'Failed to export credits' });
  }
};

const exportProjects = async (req, res) => {
  try {
    const { format = 'csv', status } = req.query;
    const filter = {};
    if (status) filter.status = status;
    const projects = await Project.find(filter).select('name status ecosystem_type location country createdAt');
    const rows = projects.map(p => ({
      id: p._id,
      name: p.name,
      status: p.status,
      ecosystem_type: p.ecosystem_type,
      country: p.location?.country,
      city: p.location?.city,
      created_at: p.createdAt
    }));

    if (format === 'csv') {
      const csv = toCSV(rows);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="projects.csv"');
      return res.send(csv);
    }
    return res.json({ success: true, data: rows });
  } catch (e) {
    res.status(500).json({ success: false, message: 'Failed to export projects' });
  }
};

module.exports = { exportCredits, exportProjects };


