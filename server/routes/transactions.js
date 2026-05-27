const express = require('express');
const router = express.Router();
const transactionController = require('../controllers/transactionController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createTransactionValidator, updateTransactionValidator, listTransactionsValidator } = require('../validators/transactionValidator');

router.use(protect);

router.get('/', listTransactionsValidator, validate, transactionController.list);
router.get('/summary', transactionController.getSummary);
router.get('/monthly', transactionController.getMonthlyData);
router.get('/:id', transactionController.getById);
router.post('/', createTransactionValidator, validate, transactionController.create);
router.put('/:id', updateTransactionValidator, validate, transactionController.update);
router.delete('/:id', transactionController.remove);

module.exports = router;
