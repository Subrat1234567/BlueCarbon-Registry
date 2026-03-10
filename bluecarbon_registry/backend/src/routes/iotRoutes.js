const express = require('express');
const { body, param, query } = require('express-validator');
const {
  registerSensor,
  submitReading,
  submitBulkReadings,
  getProjectSensors,
  getSensorReadings,
  getLatestReadings,
  getIoTAnalytics
} = require('../controllers/iotController');
const { authenticateToken, authorizeRoles } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validationMiddleware');

const router = express.Router();

// Validation rules
const registerSensorValidation = [
  body('project_id').isMongoId().withMessage('Valid project ID is required'),
  body('device_id').notEmpty().withMessage('Device ID is required'),
  body('sensor_type').notEmpty().withMessage('Sensor type is required'),
  body('latitude').optional().isFloat({ min: -90, max: 90 }),
  body('longitude').optional().isFloat({ min: -180, max: 180 })
];

const submitReadingValidation = [
  body('sensor_id').isMongoId().withMessage('Valid sensor ID is required'),
  body('device_id').notEmpty().withMessage('Device ID is required'),
  body('reading_type').notEmpty().withMessage('Reading type is required'),
  body('reading_timestamp').optional().isISO8601().withMessage('Valid timestamp is required')
];

const bulkReadingsValidation = [
  body('readings').isArray({ min: 1 }).withMessage('Readings array is required'),
  body('readings.*.sensor_id').isMongoId().withMessage('Valid sensor ID is required'),
  body('readings.*.device_id').notEmpty().withMessage('Device ID is required'),
  body('readings.*.reading_type').notEmpty().withMessage('Reading type is required')
];

// Routes
// Public routes for IoT devices (no auth required for data submission)
router.post('/sensors/register', registerSensorValidation, validateRequest, registerSensor);
router.post('/readings', submitReadingValidation, validateRequest, submitReading);
router.post('/readings/bulk', bulkReadingsValidation, validateRequest, submitBulkReadings);

// Protected routes for dashboard access
router.get('/projects/:projectId/sensors', authenticateToken, param('projectId').isMongoId(), validateRequest, getProjectSensors);
router.get('/sensors/:sensorId/readings', authenticateToken, param('sensorId').isMongoId(), validateRequest, getSensorReadings);
router.get('/projects/:projectId/readings/latest', authenticateToken, param('projectId').isMongoId(), validateRequest, getLatestReadings);
router.get('/projects/:projectId/analytics', authenticateToken, param('projectId').isMongoId(), validateRequest, getIoTAnalytics);

module.exports = router;
