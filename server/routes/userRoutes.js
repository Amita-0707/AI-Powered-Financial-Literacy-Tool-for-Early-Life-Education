const express = require('express');
const router = express.Router();
const { getUsers, getLeaderboard, getUserStats, deleteUser, updateUser } = require('../controllers/userController');
const { protect, admin } = require('../middleware/auth');

router.get('/leaderboard', protect, getLeaderboard);
router.get('/', protect, admin, getUsers);
router.get('/:id/stats', protect, admin, getUserStats);
router.delete('/:id', protect, admin, deleteUser);
router.put('/:id', protect, admin, updateUser);

module.exports = router;
