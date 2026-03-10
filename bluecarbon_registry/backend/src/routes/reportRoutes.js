const express = require('express');
const { authenticateToken, authorizeRoles } = require('../middleware/authMiddleware');
const { exportCredits, exportProjects } = require('../controllers/reportController');

const router = express.Router();

router.get('/credits', authenticateToken, authorizeRoles('admin'), exportCredits);
router.get('/projects', authenticateToken, authorizeRoles('admin'), exportProjects);

module.exports = router;


