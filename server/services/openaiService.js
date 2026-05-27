const OpenAI = require('openai');
const logger = require('../utils/logger');

class OpenAIService {
  constructor() {
    this.client = null;
    this.available = false;
    this.init();
  }

  init() {
    if (process.env.OPENAI_API_KEY) {
      try {
        this.client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
        this.available = true;
        logger.info('OpenAI service initialized');
      } catch (error) {
        logger.warn('Failed to initialize OpenAI:', error.message);
      }
    } else {
      logger.warn('OpenAI API key not configured. Using fallback insights.');
    }
  }

  isAvailable() {
    return this.available;
  }

  buildSpendingPrompt(financialData) {
    const { currIncome, currExpenses, prevIncome, prevExpenses, categoryData, topCategory } = financialData;

    return `Analyze the following personal financial data and provide actionable insights:

CURRENT MONTH:
- Income: $${currIncome}
- Expenses: $${currExpenses}
- Savings: $${(currIncome - currExpenses).toFixed(2)}
- Savings Ratio: ${currIncome > 0 ? ((currExpenses / currIncome) * 100).toFixed(1) : 0}%

PREVIOUS MONTH:
- Income: $${prevIncome}
- Expenses: $${prevExpenses}

EXPENSE CATEGORIES:
${categoryData.map((c) => `- ${c._id}: $${c.total}`).join('\n')}

TOP CATEGORY: ${topCategory}

INSTRUCTIONS:
Generate 3-5 financial insights in JSON format. Each insight must have:
- "type": one of "spending_pattern", "saving_tip", "unusual_spending", "recommendation"
- "title": short title (max 60 chars)
- "message": detailed insight (max 200 chars)
- "severity": one of "info", "warning", "success", "danger"

Return ONLY a valid JSON array, no other text.`;
  }

  buildChatPrompt(userMessage, transactionHistory) {
    const summary = {
      totalTransactions: transactionHistory.length,
      totalIncome: transactionHistory.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0),
      totalExpenses: transactionHistory.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0),
      recentCategories: [...new Set(transactionHistory.map((t) => t.category))],
      recurringCount: transactionHistory.filter((t) => t.isRecurring).length,
    };

    return {
      systemPrompt: `You are a helpful AI financial assistant for FinTrack AI. 
You have access to the user's transaction summary. Be concise, practical, and supportive.
Use the transaction data to provide personalized advice.
Keep responses under 150 words.`,
      userPrompt: `User's financial summary: ${JSON.stringify(summary)}\n\nUser question: ${userMessage}`,
    };
  }

  async generateInsights(financialData) {
    if (!this.available) {
      return this.generateFallbackInsights(financialData);
    }

    try {
      const prompt = this.buildSpendingPrompt(financialData);

      const response = await this.client.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'You are a professional financial analyst. Analyze spending data and provide concise, actionable insights. Always respond with valid JSON arrays.',
          },
          { role: 'user', content: prompt },
        ],
        temperature: 0.7,
        max_tokens: 1000,
      });

      const text = response.choices[0].message.content;
      const jsonMatch = text.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }

      logger.warn('Could not parse AI response as JSON, using fallback');
      return this.generateFallbackInsights(financialData);
    } catch (error) {
      logger.error('OpenAI API error:', error.message);
      return this.generateFallbackInsights(financialData);
    }
  }

  async chatWithAI(userMessage, transactionHistory) {
    if (!this.available) {
      return this.generateFallbackChatResponse(userMessage, transactionHistory);
    }

    try {
      const { systemPrompt, userPrompt } = this.buildChatPrompt(userMessage, transactionHistory);

      const response = await this.client.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.7,
        max_tokens: 500,
      });

      return response.choices[0].message.content;
    } catch (error) {
      logger.error('OpenAI chat error:', error.message);
      return this.generateFallbackChatResponse(userMessage, transactionHistory);
    }
  }

  generateFallbackInsights(financialData) {
    const insights = [];
    const { currIncome, currExpenses, prevExpenses, categoryData } = financialData;

    const expenseChange = prevExpenses > 0
      ? ((currExpenses - prevExpenses) / prevExpenses) * 100
      : 0;

    if (expenseChange > 15) {
      insights.push({
        type: 'spending_pattern',
        title: 'Expense Increase Detected',
        message: `Your expenses increased by ${expenseChange.toFixed(0)}% compared to last month. Review your spending to identify unnecessary costs.`,
        severity: 'warning',
      });
    } else if (expenseChange < -10) {
      insights.push({
        type: 'spending_pattern',
        title: 'Great Job Reducing Expenses',
        message: `You reduced your expenses by ${Math.abs(expenseChange).toFixed(0)}% this month. Keep up the good work!`,
        severity: 'success',
      });
    }

    if (categoryData.length > 0) {
      const top = categoryData[0];
      insights.push({
        type: 'saving_tip',
        title: `Top Spender: ${top._id}`,
        message: `Your highest expense is ${top._id} at $${top.total.toFixed(2)}. Consider setting a budget or finding ways to reduce this category.`,
        severity: 'info',
      });
    }

    if (currIncome > 0 && currExpenses > currIncome * 0.85) {
      insights.push({
        type: 'unusual_spending',
        title: 'High Spending to Income Ratio',
        message: `You're spending ${((currExpenses / currIncome) * 100).toFixed(0)}% of your income. Aim to keep this below 70% for better financial health.`,
        severity: 'danger',
      });
    }

    if (currIncome > currExpenses) {
      const savings = currIncome - currExpenses;
      insights.push({
        type: 'recommendation',
        title: 'Savings Opportunity',
        message: `You saved $${savings.toFixed(2)} this month. Consider automating transfers to a savings account or investment fund.`,
        severity: 'success',
      });
    }

    if (insights.length === 0) {
      insights.push({
        type: 'recommendation',
        title: 'Financial Status',
        message: 'Your finances appear stable. Continue tracking expenses and reviewing your budget regularly.',
        severity: 'info',
      });
    }

    return insights;
  }

  generateFallbackChatResponse(userMessage, transactionHistory) {
    const income = transactionHistory.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const expenses = transactionHistory.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

    const msg = userMessage.toLowerCase();

    if (msg.includes('save') || msg.includes('saving')) {
      return `Based on your transaction history ($${expenses.toFixed(2)} expenses vs $${income.toFixed(2)} income), here are some saving tips:
1. Track your top spending categories and set monthly limits
2. Consider the 50/30/20 rule - 50% needs, 30% wants, 20% savings
3. Review recurring subscriptions you may not use
4. Set up automatic transfers to savings on payday`;
    }

    if (msg.includes('budget') || msg.includes('spend')) {
      return `For effective budgeting:
• You've had ${transactionHistory.length} transactions recorded
• Your income/expense ratio is ${income > 0 ? ((expenses / income) * 100).toFixed(0) : 'N/A'}%
• Try setting category-specific budgets in the Budget section
• Review your spending at the end of each week`;
    }

    return `I can help you with financial questions! Based on your data, you have:
• Total Income: $${income.toFixed(2)}
• Total Expenses: $${expenses.toFixed(2)}
• Net: $${(income - expenses).toFixed(2)}

Ask me about saving tips, budgeting advice, or spending analysis!`;
  }
}

module.exports = new OpenAIService();
