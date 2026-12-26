/* ==========================================================================
   KUSHH KOTHARI PORTFOLIO & CV - JAVASCRIPT
   ========================================================================== */

let anovaChartInstance = null;
let forecastChartInstance = null;

document.addEventListener('DOMContentLoaded', () => {
    try {
        localStorage.removeItem('kushh_portfolio_edits');
    } catch (e) {}

    initAnovaChart();
    initForecasterChart();
});

/* --------------------------------------------------------------------------
   VIEW SWITCHER (Interactive Showcase vs Executive CV)
   -------------------------------------------------------------------------- */
function switchView(mode) {
    const interactiveView = document.getElementById('interactive-view');
    const cvView = document.getElementById('cv-view');
    const interactiveBtn = document.getElementById('view-interactive-btn');
    const cvBtn = document.getElementById('view-cv-btn');

    if (mode === 'interactive') {
        interactiveView.classList.add('active');
        cvView.classList.remove('active');
        interactiveBtn.classList.add('active');
        cvBtn.classList.remove('active');
    } else {
        cvView.classList.add('active');
        interactiveView.classList.remove('active');
        cvBtn.classList.add('active');
        interactiveBtn.classList.remove('active');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function printCV() {
    switchView('cv');
    setTimeout(() => window.print(), 150);
}

/* --------------------------------------------------------------------------
   DARK / LIGHT THEME TOGGLE
   -------------------------------------------------------------------------- */
function toggleTheme() {
    const htmlEl = document.documentElement;
    const themeBtnIcon = document.querySelector('#theme-toggle i');
    const currentTheme = htmlEl.getAttribute('data-theme');

    if (currentTheme === 'dark') {
        htmlEl.setAttribute('data-theme', 'light');
        themeBtnIcon.className = 'fa-solid fa-sun';
    } else {
        htmlEl.setAttribute('data-theme', 'dark');
        themeBtnIcon.className = 'fa-solid fa-moon';
    }

    if (anovaChartInstance) anovaChartInstance.destroy();
    if (forecastChartInstance) forecastChartInstance.destroy();
    initAnovaChart();
    initForecasterChart();
}

/* --------------------------------------------------------------------------
   TAB NAVIGATION
   -------------------------------------------------------------------------- */
function openTab(tabId, triggerBtn) {
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.tab-link').forEach(link => link.classList.remove('active'));

    const target = document.getElementById(tabId);
    if (target) target.classList.add('active');

    const btn = triggerBtn || document.querySelector(`.tab-link[data-tab="${tabId}"]`);
    if (btn) btn.classList.add('active');

    // Resize charts smoothly when switching to Projects tab
    if (tabId === 'projects-tab') {
        setTimeout(() => {
            if (anovaChartInstance) anovaChartInstance.resize();
            if (forecastChartInstance) forecastChartInstance.resize();
        }, 60);
    }
}

function jumpToForecaster() {
    switchView('interactive');
    openTab('projects-tab');
    setTimeout(() => {
        const el = document.getElementById('forecaster-section');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
}

/* --------------------------------------------------------------------------
   CHART 1: ANOVA RISK VS RETURN DISTRIBUTION CHART
   -------------------------------------------------------------------------- */
function initAnovaChart() {
    const ctx = document.getElementById('anovaChart');
    if (!ctx || typeof Chart === 'undefined') return;

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const textColor = isDark ? '#e5e7eb' : '#374151';
    const gridColor = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.08)';

    anovaChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Low Risk (Corp Bonds)', 'Medium Risk (ELSS)', 'High Risk (Tech Funds)'],
            datasets: [{
                label: '10-Yr Avg Return (%)',
                data: [8.28, 14.96, 20.83],
                backgroundColor: [
                    'rgba(16, 185, 129, 0.78)',
                    'rgba(59, 130, 246, 0.78)',
                    'rgba(139, 92, 246, 0.78)'
                ],
                borderColor: ['#10b981', '#3b82f6', '#8b5cf6'],
                borderWidth: 2,
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: { color: textColor, font: { family: 'Plus Jakarta Sans', weight: '600' } }
                },
                tooltip: {
                    callbacks: {
                        afterBody: function(context) {
                            const idx = context[0].dataIndex;
                            if (idx === 0) return 'One-way ANOVA: F = 17.55 (p < 0.05 — Significant)';
                            if (idx === 1) return 'One-way ANOVA: F = 1.17 (No significant divergence)';
                            return 'One-way ANOVA: F = 0.46 (No significant divergence)';
                        }
                    }
                }
            },
            scales: {
                x: {
                    ticks: { color: textColor },
                    grid: { color: gridColor }
                },
                y: {
                    beginAtZero: true,
                    ticks: { color: textColor, callback: value => value + '%' },
                    grid: { color: gridColor }
                }
            }
        }
    });
}

/* --------------------------------------------------------------------------
   CHART 2: SIMULATED STOCK FORECASTER PREVIEW (SEEDED & DETERMINISTIC)
   -------------------------------------------------------------------------- */
const stockDataMock = {
    RELIANCE: { base: 2850, drift: 0.22, volatility: 24, seed: 101 },
    TCS: { base: 4120, drift: 0.18, volatility: 28, seed: 202 },
    HDFCBANK: { base: 1640, drift: 0.14, volatility: 16, seed: 303 },
    NIFTY50: { base: 24500, drift: 0.20, volatility: 140, seed: 404 }
};

