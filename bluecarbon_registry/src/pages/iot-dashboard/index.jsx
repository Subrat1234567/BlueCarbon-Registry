import React from 'react';
import IoTDataPanel from './components/IoTDataPanel';

const IoTDashboard = () => {
  // In a real app, this would come from route params or context
  const projectId = '00000000-0000-0000-0000-000000000001'; // Sample project ID

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">IoT Sensor Dashboard</h1>
          <p className="text-muted-foreground">
            Real-time monitoring of environmental sensors and GPS data for carbon credit projects
          </p>
        </div>
        
        <IoTDataPanel projectId={projectId} />
      </div>
    </div>
  );
};

export default IoTDashboard;
