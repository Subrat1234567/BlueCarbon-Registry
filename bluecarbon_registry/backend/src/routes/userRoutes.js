const express = require('express');
const { body, param, query } = require('express-validator');
const {
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
  getUserStats,
  assignRole,
  deactivateUser
} = require('../controllers/userController');
const { authenticateToken, authorizeRoles } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validationMiddleware');
const { Types } = require('mongoose');

const router = express.Router();

// Validation rules
const updateUserValidation = [
  param('id').custom((v) => Types.ObjectId.isValid(v)).withMessage('Valid user ID is required'),
  body('first_name').optional().notEmpty().withMessage('First name cannot be empty'),
  body('last_name').optional().notEmpty().withMessage('Last name cannot be empty'),
  body('organization').optional().isString(),
  body('wallet_address').optional().isString()
];

const assignRoleValidation = [
  param('id').custom((v) => Types.ObjectId.isValid(v)).withMessage('Valid user ID is required'),
  body('role').isIn(['user', 'verifier', 'admin']).withMessage('Invalid role')
];

// Routes
router.get('/', authenticateToken, authorizeRoles('admin'), getUsers);
router.get('/stats', authenticateToken, authorizeRoles('admin'), getUserStats);
router.get('/:id', authenticateToken, param('id').custom((v) => Types.ObjectId.isValid(v)), validateRequest, getUserById);
router.put('/:id', authenticateToken, updateUserValidation, validateRequest, updateUser);
router.delete('/:id', authenticateToken, authorizeRoles('admin'), param('id').custom((v) => Types.ObjectId.isValid(v)), validateRequest, deleteUser);
router.post('/:id/assign-role', authenticateToken, authorizeRoles('admin'), assignRoleValidation, validateRequest, assignRole);
router.post('/:id/deactivate', authenticateToken, authorizeRoles('admin'), param('id').custom((v) => Types.ObjectId.isValid(v)), validateRequest, deactivateUser);

module.exports = router;
