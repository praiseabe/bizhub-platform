// Global State
let currentPage = 'dashboard';
let expenses = [{id: 1, name: 'Material', amount: 0}];
let nextExpenseId = 2;
let profitMargin = 30;

// ==========================================
// PAGE NAVIGATION
// ==========================================

function switchPage(pageName) {
  const currentPageEl = document.getElementById(currentPage + '-page');
  const newPageEl = document.getElementById(pageName + '-page');
  
  if (currentPageEl) {
    currentPageEl.classList.remove('active');
  }
  
  if (newPageEl) {
    newPageEl.classList.add('active');
  }
  
  currentPage = pageName;
  
  // Update nav item active state
  document.querySelectorAll('.nav-item').forEach(item => {
    item.classList.remove('active');
  });
  
  event.target.closest('.nav-item').classList.add('active');
}

// ==========================================
// COST CALCULATOR
// ==========================================

function addExpense() {
  expenses.push({
    id: nextExpenseId,
    name: '',
    amount: 0
  });
  nextExpenseId++;
  renderExpenses();
}

function removeExpense(id) {
  if (expenses.length > 1) {
    expenses = expenses.filter(e => e.id !== id);
    renderExpenses();
  }
}

function updateExpense(id, field, value) {
  const expense = expenses.find(e => e.id === id);
  if (expense) {
    if (field === 'amount') {
      expense.amount = parseFloat(value) || 0;
    } else if (field === 'name') {
      expense.name = value;
    }
    renderExpenses();
  }
}

function updateMargin(value) {
  profitMargin = parseFloat(value) || 0;
  document.getElementById('marginSlider').value = profitMargin;
  document.getElementById('marginInput').value = profitMargin;
  renderExpenses();
}

function calculateTotals() {
  const totalCost = expenses.reduce((sum, e) => sum + e.amount, 0);
  const profit = Math.round((totalCost * profitMargin / 100) * 100) / 100;
  const sellingPrice = Math.round((totalCost + profit) * 100) / 100;
  
  return {
    totalCost: Math.round(totalCost * 100) / 100,
    profit,
    sellingPrice
  };
}

function renderExpenses() {
  const expensesList = document.getElementById('expensesList');
  
  expensesList.innerHTML = expenses.map(exp => `
    <div class="expense-item">
      <input 
        type="text" 
        placeholder="Expense name" 
        value="${exp.name}" 
        onchange="updateExpense(${exp.id}, 'name', this.value)">
      <input 
        type="number" 
        placeholder="0.00" 
        value="${exp.amount || ''}" 
        onchange="updateExpense(${exp.id}, 'amount', this.value)" 
        step="0.01" 
        min="0">
      <button onclick="removeExpense(${exp.id})" title="Remove expense">
        <i class="fas fa-trash"></i>
      </button>
    </div>
  `).join('');

  const {totalCost, profit, sellingPrice} = calculateTotals();
  
  // Update display cards
  document.getElementById('totalCostDisplay').textContent = formatCurrency(totalCost);
  document.getElementById('profitDisplay').textContent = formatCurrency(profit);
  document.getElementById('sellingPriceDisplay').textContent = formatCurrency(sellingPrice);

  // Update breakdown table
  const tableBody = document.getElementById('tableBody');
  tableBody.innerHTML = expenses.map(exp => `
    <tr>
      <td>${exp.name || 'Item'}</td>
      <td>${formatCurrency(exp.amount)}</td>
    </tr>
  `).join('');

  // Update table totals
  document.getElementById('totalCostTable').textContent = formatCurrency(totalCost);
  document.getElementById('profitTable').textContent = formatCurrency(profit);
  document.getElementById('sellingPriceTable').textContent = formatCurrency(sellingPrice);
}

// ==========================================
// INVOICE MANAGEMENT
// ==========================================

function createInvoice() {
  alert('Invoice creation modal would open here');
  // TODO: Implement invoice creation modal
}

function editInvoice(id) {
  alert('Edit invoice: ' + id);
}

function deleteInvoice(id) {
  if (confirm('Are you sure you want to delete this invoice?')) {
    alert('Invoice deleted');
  }
}

// ==========================================
// QUOTE MANAGEMENT
// ==========================================

function createQuote() {
  alert('Quote creation modal would open here');
  // TODO: Implement quote creation modal
}

function editQuote(id) {
  alert('Edit quote: ' + id);
}

function sendQuote(id) {
  alert('Quote sent to customer');
}

// ==========================================
// JOB TRACKING
// ==========================================

function createJob() {
  alert('Job creation modal would open here');
  // TODO: Implement job creation modal
}

function updateJobProgress(jobId, progress) {
  alert('Update job ' + jobId + ' to ' + progress + '%');
}

function completeJob(jobId) {
  alert('Job ' + jobId + ' marked as complete');
}

// ==========================================
// UTILITY FUNCTIONS
// ==========================================

function formatCurrency(amount) {
  return '$' + amount.toFixed(2);
}

function formatDate(date) {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

function generateId(prefix) {
  return prefix + '-' + Math.random().toString(36).substr(2, 9).toUpperCase();
}

// ==========================================
// LOCAL STORAGE (Optional)
// ==========================================

function saveToLocalStorage(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error('Error saving to localStorage:', error);
  }
}

function getFromLocalStorage(key) {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Error reading from localStorage:', error);
    return null;
  }
}

// ==========================================
// INITIALIZATION
// ==========================================

document.addEventListener('DOMContentLoaded', function() {
  // Initialize calculator with default expense
  renderExpenses();
  
  // Mark first nav item as active
  document.querySelector('.nav-item').classList.add('active');
  
  console.log('BizHub Platform initialized');
});

// ==========================================
// EXPORT DATA
// ==========================================

function exportToJSON() {
  const data = {
    expenses,
    profitMargin,
    timestamp: new Date().toISOString()
  };
  
  const jsonString = JSON.stringify(data, null, 2);
  downloadFile(jsonString, 'bizhub-data.json', 'application/json');
}

function downloadFile(content, filename, type) {
  const blob = new Blob([content], {type});
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  document.body.removeChild(a);
}

// ==========================================
// API INTEGRATION TEMPLATES
// ==========================================

// Template for API calls - replace with your actual API endpoints
const API_BASE_URL = process.env.API_URL || 'https://api.example.com';

async function apiCall(endpoint, method = 'GET', data = null) {
  try {
    const options = {
      method,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`
      }
    };

    if (data) {
      options.body = JSON.stringify(data);
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
    
    if (!response.ok) {
      throw new Error(`API error: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('API call failed:', error);
    throw error;
  }
}

// Example API integration functions
async function fetchInvoices() {
  try {
    return await apiCall('/invoices');
  } catch (error) {
    console.error('Failed to fetch invoices:', error);
    return [];
  }
}

async function createInvoiceAPI(invoiceData) {
  try {
    return await apiCall('/invoices', 'POST', invoiceData);
  } catch (error) {
    console.error('Failed to create invoice:', error);
    throw error;
  }
}

async function updateInvoiceAPI(invoiceId, invoiceData) {
  try {
    return await apiCall(`/invoices/${invoiceId}`, 'PUT', invoiceData);
  } catch (error) {
    console.error('Failed to update invoice:', error);
    throw error;
  }
}

async function deleteInvoiceAPI(invoiceId) {
  try {
    return await apiCall(`/invoices/${invoiceId}`, 'DELETE');
  } catch (error) {
    console.error('Failed to delete invoice:', error);
    throw error;
  }
}
