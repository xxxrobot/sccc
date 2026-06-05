const express = require('express');
const User = require('../models/User');
const { generateToken, authMiddleware } = require('../middleware/auth');

const router = express.Router();

/**
 * POST /api/user/register
 * Register a new user with phone number as username.
 * Body: { phone, password, name, userType, address?, creditCode?, idCard? }
 */
router.post('/register', async (req, res) => {
  try {
    const { phone, password, name, userType, address, creditCode, idCard } = req.body;

    // Validate required fields
    if (!phone || !password || !name || !userType) {
      return res.status(400).json({
        success: false,
        message: '缺少必填字段: phone, password, name, userType',
      });
    }

    // Validate phone format (simple Chinese mobile number validation)
    if (!/^1[3-9]\d{9}$/.test(phone)) {
      return res.status(400).json({
        success: false,
        message: '手机号格式不正确',
      });
    }

    // Validate password length
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: '密码长度不能少于6位',
      });
    }

    // Check if phone already exists
    const existingUser = await User.findOne({ where: { phone } });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: '该手机号已注册',
      });
    }

    // Create user with hashed password
    const user = await User.create({
      phone,
      password: User.hashPassword(password),
      name,
      userType,
      address,
      creditCode: creditCode || '',
      idCard: idCard || '',
    });

    // Generate JWT token
    const token = generateToken(user);

    res.status(201).json({
      success: true,
      message: '注册成功',
      data: {
        user: user.toSafeJSON(),
        token,
      },
    });
  } catch (error) {
    console.error('Failed to register user:', error);
    res.status(500).json({
      success: false,
      message: '注册失败',
      error: error.message,
    });
  }
});

/**
 * POST /api/user/login
 * Login with phone number and password.
 * Body: { phone, password }
 */
router.post('/login', async (req, res) => {
  try {
    const { phone, password } = req.body;

    // Validate required fields
    if (!phone || !password) {
      return res.status(400).json({
        success: false,
        message: '请输入手机号和密码',
      });
    }

    // Find user by phone
    const user = await User.findOne({ where: { phone } });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: '手机号未注册',
      });
    }

    // Check user status
    if (user.status === 0) {
      return res.status(403).json({
        success: false,
        message: '账号已被禁用，请联系管理员',
      });
    }

    // Verify password
    if (!user.verifyPassword(password)) {
      return res.status(401).json({
        success: false,
        message: '密码错误',
      });
    }

    // Generate JWT token
    const token = generateToken(user);

    res.json({
      success: true,
      message: '登录成功',
      data: {
        user: user.toSafeJSON(),
        token,
      },
    });
  } catch (error) {
    console.error('Failed to login:', error);
    res.status(500).json({
      success: false,
      message: '登录失败',
      error: error.message,
    });
  }
});

/**
 * GET /api/user/profile
 * Get current user's profile (requires authentication).
 */
router.get('/profile', authMiddleware, async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: '用户不存在',
      });
    }

    res.json({
      success: true,
      data: user.toSafeJSON(),
    });
  } catch (error) {
    console.error('Failed to get profile:', error);
    res.status(500).json({
      success: false,
      message: '获取用户信息失败',
      error: error.message,
    });
  }
});

/**
 * PUT /api/user/profile
 * Update current user's profile (requires authentication).
 * Body: { name?, address?, creditCode?, idCard? }
 */
router.put('/profile', authMiddleware, async (req, res) => {
  try {
    const { name, address, creditCode, idCard } = req.body;
    const user = await User.findByPk(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: '用户不存在',
      });
    }

    // Update allowed fields only
    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (address !== undefined) updateData.address = address;
    if (creditCode !== undefined) updateData.creditCode = creditCode;
    if (idCard !== undefined) updateData.idCard = idCard;

    await user.update(updateData);

    res.json({
      success: true,
      message: '更新成功',
      data: user.toSafeJSON(),
    });
  } catch (error) {
    console.error('Failed to update profile:', error);
    res.status(500).json({
      success: false,
      message: '更新用户信息失败',
      error: error.message,
    });
  }
});

/**
 * PUT /api/user/password
 * Change password (requires authentication).
 * Body: { oldPassword, newPassword }
 */
router.put('/password', authMiddleware, async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const user = await User.findByPk(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: '用户不存在',
      });
    }

    // Verify old password
    if (!user.verifyPassword(oldPassword)) {
      return res.status(400).json({
        success: false,
        message: '原密码错误',
      });
    }

    // Validate new password
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: '新密码长度不能少于6位',
      });
    }

    // Update password
    user.password = User.hashPassword(newPassword);
    await user.save();

    res.json({
      success: true,
      message: '密码修改成功',
    });
  } catch (error) {
    console.error('Failed to change password:', error);
    res.status(500).json({
      success: false,
      message: '修改密码失败',
      error: error.message,
    });
  }
});

module.exports = router;
