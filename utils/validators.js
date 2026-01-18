// utils/validators.js
function validateAmount(amount) {
  if (typeof amount !== "number" || isNaN(amount)) {
    throw new Error("Amount must be a valid number");
  }

  if (amount <= 0) {
    throw new Error("Amount must be greater than 0");
  }

  if (amount > 100000000) {
    // 100 million Naira limit
    throw new Error("Amount is too large");
  }

  return true;
}

function validateDescription(description) {
  if (!description || description.trim().length === 0) {
    throw new Error("Description is required");
  }

  if (description.length > 200) {
    throw new Error("Description is too long (max 200 characters)");
  }

  return true;
}

function validateCategory(category, availableCategories) {
  if (!category) return "Other"; // Default category

  if (!availableCategories.includes(category)) {
    throw new Error(
      `Invalid category. Available: ${availableCategories.join(", ")}`,
    );
  }

  return category;
}

function validateMonth(month) {
  const monthNum = parseInt(month);

  if (isNaN(monthNum) || monthNum < 1 || monthNum > 12) {
    throw new Error("Month must be a number between 1 and 12");
  }

  return monthNum;
}

function validateId(id) {
  const idNum = parseInt(id);

  if (isNaN(idNum) || idNum <= 0) {
    throw new Error("ID must be a positive number");
  }

  return idNum;
}

module.exports = {
  validateAmount,
  validateDescription,
  validateCategory,
  validateMonth,
  validateId,
};
