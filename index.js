#!/usr/bin/env node

const { Command } = require("commander");
const chalk = require("chalk").default;
const { initStorage } = require("./utils/storage");
const { addCommand, addInteractive } = require("./commands/add");
const { listCommand } = require("./commands/list");
const { updateCommand } = require("./commands/update");
const { deleteCommand } = require("./commands/delete");
const { summaryCommand } = require("./commands/summary");
const { budgetCommand } = require("./commands/budget");
const { exportCommand } = require("./commands/export");

// Initialize storage
initStorage();

// Create CLI program
const program = new Command();

program
  .name("expense-tracker")
  .description("CLI tool to track and manage expenses in Naira")
  .version("1.0.0");

// Add command
program
  .command("add")
  .description("Add a new expense")
  .option("-d, --description <description>", "Expense description")
  .option("-a, --amount <amount>", "Amount in Naira")
  .option("-c, --category <category>", "Expense category")
  .option("-m, --month <month>", "Month (1-12) for budget check")
  .action(async (options) => {
    if (!options.description || !options.amount) {
      // Interactive mode
      await addInteractive();
    } else {
      await addCommand(
        options.description,
        options.amount,
        options.category,
        options,
      );
    }
  });

// List command
program
  .command("list")
  .description("List all expenses")
  .option("-c, --category <category>", "Filter by category")
  .option("-m, --month <month>", "Filter by month (1-12)")
  .option("-s, --search <search>", "Search in descriptions")
  .option("--sort <field>", "Sort by field (date, amount, category)", "date")
  .option("-r, --reverse", "Reverse sort order")
  .action((options) => {
    listCommand(options);
  });

// Update command
program
  .command("update <id>")
  .description("Update an existing expense")
  .option("-d, --description <description>", "New description")
  .option("-a, --amount <amount>", "New amount")
  .option("-c, --category <category>", "New category")
  .action(async (id, options) => {
    await updateCommand(id, options);
  });

// Delete command
program
  .command("delete <id>")
  .description("Delete an expense")
  .option("-f, --force", "Skip confirmation")
  .action(async (id, options) => {
    await deleteCommand(id, options);
  });

// Summary command
program
  .command("summary")
  .description("Show expense summary")
  .option("-m, --month <month>", "Show summary for specific month (1-12)")
  .action((options) => {
    summaryCommand(options.month);
  });

// Budget command
program
  .command("budget")
  .description("Set or view monthly budgets")
  .option("-m, --month <month>", "Month number (1-12)")
  .option("-a, --amount <amount>", "Budget amount in Naira")
  .action((options) => {
    budgetCommand(options.month, options.amount);
  });

// Export command
program
  .command("export")
  .description("Export expenses to file")
  .option("-f, --format <format>", "Export format (csv, json, txt)", "csv")
  .option("-m, --month <month>", "Export specific month")
  .option("-c, --category <category>", "Export specific category")
  .option("-o, --output <path>", "Output directory", process.cwd())
  .action((options) => {
    exportCommand(options);
  });

// Interactive mode (default command)
program
  .command("interactive")
  .alias("i")
  .description("Launch interactive mode")
  .action(async () => {
    const inquirer = require("inquirer");

    const { action } = await inquirer.prompt([
      {
        type: "list",
        name: "action",
        message: "What would you like to do?",
        choices: [
          { name: "➕ Add Expense", value: "add" },
          { name: "📋 List Expenses", value: "list" },
          { name: "✏️ Update Expense", value: "update" },
          { name: "🗑️ Delete Expense", value: "delete" },
          { name: "📊 View Summary", value: "summary" },
          { name: "💰 Manage Budget", value: "budget" },
          { name: "📁 Export Data", value: "export" },
          { name: "🚪 Exit", value: "exit" },
        ],
      },
    ]);

    if (action === "add") {
      await addInteractive();
    } else if (action === "list") {
      listCommand({});
    } else if (action === "summary") {
      summaryCommand();
    } else if (action === "exit") {
      console.log(chalk.green("👋 Goodbye!"));
      process.exit(0);
    } else {
      console.log(chalk.yellow(`Use: expense-tracker ${action} [options]`));
    }
  });

// Handle errors
program.showHelpAfterError();
program.showSuggestionAfterError();

// Global error handler
process.on("unhandledRejection", (error) => {
  console.error(chalk.red("❌ Unexpected error:"), error.message);
  process.exit(1);
});

// Parse arguments
program.parse();

// If no command provided, show help
if (!process.argv.slice(2).length) {
  console.log(chalk.cyan.bold("\n💸 Expense Tracker CLI\n"));
  console.log(
    chalk.dim("Track your expenses, manage budgets, and save money!\n"),
  );

  const { exec } = require("child_process");
  exec("expense-tracker --help", (error, stdout) => {
    if (error) {
      program.help();
    } else {
      console.log(stdout);
    }
  });
}
