const express = require('express');
const { body, param, query } = require('express-validator');
const {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
  submitProject,
  getProjectStats,
  searchProjects
} = require('../controllers/projectController');
const { authenticateToken, authorizeRoles } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validationMiddleware');

const router = express.Router();

// Validation rules
const projectValidation = [
  body('name').notEmpty().withMessage('Project name is required'),
  body('description').isLength({ min: 100 }).withMessage('Description must be at least 100 characters'),
  body('ecosystem_type').isIn(['mangroves', 'seagrass', 'wetlands', 'salt_marshes', 'kelp_forests', 'coastal_wetlands'])
    .withMessage('Invalid ecosystem type'),
  body('project_type').isIn(['restoration', 'conservation', 'sustainable_management', 'avoided_conversion'])
    .withMessage('Invalid project type'),
  body('start_date').isISO8601().withMessage('Valid start date is required'),
  body('end_date').isISO8601().withMessage('Valid end date is required'),
  body('country').notEmpty().withMessage('Country is required'),
  body('region').notEmpty().withMessage('Region is required'),
  body('city').notEmpty().withMessage('City is required'),
  body('center_latitude').isFloat({ min: -90, max: 90 }).withMessage('Valid latitude is required'),
  body('center_longitude').isFloat({ min: -180, max: 180 }).withMessage('Valid longitude is required'),
  body('methodology').notEmpty().withMessage('Methodology is required'),
  body('monitoring_frequency').notEmpty().withMessage('Monitoring frequency is required')
];

const updateProjectValidation = [
  param('id').isUUID().withMessage('Valid project ID is required'),
  body('name').optional().notEmpty().withMessage('Project name cannot be empty'),
  body('description').optional().isLength({ min: 100 }).withMessage('Description must be at least 100 characters'),
  body('ecosystem_type').optional().isIn(['mangroves', 'seagrass', 'wetlands', 'salt_marshes', 'kelp_forests', 'coastal_wetlands'])
    .withMessage('Invalid ecosystem type'),
  body('project_type').optional().isIn(['restoration', 'conservation', 'sustainable_management', 'avoided_conversion'])
    .withMessage('Invalid project type'),
  body('start_date').optional().isISO8601().withMessage('Valid start date is required'),
  body('end_date').optional().isISO8601().withMessage('Valid end date is required'),
  body('center_latitude').optional().isFloat({ min: -90, max: 90 }).withMessage('Valid latitude is required'),
  body('center_longitude').optional().isFloat({ min: -180, max: 180 }).withMessage('Valid longitude is required')
];

// Routes
router.post('/', authenticateToken, projectValidation, validateRequest, createProject);
router.get('/', authenticateToken, getProjects);
router.get('/search', authenticateToken, searchProjects);
router.get('/stats', authenticateToken, getProjectStats);
router.get('/:id', authenticateToken, param('id').isUUID(), validateRequest, getProjectById);
router.put('/:id', authenticateToken, updateProjectValidation, validateRequest, updateProject);
router.delete('/:id', authenticateToken, param('id').isUUID(), validateRequest, deleteProject);
router.post('/:id/submit', authenticateToken, param('id').isUUID(), validateRequest, submitProject);

module.exports = router;
