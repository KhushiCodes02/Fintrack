const FinancialGoal = require('../models/FinancialGoal');
const Notification = require('../models/Notification');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');

exports.list = async (req, res, next) => {
  try {
    const { isCompleted } = req.query;
    const query = { user: req.userId };
    if (isCompleted !== undefined) query.isCompleted = isCompleted === 'true';

    const goals = await FinancialGoal.find(query).sort({ createdAt: -1 });

    const goalsWithProgress = goals.map((goal) => ({
      ...goal.toObject(),
      progress: goal.progress,
      remainingAmount: goal.remainingAmount,
      daysRemaining: goal.daysRemaining,
    }));

    ApiResponse.success('Goals retrieved', goalsWithProgress).send(res);
  } catch (error) {
    next(error);
  }
};

exports.create = async (req, res, next) => {
  try {
    const goal = await FinancialGoal.create({ ...req.body, user: req.userId });

    await Notification.createNotification(
      req.userId,
      'milestone',
      'New Financial Goal Created',
      `You created a new goal: ${goal.title} - $${goal.targetAmount.toFixed(2)}`,
      { goalId: goal._id, title: goal.title, targetAmount: goal.targetAmount }
    );

    res.status(201).json({
      success: true,
      message: 'Goal created successfully',
      data: goal,
    });
  } catch (error) {
    next(error);
  }
};

exports.update = async (req, res, next) => {
  try {
    const goal = await FinancialGoal.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      req.body,
      { new: true, runValidators: true }
    );

    if (!goal) throw ApiError.notFound('Goal not found');

    if (goal.isCompleted) {
      await Notification.createNotification(
        req.userId,
        'milestone',
        '🎉 Goal Achieved!',
        `Congratulations! You achieved your goal: ${goal.title}`,
        { goalId: goal._id, title: goal.title, targetAmount: goal.targetAmount }
      );
    }

    ApiResponse.success('Goal updated', goal).send(res);
  } catch (error) {
    next(error);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const goal = await FinancialGoal.findOneAndDelete({
      _id: req.params.id,
      user: req.userId,
    });
    if (!goal) throw ApiError.notFound('Goal not found');
    ApiResponse.success('Goal deleted').send(res);
  } catch (error) {
    next(error);
  }
};

exports.addProgress = async (req, res, next) => {
  try {
    const { amount } = req.body;
    const goal = await FinancialGoal.findOne({ _id: req.params.id, user: req.userId });

    if (!goal) throw ApiError.notFound('Goal not found');
    if (goal.isCompleted) throw ApiError.badRequest('Goal is already completed');

    goal.currentAmount += parseFloat(amount);
    await goal.save();

    if (goal.isCompleted) {
      await Notification.createNotification(
        req.userId,
        'milestone',
        '🎉 Goal Achieved!',
        `Congratulations! You achieved your goal: ${goal.title}`,
        { goalId: goal._id, title: goal.title, targetAmount: goal.targetAmount }
      );
    }

    ApiResponse.success('Progress updated', goal).send(res);
  } catch (error) {
    next(error);
  }
};
