let allSimulations = [];

/**
 * Calculate recommended rent difference and badge info
 * @param {Object} sim - Simulation object
 * @returns {Object} Object with recommendedRent, percentDiff, badgeClass, and sign
 */
function calculateRecommendedRentInfo(sim) {
  const recommendedRent = sim.recommendedRent || 0;
  const difference = recommendedRent - sim.monthlyRent;
  const percentDiff = ((difference / sim.monthlyRent) * 100).toFixed(0);
  const isPositive = difference >= 0;
  const badgeClass = isPositive ? 'positive' : 'negative';
  const sign = isPositive ? '+' : '';
  
  return {
    recommendedRent,
    percentDiff,
    badgeClass,
    sign
  };
}

/**
 * Create table row for desktop view
 * @param {Object} sim - Simulation object
 * @returns {HTMLElement} Table row element
 */
function createTableRow(sim) {
  const tr = document.createElement('tr');
  
  const date = new Date(sim.createdAt);
  const formattedDate = formatDate(date, true);
  const rentInfo = calculateRecommendedRentInfo(sim);
  
  tr.innerHTML = `
    <td class="date-cell">${formattedDate}</td>
    <td class="email-cell">${escapeHtml(sim.email)}</td>
    <td class="number-cell">${formatCurrency(sim.purchasePrice)}</td>
    <td class="number-cell">${formatCurrency(sim.monthlyRent)}</td>
    <td class="recommended-cell">
      <div class="recommended-value">
        <span class="recommended-amount">${formatCurrency(rentInfo.recommendedRent)}</span>
        <span class="recommended-badge ${rentInfo.badgeClass}">${rentInfo.sign}${rentInfo.percentDiff}%</span>
      </div>
    </td>
    <td class="number-cell">${formatCurrency(sim.annualRentalFee)}</td>
    <td class="year-cell">
      <div class="year-data">
        <strong>${sim.results.year1.yield.toFixed(1)}%</strong>
        <small>${formatCurrency(sim.results.year1.annual)}</small>
      </div>
    </td>
    <td class="year-cell">
      <div class="year-data">
        <strong>${sim.results.year2.yield.toFixed(1)}%</strong>
        <small>${formatCurrency(sim.results.year2.annual)}</small>
      </div>
    </td>
    <td class="year-cell">
      <div class="year-data">
        <strong>${sim.results.year3.yield.toFixed(1)}%</strong>
        <small>${formatCurrency(sim.results.year3.annual)}</small>
      </div>
    </td>
  `;
  
  return tr;
}

/**
 * Create card for mobile view
 * @param {Object} sim - Simulation object
 * @returns {HTMLElement} Card element
 */
function createMobileCard(sim) {
  const card = document.createElement('div');
  card.className = 'card admin-card';
  
  const date = new Date(sim.createdAt);
  const formattedDate = formatDate(date, false);
  const formattedTime = formatTime(date);
  const rentInfo = calculateRecommendedRentInfo(sim);
  
  card.innerHTML = `
    <div class="card-header">
      <div class="card-header-top">
        <div class="card-email">
          <i class="bi bi-envelope-fill me-1"></i>
          <span>${escapeHtml(sim.email)}</span>
        </div>
        <div class="card-date">
          <i class="bi bi-clock me-1"></i>
          <span>${formattedDate} ${formattedTime}</span>
        </div>
      </div>
    </div>
    <div class="card-body">
      <!-- Key Metrics Grid -->
      <div class="card-metrics-grid">
        <div class="card-metric-group">
          <div class="card-metric">
            <label>Purchase Price</label>
            <span class="metric-value">${formatCurrency(sim.purchasePrice)}</span>
          </div>
          <div class="card-metric">
            <label>Annual Fee</label>
            <span class="metric-value">${formatCurrency(sim.annualRentalFee)}</span>
          </div>
        </div>
        <div class="card-metric-group">
          <div class="card-metric">
            <label>Monthly Rent</label>
            <span class="metric-value">${formatCurrency(sim.monthlyRent)}</span>
          </div>
          <div class="card-recommended">
            <label>Recommended Rent</label>
            <div class="recommended-wrapper">
              <span class="recommended-amount">${formatCurrency(rentInfo.recommendedRent)}</span>
              <span class="recommended-badge ${rentInfo.badgeClass}">${rentInfo.sign}${rentInfo.percentDiff}%</span>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Yield Summary -->
      <div class="card-yield-summary">
        <label>3-Year Yield Summary</label>
        <div class="yield-row">
          <div class="yield-item">
            <span class="yield-label">Year 1</span>
            <span class="yield-value">${sim.results.year1.yield.toFixed(1)}%</span>
            <span class="yield-amount">Annual: ${formatCurrency(sim.results.year1.annual)}</span>
          </div>
          <div class="yield-item">
            <span class="yield-label">Year 2</span>
            <span class="yield-value">${sim.results.year2.yield.toFixed(1)}%</span>
            <span class="yield-amount">Annual: ${formatCurrency(sim.results.year2.annual)}</span>
          </div>
          <div class="yield-item">
            <span class="yield-label">Year 3</span>
            <span class="yield-value">${sim.results.year3.yield.toFixed(1)}%</span>
            <span class="yield-amount">Annual: ${formatCurrency(sim.results.year3.annual)}</span>
          </div>
        </div>
      </div>
    </div>
  `;
  
  return card;
}

