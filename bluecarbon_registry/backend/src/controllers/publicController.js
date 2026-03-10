const Project = require('../models/Project');
const Verification = require('../models/Verification');
const CarbonCredit = require('../models/CarbonCredit');

const getPublicProjects = async (req, res) => {
  try {
    const { status, limit = 20, page = 1 } = req.query;
    const match = {};
    if (status) match.status = status;
    const total = await Project.countDocuments(match);
    const items = await Project.find(match)
      .select('name description status location.center_latitude location.center_longitude ecosystem_type')
      .sort({ createdAt: -1 })
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit));
    res.json({ success: true, data: items, total });
  } catch (e) {
    res.status(500).json({ success: false, message: 'Failed to fetch public projects' });
  }
};

const getPublicProjectById = async (req, res) => {
  try {
    const id = req.params.id;
    const project = await Project.findById(id)
      .select('name description status ecosystem_type location verifications carbon_credits');
    if (!project) return res.status(404).json({ success: false, message: 'Project not found' });
    res.json({ success: true, data: project });
  } catch (e) {
    res.status(500).json({ success: false, message: 'Failed to fetch project' });
  }
};

const getPublicCreditsSummary = async (req, res) => {
  try {
    const total = await CarbonCredit.aggregate([
      { $group: { _id: null, amount: { $sum: '$amount' } } }
    ]);
    res.json({ success: true, data: { total_credits: total[0]?.amount || 0 } });
  } catch (e) {
    res.status(500).json({ success: false, message: 'Failed to fetch credits summary' });
  }
};

module.exports = { getPublicProjects, getPublicProjectById, getPublicCreditsSummary };


