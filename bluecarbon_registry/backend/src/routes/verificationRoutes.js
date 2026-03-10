const express = require('express');
const { body, param, query } = require('express-validator');
const {
  getVerifications,
  getVerificationById,
  assignVerification,
  updateVerification,
  submitVerification,
  getVerificationStats,
  getVerifierTasks
} = require('../controllers/verificationController');
const { authenticateToken, authorizeRoles } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validationMiddleware');
const { Types } = require('mongoose');

const router = express.Router();

// Validation rules
const assignVerificationValidation = [
  body('project_id').custom((v) => Types.ObjectId.isValid(v)).withMessage('Valid project ID is required'),
  body('verifier_id').custom((v) => Types.ObjectId.isValid(v)).withMessage('Valid verifier ID is required'),
  body('priority').optional().isIn(['low', 'medium', 'high']).withMessage('Invalid priority'),
  body('due_date').optional().isISO8601().withMessage('Valid due date is required')
];

const updateVerificationValidation = [
  param('id').custom((v) => Types.ObjectId.isValid(v)).withMessage('Valid verification ID is required'),
  body('status').optional().isIn(['pending', 'in_progress', 'approved', 'rejected', 'requires_revision'])
    .withMessage('Invalid status'),
  body('verification_notes').optional().isString(),
  body('checklist_data').optional().isObject(),
  body('carbon_credits_approved').optional().isFloat({ min: 0 }),
  body('carbon_credits_rejected').optional().isFloat({ min: 0 }),
  body('rejection_reason').optional().isString()
];

// Routes
router.get('/', authenticateToken, getVerifications);
router.get('/stats', authenticateToken, getVerificationStats);
router.get('/tasks', authenticateToken, authorizeRoles('verifier', 'admin'), getVerifierTasks);
router.get('/:id', authenticateToken, param('id').custom((v) => Types.ObjectId.isValid(v)), validateRequest, getVerificationById);
router.post('/assign', authenticateToken, authorizeRoles('admin'), assignVerificationValidation, validateRequest, assignVerification);
router.put('/:id', authenticateToken, updateVerificationValidation, validateRequest, updateVerification);
router.post('/:id/submit', authenticateToken, authorizeRoles('verifier', 'admin'), param('id').custom((v) => Types.ObjectId.isValid(v)), validateRequest, submitVerification);

module.exports = router;
