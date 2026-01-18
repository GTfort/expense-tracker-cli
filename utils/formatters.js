// utils/formatters.js
const chalk = require("chalk");

// Format currency (Naira)
function formatCurrency(amount) {
  return `₦${Number(amount).toLocaleString("en-NG")}`;
}

// Format date
function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-NG", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

// Get month name from number
function getMonthName(monthNumber) {
  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  return months[monthNumber - 1] || "Invalid Month";
}

// Color code based on amount
function colorizeAmount(amount, isNegative = false) {
  const numAmount = Number(amount);

  if (isNegative) {
    return chalk.red(formatCurrency(amount));
  }

  if (numAmount > 10000) {
    return chalk.red.bold(formatCurrency(amount));
  } else if (numAmount > 5000) {
    return chalk.yellow(formatCurrency(amount));
  } else {
    return chalk.green(formatCurrency(amount));
  }
}

// Progress bar for budget
function createProgressBar(current, total, width = 30) {
  const percentage = Math.min(100, (current / total) * 100);
  const filledWidth = Math.round((width * percentage) / 100);
  const bar = "█".repeat(filledWidth) + "░".repeat(width - filledWidth);

  let color = chalk.green;
  if (percentage > 90) color = chalk.red;
  else if (percentage > 75) color = chalk.yellow;

  return color(`${bar} ${percentage.toFixed(1)}%`);
}

module.exports = {
  formatCurrency,
  formatDate,
  getMonthName,
  colorizeAmount,
  createProgressBar,
};