function mulberry32(seed) {
    let a = seed;
    return function() {
        a |= 0;
        a = a + 0x6D2B79F5 | 0;
        let t = Math.imul(a ^ a >>> 15, 1 | a);
        t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
}

function formatINR(value) {
    return '₹' + Number(value).toLocaleString('en-IN', { maximumFractionDigits: 0 });
}

function initForecasterChart() {
    updateForecaster();
}

function updateForecaster() {
    const ctx = document.getElementById('forecastChart');
    if (!ctx || typeof Chart === 'undefined') return;

    const tickerEl = document.getElementById('stock-select');
    const horizonEl = document.getElementById('horizon-select');
    const ticker = (tickerEl && tickerEl.value) || 'RELIANCE';
    const horizon = parseInt((horizonEl && horizonEl.value) || '90', 10);
    const mock = stockDataMock[ticker] || stockDataMock.RELIANCE;
    const rng = mulberry32(mock.seed);

    const labels = [];
    const historicalData = [];
    const forecastData = [];
    const upperConfidence = [];
    const lowerConfidence = [];

    // Past 30 trading days (deterministic per ticker)
    let price = mock.base;
    for (let i = 30; i >= 0; i--) {
        labels.push(i === 0 ? 'Today' : `D-${i}`);
        const noise = (rng() - 0.48) * mock.volatility;
        price = Math.max(mock.base * 0.7, price + noise);
        historicalData.push(Number(price.toFixed(2)));
        forecastData.push(null);
        upperConfidence.push(null);
        lowerConfidence.push(null);
    }

    const startPrice = price;
    forecastData[forecastData.length - 1] = Number(startPrice.toFixed(2));
    upperConfidence[upperConfidence.length - 1] = Number(startPrice.toFixed(2));
    lowerConfidence[lowerConfidence.length - 1] = Number(startPrice.toFixed(2));

    // Forward horizon (deterministic per ticker & step)
    const fRng = mulberry32(mock.seed + 999);
    const step = Math.max(1, Math.ceil(horizon / 12));
    let forecastPrice = startPrice;
    for (let j = step; j <= horizon; j += step) {
        labels.push(`D+${j}`);
        historicalData.push(null);

        forecastPrice += (mock.drift * step * 0.45) + ((fRng() - 0.46) * mock.volatility * 0.65);
        const spread = Math.sqrt(j / 30) * mock.volatility * 2.2;

        forecastData.push(Number(forecastPrice.toFixed(2)));
        upperConfidence.push(Number((forecastPrice + spread).toFixed(2)));
        lowerConfidence.push(Number(Math.max(0, forecastPrice - spread).toFixed(2)));
    }

    // Update KPI readout strip
    const pctChange = ((forecastPrice - startPrice) / startPrice) * 100;
    const currentEl = document.getElementById('stat-current');
    const projectedEl = document.getElementById('stat-projected');
    const changeEl = document.getElementById('stat-change');
    if (currentEl) currentEl.textContent = formatINR(startPrice);
    if (projectedEl) projectedEl.textContent = formatINR(forecastPrice);
    if (changeEl) {
        const sign = pctChange >= 0 ? '+' : '';
        changeEl.textContent = `${sign}${pctChange.toFixed(2)}%`;
        changeEl.className = `mini-stat-value ${pctChange >= 0 ? 'pos' : 'neg'}`;
    }

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const textColor = isDark ? '#e5e7eb' : '#374151';
    const gridColor = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)';

    if (forecastChartInstance) forecastChartInstance.destroy();

    forecastChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Sample Historical',
                    data: historicalData,
                    borderColor: '#3b82f6',
                    borderWidth: 2.5,
                    pointRadius: 1.5,
                    fill: false,
                    tension: 0.25
                },
                {
                    label: 'Simulated Forecast',
                    data: forecastData,
                    borderColor: '#10b981',
                    borderDash: [6, 4],
                    borderWidth: 2.5,
                    pointRadius: 2.5,
                    fill: false,
                    tension: 0.25
                },
                {
                    label: 'Upper 95% CI',
                    data: upperConfidence,
                    borderColor: 'rgba(16, 185, 129, 0.35)',
                    borderWidth: 1,
                    pointRadius: 0,
                    fill: '+1',
                    backgroundColor: 'rgba(16, 185, 129, 0.09)'
                },
                {
                    label: 'Lower 95% CI',
                    data: lowerConfidence,
                    borderColor: 'rgba(16, 185, 129, 0.35)',
                    borderWidth: 1,
                    pointRadius: 0,
                    fill: false
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            plugins: {
                legend: {
                    labels: { color: textColor, font: { family: 'Plus Jakarta Sans', weight: '600' } }
                },
                tooltip: {
                    callbacks: {
                        label: context => {
                            if (context.parsed.y === null) return null;
                            return `${context.dataset.label}: ${formatINR(context.parsed.y)}`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    ticks: { color: textColor, maxTicksLimit: 12 },
                    grid: { color: gridColor }
                },
                y: {
                    ticks: { color: textColor, callback: val => formatINR(val) },
                    grid: { color: gridColor }
                }
            }
        }
    });
}
