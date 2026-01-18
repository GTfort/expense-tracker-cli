// commands/update.js
const { getExpenses, updateExpense } = require("../utils/storage");
const { getCategories } = require("../utils/storage");
const {
  validateId,
  validateAmount,
  validateDescription,
  validateCategory,
} = require("../utils/validators");
const { colorizeAmount, formatDate } = require("../utils/formatters");
const chalk = require("chalk");
const inquirer = require("inquirer");

async function updateCommand(id, options = {}) {
  try {
    validateId(id);

    const expenses = getExpenses();
    const expense = expenses.find((e) => e.id === parseInt(id));

    if (!expense) {
      throw new Error(`Expense with ID ${id} not found`);
    }

    // If no options provided, enter interactive mode
    if (!options.description && !options.amount && !options.category) {
      await updateInteractive(id);
      return;
    }

    // Prepare updates
    const updates = {};

    if (options.description) {
      validateDescription(options.description);
      updates.description = options.description.trim();
    }

    if (options.amount) {
      validateAmount(parseFloat(options.amount));
      updates.amount = parseFloat(options.amount);
    }

    if (options.category) {
      const categories = getCategories();
      updates.category = validateCategory(options.category, categories);
    }

    // Update expense
    const updatedExpense = updateExpense(parseInt(id), updates);

    console.log(chalk.green("✅ Expense updated successfully"));
    console.log(chalk.dim(`   ID: ${updatedExpense.id}`));
    console.log(
      chalk.dim(`   New amount: ${colorizeAmount(updatedExpense.amount)}`),
    );
    console.log(chalk.dim(`   Category: ${updatedExpense.category}`));
  } catch (error) {
    console.error(chalk.red("❌ Error:"), error.message);
    process.exit(1);
  }
}

async function updateInteractive(id) {
  const expenses = getExpenses();
  const expense = expenses.find((e) => e.id === parseInt(id));
  const categories = getCategories();

  if (!expense) {
    throw new Error(`Expense with ID ${id} not found`);
  }

  console.log(chalk.bold("\n📝 Update Expense"));
  console.log(chalk.dim("Press Enter to keep current value"));

  const questions = [
    {
      type: "input",
      name: "description",
      message: `Description [${expense.description}]:`,
      default: expense.description,
      validate: (input) => {
        if (input.trim() === "") return true; // Allow empty to keep current
        try {
          validateDescription(input);
          return true;
        } catch (error) {
          return error.message;
        }
      },
    },
    {
      type: "input",
      name: "amount",
      message: `Amount (₦) [${expense.amount}]:`,
      default: expense.amount.toString(),
      validate: (input) => {
        if (input.trim() === "") return true;
        try {
          validateAmount(parseFloat(input));
          return true;
        } catch (error) {
          return error.message;
        }
      },
    },
    {
      type: "list",
      name: "category",
      message: `Category [${expense.category}]:`,
      choices: categories,
      default: expense.category,
    },
  ];

  const answers = await inquirer.prompt(questions);

  // Only include changed fields
  const updates = {};
  if (answers.description !== expense.description) {
    updates.description = answers.description;
  }
  if (parseFloat(answers.amount) !== expense.amount) {
    updates.amount = parseFloat(answers.amount);
  }
  if (answers.category !== expense.category) {
    updates.category = answers.category;
  }

  if (Object.keys(updates).length === 0) {
    console.log(chalk.yellow("No changes made"));
    return;
  }

  updateExpense(parseInt(id), updates);
  console.log(chalk.green("✅ Expense updated successfully"));
}

module.exports = { updateCommand };
