// commands/delete.js
const { deleteExpense, getExpenses } = require("../utils/storage");
const { validateId } = require("../utils/validators");
const { colorizeAmount, formatDate } = require("../utils/formatters");
const chalk = require("chalk");
const inquirer = require("inquirer");

async function deleteCommand(id, options = {}) {
  try {
    validateId(id);

    const expenses = getExpenses();
    const expense = expenses.find((e) => e.id === parseInt(id));

    if (!expense) {
      throw new Error(`Expense with ID ${id} not found`);
    }

    // Show confirmation if not forced
    if (!options.force) {
      console.log(chalk.yellow("\n⚠️  You are about to delete:"));
      console.log(chalk.dim(`   ID: ${expense.id}`));
      console.log(chalk.dim(`   Date: ${formatDate(expense.date)}`));
      console.log(chalk.dim(`   Description: ${expense.description}`));
      console.log(chalk.dim(`   Amount: ${colorizeAmount(expense.amount)}`));
      console.log(chalk.dim(`   Category: ${expense.category}`));

      const { confirm } = await inquirer.prompt([
        {
          type: "confirm",
          name: "confirm",
          message: "Are you sure you want to delete this expense?",
          default: false,
        },
      ]);

      if (!confirm) {
        console.log(chalk.yellow("Deletion cancelled"));
        return;
      }
    }

    // Delete expense
    deleteExpense(parseInt(id));

    console.log(chalk.green("✅ Expense deleted successfully"));
  } catch (error) {
    console.error(chalk.red("❌ Error:"), error.message);
    process.exit(1);
  }
}

module.exports = { deleteCommand };
