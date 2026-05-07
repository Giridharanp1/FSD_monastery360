const express = require('express');
const router = express.Router();
const { getAll, getOne, create, update, remove, upload } = require('../controllers/archiveController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/', getAll);
router.get('/:id', getOne);
router.post('/', protect, adminOnly, upload.single('file'), create);
router.put('/:id', protect, adminOnly, update);
router.delete('/:id', protect, adminOnly, remove);

module.exports = router;
