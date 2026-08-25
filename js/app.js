// Global State
let currentPage = 'dashboard';
let expenses = [{id: 1, name: 'Material', amount: 0}];
let nextExpenseId = 2;
let profitMargin = 30;
let taxSlab = 0; // 0% or 20%

// Data storage
let invoices = [
  {id: 'INV-001', client: 'Acme Corp', amount: 2500, status: 'Paid', date: '2024-01-15'},
  {id: 'INV-002', client: 'Tech Solutions', amount: 3200, status: 'Pending', date: '2024-01-20'}
];
let quotes = [
  {id: 'QT-001', title: 'Website Redesign', amount: 4500, status: 'Sent'},
  {id: 'QT-002', title: 'Mobile App', amount: 8000, status: 'Accepted'}
];
let jobs = [
  {id: 'JOB-001', title: 'Website Redesign', client: 'Acme Corp', progress: 65, status: 'In Progress'},
  {id: 'JOB-002', title: 'Mobile App Dev', client: 'Tech Solutions', progress: 40, status: 'In Progress'}
];

let editingId = null;
let editingType = null;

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
  const priceBeforeTax = Math.round((totalCost + profit) * 100) / 100;
  const tax = Math.round((priceBeforeTax * taxSlab / 100) * 100) / 100;
  const sellingPrice = Math.round((priceBeforeTax + tax) * 100) / 100;
  
  return {
    totalCost: Math.round(totalCost * 100) / 100,
    profit,
    priceBeforeTax,
    tax,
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

  const {totalCost, profit, priceBeforeTax, tax, sellingPrice} = calculateTotals();
  
  // Update display cards
  document.getElementById('totalCostDisplay').textContent = formatCurrency(totalCost);
  document.getElementById('profitDisplay').textContent = formatCurrency(profit);
  if (document.getElementById('taxDisplay')) {
    document.getElementById('taxDisplay').textContent = formatCurrency(tax) + ' (' + taxSlab + '%)';
  }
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
  if (document.getElementById('taxTable')) {
    document.getElementById('taxTable').textContent = formatCurrency(tax);
  }
  document.getElementById('sellingPriceTable').textContent = formatCurrency(sellingPrice);
}

// ==========================================
// INVOICE MANAGEMENT
// ==========================================

function createInvoice() {
  editingId = null;
  editingType = 'invoice';
  document.getElementById('modalTitle').textContent = 'Create Invoice';
  document.getElementById('invoiceClient').value = '';
  document.getElementById('invoiceAmount').value = '';
  document.getElementById('invoiceDate').value = new Date().toISOString().split('T')[0];
  document.getElementById('invoiceStatus').value = 'Pending';
  document.getElementById('invoiceModal').style.display = 'block';
}

function editInvoice(id) {
  const invoice = invoices.find(i => i.id === id);
  if (!invoice) return;
  
  editingId = id;
  editingType = 'invoice';
  document.getElementById('modalTitle').textContent = 'Edit Invoice';
  document.getElementById('invoiceClient').value = invoice.client;
  document.getElementById('invoiceAmount').value = invoice.amount;
  document.getElementById('invoiceDate').value = invoice.date;
  document.getElementById('invoiceStatus').value = invoice.status;
  document.getElementById('invoiceModal').style.display = 'block';
}

function deleteInvoice(id) {
  if (confirm('Are you sure you want to delete this invoice?')) {
    invoices = invoices.filter(i => i.id !== id);
    renderInvoices();
  }
}

function saveInvoice() {
  const client = document.getElementById('invoiceClient').value;
  const amount = parseFloat(document.getElementById('invoiceAmount').value);
  const date = document.getElementById('invoiceDate').value;
  const status = document.getElementById('invoiceStatus').value;
  
  if (!client || !amount) {
    alert('Please fill in all fields');
    return;
  }
  
  if (editingId) {
    const invoice = invoices.find(i => i.id === editingId);
    invoice.client = client;
    invoice.amount = amount;
    invoice.date = date;
    invoice.status = status;
  } else {
    const newId = 'INV-' + String(invoices.length + 1).padStart(3, '0');
    invoices.push({id: newId, client, amount, date, status});
  }
  
  renderInvoices();
  closeInvoiceModal();
}

function renderInvoices() {
  const list = document.getElementById('invoicesList');
  list.innerHTML = invoices.map(inv => `
    <div class="invoice-card">
      <div class="invoice-header">
        <div>
          <p class="invoice-id">${inv.id} - ${inv.client}</p>
          <p class="invoice-date">Due: ${inv.date}</p>
        </div>
        <div class="invoice-right">
          <p class="invoice-amount">${formatCurrency(inv.amount)}</p>
          <span class="badge badge-${inv.status === 'Paid' ? 'success' : 'warning'}">${inv.status}</span>
        </div>
      </div>
      <div style="margin-top: 10px; display: flex; gap: 10px;">
        <button class="btn btn-small" onclick="editInvoice('${inv.id}')">Edit</button>
        <button class="btn btn-small btn-danger" onclick="deleteInvoice('${inv.id}')">Delete</button>
      </div>
    </div>
  `).join('');
}

function closeInvoiceModal() {
  document.getElementById('invoiceModal').style.display = 'none';
}

// ==========================================
// QUOTE MANAGEMENT
// ==========================================

function createQuote() {
  editingId = null;
  editingType = 'quote';
  document.getElementById('quoteTitle').value = '';
  document.getElementById('quoteAmount').value = '';
  document.getElementById('quoteStatus').value = 'Sent';
  document.getElementById('quoteModal').style.display = 'block';
}

