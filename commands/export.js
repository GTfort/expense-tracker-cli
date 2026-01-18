// commands/export.js
const { getExpenses } = require("../utils/storage");
const { getMonthName } = require("../utils/formatters");
const { validateMonth } = require("../utils/validators");
const fs = require("fs");
const path = require("path");
const chalk = require("chalk");
const { Parser } = require("json2csv");

function exportCommand(options = {}) {
  try {
    let expenses = getExpenses();

    // Apply filters
    if (options.month) {
      validateMonth(options.month);
      expenses = expenses.filter((e) => {
        const expenseMonth = new Date(e.date).getMonth() + 1;
        return expenseMonth === parseInt(options.month);
      });
    }

    if (options.category) {
      expenses = expenses.filter((e) => e.category === options.category);
    }

    if (expenses.length === 0) {
      console.log(chalk.yellow("📭 No expenses to export"));
      return;
    }

    // Determine output format
    const format = options.format || "csv";
    let outputData, fileExtension;

    switch (format.toLowerCase()) {
      case "json":
        outputData = JSON.stringify(expenses, null, 2);
        fileExtension = "json";
        break;

      case "csv":
        const fields = ["id", "date", "description", "amount", "category"];
        const opts = { fields };
        const parser = new Parser(opts);
        outputData = parser.parse(expenses);
        fileExtension = "csv";
        break;

      case "txt":
        outputData = formatAsText(expenses);
        fileExtension = "txt";
        break;

      default:
        throw new Error("Unsupported format. Use csv, json, or txt");
    }

    // Generate filename
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    let filename = `expenses-${timestamp}.${fileExtension}`;

    if (options.month) {
      filename = `expenses-${getMonthName(options.month)}-${timestamp}.${fileExtension}`;
    }

    if (options.category) {
      filename = `expenses-${options.category}-${timestamp}.${fileExtension}`;
    }

    // Determine output directory
    const outputDir = options.output || process.cwd();
    const filePath = path.join(outputDir, filename);

    // Ensure directory exists
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    // Write file
    fs.writeFileSync(filePath, outputData);

    console.log(chalk.green(`✅ Exported ${expenses.length} expenses to:`));
    console.log(chalk.dim(`   ${filePath}`));

    // Show file info
    const stats = fs.statSync(filePath);
    console.log(chalk.dim(`   Size: ${(stats.size / 1024).toFixed(2)} KB`));
  } catch (error) {
    console.error(chalk.red("❌ Error:"), error.message);
    process.exit(1);
  }
}

function formatAsText(expenses) {
  let output = "Expense Tracker Export\n";
  output += "=".repeat(50) + "\n\n";

  expenses.forEach((expense) => {
    output += `ID: ${expense.id}\n`;
    output += `Date: ${expense.date}\n`;
    output += `Description: ${expense.description}\n`;
    output += `Amount: ₦${expense.amount.toLocaleString()}\n`;
    output += `Category: ${expense.category}\n`;
    output += "-".repeat(30) + "\n";
  });

  const total = expenses.reduce((sum, e) => sum + e.amount, 0);
  output += `\nTotal: ₦${total.toLocaleString()}\n`;
  output += `Count: ${expenses.length} expenses\n`;

  return output;
}

module.exports = { exportCommand };
