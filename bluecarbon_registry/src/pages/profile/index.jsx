import React, { useState, useEffect } from 'react';
import Header from '../../components/ui/Header';
import Icon from '../../components/AppIcon';
import Button from '../../components/ui/Button';

const ProfilePage = () => {
  const [userProfile, setUserProfile] = useState({
    id: '00000000-0000-0000-0000-000000000001',
    firstName: 'John',
    lastName: 'Doe',
    email: 'user@example.com',
    organization: 'Ocean Conservation Society',
    role: 'user',
    isVerified: true,
    isActive: true,
    walletAddress: '0x1234567890123456789012345678901234567890',
    phone: '+1 (555) 123-4567',
    location: 'San Francisco, CA',
    bio: 'Passionate about ocean conservation and blue carbon ecosystems. Working to restore mangrove forests and protect marine biodiversity.',
    joinDate: '2024-01-15',
    lastLogin: '2024-09-17T20:30:00Z',
    profileImage: null,
    socialLinks: {
      linkedin: 'https://linkedin.com/in/johndoe',
      twitter: 'https://twitter.com/johndoe',
      website: 'https://oceancare.org'
    }
  });

  const [userStats, setUserStats] = useState({
    totalProjects: 3,
    verifiedProjects: 2,
    carbonCreditsEarned: 1500,
    totalCarbonSequestration: 45.2,
    verificationScore: 4.8,
    projectsInReview: 1
  });

  const [recentActivity, setRecentActivity] = useState([
    {
      id: 1,
      type: 'project_approved',
      title: 'Mangrove Restoration Project Approved',
      description: 'Your mangrove restoration project in Florida has been approved and verified.',
      timestamp: '2024-09-17T18:30:00Z',
      icon: 'CheckCircle'
    },
    {
      id: 2,
      type: 'carbon_credits_minted',
      title: 'Carbon Credits Minted',
      description: '500 carbon credits have been minted for your verified project.',
      timestamp: '2024-09-16T14:20:00Z',
      icon: 'Coins'
    },
    {
      id: 3,
      type: 'project_submitted',
      title: 'New Project Submitted',
      description: 'Seagrass conservation project submitted for verification.',
      timestamp: '2024-09-15T09:15:00Z',
      icon: 'FileText'
    },
    {
      id: 4,
      type: 'profile_updated',
      title: 'Profile Updated',
      description: 'Your profile information has been updated.',
      timestamp: '2024-09-14T16:45:00Z',
      icon: 'User'
    }
  ]);

  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({ ...userProfile });
  const [saveMessage, setSaveMessage] = useState('');

  const handleEdit = () => {
    setIsEditing(true);
    setEditForm({ ...userProfile });
  };

  const handleSave = () => {
    setUserProfile({ ...editForm });
    setIsEditing(false);
    setSaveMessage('Profile updated successfully!');
    
    // Clear the success message after 3 seconds
    setTimeout(() => {
      setSaveMessage('');
    }, 3000);
    
    // Here you would typically save to backend
    console.log('Profile updated:', editForm);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditForm({ ...userProfile });
  };

  const handleInputChange = (field, value) => {
    setEditForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSocialLinkChange = (platform, value) => {
    setEditForm(prev => ({
      ...prev,
      socialLinks: {
        ...prev.socialLinks,
        [platform]: value
      }
    }));
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatDateTime = (dateString) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto py-8 px-4">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <Icon name="User" size={32} className="text-primary" />
            <h1 className="text-3xl font-bold text-foreground">User Profile</h1>
          </div>
          <div className="flex space-x-2">
            {!isEditing ? (
              <Button
                variant="outline"
                icon={<Icon name="Edit" />}
                iconPosition="left"
                onClick={handleEdit}
              >
                Edit Profile
              </Button>
            ) : (
              <>
                <Button
                  variant="outline"
                  onClick={handleCancel}
                >
                  Cancel
                </Button>
                <Button
                  variant="default"
                  onClick={handleSave}
                >
                  Save Changes
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Success Message */}
        {saveMessage && (
          <div className="mb-6 bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-md">
            <div className="flex items-center space-x-2">
              <Icon name="CheckCircle" size={20} />
              <span>{saveMessage}</span>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Overview */}
          <div className="lg:col-span-1">
            <div className="bg-card border border-border rounded-lg p-6 mb-6">
              <div className="text-center">
                <div className="w-24 h-24 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
                  <Icon name="User" size={40} color="white" />
                </div>
                <h2 className="text-xl font-semibold text-foreground">
                  {userProfile.firstName} {userProfile.lastName}
                </h2>
                <p className="text-muted-foreground mb-2">{userProfile.organization}</p>
                <div className="flex items-center justify-center space-x-2 mb-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    userProfile.role === 'admin' 
                      ? 'bg-red-100 text-red-800' 
                      : userProfile.role === 'verifier'
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-green-100 text-green-800'
                  }`}>
                    {userProfile.role.charAt(0).toUpperCase() + userProfile.role.slice(1)}
                  </span>
                  {userProfile.isVerified && (
                    <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      Verified
                    </span>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">
                  Member since {formatDate(userProfile.joinDate)}
                </p>
              </div>
            </div>

            {/* User Stats */}
            <div className="bg-card border border-border rounded-lg p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Statistics</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Total Projects</span>
                  <span className="font-semibold text-foreground">{userStats.totalProjects}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Verified Projects</span>
                  <span className="font-semibold text-foreground">{userStats.verifiedProjects}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Carbon Credits</span>
                  <span className="font-semibold text-foreground">{userStats.carbonCreditsEarned.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">CO₂ Sequestered</span>
                  <span className="font-semibold text-foreground">{userStats.totalCarbonSequestration} tons</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Verification Score</span>
                  <span className="font-semibold text-foreground">{userStats.verificationScore}/5.0</span>
                </div>
              </div>
            </div>
          </div>

          {/* Profile Details */}
          <div className="lg:col-span-2">
            <div className="bg-card border border-border rounded-lg p-6 mb-6">
              <h3 className="text-lg font-semibold text-foreground mb-6">Profile Information</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    First Name
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editForm.firstName}
                      onChange={(e) => handleInputChange('firstName', e.target.value)}
                      className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground"
                    />
                  ) : (
                    <p className="text-foreground">{userProfile.firstName}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Last Name
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editForm.lastName}
                      onChange={(e) => handleInputChange('lastName', e.target.value)}
                      className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground"
                    />
                  ) : (
                    <p className="text-foreground">{userProfile.lastName}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Email
                  </label>
                  {isEditing ? (
                    <input
                      type="email"
                      value={editForm.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground"
                    />
                  ) : (
                    <p className="text-foreground">{userProfile.email}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Phone
                  </label>
                  {isEditing ? (
                    <input
                      type="tel"
                      value={editForm.phone}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground"
                    />
                  ) : (
                    <p className="text-foreground">{userProfile.phone}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Organization
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editForm.organization}
                      onChange={(e) => handleInputChange('organization', e.target.value)}
                      className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground"
                    />
                  ) : (
                    <p className="text-foreground">{userProfile.organization}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Location
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editForm.location}
                      onChange={(e) => handleInputChange('location', e.target.value)}
                      className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground"
                    />
                  ) : (
                    <p className="text-foreground">{userProfile.location}</p>
                  )}
                </div>
              </div>

              <div className="mt-6">
                <label className="block text-sm font-medium text-foreground mb-2">
                  Bio
                </label>
                {isEditing ? (
                  <textarea
                    rows={4}
                    value={editForm.bio}
                    onChange={(e) => handleInputChange('bio', e.target.value)}
                    className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground"
                  />
                ) : (
                  <p className="text-foreground">{userProfile.bio}</p>
                )}
              </div>

              <div className="mt-6">
                <label className="block text-sm font-medium text-foreground mb-2">
                  Wallet Address
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={editForm.walletAddress}
                    onChange={(e) => handleInputChange('walletAddress', e.target.value)}
                    placeholder="0x..."
                    className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground font-mono text-sm"
                  />
                ) : (
                  <div className="flex items-center space-x-2">
                    <p className="font-mono text-sm text-foreground break-all">{userProfile.walletAddress}</p>
                    <Button
                      variant="ghost"
                      size="sm"
                      icon={<Icon name="Copy" />}
                      onClick={() => navigator.clipboard.writeText(userProfile.walletAddress)}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Social Links */}
            <div className="bg-card border border-border rounded-lg p-6 mb-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Social Links</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    LinkedIn Profile
                  </label>
                  {isEditing ? (
                    <input
                      type="url"
                      value={editForm.socialLinks.linkedin}
                      onChange={(e) => handleSocialLinkChange('linkedin', e.target.value)}
                      placeholder="https://linkedin.com/in/yourprofile"
                      className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground"
                    />
                  ) : (
                    <div className="flex items-center space-x-3">
                      <Icon name="Linkedin" size={20} className="text-blue-600" />
                      <a 
                        href={userProfile.socialLinks.linkedin} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-primary hover:text-primary/80"
                      >
                        {userProfile.socialLinks.linkedin}
                      </a>
                    </div>
                  )}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Twitter Profile
                  </label>
                  {isEditing ? (
                    <input
                      type="url"
                      value={editForm.socialLinks.twitter}
                      onChange={(e) => handleSocialLinkChange('twitter', e.target.value)}
                      placeholder="https://twitter.com/yourprofile"
                      className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground"
                    />
                  ) : (
                    <div className="flex items-center space-x-3">
                      <Icon name="Twitter" size={20} className="text-blue-400" />
                      <a 
                        href={userProfile.socialLinks.twitter} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-primary hover:text-primary/80"
                      >
                        {userProfile.socialLinks.twitter}
                      </a>
                    </div>
                  )}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Personal Website
                  </label>
                  {isEditing ? (
                    <input
                      type="url"
                      value={editForm.socialLinks.website}
                      onChange={(e) => handleSocialLinkChange('website', e.target.value)}
                      placeholder="https://yourwebsite.com"
                      className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground"
                    />
                  ) : (
                    <div className="flex items-center space-x-3">
                      <Icon name="Globe" size={20} className="text-green-600" />
                      <a 
                        href={userProfile.socialLinks.website} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-primary hover:text-primary/80"
                      >
                        {userProfile.socialLinks.website}
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-card border border-border rounded-lg p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Recent Activity</h3>
              <div className="space-y-4">
                {recentActivity.map((activity) => (
                  <div key={activity.id} className="flex items-start space-x-3 p-3 bg-muted rounded-lg">
                    <Icon name={activity.icon} size={20} className="text-primary mt-1" />
                    <div className="flex-1">
                      <h4 className="text-sm font-medium text-foreground">{activity.title}</h4>
                      <p className="text-xs text-muted-foreground">{activity.description}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {formatDateTime(activity.timestamp)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ProfilePage;
