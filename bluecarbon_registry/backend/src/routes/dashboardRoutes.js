const express = require('express');
const { query } = require('express-validator');
const {
  getDashboardStats,
  getProjectAnalytics,
  getMRVAnalytics,
  getVerificationAnalytics,
  getCarbonCreditsAnalytics,
  getRecentActivity,
  getSystemHealth
} = require('../controllers/dashboardController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validationMiddleware');
const { db } = require('../config/database');

const router = express.Router();

// Validation rules
const dateRangeValidation = [
  query('start_date').optional().isISO8601().withMessage('Valid start date is required'),
  query('end_date').optional().isISO8601().withMessage('Valid end date is required')
];

// Routes
router.get('/stats', authenticateToken, getDashboardStats);
router.get('/projects/analytics', authenticateToken, dateRangeValidation, validateRequest, getProjectAnalytics);
router.get('/mrv/analytics', authenticateToken, dateRangeValidation, validateRequest, getMRVAnalytics);
router.get('/verification/analytics', authenticateToken, dateRangeValidation, validateRequest, getVerificationAnalytics);
router.get('/carbon-credits/analytics', authenticateToken, dateRangeValidation, validateRequest, getCarbonCreditsAnalytics);
router.get('/recent-activity', authenticateToken, getRecentActivity);
router.get('/system-health', authenticateToken, getSystemHealth);

// DB health
router.get('/health/db', async (req, res) => {
  try {
    await db.raw('select 1');
    const users = await db('users').count({ count: '*' }).first().catch(() => ({ count: 0 }));
    const reports = await db('reports').count({ count: '*' }).first().catch(() => ({ count: 0 }));
    res.json({ ok: true, users: Number(users?.count || 0), reports: Number(reports?.count || 0) });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

// Cards metrics
router.get('/stats/cards', async (req, res) => {
  try {
    const [projects, credits, pendingVerifications, txs] = await Promise.all([
      db('projects').count({ count: '*' }).first().catch(() => ({ count: 0 })),
      db('carbon_credits').sum({ sum: 'amount' }).first().catch(() => ({ sum: 0 })),
      db('verifications').where({ status: 'pending' }).count({ count: '*' }).first().catch(() => ({ count: 0 })),
      db('transactions').count({ count: '*' }).first().catch(() => ({ count: 0 }))
    ]);
    res.json({
      success: true,
      data: {
        totalProjects: Number(projects?.count || 0),
        carbonCreditsIssued: Number(credits?.sum || 0),
        pendingVerifications: Number(pendingVerifications?.count || 0),
        blockchainTransactions: Number(txs?.count || 0)
      }
    });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
});

// Recent activities (registrations, verifications, credits, uploads)
router.get('/activities', async (req, res) => {
  try {
    const activities = await db('reports').select('*').orderBy('created_at', 'desc').limit(20).catch(() => []);
    res.json({ success: true, data: activities });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
});

module.exports = router;
