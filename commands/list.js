// commands/list.js
const { getExpenses } = require("../utils/storage");
const {
  formatCurrency,
  formatDate,
  getMonthName,
  colorizeAmount,
} = require("../utils/formatters");
const chalk = require("chalk");
const Table = require("cli-table3");

function listCommand(options = {}) {
  let expenses = getExpenses();

  // Apply filters
  if (options.category) {
    expenses = expenses.filter((e) => e.category === options.category);
  }

  if (options.month) {
    const month = parseInt(options.month);
    expenses = expenses.filter((e) => {
      const expenseMonth = new Date(e.date).getMonth() + 1;
      return expenseMonth === month;
    });
  }

  if (options.search) {
    const searchTerm = options.search.toLowerCase();
    expenses = expenses.filter((e) =>
      e.description.toLowerCase().includes(searchTerm),
    );
  }

  // Sort expenses
  const sortBy = options.sort || "date";
  const reverse = options.reverse || false;

  expenses.sort((a, b) => {
    let comparison = 0;

    switch (sortBy) {
      case "date":
        comparison = new Date(b.date) - new Date(a.date);
        break;
      case "amount":
        comparison = b.amount - a.amount;
        break;
      case "category":
        comparison = a.category.localeCompare(b.category);
        break;
      default:
        comparison = b.id - a.id;
    }

    return reverse ? -comparison : comparison;
  });

  // Display results
  if (expenses.length === 0) {
    console.log(chalk.yellow("📭 No expenses found"));
    if (options.category || options.month || options.search) {
      console.log(chalk.dim("Try removing filters to see all expenses"));
    }
    return;
  }

  // Create table
  const table = new Table({
    head: [
      chalk.bold("ID"),
      chalk.bold("Date"),
      chalk.bold("Description"),
      chalk.bold("Amount"),
      chalk.bold("Category"),
    ],
    colWidths: [6, 12, 30, 15, 15],
    style: { head: ["cyan"] },
  });

  // Add rows
  expenses.forEach((expense) => {
    table.push([
      chalk.dim(expense.id.toString()),
      formatDate(expense.date),
      expense.description.length > 28
        ? expense.description.substring(0, 25) + "..."
        : expense.description,
      colorizeAmount(expense.amount),
      expense.category,
    ]);
  });

  console.log(table.toString());

  // Show summary
  const total = expenses.reduce((sum, e) => sum + e.amount, 0);
  console.log(chalk.bold(`\nTotal: ${colorizeAmount(total)}`));
  console.log(
    chalk.dim(
      `Showing ${expenses.length} expense${expenses.length !== 1 ? "s" : ""}`,
    ),
  );
}

module.exports = { listCommand };
