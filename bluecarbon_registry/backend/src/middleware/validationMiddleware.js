const { validationResult } = require('express-validator');

// Validate request using express-validator
const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().map(error => ({
      field: error.path || error.param,
      message: error.msg,
      value: error.value
    }));

    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: formattedErrors
    });
  }

  next();
};

// Validate file upload
const validateFileUpload = (allowedTypes, maxSize) => {
  return (req, res, next) => {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    // Check file type
    if (allowedTypes && !allowedTypes.includes(req.file.mimetype)) {
      return res.status(400).json({
        success: false,
        message: `Invalid file type. Allowed types: ${allowedTypes.join(', ')}`
      });
    }

    // Check file size
    if (maxSize && req.file.size > maxSize) {
      return res.status(400).json({
        success: false,
        message: `File too large. Maximum size: ${maxSize / 1024 / 1024}MB`
      });
    }

    next();
  };
};

// Validate multiple file uploads
const validateMultipleFileUpload = (allowedTypes, maxSize, maxFiles) => {
  return (req, res, next) => {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No files uploaded'
      });
    }

    // Check number of files
    if (maxFiles && req.files.length > maxFiles) {
      return res.status(400).json({
        success: false,
        message: `Too many files. Maximum: ${maxFiles}`
      });
    }

    // Check each file
    for (const file of req.files) {
      // Check file type
      if (allowedTypes && !allowedTypes.includes(file.mimetype)) {
        return res.status(400).json({
          success: false,
          message: `Invalid file type: ${file.originalname}. Allowed types: ${allowedTypes.join(', ')}`
        });
      }

      // Check file size
      if (maxSize && file.size > maxSize) {
        return res.status(400).json({
          success: false,
          message: `File too large: ${file.originalname}. Maximum size: ${maxSize / 1024 / 1024}MB`
        });
      }
    }

    next();
  };
};

// Validate JSON body
const validateJsonBody = (schema) => {
  return (req, res, next) => {
    try {
      const { error, value } = schema.validate(req.body, { abortEarly: false });
      
      if (error) {
        const formattedErrors = error.details.map(detail => ({
          field: detail.path.join('.'),
          message: detail.message,
          value: detail.context?.value
        }));

        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: formattedErrors
        });
      }

      req.body = value; // Use validated and sanitized data
      next();
    } catch (err) {
      return res.status(400).json({
        success: false,
        message: 'Invalid JSON body',
        error: err.message
      });
    }
  };
};

// Validate query parameters
const validateQuery = (schema) => {
  return (req, res, next) => {
    try {
      const { error, value } = schema.validate(req.query, { abortEarly: false });
      
      if (error) {
        const formattedErrors = error.details.map(detail => ({
          field: detail.path.join('.'),
          message: detail.message,
          value: detail.context?.value
        }));

        return res.status(400).json({
          success: false,
          message: 'Query validation failed',
          errors: formattedErrors
        });
      }

      req.query = value; // Use validated and sanitized data
      next();
    } catch (err) {
      return res.status(400).json({
        success: false,
        message: 'Invalid query parameters',
        error: err.message
      });
    }
  };
};

module.exports = {
  validateRequest,
  validateFileUpload,
  validateMultipleFileUpload,
  validateJsonBody,
  validateQuery
};
