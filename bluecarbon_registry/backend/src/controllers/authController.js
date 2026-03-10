const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const logger = require('../utils/logger');
const { sendEmail } = require('../utils/emailService');
const User = require('../models/User');

// Generate JWT tokens
const generateTokens = (user) => {
  const payload = {
  id: user._id?.toString ? user._id.toString() : user.id,
  email: user.email,
  role: user.role
  };

  const accessToken = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });

  const refreshToken = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d'
  });

  return { accessToken, refreshToken };
};

// Register new user
const register = async (req, res) => {
  try {
    const { email, password, first_name, last_name, organization, role = 'user' } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists'
      });
    }

    // Hash password
    const saltRounds = 12;
    const password_hash = await bcrypt.hash(password, saltRounds);

    // Generate email verification token
    const email_verification_token = crypto.randomBytes(32).toString('hex');

    // Create user
    const userDoc = await User.create({
      email,
      password_hash,
      first_name,
      last_name,
      organization,
      role,
      email_verification_token
    });

    // Send verification email
    try {
      await sendEmail({
        to: email,
        subject: 'Verify Your Email - BlueCarbon Registry',
        template: 'emailVerification',
        data: {
          name: `${first_name} ${last_name}`,
          verificationLink: `${process.env.FRONTEND_URL}/verify-email?token=${email_verification_token}`
        }
      });
    } catch (emailError) {
      logger.error('Failed to send verification email:', emailError);
      // Don't fail registration if email fails
    }

    logger.info(`New user registered: ${email}`);

    res.status(201).json({
      success: true,
      message: 'User registered successfully. Please check your email for verification.',
      data: {
        id: userDoc._id,
        email: userDoc.email,
        first_name: userDoc.first_name,
        last_name: userDoc.last_name,
        role: userDoc.role,
        organization: userDoc.organization,
        created_at: userDoc.createdAt
      }
    });
  } catch (error) {
    logger.error('Error registering user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to register user',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Login user
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const userDoc = await User.findOne({ email }).lean(false);
    if (!userDoc) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Check if user is active
    if (!userDoc.is_active) {
      return res.status(401).json({
        success: false,
        message: 'Account is deactivated. Please contact support.'
      });
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, userDoc.password_hash);
    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Generate tokens
    const { accessToken, refreshToken } = generateTokens(userDoc);

    // Update last login
    userDoc.last_login = new Date();
    await userDoc.save();

    logger.info(`User logged in: ${email}`);

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: userDoc._id,
          email: userDoc.email,
          first_name: userDoc.first_name,
          last_name: userDoc.last_name,
          role: userDoc.role,
          organization: userDoc.organization,
          is_verified: userDoc.is_verified,
          wallet_address: userDoc.wallet_address
        },
        accessToken,
        refreshToken
      }
    });
  } catch (error) {
    logger.error('Error logging in user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to login',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Logout user
const logout = async (req, res) => {
  try {
    // In a more sophisticated setup, you might want to blacklist the token
    // For now, we'll just return success
    logger.info(`User logged out: ${req.user.email}`);

    res.json({
      success: true,
      message: 'Logout successful'
    });
  } catch (error) {
    logger.error('Error logging out user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to logout',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Refresh token
const refreshToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: 'Refresh token is required'
      });
    }

    // Verify refresh token
    const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);
    
    // Find user
    const userDoc = await User.findById(decoded.id);
    if (!userDoc || !userDoc.is_active) {
      return res.status(401).json({
        success: false,
        message: 'Invalid refresh token'
      });
    }

    // Generate new tokens
    const { accessToken, refreshToken: newRefreshToken } = generateTokens(userDoc);

    res.json({
      success: true,
      message: 'Token refreshed successfully',
      data: {
        accessToken,
        refreshToken: newRefreshToken
      }
    });
  } catch (error) {
    logger.error('Error refreshing token:', error);
    res.status(401).json({
      success: false,
      message: 'Invalid refresh token',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Forgot password
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const userDoc = await User.findOne({ email });
    if (!userDoc) {
      // Don't reveal if user exists or not
      return res.json({
        success: true,
        message: 'If an account with that email exists, a password reset link has been sent.'
      });
    }

    // Generate reset token
    const password_reset_token = crypto.randomBytes(32).toString('hex');
    const password_reset_expires = new Date(Date.now() + 3600000); // 1 hour

    // Update user with reset token
    userDoc.password_reset_token = password_reset_token;
    userDoc.password_reset_expires = password_reset_expires;
    await userDoc.save();

    // Send reset email
    try {
      await sendEmail({
        to: email,
        subject: 'Reset Your Password - BlueCarbon Registry',
        template: 'passwordReset',
        data: {
          name: `${userDoc.first_name} ${userDoc.last_name}`,
          resetLink: `${process.env.FRONTEND_URL}/reset-password?token=${password_reset_token}`
        }
      });
    } catch (emailError) {
      logger.error('Failed to send password reset email:', emailError);
      return res.status(500).json({
        success: false,
        message: 'Failed to send password reset email'
      });
    }

    logger.info(`Password reset requested for: ${email}`);

    res.json({
      success: true,
      message: 'If an account with that email exists, a password reset link has been sent.'
    });
  } catch (error) {
    logger.error('Error processing forgot password:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process password reset request',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Reset password
const resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;

    // Find user with valid reset token
    const userDoc = await User.findOne({
      password_reset_token: token,
      password_reset_expires: { $gt: new Date() }
    });

    if (!userDoc) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired reset token'
      });
    }

    // Hash new password
    const saltRounds = 12;
    const password_hash = await bcrypt.hash(password, saltRounds);

    // Update user password and clear reset token
    userDoc.password_hash = password_hash;
    userDoc.password_reset_token = undefined;
    userDoc.password_reset_expires = undefined;
    await userDoc.save();

    logger.info(`Password reset completed for: ${userDoc.email}`);

    res.json({
      success: true,
      message: 'Password reset successfully'
    });
  } catch (error) {
    logger.error('Error resetting password:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to reset password',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Verify email
const verifyEmail = async (req, res) => {
  try {
    const { token } = req.body;

    const userDoc = await User.findOne({ email_verification_token: token });

    if (!userDoc) {
      return res.status(400).json({
        success: false,
        message: 'Invalid verification token'
      });
    }

    if (userDoc.is_verified) {
      return res.status(400).json({
        success: false,
        message: 'Email already verified'
      });
    }

    // Update user as verified
    userDoc.is_verified = true;
    userDoc.email_verified_at = new Date();
    userDoc.email_verification_token = undefined;
    await userDoc.save();

    logger.info(`Email verified for: ${userDoc.email}`);

    res.json({
      success: true,
      message: 'Email verified successfully'
    });
  } catch (error) {
    logger.error('Error verifying email:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to verify email',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Resend verification email
const resendVerification = async (req, res) => {
  try {
    const { email } = req.body;

    const userDoc = await User.findOne({ email });
    if (!userDoc) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (userDoc.is_verified) {
      return res.status(400).json({
        success: false,
        message: 'Email already verified'
      });
    }

    // Generate new verification token
    const email_verification_token = crypto.randomBytes(32).toString('hex');
    userDoc.email_verification_token = email_verification_token;
    await userDoc.save();

    // Send verification email
    try {
      await sendEmail({
        to: email,
        subject: 'Verify Your Email - BlueCarbon Registry',
        template: 'emailVerification',
        data: {
          name: `${userDoc.first_name} ${userDoc.last_name}`,
          verificationLink: `${process.env.FRONTEND_URL}/verify-email?token=${email_verification_token}`
        }
      });
    } catch (emailError) {
      logger.error('Failed to send verification email:', emailError);
      return res.status(500).json({
        success: false,
        message: 'Failed to send verification email'
      });
    }

    res.json({
      success: true,
      message: 'Verification email sent successfully'
    });
  } catch (error) {
    logger.error('Error resending verification email:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to resend verification email',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Get user profile
const getProfile = async (req, res) => {
  try {
    const user = await db('users')
      // placeholder to keep structure for now
      ;
    const userDoc = await User.findById(req.user.id)
      .select('email first_name last_name organization role wallet_address is_verified createdAt last_login');

    if (!userDoc) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: {
        id: userDoc._id,
        email: userDoc.email,
        first_name: userDoc.first_name,
        last_name: userDoc.last_name,
        organization: userDoc.organization,
        role: userDoc.role,
        wallet_address: userDoc.wallet_address,
        is_verified: userDoc.is_verified,
        created_at: userDoc.createdAt,
        last_login: userDoc.last_login
      }
    });
  } catch (error) {
    logger.error('Error fetching user profile:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch profile',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Update user profile
const updateProfile = async (req, res) => {
  try {
    const { first_name, last_name, organization, wallet_address } = req.body;

    const userDoc = await User.findById(req.user.id);
    if (!userDoc) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    if (first_name !== undefined) userDoc.first_name = first_name;
    if (last_name !== undefined) userDoc.last_name = last_name;
    if (organization !== undefined) userDoc.organization = organization;
    if (wallet_address !== undefined) userDoc.wallet_address = wallet_address;
    await userDoc.save();

    logger.info(`Profile updated for user: ${req.user.email}`);

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        id: userDoc._id,
        email: userDoc.email,
        first_name: userDoc.first_name,
        last_name: userDoc.last_name,
        organization: userDoc.organization,
        role: userDoc.role,
        wallet_address: userDoc.wallet_address,
        is_verified: userDoc.is_verified
      }
    });
  } catch (error) {
    logger.error('Error updating profile:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Change password
const changePassword = async (req, res) => {
  try {
    const { current_password, new_password } = req.body;

    // Get user with password hash
    const userDoc = await User.findById(req.user.id);
    if (!userDoc) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Verify current password
    const isValidPassword = await bcrypt.compare(current_password, userDoc.password_hash);
    if (!isValidPassword) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    // Hash new password
    const saltRounds = 12;
    const password_hash = await bcrypt.hash(new_password, saltRounds);

    // Update password
    userDoc.password_hash = password_hash;
    await userDoc.save();

    logger.info(`Password changed for user: ${req.user.email}`);

    res.json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    logger.error('Error changing password:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to change password',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

module.exports = {
  register,
  login,
  logout,
  refreshToken,
  forgotPassword,
  resetPassword,
  verifyEmail,
  resendVerification,
  getProfile,
  updateProfile,
  changePassword
};
