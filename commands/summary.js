// commands/summary.js
const { getExpenses } = require("../utils/storage");
const {
  formatCurrency,
  getMonthName,
  colorizeAmount,
  createProgressBar,
} = require("../utils/formatters");
const chalk = require("chalk");
const Table = require("cli-table3");

function summaryCommand(month = null) {
  const expenses = getExpenses();

  if (expenses.length === 0) {
    console.log(chalk.yellow("📭 No expenses recorded yet"));
    console.log(chalk.dim("Add your first expense: expense-tracker add"));
    return;
  }

  let filteredExpenses = expenses;
  let monthName = "";

  // Filter by month if specified
  if (month) {
    const monthNum = parseInt(month);
    filteredExpenses = expenses.filter((e) => {
      const expenseMonth = new Date(e.date).getMonth() + 1;
      return expenseMonth === monthNum;
    });
    monthName = getMonthName(monthNum);
  }

  // Calculate statistics
  const total = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);
  const average =
    filteredExpenses.length > 0 ? total / filteredExpenses.length : 0;

  // Group by category
  const categoryTotals = {};
  filteredExpenses.forEach((expense) => {
    const category = expense.category || "Uncategorized";
    categoryTotals[category] = (categoryTotals[category] || 0) + expense.amount;
  });

  // Sort categories by amount
  const sortedCategories = Object.entries(categoryTotals).sort(
    ([, a], [, b]) => b - a,
  );

  // Display header
  if (month) {
    console.log(
      chalk.bold(
        `\n📊 ${monthName} ${new Date().getFullYear()} Expense Summary`,
      ),
    );
  } else {
    console.log(chalk.bold("\n📊 Overall Expense Summary"));
  }

  console.log(chalk.dim("─".repeat(50)));

  // Display totals
  console.log(chalk.bold("Total Expenses:"), colorizeAmount(total));
  console.log(chalk.bold("Number of Transactions:"), filteredExpenses.length);
  console.log(chalk.bold("Average per Expense:"), colorizeAmount(average));

  // Display by category
  if (sortedCategories.length > 0) {
    console.log(chalk.bold("\nBy Category:"));

    const categoryTable = new Table({
      head: [
        chalk.bold("Category"),
        chalk.bold("Amount"),
        chalk.bold("Percentage"),
      ],
      colWidths: [20, 20, 15],
    });

    sortedCategories.forEach(([category, amount]) => {
      const percentage = total > 0 ? ((amount / total) * 100).toFixed(1) : 0;
      categoryTable.push([category, colorizeAmount(amount), `${percentage}%`]);
    });

    console.log(categoryTable.toString());
  }

  // Display daily average if month
  if (month) {
    const today = new Date();
    const daysInMonth =
      month === today.getMonth() + 1
        ? today.getDate()
        : new Date(today.getFullYear(), month, 0).getDate();

    const dailyAverage = total / daysInMonth;
    console.log(chalk.bold("\nDaily Average:"), colorizeAmount(dailyAverage));
  }

  // Compare with previous month if current month
  if (month && month === new Date().getMonth() + 1) {
    const prevMonth = month === 1 ? 12 : month - 1;
    const prevMonthExpenses = expenses.filter((e) => {
      const expenseMonth = new Date(e.date).getMonth() + 1;
      return expenseMonth === prevMonth;
    });

    const prevMonthTotal = prevMonthExpenses.reduce(
      (sum, e) => sum + e.amount,
      0,
    );

    if (prevMonthTotal > 0) {
      const change = ((total - prevMonthTotal) / prevMonthTotal) * 100;
      const changeText =
        change >= 0
          ? chalk.red(`+${change.toFixed(1)}%`)
          : chalk.green(`${change.toFixed(1)}%`);

      console.log(chalk.bold(`\nvs ${getMonthName(prevMonth)}:`), changeText);
    }
  }
}

module.exports = { summaryCommand };
