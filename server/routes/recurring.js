const express = require('express');
const router = express.Router();
const recurringController = require('../controllers/recurringController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/', recurringController.list);
router.post('/', recurringController.create);
router.put('/:id', recurringController.update);
router.delete('/:id', recurringController.remove);

module.exports = router;
