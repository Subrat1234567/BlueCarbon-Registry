const express = require('express');
const multer = require('multer');
const { body, param, query } = require('express-validator');
const {
  uploadMRVData,
  getMRVData,
  getMRVDataById,
  processMRVData,
  getMRVStats,
  deleteMRVData,
  downloadMRVData,
  validateMRVData
} = require('../controllers/mrvController');
const { authenticateToken, authorizeRoles } = require('../middleware/authMiddleware');
const { validateRequest, validateFileUpload } = require('../middleware/validationMiddleware');
const { Types } = require('mongoose');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, process.env.UPLOAD_PATH || './uploads');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, `${file.fieldname}-${uniqueSuffix}-${file.originalname}`);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024, // 10MB
    files: 10 // Maximum 10 files per upload
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = (process.env.ALLOWED_FILE_TYPES || 'image/jpeg,image/png,application/pdf,text/csv,application/json,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet').split(',');
    
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(`Invalid file type. Allowed types: ${allowedTypes.join(', ')}`), false);
    }
  }
});

// Validation rules
const mrvDataValidation = [
  body('project_id').custom((v) => Types.ObjectId.isValid(v)).withMessage('Valid project ID is required'),
  body('data_type').isIn(['satellite', 'iot', 'field_measurement', 'drone', 'manual_survey'])
    .withMessage('Invalid data type'),
  body('data_source').notEmpty().withMessage('Data source is required'),
  body('metadata').optional().isObject().withMessage('Metadata must be an object')
];

const processDataValidation = [
  param('id').custom((v) => Types.ObjectId.isValid(v)).withMessage('Valid MRV data ID is required'),
  body('processing_type').isIn(['carbon_calculation', 'quality_assessment', 'validation'])
    .withMessage('Invalid processing type'),
  body('parameters').optional().isObject().withMessage('Parameters must be an object')
];

// Routes
router.post('/upload', 
  authenticateToken, 
  upload.array('files', 10),
  mrvDataValidation,
  validateRequest,
  uploadMRVData
);

router.get('/', authenticateToken, getMRVData);
router.get('/stats', authenticateToken, getMRVStats);
router.get('/:id', authenticateToken, param('id').custom((v) => Types.ObjectId.isValid(v)), validateRequest, getMRVDataById);
router.post('/:id/process', authenticateToken, processDataValidation, validateRequest, processMRVData);
router.post('/:id/validate', authenticateToken, param('id').custom((v) => Types.ObjectId.isValid(v)), validateRequest, validateMRVData);
router.get('/:id/download', authenticateToken, param('id').custom((v) => Types.ObjectId.isValid(v)), validateRequest, downloadMRVData);
router.delete('/:id', authenticateToken, param('id').custom((v) => Types.ObjectId.isValid(v)), validateRequest, deleteMRVData);

// Carbon sequestration trends
router.get('/trends', async (req, res) => {
  try {
    const period = req.query.period || '6M';
    // Minimal placeholder; consider moving to controller for richer analytics
    const MRVData = require('../models/MRVData');
    const rows = await MRVData.find({}, 'project_id carbon_sequestration createdAt').sort({ createdAt: 1 }).limit(200);
    res.json({ success: true, data: rows, period });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
});

// Data sources count
router.get('/sources', async (req, res) => {
  try {
    const IoTSensor = require('../models/IoTSensor');
    const sensors = await IoTSensor.countDocuments({});
    res.json({ success: true, data: { sensors } });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
});

module.exports = router;
