const RecurringTransaction = require('../models/RecurringTransaction');
const Transaction = require('../models/Transaction');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');

exports.list = async (req, res, next) => {
  try {
    const { isActive } = req.query;
    const query = { user: req.userId };
    if (isActive !== undefined) query.isActive = isActive === 'true';

    const recurring = await RecurringTransaction.find(query).sort({ nextDate: 1 });
    ApiResponse.success('Recurring transactions retrieved', recurring).send(res);
  } catch (error) {
    next(error);
  }
};

exports.create = async (req, res, next) => {
  try {
    const recurring = await RecurringTransaction.create({
      ...req.body,
      user: req.userId,
    });

    res.status(201).json({
      success: true,
      message: 'Recurring transaction created',
      data: recurring,
    });
  } catch (error) {
    next(error);
  }
};

exports.update = async (req, res, next) => {
  try {
    const recurring = await RecurringTransaction.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      req.body,
      { new: true, runValidators: true }
    );
    if (!recurring) throw ApiError.notFound('Recurring transaction not found');
    ApiResponse.success('Recurring transaction updated', recurring).send(res);
  } catch (error) {
    next(error);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const recurring = await RecurringTransaction.findOneAndDelete({
      _id: req.params.id,
      user: req.userId,
    });
    if (!recurring) throw ApiError.notFound('Recurring transaction not found');
    ApiResponse.success('Recurring transaction deleted').send(res);
  } catch (error) {
    next(error);
  }
};

exports.processRecurring = async () => {
  try {
    const now = new Date();
    const dueItems = await RecurringTransaction.find({
      isActive: true,
      nextDate: { $lte: now },
    });

    for (const item of dueItems) {
      await Transaction.create({
        user: item.user,
        type: item.type,
        category: item.category,
        amount: item.amount,
        description: `${item.description || item.category} (Recurring)`,
        paymentMethod: item.paymentMethod,
        isRecurring: true,
        date: now,
      });

      item.occurrences += 1;
      item.lastProcessed = now;
      item.nextDate = item.calculateNextDate();

      if (item.maxOccurrences > 0 && item.occurrences >= item.maxOccurrences) {
        item.isActive = false;
      }

      if (item.endDate && item.nextDate > item.endDate) {
        item.isActive = false;
      }

      await item.save();
    }

    return { processed: dueItems.length };
  } catch (error) {
    console.error('Recurring processing error:', error);
    return { processed: 0, error: error.message };
  }
};
