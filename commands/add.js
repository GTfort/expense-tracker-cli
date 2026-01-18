// commands/add.js
const { addExpense } = require("../utils/storage");
const { getCategories } = require("../utils/storage");
const {
  validateAmount,
  validateDescription,
  validateCategory,
} = require("../utils/validators");
const { formatCurrency, colorizeAmount } = require("../utils/formatters");
const chalk = require("chalk");
const inquirer = require("inquirer");

async function addCommand(description, amount, category, options) {
  try {
    validateDescription(description);

    const numericAmount = parseFloat(amount);
    validateAmount(numericAmount);

    const categories = getCategories();
    const validatedCategory = validateCategory(category, categories);

    const expense = {
      description: description.trim(),
      amount: numericAmount,
      category: validatedCategory,
    };

    const newExpense = addExpense(expense);

    console.log(chalk.green("✅ Expense added successfully"));
    console.log(chalk.dim(`   ID: ${newExpense.id}`));
    console.log(chalk.dim(`   Amount: ${colorizeAmount(newExpense.amount)}`));
    console.log(chalk.dim(`   Category: ${newExpense.category}`));
    console.log(chalk.dim(`   Date: ${newExpense.date}`));

    if (options.month) {
      const { checkBudget } = require("./budget");
      await checkBudget(options.month);
    }
  } catch (error) {
    console.error(chalk.red("❌ Error:"), error.message);
    process.exit(1);
  }
}

// Interactive mode
async function addInteractive() {
  const categories = getCategories();

  const questions = [
    {
      type: "input",
      name: "description",
      message: "Description:",
      validate: (input) => {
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
      message: "Amount (₦):",
      validate: (input) => {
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
      message: "Category:",
      choices: categories,
      default: "Other",
    },
  ];

  const answers = await inquirer.prompt(questions);
  await addCommand(answers.description, answers.amount, answers.category, {});
}

module.exports = { addCommand, addInteractive };
