// utils/storage.js
const fs = require("fs");
const path = require("path");

const DATA_DIR = path.join(
  process.env.HOME || process.env.USERPROFILE,
  ".expense-tracker",
);
const EXPENSES_FILE = path.join(DATA_DIR, "expenses.json");
const BUDGETS_FILE = path.join(DATA_DIR, "budgets.json");
const CATEGORIES_FILE = path.join(DATA_DIR, "categories.json");

// Ensure data directory exists
function initStorage() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  // Initialize files if they don't exist
  const defaults = {
    expenses: [],
    budgets: {},
    categories: [
      "Food",
      "Transport",
      "Bills",
      "Shopping",
      "Entertainment",
      "Healthcare",
      "Education",
      "Other",
    ],
  };

  if (!fs.existsSync(EXPENSES_FILE)) {
    fs.writeFileSync(EXPENSES_FILE, JSON.stringify(defaults.expenses, null, 2));
  }

  if (!fs.existsSync(BUDGETS_FILE)) {
    fs.writeFileSync(BUDGETS_FILE, JSON.stringify(defaults.budgets, null, 2));
  }

  if (!fs.existsSync(CATEGORIES_FILE)) {
    fs.writeFileSync(
      CATEGORIES_FILE,
      JSON.stringify(defaults.categories, null, 2),
    );
  }
}

// Expense CRUD operations
function getExpenses() {
  try {
    const data = fs.readFileSync(EXPENSES_FILE, "utf8");
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
}

function saveExpenses(expenses) {
  try {
    fs.writeFileSync(EXPENSES_FILE, JSON.stringify(expenses, null, 2));
    return true;
  } catch (error) {
    console.error("Error saving expenses:", error);
    return false;
  }
}

function addExpense(expense) {
  const expenses = getExpenses();

  // Generate ID
  const newId =
    expenses.length > 0 ? Math.max(...expenses.map((e) => e.id)) + 1 : 1;

  const newExpense = {
    id: newId,
    ...expense,
    date: expense.date || new Date().toISOString().split("T")[0],
  };

  expenses.push(newExpense);
  saveExpenses(expenses);

  return newExpense;
}

function updateExpense(id, updates) {
  const expenses = getExpenses();
  const index = expenses.findIndex((e) => e.id === id);

  if (index === -1) {
    throw new Error(`Expense with ID ${id} not found`);
  }

  expenses[index] = {
    ...expenses[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  saveExpenses(expenses);
  return expenses[index];
}

function deleteExpense(id) {
  const expenses = getExpenses();
  const initialLength = expenses.length;

  const filteredExpenses = expenses.filter((e) => e.id !== id);

  if (filteredExpenses.length === initialLength) {
    throw new Error(`Expense with ID ${id} not found`);
  }

  saveExpenses(filteredExpenses);
  return true;
}

// Budget operations
function getBudgets() {
  try {
    const data = fs.readFileSync(BUDGETS_FILE, "utf8");
    return JSON.parse(data);
  } catch (error) {
    return {};
  }
}

function setBudget(month, amount) {
  const budgets = getBudgets();
  budgets[month] = amount;

  try {
    fs.writeFileSync(BUDGETS_FILE, JSON.stringify(budgets, null, 2));
    return true;
  } catch (error) {
    console.error("Error saving budget:", error);
    return false;
  }
}

// Category operations
function getCategories() {
  try {
    const data = fs.readFileSync(CATEGORIES_FILE, "utf8");
    return JSON.parse(data);
  } catch (error) {
    return [
      "Food",
      "Transport",
      "Bills",
      "Shopping",
      "Entertainment",
      "Healthcare",
      "Education",
      "Other",
    ];
  }
}

function addCategory(category) {
  const categories = getCategories();

  if (!categories.includes(category)) {
    categories.push(category);
    fs.writeFileSync(CATEGORIES_FILE, JSON.stringify(categories, null, 2));
  }

  return categories;
}

module.exports = {
  initStorage,
  getExpenses,
  saveExpenses,
  addExpense,
  updateExpense,
  deleteExpense,
  getBudgets,
  setBudget,
  getCategories,
  addCategory,
};
