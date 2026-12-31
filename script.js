const API_URL = "http://localhost:5000/api/expenses";
const token = localStorage.getItem("token");

// Protect dashboard only. Login and register pages use auth.js.
if (window.location.pathname.endsWith("index.html") || window.location.pathname.endsWith("/")) {
  if (!token) window.location.replace("login.html");
}

function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  window.location.replace("login.html");
}

const budgetForm = document.getElementById("budgetForm");
const expenseForm = document.getElementById("expenseForm");
const totalBudget = document.getElementById("totalBudget");
const totalExpenses = document.getElementById("totalExpenses");
const remainingBalance = document.getElementById("remainingBalance");
const expenseList = document.getElementById("expenseList");
const reportTotal = document.getElementById("reportTotal");

let budget = Number(localStorage.getItem("budget")) || 0;
let expenses = [];

function formatMoney(amount) {
  return "Rs. " + Number(amount || 0).toLocaleString("en-PK");
}
function getHeaders() {
  return {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${token}`
  };
}
function updateDashboard() {
  const total = expenses.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  if (totalBudget) totalBudget.textContent = formatMoney(budget);
  if (totalExpenses) totalExpenses.textContent = formatMoney(total);
  if (remainingBalance) remainingBalance.textContent = formatMoney(budget - total);
  if (reportTotal) reportTotal.textContent = formatMoney(total);
}
function displayExpenses() {
  if (!expenseList) return;
  expenseList.innerHTML = "";
  expenses.forEach((expense) => {
    const row = document.createElement("tr");
    [expense.title, formatMoney(expense.amount), expense.category, expense.date].forEach(value => {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.appendChild(cell);
    });
    const actionCell = document.createElement("td");
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "Delete";
    button.addEventListener("click", () => deleteExpense(expense._id));
    actionCell.appendChild(button);
    row.appendChild(actionCell);
    expenseList.appendChild(row);
  });
  updateDashboard();
}

if (budgetForm) {
  budgetForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const amount = Number(document.getElementById("budgetAmount").value);
    if (!Number.isFinite(amount) || amount <= 0) return alert("Please enter a valid budget.");
    budget = amount;
    localStorage.setItem("budget", String(budget));
    budgetForm.reset();
    updateDashboard();
    alert("Monthly budget saved.");
  });
}

if (expenseForm) {
  expenseForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const expense = {
      title: document.getElementById("expenseTitle").value.trim(),
      amount: Number(document.getElementById("expenseAmount").value),
      category: document.getElementById("expenseCategory").value,
      date: document.getElementById("expenseDate").value
    };
    if (!expense.title || 
      !Number.isFinite(expense.amount) || 
      expense.amount <= 0 || !expense.category || !expense.date) {
      return alert("Please enter valid expense details.");
    }
    try {
      const response = await fetch(API_URL, 
        { method: "POST", headers: getHeaders(), body: JSON.stringify(expense) });
      const data = await response.json();
      if (response.status === 401 || response.status === 403) return logout();
      if (!response.ok) throw new Error(data.message || "Could not add expense.");
      expenses.unshift(data);
      displayExpenses();
      expenseForm.reset();
    } catch (error) {
      alert(error.message || "Backend connection failed.");
    }
  });
}

async function deleteExpense(id) {
  if (!confirm("Are you sure you want to delete this expense?")) return;
  try {
    const response = await fetch(`${API_URL}/${id}`, { method: "DELETE", headers: getHeaders() });
    const data = await response.json();
    if (response.status === 401 || response.status === 403) return logout();
    if (!response.ok) throw new Error(data.message || "Could not delete expense.");
    expenses = expenses.filter(item => item._id !== id);
    displayExpenses();
  } catch (error) {
    alert(error.message || "Delete failed.");
  }
}

async function fetchExpenses() {
  try {
    const response = await fetch(API_URL, { headers: getHeaders() });
    const data = await response.json();
    if (response.status === 401 || response.status === 403) return logout();
    if (!response.ok) throw new Error(data.message || "Could not load expenses.");
    expenses = Array.isArray(data) ? data : [];
    displayExpenses();
  } catch (error) {
    console.error("Fetch expenses:", error);
    alert(error.message || "Backend connection failed. Check that the server is running.");
  }
}

if (expenseList && token) {
  updateDashboard();
  fetchExpenses();
}