document.addEventListener('DOMContentLoaded', () => {
  const tableBody = document.querySelector('.admin-table tbody');
  const mobileContainer = document.querySelector('.mobile-view');
  const totalSimulationsEl = document.getElementById('totalSimulations');
  const searchInput = document.getElementById('searchInput');
  const exportBtn = document.getElementById('exportBtn');
  
  function updateTotalSimulations(count) {
    if (totalSimulationsEl) {
      totalSimulationsEl.textContent = count;
    }
  }

  async function fetchSimulations() {
    try {
      showLoading();
      
      const response = await fetch('/api/simulations');
      
      if (!response.ok) {
        throw new Error('Failed to fetch simulations');
      }
      
      const simulations = await response.json();
      allSimulations = simulations;
      
      renderSimulations(simulations);
      
    } catch (error) {
      console.error('Error fetching simulations:', error);
      showError('Failed to load simulations. Please try again later.');
    }
  }

  function showLoading() {
    const loadingHtml = `
      <div class="text-center py-5">
        <div class="spinner-border text-primary" role="status" aria-label="Loading simulations">
          <span class="visually-hidden">Loading...</span>
        </div>
        <p class="mt-3 text-muted">Loading simulations...</p>
      </div>
    `;
    
    if (tableBody) {
      tableBody.innerHTML = `<tr><td colspan="8">${loadingHtml}</td></tr>`;
    }
    if (mobileContainer) {
      mobileContainer.innerHTML = loadingHtml;
    }
  }

  function showError(message) {
    updateTotalSimulations(0);
    
    const errorHtml = `
      <div class="alert alert-danger text-center" role="alert" aria-live="polite">
        <i class="bi bi-exclamation-triangle-fill me-2" aria-hidden="true"></i>
        ${escapeHtml(message)}
      </div>
    `;
    
    if (tableBody) {
      tableBody.innerHTML = `<tr><td colspan="8">${errorHtml}</td></tr>`;
    }
    if (mobileContainer) {
      mobileContainer.innerHTML = errorHtml;
    }
  }

  function showEmptyState() {
    const emptyHtml = `
      <div class="text-center py-5 empty-state">
        <i class="bi bi-table empty-state-icon" aria-hidden="true"></i>
        <p class="mt-3 text-muted mb-0">No simulations found</p>
      </div>
    `;
    
    if (tableBody) {
      tableBody.innerHTML = `<tr class="empty-state-row"><td colspan="8">${emptyHtml}</td></tr>`;
    }
    if (mobileContainer) {
      mobileContainer.innerHTML = emptyHtml;
    }
  }

  function renderSimulations(simulations) {
    if (tableBody) tableBody.innerHTML = '';
    if (mobileContainer) mobileContainer.innerHTML = '';
    
    const count = simulations ? simulations.length : 0;
    updateTotalSimulations(count);
    
    if (!simulations || simulations.length === 0) {
      showEmptyState();
      return;
    }
    
    simulations.forEach(sim => {
      if (tableBody) {
        tableBody.appendChild(createTableRow(sim));
      }
      if (mobileContainer) {
        mobileContainer.appendChild(createMobileCard(sim));
      }
    });
  }

  function handleSearch() {
    if (!searchInput) return;
    
    searchInput.addEventListener('input', (e) => {
      const searchTerm = e.target.value.toLowerCase().trim();
      
      if (!searchTerm) {
        renderSimulations(allSimulations);
        return;
      }
      
      const filtered = allSimulations.filter(sim => 
        sim.email.toLowerCase().includes(searchTerm)
      );
      
      renderSimulations(filtered);
    });
  }

  function handleExport() {
    if (!exportBtn) return;
    
    exportBtn.addEventListener('click', () => {
      if (!allSimulations || allSimulations.length === 0) {
        showError('No data to export');
        return;
      }
      
      const headers = [
        'Date',
        'Email',
        'Purchase Price',
        'Monthly Rent',
        'Recommended Rent',
        'Annual Fee',
        'Year 1 Yield',
        'Year 1 Annual',
        'Year 2 Yield',
        'Year 2 Annual',
        'Year 3 Yield',
        'Year 3 Annual'
      ];
      
      const rows = allSimulations.map(sim => {
        const date = new Date(sim.createdAt);
        const rentInfo = calculateRecommendedRentInfo(sim);
        
        return [
          formatDate(date, true),
          sim.email,
          sim.purchasePrice.toFixed(2),
          sim.monthlyRent.toFixed(2),
          rentInfo.recommendedRent.toFixed(2),
          sim.annualRentalFee.toFixed(2),
          sim.results.year1.yield.toFixed(2) + '%',
          sim.results.year1.annual.toFixed(2),
          sim.results.year2.yield.toFixed(2) + '%',
          sim.results.year2.annual.toFixed(2),
          sim.results.year3.yield.toFixed(2) + '%',
          sim.results.year3.annual.toFixed(2)
        ];
      });
      
      let csvContent = headers.join(',') + '\n';
      csvContent += rows.map(row => 
        row.map(cell => `"${cell}"`).join(',')
      ).join('\n');
      
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      
      link.setAttribute('href', url);
      link.setAttribute('download', `simulations_export_${Date.now()}.csv`);
      link.style.visibility = 'hidden';
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    });
  }
  
  fetchSimulations();
  handleSearch();
  handleExport();
});





