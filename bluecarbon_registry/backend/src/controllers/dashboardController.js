const Project = require('../models/Project');
const User = require('../models/User');
const Verification = require('../models/Verification');
const CarbonCredit = require('../models/CarbonCredit');
const MRVData = require('../models/MRVData');

const getDashboardStats = async (req, res) => {
  try {
    const [
      totalProjects,
      activeProjects,
      totalUsers,
      totalVerifications,
      totalCarbonCredits,
      totalMRVData
    ] = await Promise.all([
      Project.countDocuments({}),
      Project.countDocuments({ status: 'approved' }),
      User.countDocuments({}),
      Verification.countDocuments({}),
      CarbonCredit.countDocuments({}),
      MRVData.countDocuments({})
    ]);

    res.json({
      success: true,
      data: {
        projects: { total: totalProjects, active: activeProjects },
        users: { total: totalUsers },
        verifications: { total: totalVerifications },
        carbonCredits: { total: totalCarbonCredits },
        mrvData: { total: totalMRVData }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch dashboard stats' });
  }
};

const getProjectAnalytics = async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    const match = {};
    if (start_date && end_date) match.createdAt = { $gte: new Date(start_date), $lte: new Date(end_date) };

    const projects = await Project.find(match).select('status ecosystem_type createdAt');
    const analytics = { byStatus: {}, byEcosystem: {}, timeline: {} };
    projects.forEach(p => {
      analytics.byStatus[p.status] = (analytics.byStatus[p.status] || 0) + 1;
      analytics.byEcosystem[p.ecosystem_type] = (analytics.byEcosystem[p.ecosystem_type] || 0) + 1;
      const date = new Date(p.createdAt).toISOString().split('T')[0];
      analytics.timeline[date] = (analytics.timeline[date] || 0) + 1;
    });
    res.json({ success: true, data: analytics });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch project analytics' });
  }
};

const getMRVAnalytics = async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    const match = {};
    if (start_date && end_date) match.createdAt = { $gte: new Date(start_date), $lte: new Date(end_date) };

    const rows = await MRVData.find(match).select('data_type status carbon_sequestration data_quality_score createdAt');
    const analytics = { byType: {}, byStatus: {}, totalCarbon: 0, averageQuality: 0 };
    let totalQuality = 0; let countQuality = 0;
    rows.forEach(r => {
      analytics.byType[r.data_type] = (analytics.byType[r.data_type] || 0) + 1;
      analytics.byStatus[r.status] = (analytics.byStatus[r.status] || 0) + 1;
      if (r.carbon_sequestration) analytics.totalCarbon += Number(r.carbon_sequestration);
      if (typeof r.data_quality_score === 'number') { totalQuality += r.data_quality_score; countQuality++; }
    });
    analytics.averageQuality = countQuality ? totalQuality / countQuality : 0;
    res.json({ success: true, data: analytics });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch MRV analytics' });
  }
};

const getVerificationAnalytics = async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    const match = {};
    if (start_date && end_date) match.createdAt = { $gte: new Date(start_date), $lte: new Date(end_date) };

    const rows = await Verification.find(match).select('status priority carbon_credits_approved createdAt');
    const analytics = { byStatus: {}, byPriority: {}, totalApproved: 0, totalRejected: 0 };
    rows.forEach(v => {
      analytics.byStatus[v.status] = (analytics.byStatus[v.status] || 0) + 1;
      analytics.byPriority[v.priority] = (analytics.byPriority[v.priority] || 0) + 1;
      if (v.carbon_credits_approved) analytics.totalApproved += Number(v.carbon_credits_approved);
    });
    res.json({ success: true, data: analytics });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch verification analytics' });
  }
};

const getCarbonCreditsAnalytics = async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    const match = {};
    if (start_date && end_date) match.issued_at = { $gte: new Date(start_date), $lte: new Date(end_date) };

    const credits = await CarbonCredit.find(match).select('status credit_type amount vintage_year issued_at');
    const analytics = { byStatus: {}, byType: {}, byVintage: {}, totalAmount: 0, timeline: {} };
    credits.forEach(c => {
      analytics.byStatus[c.status] = (analytics.byStatus[c.status] || 0) + 1;
      analytics.byType[c.credit_type] = (analytics.byType[c.credit_type] || 0) + 1;
      analytics.byVintage[c.vintage_year] = (analytics.byVintage[c.vintage_year] || 0) + 1;
      analytics.totalAmount += Number(c.amount);
      const date = new Date(c.issued_at || c.createdAt).toISOString().split('T')[0];
      analytics.timeline[date] = (analytics.timeline[date] || 0) + Number(c.amount);
    });
    res.json({ success: true, data: analytics });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch carbon credits analytics' });
  }
};

const getRecentActivity = async (req, res) => {
  try {
    const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const [projects, verifications, credits] = await Promise.all([
      Project.find({ createdAt: { $gte: since } }).select('name status createdAt owner_id').limit(20),
      Verification.find({ createdAt: { $gte: since } }).select('status createdAt verifier_id').limit(20),
      CarbonCredit.find({ issued_at: { $gte: since } }).select('status issued_at owner_id').limit(20)
    ]);
    const activities = [
      ...projects.map(p => ({ type: 'project', id: p._id, title: p.name, status: p.status, created_at: p.createdAt, user_id: p.owner_id })),
      ...verifications.map(v => ({ type: 'verification', id: v._id, title: 'Verification', status: v.status, created_at: v.createdAt, user_id: v.verifier_id })),
      ...credits.map(c => ({ type: 'carbon_credit', id: c._id, title: 'Carbon Credit Issued', status: c.status, created_at: c.issued_at || c.createdAt, user_id: c.owner_id }))
    ].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 20);
    res.json({ success: true, data: activities });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch recent activity' });
  }
};

const getSystemHealth = async (req, res) => {
  try {
    const health = {
      database: 'unknown',
      api: 'healthy',
      blockchain: 'unknown',
      timestamp: new Date().toISOString()
    };
    try {
      // Simple ping by running a count
      await Project.estimatedDocumentCount();
      health.database = 'healthy';
    } catch (e) {
      health.database = 'unhealthy';
    }
    res.json({ success: true, data: health });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch system health' });
  }
};

module.exports = {
  getDashboardStats,
  getProjectAnalytics,
  getMRVAnalytics,
  getVerificationAnalytics,
  getCarbonCreditsAnalytics,
  getRecentActivity,
  getSystemHealth
};
