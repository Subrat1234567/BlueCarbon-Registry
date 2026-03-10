const express = require('express');
const { param, query } = require('express-validator');
const { validateRequest } = require('../middleware/validationMiddleware');
const { getPublicProjects, getPublicProjectById, getPublicCreditsSummary } = require('../controllers/publicController');
const { Types } = require('mongoose');

const router = express.Router();

router.get('/projects',
  query('status').optional().isIn(['submitted', 'under_review', 'approved']),
  validateRequest,
  getPublicProjects
);

router.get('/projects/:id',
  param('id').custom((v) => Types.ObjectId.isValid(v)).withMessage('Valid project ID is required'),
  validateRequest,
  getPublicProjectById
);

router.get('/credits/summary', getPublicCreditsSummary);

module.exports = router;


