const express = require('express');
const { getAllUsers, toggleUserStatus, getStats, getAllCards, getContactMessages, updateContactStatus, deleteContactMessage } = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRole } = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(protect, authorizeRole('admin'));

router.get('/users', getAllUsers);
router.put('/users/:id/status', toggleUserStatus);
router.get('/stats', getStats);
router.get('/cards', getAllCards);
router.get('/contacts', getContactMessages);
router.put('/contacts/:id', updateContactStatus);
router.delete('/contacts/:id', deleteContactMessage);

module.exports = router;
