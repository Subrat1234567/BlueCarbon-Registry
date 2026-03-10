const nodemailer = require('nodemailer');
const logger = require('./logger');

// Create transporter
const createTransporter = () => {
  return nodemailer.createTransporter({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    secure: process.env.SMTP_PORT == 465, // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
};

// Email templates
const templates = {
  emailVerification: {
    subject: 'Verify Your Email - BlueCarbon Registry',
    html: (data) => `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Verify Your Email</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #2E7D32; color: white; padding: 20px; text-align: center; }
          .content { padding: 30px; background: #f9f9f9; }
          .button { display: inline-block; padding: 12px 30px; background: #2E7D32; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🌊 BlueCarbon Registry</h1>
          </div>
          <div class="content">
            <h2>Welcome, ${data.name}!</h2>
            <p>Thank you for registering with BlueCarbon Registry. To complete your registration and start managing your blue carbon projects, please verify your email address.</p>
            <p>Click the button below to verify your email:</p>
            <a href="${data.verificationLink}" class="button">Verify Email Address</a>
            <p>If the button doesn't work, you can copy and paste this link into your browser:</p>
            <p><a href="${data.verificationLink}">${data.verificationLink}</a></p>
            <p>This link will expire in 24 hours for security reasons.</p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} BlueCarbon Registry. All rights reserved.</p>
            <p>If you didn't create an account, please ignore this email.</p>
          </div>
        </div>
      </body>
      </html>
    `
  },
  
  passwordReset: {
    subject: 'Reset Your Password - BlueCarbon Registry',
    html: (data) => `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Reset Your Password</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #2E7D32; color: white; padding: 20px; text-align: center; }
          .content { padding: 30px; background: #f9f9f9; }
          .button { display: inline-block; padding: 12px 30px; background: #2E7D32; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 14px; }
          .warning { background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 5px; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🌊 BlueCarbon Registry</h1>
          </div>
          <div class="content">
            <h2>Password Reset Request</h2>
            <p>Hello ${data.name},</p>
            <p>We received a request to reset your password for your BlueCarbon Registry account.</p>
            <p>Click the button below to reset your password:</p>
            <a href="${data.resetLink}" class="button">Reset Password</a>
            <p>If the button doesn't work, you can copy and paste this link into your browser:</p>
            <p><a href="${data.resetLink}">${data.resetLink}</a></p>
            <div class="warning">
              <strong>Security Notice:</strong> This link will expire in 1 hour for security reasons. If you didn't request this password reset, please ignore this email and your password will remain unchanged.
            </div>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} BlueCarbon Registry. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `
  },

  projectSubmitted: {
    subject: 'Project Submitted for Verification - BlueCarbon Registry',
    html: (data) => `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Project Submitted</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #2E7D32; color: white; padding: 20px; text-align: center; }
          .content { padding: 30px; background: #f9f9f9; }
          .project-info { background: white; padding: 20px; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🌊 BlueCarbon Registry</h1>
          </div>
          <div class="content">
            <h2>Project Submitted Successfully</h2>
            <p>Hello ${data.name},</p>
            <p>Your blue carbon project has been successfully submitted for verification.</p>
            <div class="project-info">
              <h3>Project Details:</h3>
              <p><strong>Project Name:</strong> ${data.projectName}</p>
              <p><strong>Ecosystem Type:</strong> ${data.ecosystemType}</p>
              <p><strong>Location:</strong> ${data.location}</p>
              <p><strong>Project ID:</strong> ${data.projectId}</p>
            </div>
            <p>Our verification team will review your project and contact you within 5-7 business days with the next steps.</p>
            <p>You can track your project status by logging into your account.</p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} BlueCarbon Registry. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `
  },

  verificationAssigned: {
    subject: 'New Verification Assignment - BlueCarbon Registry',
    html: (data) => `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Verification Assignment</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #2E7D32; color: white; padding: 20px; text-align: center; }
          .content { padding: 30px; background: #f9f9f9; }
          .project-info { background: white; padding: 20px; border-radius: 5px; margin: 20px 0; }
          .button { display: inline-block; padding: 12px 30px; background: #2E7D32; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🌊 BlueCarbon Registry</h1>
          </div>
          <div class="content">
            <h2>New Verification Assignment</h2>
            <p>Hello ${data.name},</p>
            <p>You have been assigned a new project for verification.</p>
            <div class="project-info">
              <h3>Project Details:</h3>
              <p><strong>Project Name:</strong> ${data.projectName}</p>
              <p><strong>Ecosystem Type:</strong> ${data.ecosystemType}</p>
              <p><strong>Location:</strong> ${data.location}</p>
              <p><strong>Priority:</strong> ${data.priority}</p>
              <p><strong>Due Date:</strong> ${data.dueDate}</p>
            </div>
            <p>Please log into the verification portal to begin the review process.</p>
            <a href="${data.verificationLink}" class="button">Start Verification</a>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} BlueCarbon Registry. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `
  }
};

// Send email
const sendEmail = async ({ to, subject, template, data, html, text }) => {
  try {
    const transporter = createTransporter();
    
    let emailContent = {};
    
    if (template && templates[template]) {
      emailContent = {
        subject: templates[template].subject || subject,
        html: templates[template].html(data)
      };
    } else {
      emailContent = {
        subject,
        html: html || text,
        text
      };
    }

    const mailOptions = {
      from: process.env.FROM_EMAIL || 'noreply@bluecarbonregistry.org',
      to,
      ...emailContent
    };

    const result = await transporter.sendMail(mailOptions);
    logger.info(`Email sent successfully to ${to}: ${result.messageId}`);
    return result;
  } catch (error) {
    logger.error('Failed to send email:', error);
    throw error;
  }
};

// Send bulk emails
const sendBulkEmails = async (emails) => {
  const results = [];
  
  for (const email of emails) {
    try {
      const result = await sendEmail(email);
      results.push({ success: true, to: email.to, messageId: result.messageId });
    } catch (error) {
      results.push({ success: false, to: email.to, error: error.message });
    }
  }
  
  return results;
};

// Verify email configuration
const verifyEmailConfig = async () => {
  try {
    const transporter = createTransporter();
    await transporter.verify();
    logger.info('Email configuration verified successfully');
    return true;
  } catch (error) {
    logger.error('Email configuration verification failed:', error);
    return false;
  }
};

module.exports = {
  sendEmail,
  sendBulkEmails,
  verifyEmailConfig,
  templates
};
