const express = require('express');
const router = express.Router();
const budgetController = require('../controllers/budgetController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createBudgetValidator, updateBudgetValidator, listBudgetsValidator } = require('../validators/budgetValidator');

router.use(protect);

router.get('/', listBudgetsValidator, validate, budgetController.list);
router.post('/', createBudgetValidator, validate, budgetController.create);
router.put('/:id', updateBudgetValidator, validate, budgetController.update);
router.delete('/:id', budgetController.remove);

module.exports = router;
