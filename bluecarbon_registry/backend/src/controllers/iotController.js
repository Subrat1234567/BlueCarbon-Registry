const IoTSensor = require('../models/IoTSensor');
const IoTReading = require('../models/IoTReading');

// Register a new IoT sensor
const registerSensor = async (req, res) => {
  try {
    const {
      project_id,
      device_id,
      device_name,
      sensor_type,
      location_name,
      latitude,
      longitude,
      elevation,
      metadata
    } = req.body;

    const sensor = await IoTSensor.create({
      project_id,
      device_id,
      device_name,
      sensor_type,
      location: {
        name: location_name,
        latitude,
        longitude,
        elevation
      },
      metadata
    });

    res.status(201).json({ success: true, data: sensor });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to register sensor' });
  }
};

// Submit IoT reading data
const submitReading = async (req, res) => {
  try {
    const {
      sensor_id,
      device_id,
      reading_type,
      value,
      unit,
      string_value,
      latitude,
      longitude,
      altitude,
      accuracy,
      signal_strength,
      battery_level,
      raw_data,
      reading_timestamp
    } = req.body;

    const reading = await IoTReading.create({
      sensor_id,
      device_id,
      reading_type,
      value,
      unit,
      location: {
        latitude,
        longitude,
        altitude,
        accuracy
      },
      device_status: {
        signal_strength,
        battery_level
      },
      metadata: raw_data,
      reading_timestamp: reading_timestamp || new Date()
    });

    // Update sensor performance metrics
    try { await IoTSensor.findByIdAndUpdate(sensor_id, { $set: { 'performance.last_reading_at': new Date() } }); } catch (_) {}

    res.status(201).json({ success: true, data: reading });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to submit reading' });
  }
};

// Bulk submit readings (for ESP8266 efficiency)
const submitBulkReadings = async (req, res) => {
  try {
    const { readings } = req.body;

    if (!Array.isArray(readings) || readings.length === 0) {
      return res.status(400).json({ success: false, message: 'Readings array is required' });
    }

    const docs = readings.map(r => ({
      sensor_id: r.sensor_id,
      device_id: r.device_id,
      reading_type: r.reading_type,
      value: r.value,
      unit: r.unit,
      location: {
        latitude: r.latitude,
        longitude: r.longitude,
        altitude: r.altitude,
        accuracy: r.accuracy
      },
      device_status: {
        signal_strength: r.signal_strength,
        battery_level: r.battery_level
      },
      metadata: r.raw_data,
      reading_timestamp: r.reading_timestamp || new Date()
    }));

    const inserted = await IoTReading.insertMany(docs, { ordered: false });

    res.status(201).json({ success: true, data: inserted, count: inserted.length });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to submit bulk readings' });
  }
};

// Get sensors for a project
const getProjectSensors = async (req, res) => {
  try {
    const sensors = await IoTSensor.find({ project_id: req.params.projectId }).sort({ createdAt: -1 });
    res.json({ success: true, data: sensors });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch sensors' });
  }
};

// Get readings for a sensor
const getSensorReadings = async (req, res) => {
  try {
    const { sensorId } = req.params;
    const { limit = 100, offset = 0, start_date, end_date } = req.query;

    const criteria = { sensor_id: sensorId };
    if (start_date && end_date) {
      criteria.reading_timestamp = { $gte: new Date(start_date), $lte: new Date(end_date) };
    }

    const readings = await IoTReading.find(criteria)
      .sort({ reading_timestamp: -1 })
      .skip(parseInt(offset))
      .limit(parseInt(limit));

    res.json({ success: true, data: readings });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch readings' });
  }
};

// Get latest readings for all sensors in a project
const getLatestReadings = async (req, res) => {
  try {
    const { projectId } = req.params;
    const sensors = await IoTSensor.find({ project_id: projectId }).select('_id device_id sensor_type location.name');
    const results = await Promise.all(sensors.map(async (s) => {
      const r = await IoTReading.findOne({ sensor_id: s._id }).sort({ reading_timestamp: -1 });
      return {
        sensor_id: s._id,
        device_id: s.device_id,
        sensor_type: s.sensor_type,
        location_name: s.location?.name,
        reading_type: r?.reading_type,
        value: r?.value,
        unit: r?.unit,
        latitude: r?.location?.latitude,
        longitude: r?.location?.longitude,
        altitude: r?.location?.altitude,
        battery_level: r?.device_status?.battery_level,
        signal_strength: r?.device_status?.signal_strength,
        reading_timestamp: r?.reading_timestamp
      };
    }));

    res.json({ success: true, data: results });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch latest readings' });
  }
};

// Get IoT analytics for a project
const getIoTAnalytics = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { days = 7 } = req.query;
    const since = new Date(Date.now() - Number(days) * 24 * 60 * 60 * 1000);
    const analytics = await IoTReading.aggregate([
      { $match: { reading_timestamp: { $gte: since } } },
      { $lookup: { from: 'iotsensors', localField: 'sensor_id', foreignField: '_id', as: 'sensor' } },
      { $unwind: '$sensor' },
      { $match: { 'sensor.project_id': IoTSensor.castObjectId ? IoTSensor.castObjectId(projectId) : new (require('mongoose')).Types.ObjectId(projectId) } },
      { $group: {
          _id: '$reading_type',
          reading_count: { $sum: 1 },
          avg_value: { $avg: '$value' },
          min_value: { $min: '$value' },
          max_value: { $max: '$value' },
          device_count: { $addToSet: '$device_id' }
      }},
      { $project: { 
          reading_type: '$_id', 
          _id: 0, 
          reading_count: 1, avg_value: 1, min_value: 1, max_value: 1, 
          device_count: { $size: '$device_count' }
      }}
    ]);

    const deviceStatus = await IoTSensor.find({ project_id: projectId }).select('device_id status sensor_type');

    res.json({ success: true, data: { analytics, deviceStatus, period: `${days} days` } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch IoT analytics' });
  }
};

module.exports = {
  registerSensor,
  submitReading,
  submitBulkReadings,
  getProjectSensors,
  getSensorReadings,
  getLatestReadings,
  getIoTAnalytics
};
