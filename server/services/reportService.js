const PDFDocument = require('pdfkit');
const { Parser } = require('json2csv');
const Transaction = require('../models/Transaction');
const logger = require('../utils/logger');

class ReportService {
  async generateMonthlyReport(userId, year, month) {
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0, 23, 59, 59, 999);

    const transactions = await Transaction.find({
      user: userId,
      date: { $gte: start, $lte: end },
    }).sort({ date: -1 }).lean();

    const income = transactions.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const expenses = transactions.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

    const categorySummary = transactions
      .filter((t) => t.type === 'expense')
      .reduce((acc, t) => {
        acc[t.category] = (acc[t.category] || 0) + t.amount;
        return acc;
      }, {});

    return {
      month,
      year,
      period: `${month}/${year}`,
      totalIncome: income,
      totalExpenses: expenses,
      savings: income - expenses,
      transactionCount: transactions.length,
      categorySummary,
      transactions,
    };
  }

  async generatePDF(userId, year, month) {
    const report = await this.generateMonthlyReport(userId, year, month);
    const doc = new PDFDocument({ margin: 50, size: 'A4' });

    const buffers = [];
    doc.on('data', (chunk) => buffers.push(chunk));

    return new Promise((resolve, reject) => {
      doc.on('end', () => resolve(Buffer.concat(buffers)));
      doc.on('error', reject);

      this._buildPDF(doc, report);
      doc.end();
    });
  }

  _buildPDF(doc, report) {
    const monthName = new Date(report.year, report.month - 1).toLocaleString('default', { month: 'long' });

    // Header
    doc.fontSize(24).font('Helvetica-Bold').fillColor('#6366f1').text('FinTrack AI', { align: 'center' });
    doc.moveDown(0.3);
    doc.fontSize(14).font('Helvetica').fillColor('#374151').text(`Financial Report - ${monthName} ${report.year}`, { align: 'center' });
    doc.moveDown(0.3);
    doc.fontSize(10).fillColor('#9CA3AF').text(`Generated on ${new Date().toLocaleDateString()}`, { align: 'center' });
    doc.moveDown();

    // Divider
    doc.moveTo(50, doc.y).lineTo(545, doc.y).strokeColor('#E5E7EB').stroke();
    doc.moveDown();

    // Summary
    doc.fontSize(14).font('Helvetica-Bold').fillColor('#111827').text('Summary', { underline: true });
    doc.moveDown(0.5);

    const summaryItems = [
      { label: 'Total Income', value: `$${report.totalIncome.toFixed(2)}`, color: '#22C55E' },
      { label: 'Total Expenses', value: `$${report.totalExpenses.toFixed(2)}`, color: '#EF4444' },
      { label: 'Savings', value: `$${report.savings.toFixed(2)}`, color: report.savings >= 0 ? '#22C55E' : '#EF4444' },
      { label: 'Transactions', value: report.transactionCount.toString(), color: '#6366F1' },
    ];

    summaryItems.forEach((item) => {
      doc.fontSize(11).font('Helvetica').fillColor('#6B7280').text(item.label, { continued: true });
      doc.font('Helvetica-Bold').fillColor(item.color).text(`  ${item.value}`, { align: 'right' });
    });
    doc.moveDown();

    // Category Breakdown
    doc.fontSize(14).font('Helvetica-Bold').fillColor('#111827').text('Category Breakdown');
    doc.moveDown(0.5);

    const categories = Object.entries(report.categorySummary).sort((a, b) => b[1] - a[1]);
    const totalExpenses = report.totalExpenses;

    categories.forEach(([cat, amount]) => {
      const pct = totalExpenses > 0 ? (amount / totalExpenses) * 100 : 0;
      doc.fontSize(10).font('Helvetica').fillColor('#374151').text(`${cat}: $${amount.toFixed(2)} (${pct.toFixed(1)}%)`);

      // Progress bar
      const barWidth = 400;
      const barHeight = 4;
      const filledWidth = (pct / 100) * barWidth;
      const y = doc.y + 2;

      doc.rect(50, y, barWidth, barHeight).fillColor('#E5E7EB').fill();
      doc.rect(50, y, filledWidth, barHeight).fillColor('#6366F1').fill();
      doc.moveDown(1);
    });
    doc.moveDown();

    // Transactions List
    doc.fontSize(14).font('Helvetica-Bold').fillColor('#111827').text('Transaction History');
    doc.moveDown(0.5);

    doc.fontSize(9).font('Helvetica-Bold').fillColor('#6B7280');
    doc.text('Date'.padEnd(15) + 'Type'.padEnd(10) + 'Category'.padEnd(15) + 'Amount'.padEnd(12) + 'Description', { underline: true });
    doc.moveDown(0.3);

    doc.fontSize(8).font('Helvetica').fillColor('#374151');
    report.transactions.forEach((t) => {
      const date = new Date(t.date).toLocaleDateString().padEnd(15);
      const type = t.type.padEnd(10);
      const cat = t.category.padEnd(15);
      const amount = `$${t.amount.toFixed(2)}`.padEnd(12);
      const desc = (t.description || '').substring(0, 40);
      try {
        doc.text(`${date}${type}${cat}${amount}${desc}`, { lineBreak: true });
      } catch (e) {
        // Page overflow, handle gracefully
      }
    });
    doc.moveDown();

    // Footer
    doc.fontSize(8).fillColor('#9CA3AF').text('FinTrack AI - AI-Powered Expense Tracker', { align: 'center' });
  }

  async generateCSV(userId, startDate, endDate, type) {
    const query = { user: userId };
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }
    if (type) query.type = type;

    const transactions = await Transaction.find(query).sort({ date: -1 }).lean();

    if (transactions.length === 0) {
      throw new Error('No transactions found for the specified criteria');
    }

    const fields = ['date', 'type', 'category', 'amount', 'description', 'paymentMethod', 'isRecurring'];
    const parser = new Parser({
      fields,
      transforms: [
        (item) => ({
          ...item,
          date: new Date(item.date).toISOString().split('T')[0],
          isRecurring: item.isRecurring ? 'Yes' : 'No',
        }),
      ],
    });

    return parser.parse(transactions);
  }
}

module.exports = new ReportService();
