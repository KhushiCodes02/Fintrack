const express = require('express');
const router = express.Router();
const goalController = require('../controllers/goalController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createGoalValidator, updateGoalValidator, addProgressValidator } = require('../validators/goalValidator');

router.use(protect);

router.get('/', goalController.list);
router.post('/', createGoalValidator, validate, goalController.create);
router.put('/:id', updateGoalValidator, validate, goalController.update);
router.put('/:id/progress', addProgressValidator, validate, goalController.addProgress);
router.delete('/:id', goalController.remove);

module.exports = router;