function editQuote(id) {
  const quote = quotes.find(q => q.id === id);
  if (!quote) return;
  
  editingId = id;
  editingType = 'quote';
  document.getElementById('quoteTitle').value = quote.title;
  document.getElementById('quoteAmount').value = quote.amount;
  document.getElementById('quoteStatus').value = quote.status;
  document.getElementById('quoteModal').style.display = 'block';
}

function deleteQuote(id) {
  if (confirm('Are you sure you want to delete this quote?')) {
    quotes = quotes.filter(q => q.id !== id);
    renderQuotes();
  }
}

function saveQuote() {
  const title = document.getElementById('quoteTitle').value;
  const amount = parseFloat(document.getElementById('quoteAmount').value);
  const status = document.getElementById('quoteStatus').value;
  
  if (!title || !amount) {
    alert('Please fill in all fields');
    return;
  }
  
  if (editingId) {
    const quote = quotes.find(q => q.id === editingId);
    quote.title = title;
    quote.amount = amount;
    quote.status = status;
  } else {
    const newId = 'QT-' + String(quotes.length + 1).padStart(3, '0');
    quotes.push({id: newId, title, amount, status});
  }
  
  renderQuotes();
  closeQuoteModal();
}

function renderQuotes() {
  const list = document.getElementById('quotesList');
  list.innerHTML = quotes.map(quote => `
    <div class="quote-card">
      <p class="quote-id">${quote.id}</p>
      <p class="quote-title">${quote.title}</p>
      <div class="quote-footer">
        <p class="quote-amount">${formatCurrency(quote.amount)}</p>
        <span class="badge badge-${quote.status === 'Accepted' ? 'success' : 'accent'}">${quote.status}</span>
      </div>
      <div style="margin-top: 10px; display: flex; gap: 10px;">
        <button class="btn btn-small" onclick="editQuote('${quote.id}')">Edit</button>
        <button class="btn btn-small btn-danger" onclick="deleteQuote('${quote.id}')">Delete</button>
      </div>
    </div>
  `).join('');
}

function closeQuoteModal() {
  document.getElementById('quoteModal').style.display = 'none';
}

// ==========================================
// JOB TRACKING
// ==========================================

function createJob() {
  editingId = null;
  editingType = 'job';
  document.getElementById('jobTitle').value = '';
  document.getElementById('jobClient').value = '';
  document.getElementById('jobProgress').value = '0';
  document.getElementById('jobStatus').value = 'In Progress';
  document.getElementById('jobModal').style.display = 'block';
}

function editJob(id) {
  const job = jobs.find(j => j.id === id);
  if (!job) return;
  
  editingId = id;
  editingType = 'job';
  document.getElementById('jobTitle').value = job.title;
  document.getElementById('jobClient').value = job.client;
  document.getElementById('jobProgress').value = job.progress;
  document.getElementById('jobStatus').value = job.status;
  document.getElementById('jobModal').style.display = 'block';
}

function deleteJob(id) {
  if (confirm('Are you sure you want to delete this job?')) {
    jobs = jobs.filter(j => j.id !== id);
    renderJobs();
  }
}

function saveJob() {
  const title = document.getElementById('jobTitle').value;
  const client = document.getElementById('jobClient').value;
  const progress = parseInt(document.getElementById('jobProgress').value);
  const status = document.getElementById('jobStatus').value;
  
  if (!title || !client || progress < 0 || progress > 100) {
    alert('Please fill in all fields correctly');
    return;
  }
  
  if (editingId) {
    const job = jobs.find(j => j.id === editingId);
    job.title = title;
    job.client = client;
    job.progress = progress;
    job.status = status;
  } else {
    const newId = 'JOB-' + String(jobs.length + 1).padStart(3, '0');
    jobs.push({id: newId, title, client, progress, status});
  }
  
  renderJobs();
  closeJobModal();
}

function renderJobs() {
  const list = document.getElementById('jobsList');
  list.innerHTML = jobs.map(job => `
    <div class="job-card">
      <div class="job-header">
        <div>
          <p class="job-id">${job.id}: ${job.title}</p>
          <p class="job-meta">${job.client} • ${job.status}</p>
        </div>
        <span class="badge badge-${job.progress === 100 ? 'success' : 'warning'}">${job.progress}%</span>
      </div>
      <div class="progress-section">
        <div class="progress-bar">
          <div class="progress" style="width: ${job.progress}%"></div>
        </div>
      </div>
      <div style="margin-top: 10px; display: flex; gap: 10px;">
        <button class="btn btn-small" onclick="editJob('${job.id}')">Edit</button>
        <button class="btn btn-small btn-danger" onclick="deleteJob('${job.id}')">Delete</button>
      </div>
    </div>
  `).join('');
}

function closeJobModal() {
  document.getElementById('jobModal').style.display = 'none';
}

function updateJobProgress(jobId, progress) {
  const job = jobs.find(j => j.id === jobId);
  if (job) {
    job.progress = progress;
    if (progress === 100) {
      job.status = 'Complete';
    }
    renderJobs();
  }
}

// ==========================================
// UTILITY FUNCTIONS
// ==========================================

function formatCurrency(amount) {
  return '£' + amount.toFixed(2);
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
  
  // Initialize lists
  renderInvoices();
  renderQuotes();
  renderJobs();
  
  // Mark first nav item as active
  document.querySelector('.nav-item').classList.add('active');
  
  // Close modals when clicking outside
  window.onclick = function(event) {
    const invoiceModal = document.getElementById('invoiceModal');
    const quoteModal = document.getElementById('quoteModal');
    const jobModal = document.getElementById('jobModal');
    
    if (event.target === invoiceModal) {
      invoiceModal.style.display = 'none';
    }
    if (event.target === quoteModal) {
      quoteModal.style.display = 'none';
    }
    if (event.target === jobModal) {
      jobModal.style.display = 'none';
    }
  };
  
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
