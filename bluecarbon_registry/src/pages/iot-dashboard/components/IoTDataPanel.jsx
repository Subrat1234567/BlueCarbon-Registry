import React, { useState, useEffect } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const IoTDataPanel = ({ projectId }) => {
  const [sensors, setSensors] = useState([]);
  const [readings, setReadings] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (projectId) {
      fetchIoTData();
      // Set up real-time updates every 30 seconds
      const interval = setInterval(fetchIoTData, 30000);
      return () => clearInterval(interval);
    }
  }, [projectId]);

  const fetchIoTData = async () => {
    try {
      setLoading(true);
      const [sensorsRes, readingsRes, analyticsRes] = await Promise.all([
        fetch(`/api/iot/projects/${projectId}/sensors`),
        fetch(`/api/iot/projects/${projectId}/readings/latest`),
        fetch(`/api/iot/projects/${projectId}/analytics?days=7`)
      ]);

      if (sensorsRes.ok) {
        const sensorsData = await sensorsRes.json();
        setSensors(sensorsData.data || []);
      }

      if (readingsRes.ok) {
        const readingsData = await readingsRes.json();
        setReadings(readingsData.data || []);
      }

      if (analyticsRes.ok) {
        const analyticsData = await analyticsRes.json();
        setAnalytics(analyticsData.data || null);
      }
    } catch (err) {
      setError('Failed to fetch IoT data');
    } finally {
      setLoading(false);
    }
  };

  const getSensorIcon = (sensorType) => {
    switch (sensorType) {
      case 'temperature': return 'Thermometer';
      case 'humidity': return 'Droplets';
      case 'soil_moisture': return 'Leaf';
      case 'ph': return 'Flask';
      case 'gps': return 'MapPin';
      default: return 'Activity';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'text-success';
      case 'inactive': return 'text-destructive';
      case 'maintenance': return 'text-warning';
      default: return 'text-muted-foreground';
    }
  };

  const formatValue = (value, unit) => {
    if (value === null || value === undefined) return 'N/A';
    return `${Number(value).toFixed(2)} ${unit || ''}`;
  };

  const getBatteryColor = (level) => {
    if (level > 70) return 'text-success';
    if (level > 30) return 'text-warning';
    return 'text-destructive';
  };

  if (loading) {
    return (
      <div className="bg-card border border-border rounded-lg p-6">
        <div className="flex items-center justify-center py-8">
          <Icon name="Loader" size={24} className="animate-spin text-primary" />
          <span className="ml-2 text-muted-foreground">Loading IoT data...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-card border border-border rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <Icon name="Activity" size={24} className="text-primary" />
            <h3 className="text-lg font-semibold text-foreground">IoT Sensor Network</h3>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={fetchIoTData}
            iconName="RefreshCw"
            iconPosition="left"
          >
            Refresh
          </Button>
        </div>

        {error && (
          <div className="p-3 rounded-md bg-destructive/10 text-destructive text-sm mb-4">
            {error}
          </div>
        )}

        {/* Sensor Status Overview */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-muted rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Total Sensors</span>
              <Icon name="Activity" size={16} className="text-primary" />
            </div>
            <div className="text-2xl font-semibold text-foreground">{sensors.length}</div>
          </div>
          <div className="bg-muted rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Active</span>
              <Icon name="CheckCircle" size={16} className="text-success" />
            </div>
            <div className="text-2xl font-semibold text-foreground">
              {sensors.filter(s => s.status === 'active').length}
            </div>
          </div>
          <div className="bg-muted rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Latest Reading</span>
              <Icon name="Clock" size={16} className="text-primary" />
            </div>
            <div className="text-sm text-foreground">
              {readings.length > 0 ? 
                new Date(readings[0].reading_timestamp).toLocaleTimeString() : 
                'No data'
              }
            </div>
          </div>
          <div className="bg-muted rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Data Points (7d)</span>
              <Icon name="BarChart" size={16} className="text-primary" />
            </div>
            <div className="text-2xl font-semibold text-foreground">
              {analytics?.analytics?.reduce((sum, a) => sum + Number(a.reading_count), 0) || 0}
            </div>
          </div>
        </div>
      </div>

      {/* Sensor List */}
      <div className="bg-card border border-border rounded-lg p-6">
        <h4 className="text-md font-medium text-foreground mb-4">Sensor Devices</h4>
        <div className="space-y-4">
          {sensors.map((sensor) => (
            <div key={sensor.id} className="border border-border rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <Icon name={getSensorIcon(sensor.sensor_type)} size={20} className="text-primary" />
                  <div>
                    <h5 className="font-medium text-foreground">{sensor.device_name || sensor.device_id}</h5>
                    <p className="text-sm text-muted-foreground">
                      {sensor.location_name} • {sensor.sensor_type}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(sensor.status)}`}>
                    {sensor.status}
                  </span>
                  {sensor.latitude && sensor.longitude && (
                    <span className="text-xs text-muted-foreground">
                      {sensor.latitude.toFixed(4)}, {sensor.longitude.toFixed(4)}
                    </span>
                  )}
                </div>
              </div>
              
              {/* Latest readings for this sensor */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {readings
                  .filter(r => r.device_id === sensor.device_id)
                  .slice(0, 4)
                  .map((reading, index) => (
                    <div key={index} className="bg-muted rounded-lg p-3">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs text-muted-foreground capitalize">
                          {reading.reading_type.replace('_', ' ')}
                        </span>
                        {reading.battery_level && (
                          <span className={`text-xs ${getBatteryColor(reading.battery_level)}`}>
                            {reading.battery_level.toFixed(0)}%
                          </span>
                        )}
                      </div>
                      <div className="text-sm font-medium text-foreground">
                        {formatValue(reading.value, reading.unit)}
                      </div>
                      {reading.signal_strength && (
                        <div className="text-xs text-muted-foreground">
                          Signal: {reading.signal_strength} dBm
                        </div>
                      )}
                    </div>
                  ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Analytics */}
      {analytics && (
        <div className="bg-card border border-border rounded-lg p-6">
          <h4 className="text-md font-medium text-foreground mb-4">Analytics (Last 7 Days)</h4>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h5 className="text-sm font-medium text-foreground mb-3">Reading Summary</h5>
              <div className="space-y-2">
                {analytics.analytics.map((stat, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-muted rounded">
                    <span className="text-sm text-muted-foreground capitalize">
                      {stat.reading_type.replace('_', ' ')}
                    </span>
                    <div className="text-sm text-foreground">
                      <span className="font-medium">{stat.reading_count}</span> readings
                      {stat.avg_value && (
                        <span className="text-muted-foreground ml-2">
                          (avg: {Number(stat.avg_value).toFixed(2)})
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div>
              <h5 className="text-sm font-medium text-foreground mb-3">Device Status</h5>
              <div className="space-y-2">
                {analytics.deviceStatus.map((device, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-muted rounded">
                    <span className="text-sm text-foreground">{device.device_id}</span>
                    <div className="flex items-center space-x-2">
                      <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(device.status)}`}>
                        {device.status}
                      </span>
                      <span className="text-xs text-muted-foreground">{device.sensor_type}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default IoTDataPanel;
