const { sequelize } = require('../config/db');
const { User, Card, Transaction, BillingStatement, ContactMessage } = require('../models');
const { Op } = require('sequelize');

// @desc   Get all users (admin)
// @route  GET /api/admin/users
const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ['password'] },
      order: [['createdAt', 'DESC']],
    });
    res.json({ success: true, count: users.length, users });
  } catch (error) {
    next(error);
  }
};

// @desc   Toggle user active/inactive
// @route  PUT /api/admin/users/:id/status
const toggleUserStatus = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id, { attributes: { exclude: ['password'] } });
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    if (user.role === 'admin') return res.status(403).json({ success: false, message: 'Cannot deactivate admin.' });

    user.status = user.status === 'active' ? 'inactive' : 'active';
    await user.save();
    res.json({ success: true, message: `User ${user.status}.`, user });
  } catch (error) {
    next(error);
  }
};

// @desc   Get app-wide stats (admin)
// @route  GET /api/admin/stats
const getStats = async (req, res, next) => {
  try {
    const totalUsers = await User.count({ where: { role: 'user' } });
    const activeUsers = await User.count({ where: { role: 'user', status: 'active' } });
    const totalCards = await Card.count();
    const totalTransactions = await Transaction.count();
    const [result] = await sequelize.query(
      'SELECT SUM(currentOutstanding) as totalOutstanding, SUM(creditLimit) as totalLimit FROM cards'
    );
    const newMessages = await ContactMessage.count({ where: { status: 'new' } });

    res.json({
      success: true,
      stats: {
        totalUsers,
        activeUsers,
        totalCards,
        totalTransactions,
        totalOutstanding: result[0].totalOutstanding || 0,
        totalLimit: result[0].totalLimit || 0,
        newMessages,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc   Get all cards (admin)
// @route  GET /api/admin/cards
const getAllCards = async (req, res, next) => {
  try {
    const cards = await Card.findAll({
      include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email'] }],
      order: [['createdAt', 'DESC']],
    });
    res.json({ success: true, count: cards.length, cards });
  } catch (error) {
    next(error);
  }
};

// @desc   Get contact messages (admin)
// @route  GET /api/admin/contacts
const getContactMessages = async (req, res, next) => {
  try {
    const messages = await ContactMessage.findAll({ order: [['createdAt', 'DESC']] });
    res.json({ success: true, count: messages.length, messages });
  } catch (error) {
    next(error);
  }
};

// @desc   Update contact message status (admin)
// @route  PUT /api/admin/contacts/:id
const updateContactStatus = async (req, res, next) => {
  try {
    if (!['new', 'read', 'replied', 'closed'].includes(req.body.status)) {
      return res.status(400).json({ success: false, message: 'Status must be new, read, replied, or closed.' });
    }
    const msg = await ContactMessage.findByPk(req.params.id);
    if (!msg) return res.status(404).json({ success: false, message: 'Message not found.' });
    await msg.update({ status: req.body.status });
    res.json({ success: true, message: 'Status updated.', msg });
  } catch (error) {
    next(error);
  }
};

const deleteContactMessage = async (req, res, next) => {
  try {
    const msg = await ContactMessage.findByPk(req.params.id);
    if (!msg) return res.status(404).json({ success: false, message: 'Message not found.' });
    await msg.destroy();
    res.json({ success: true, message: 'Contact message deleted.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllUsers, toggleUserStatus, getStats, getAllCards, getContactMessages, updateContactStatus, deleteContactMessage };
