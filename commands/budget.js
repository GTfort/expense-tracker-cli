// commands/budget.js
const { getBudgets, setBudget, getExpenses } = require("../utils/storage");
const {
  getMonthName,
  colorizeAmount,
  createProgressBar,
} = require("../utils/formatters");
const { validateMonth, validateAmount } = require("../utils/validators");
const chalk = require("chalk");

async function budgetCommand(month, amount) {
  try {
    if (!month) {
      // Show all budgets
      displayAllBudgets();
      return;
    }

    validateMonth(month);

    if (!amount) {
      // Show budget for specific month
      displayMonthBudget(month);
      return;
    }

    // Set budget for month
    validateAmount(parseFloat(amount));
    setBudget(month, parseFloat(amount));

    console.log(chalk.green("✅ Budget set successfully"));
    console.log(chalk.dim(`${getMonthName(month)}: ${colorizeAmount(amount)}`));
  } catch (error) {
    console.error(chalk.red("❌ Error:"), error.message);
    process.exit(1);
  }
}

function displayAllBudgets() {
  const budgets = getBudgets();
  const currentMonth = new Date().getMonth() + 1;

  if (Object.keys(budgets).length === 0) {
    console.log(chalk.yellow("📭 No budgets set"));
    console.log(
      chalk.dim(
        "Set a budget: expense-tracker budget --month 8 --amount 50000",
      ),
    );
    return;
  }

  console.log(chalk.bold("\n💰 Monthly Budgets"));
  console.log(chalk.dim("─".repeat(60)));

  Object.entries(budgets)
    .sort(([a], [b]) => parseInt(a) - parseInt(b))
    .forEach(([month, budget]) => {
      const monthExpenses = calculateMonthExpenses(parseInt(month));
      const remaining = budget - monthExpenses;
      const percentage = (monthExpenses / budget) * 100;

      console.log(chalk.bold(`\n${getMonthName(month)}:`));
      console.log(chalk.dim(`  Budget: ${colorizeAmount(budget)}`));
      console.log(chalk.dim(`  Spent: ${colorizeAmount(monthExpenses)}`));
      console.log(
        chalk.dim(`  Remaining: ${colorizeAmount(remaining, remaining < 0)}`),
      );

      // Progress bar
      console.log(`  ${createProgressBar(monthExpenses, budget, 30)}`);

      // Warning if exceeded or close
      if (percentage >= 100) {
        console.log(chalk.red.bold("  ⚠️  Budget exceeded!"));
      } else if (percentage >= 90) {
        console.log(chalk.yellow.bold("  ⚠️  Budget almost exceeded"));
      }
    });
}

function displayMonthBudget(month) {
  const budgets = getBudgets();
  const budget = budgets[month];

  if (!budget) {
    console.log(chalk.yellow(`No budget set for ${getMonthName(month)}`));
    console.log(
      chalk.dim(
        `Set one: expense-tracker budget --month ${month} --amount <amount>`,
      ),
    );
    return;
  }

  const monthExpenses = calculateMonthExpenses(month);
  const remaining = budget - monthExpenses;
  const percentage = (monthExpenses / budget) * 100;

  console.log(chalk.bold(`\n💰 ${getMonthName(month)} Budget`));
  console.log(chalk.dim("─".repeat(40)));
  console.log(chalk.bold("Budget:"), colorizeAmount(budget));
  console.log(chalk.bold("Spent:"), colorizeAmount(monthExpenses));
  console.log(
    chalk.bold("Remaining:"),
    colorizeAmount(remaining, remaining < 0),
  );

  // Progress bar
  console.log(`\n${createProgressBar(monthExpenses, budget, 40)}`);

  // Status message
  if (percentage >= 100) {
    console.log(chalk.red.bold("\n⚠️  Budget exceeded!"));
    const overspend = monthExpenses - budget;
    console.log(chalk.red(`  Overspent by: ${colorizeAmount(overspend)}`));
  } else if (percentage >= 90) {
    console.log(chalk.yellow.bold("\n⚠️  Almost reached budget limit"));
  } else if (percentage < 50) {
    console.log(chalk.green.bold("\n✅ Within budget"));
  }
}

function calculateMonthExpenses(month) {
  const expenses = getExpenses();
  const currentYear = new Date().getFullYear();

  return expenses
    .filter((e) => {
      const expenseDate = new Date(e.date);
      return (
        expenseDate.getMonth() + 1 === month &&
        expenseDate.getFullYear() === currentYear
      );
    })
    .reduce((sum, e) => sum + e.amount, 0);
}

// Check budget and warn if exceeded
async function checkBudget(month) {
  const budgets = getBudgets();
  const budget = budgets[month];

  if (!budget) return;

  const monthExpenses = calculateMonthExpenses(month);

  if (monthExpenses > budget) {
    console.log(chalk.red.bold("\n⚠️  Budget Warning!"));
    console.log(
      chalk.red(
        `You have exceeded your ${getMonthName(month)} budget of ${colorizeAmount(budget)}`,
      ),
    );
    console.log(
      chalk.red(`Current spending: ${colorizeAmount(monthExpenses)}`),
    );
    console.log(
      chalk.red(`Overspent by: ${colorizeAmount(monthExpenses - budget)}`),
    );
  } else if (monthExpenses > budget * 0.9) {
    console.log(chalk.yellow.bold("\n⚠️  Budget Alert!"));
    console.log(
      chalk.yellow(
        `You have used ${((monthExpenses / budget) * 100).toFixed(1)}% of your ${getMonthName(month)} budget`,
      ),
    );
  }
}

module.exports = { budgetCommand, checkBudget };
