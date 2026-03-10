const logger = require('../utils/logger');
const { generateProjectId } = require('../utils/helpers');
const Project = require('../models/Project');
const Verification = require('../models/Verification');
const User = require('../models/User');

// Create a new project
const createProject = async (req, res) => {
  try {
    const {
      name,
      description,
      ecosystem_type,
      project_type,
      start_date,
      end_date,
      project_scale,
      expected_sequestration,
      funding_source,
      partners,
      certifications,
      country,
      region,
      city,
      postal_code,
      water_body_type,
      water_body_name,
      center_latitude,
      center_longitude,
      coordinates,
      elevation,
      distance_from_coast,
      site_access,
      methodology,
      custom_methodology_name,
      custom_methodology_description,
      methodology_version,
      crediting_period,
      methodology_parameters,
      baseline_carbon,
      baseline_date,
      aboveground_biomass,
      belowground_biomass,
      soil_carbon,
      baseline_methodology,
      monitoring_frequency,
      custom_monitoring_schedule,
      measurement_methods,
      quality_standards,
      uncertainty_level,
      quality_control_procedures,
      environmental_risks,
      technical_risks,
      risk_mitigation
    } = req.body;

    const projectData = {
      owner_id: req.user.id,
      name,
      description,
      ecosystem_type,
      project_type,
      start_date,
      end_date,
      project_scale,
      expected_sequestration,
      funding_source,
      partners: partners || [],
      certifications: certifications || [],
      location: {
        country,
        region,
        city,
        postal_code,
        water_body_type,
        water_body_name,
        center_latitude: parseFloat(center_latitude),
        center_longitude: parseFloat(center_longitude),
        boundary_coordinates: coordinates || []
      },
      technical_specs: {
        methodology,
        monitoring_frequency,
        baseline_carbon_stock: baseline_carbon,
        methodology_version,
        crediting_period,
        aboveground_biomass,
        belowground_biomass,
        soil_carbon,
        baseline_methodology
      },
      metadata: {
        elevation,
        distance_from_coast,
        site_access,
        custom_methodology_name,
        custom_methodology_description,
        methodology_parameters,
        custom_monitoring_schedule,
        measurement_methods,
        quality_standards,
        uncertainty_level,
        quality_control_procedures,
        environmental_risks,
        technical_risks,
        risk_mitigation,
        baseline_date
      }
    };

    const project = await Project.create(projectData);

    logger.info(`Project created: ${project.id} by user: ${req.user.id}`);

    res.status(201).json({
      success: true,
      message: 'Project created successfully',
      data: project
    });
  } catch (error) {
    logger.error('Error creating project:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create project',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Get all projects with filtering and pagination
const getProjects = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      ecosystem_type,
      country,
      search,
      sort_by = 'created_at',
      sort_order = 'desc'
    } = req.query;

    const offset = (page - 1) * limit;
    const criteria = {};

    // Apply filters
    if (status) criteria.status = status;
    if (ecosystem_type) criteria.ecosystem_type = ecosystem_type;
    if (country) criteria['location.country'] = country;
    const textCriteria = search ? { $or: [
      { name: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { 'location.city': { $regex: search, $options: 'i' } },
      { 'location.region': { $regex: search, $options: 'i' } }
    ] } : {};
    const sort = {}; sort[sort_by] = sort_order === 'desc' ? -1 : 1;
    const total = await Project.countDocuments({ ...criteria, ...textCriteria });
    const projects = await Project.find({ ...criteria, ...textCriteria })
      .sort(sort)
      .skip(offset)
      .limit(parseInt(limit))
      .populate({ path: 'owner_id', select: 'first_name last_name organization' });

    res.json({
      success: true,
      data: projects,
      pagination: {
        current_page: parseInt(page),
        total_pages: Math.ceil(total / limit),
        total_items: parseInt(total),
        items_per_page: parseInt(limit),
        has_next: page < Math.ceil(total / limit),
        has_prev: page > 1
      }
    });
  } catch (error) {
    logger.error('Error fetching projects:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch projects',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Get project by ID
const getProjectById = async (req, res) => {
  try {
    const { id } = req.params;

    const project = await Project.findById(id)
      .populate({ path: 'owner_id', select: 'first_name last_name organization email' })
      .populate({ path: 'verifications', select: 'status verifier_id verification_notes completed_at' });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    res.json({
      success: true,
      data: project
    });
  } catch (error) {
    logger.error('Error fetching project:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch project',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Update project
const updateProject = async (req, res) => {
  try {
    const { id } = req.params;
    const update = req.body;
    const updatedProject = await Project.findOneAndUpdate({ _id: id, owner_id: req.user.id }, update, { new: true });

    if (!updatedProject) {
      return res.status(404).json({
        success: false,
        message: 'Project not found or you do not have permission to update it'
      });
    }

    logger.info(`Project updated: ${id} by user: ${req.user.id}`);

    res.json({
      success: true,
      message: 'Project updated successfully',
      data: updatedProject
    });
  } catch (error) {
    logger.error('Error updating project:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update project',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Delete project
const deleteProject = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await Project.findOneAndDelete({ _id: id, owner_id: req.user.id });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Project not found or you do not have permission to delete it'
      });
    }

    logger.info(`Project deleted: ${id} by user: ${req.user.id}`);

    res.json({
      success: true,
      message: 'Project deleted successfully'
    });
  } catch (error) {
    logger.error('Error deleting project:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete project',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Submit project for verification
const submitProject = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if project exists and belongs to user
    const project = await Project.findOne({ _id: id, owner_id: req.user.id });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found or you do not have permission to submit it'
      });
    }

    if (project.status !== 'draft') {
      return res.status(400).json({
        success: false,
        message: 'Project can only be submitted from draft status'
      });
    }

    // Update project status
    const updatedProject = await Project.findByIdAndUpdate(id, { status: 'submitted' }, { new: true });

    logger.info(`Project submitted for verification: ${id} by user: ${req.user.id}`);

    res.json({
      success: true,
      message: 'Project submitted for verification successfully',
      data: updatedProject
    });
  } catch (error) {
    logger.error('Error submitting project:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit project',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Get project statistics
const getProjectStats = async (req, res) => {
  try {
    const { user_id, ecosystem_type, country } = req.query;

    const match = {};
    if (user_id) match.owner_id = user_id;
    if (ecosystem_type) match.ecosystem_type = ecosystem_type;
    if (country) match['location.country'] = country;

    const agg = await Project.aggregate([
      { $match: match },
      { $group: {
        _id: null,
        total_projects: { $sum: 1 },
        draft_projects: { $sum: { $cond: [{ $eq: ['$status', 'draft'] }, 1, 0] } },
        submitted_projects: { $sum: { $cond: [{ $eq: ['$status', 'submitted'] }, 1, 0] } },
        under_review_projects: { $sum: { $cond: [{ $eq: ['$status', 'under_review'] }, 1, 0] } },
        approved_projects: { $sum: { $cond: [{ $eq: ['$status', 'approved'] }, 1, 0] } },
        rejected_projects: { $sum: { $cond: [{ $eq: ['$status', 'rejected'] }, 1, 0] } },
        total_expected_sequestration: { $sum: '$expected_sequestration' },
        avg_expected_sequestration: { $avg: '$expected_sequestration' }
      }}
    ]);
    const stats = agg[0] || { total_projects: 0, draft_projects: 0, submitted_projects: 0, under_review_projects: 0, approved_projects: 0, rejected_projects: 0, total_expected_sequestration: 0, avg_expected_sequestration: 0 };

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    logger.error('Error fetching project stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch project statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Search projects
const searchProjects = async (req, res) => {
  try {
    const { q, limit = 10 } = req.query;

    if (!q || q.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Search query must be at least 2 characters long'
      });
    }

    const projects = await Project.find({
      $or: [
        { name: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { 'location.city': { $regex: q, $options: 'i' } },
        { 'location.region': { $regex: q, $options: 'i' } },
        { 'location.country': { $regex: q, $options: 'i' } }
      ]
    })
    .limit(parseInt(limit))
    .select('name description ecosystem_type status location');

    res.json({
      success: true,
      data: projects
    });
  } catch (error) {
    logger.error('Error searching projects:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search projects',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

module.exports = {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
  submitProject,
  getProjectStats,
  searchProjects
};
