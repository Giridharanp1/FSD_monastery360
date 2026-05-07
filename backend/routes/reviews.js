const express = require('express');
const router = express.Router();
const { getByMonastery, create, remove, getAll } = require('../controllers/reviewController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/', protect, adminOnly, getAll);
router.get('/monastery/:monasteryId', getByMonastery);
router.post('/', protect, create);
router.delete('/:id', protect, remove);

module.exports = router;
