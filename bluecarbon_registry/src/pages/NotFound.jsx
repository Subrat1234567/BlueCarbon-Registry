import React from 'react';
import { useNavigate } from 'react-router-dom';
import Button from 'components/ui/Button';
import Icon from 'components/AppIcon';

const NotFound = () => {
  const navigate = useNavigate();

  const handleGoHome = () => {
    navigate('/');
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4">
      <div className="text-center max-w-md">
        <div className="flex justify-center mb-6">
          <div className="relative">
            <h1 className="text-9xl font-bold text-primary opacity-20">404</h1>
          </div>
        </div>

        <h2 className="text-2xl font-medium text-onBackground mb-2">Page Not Found</h2>
        <p className="text-onBackground/70 mb-8">
          The page you're looking for doesn't exist. Let's get you back!
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
          <Button
            variant="primary"
            icon={<Icon name="ArrowLeft" />}
            iconPosition="left"
            onClick={() => window.history?.back()}
          >
            Go Back
          </Button>

          <Button
            variant="outline"
            icon={<Icon name="Home" />}
            iconPosition="left"
            onClick={handleGoHome}
          >
            Back to Home
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-2xl">
          <Button
            variant="outline"
            icon={<Icon name="Link" />}
            iconPosition="left"
            onClick={() => navigate('/blockchain')}
            className="justify-start"
          >
            Blockchain
          </Button>
          
          <Button
            variant="outline"
            icon={<Icon name="Settings" />}
            iconPosition="left"
            onClick={() => navigate('/settings')}
            className="justify-start"
          >
            Settings
          </Button>
          
          <Button
            variant="outline"
            icon={<Icon name="HelpCircle" />}
            iconPosition="left"
            onClick={() => navigate('/help')}
            className="justify-start"
          >
            Help & Support
          </Button>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
