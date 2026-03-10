const User = require('../models/User');

const getUsers = async (req, res) => {
  try {
    const users = await User.find({}, 'email first_name last_name organization role is_active is_verified createdAt')
      .sort({ createdAt: -1 });
    const mapped = users.map(u => ({
      id: u._id,
      email: u.email,
      first_name: u.first_name,
      last_name: u.last_name,
      organization: u.organization,
      role: u.role,
      is_active: u.is_active,
      is_verified: u.is_verified,
      created_at: u.createdAt
    }));
    res.json({ success: true, data: mapped });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch users' });
  }
};

const getUserById = async (req, res) => {
  try {
    const u = await User.findById(req.params.id).select('email first_name last_name organization role wallet_address is_active is_verified createdAt');
    const user = u && {
      id: u._id,
      email: u.email,
      first_name: u.first_name,
      last_name: u.last_name,
      organization: u.organization,
      role: u.role,
      wallet_address: u.wallet_address,
      is_active: u.is_active,
      is_verified: u.is_verified,
      created_at: u.createdAt
    };
    
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    
    res.json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch user' });
  }
};

const updateUser = async (req, res) => {
  try {
    const updates = {
      first_name: req.body.first_name,
      last_name: req.body.last_name,
      organization: req.body.organization,
      wallet_address: req.body.wallet_address
    };
    Object.keys(updates).forEach(key => updates[key] === undefined && delete updates[key]);
    const u = await User.findByIdAndUpdate(req.params.id, updates, { new: true }).select('email first_name last_name organization role wallet_address is_active is_verified');
    const updated = u && {
      id: u._id,
      email: u.email,
      first_name: u.first_name,
      last_name: u.last_name,
      organization: u.organization,
      role: u.role,
      wallet_address: u.wallet_address,
      is_active: u.is_active,
      is_verified: u.is_verified
    };
    
    if (!updated) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    
    res.json({ success: true, data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update user' });
  }
};

const deleteUser = async (req, res) => {
  try {
    const deleted = await User.findByIdAndDelete(req.params.id);
    
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    
    res.json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete user' });
  }
};

const getUserStats = async (req, res) => {
  try {
    const [total, active, verified, admins, verifiers, regularUsers] = await Promise.all([
      User.countDocuments({}),
      User.countDocuments({ is_active: true }),
      User.countDocuments({ is_verified: true }),
      User.countDocuments({ role: 'admin' }),
      User.countDocuments({ role: 'verifier' }),
      User.countDocuments({ role: 'user' })
    ]);
    res.json({ success: true, data: { total, active, verified, admins, verifiers, users: regularUsers } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch user stats' });
  }
};

const assignRole = async (req, res) => {
  try {
    const u = await User.findByIdAndUpdate(req.params.id, { role: req.body.role }, { new: true }).select('email first_name last_name role');
    const updated = u && { id: u._id, email: u.email, first_name: u.first_name, last_name: u.last_name, role: u.role };
    
    if (!updated) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    
    res.json({ success: true, data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to assign role' });
  }
};

const deactivateUser = async (req, res) => {
  try {
    const u = await User.findByIdAndUpdate(req.params.id, { is_active: false }, { new: true }).select('email first_name last_name is_active');
    const updated = u && { id: u._id, email: u.email, first_name: u.first_name, last_name: u.last_name, is_active: u.is_active };
    
    if (!updated) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    
    res.json({ success: true, data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to deactivate user' });
  }
};

module.exports = {
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
  getUserStats,
  assignRole,
  deactivateUser
};
