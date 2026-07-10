(() => {
  'use strict';

  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];

  const toast = $('#toast');
  let toastTimer;
  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('show'), 1800);
  };

  // Complete Dark / Light mode with saved preference and system fallback.
  const body = document.body;
  const root = document.documentElement;
  const themeToggle = $('#themeToggle');
  const themeLabel = $('#themeLabel');
  const themeIcon = $('#themeIcon');
  const savedTheme = localStorage.getItem('protrade-theme');
  const requestedTheme = new URLSearchParams(window.location.search).get('theme');

  const applyTheme = (theme, persist = true) => {
    const normalizedTheme = theme === 'light' ? 'light' : 'dark';
    const isLight = normalizedTheme === 'light';

    body.classList.toggle('light', isLight);
    root.dataset.theme = normalizedTheme;
    root.style.colorScheme = normalizedTheme;

    if (themeLabel) themeLabel.textContent = isLight ? 'System - Light' : 'System - Dark';
    if (themeIcon) themeIcon.textContent = isLight ? '☀' : '☾';
    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', String(isLight));
      themeToggle.title = isLight ? 'Switch to dark mode' : 'Switch to light mode';
    }

    if (persist) localStorage.setItem('protrade-theme', normalizedTheme);
  };

  const initialTheme = requestedTheme === 'light' || requestedTheme === 'dark'
    ? requestedTheme
    : (savedTheme === 'light' || savedTheme === 'dark' ? savedTheme : 'dark');

  applyTheme(initialTheme, false);

  themeToggle?.addEventListener('click', () => {
    const nextTheme = body.classList.contains('light') ? 'dark' : 'light';
    applyTheme(nextTheme);
    showToast(nextTheme === 'light' ? 'Light mode enabled' : 'Dark mode enabled');
  });

  // Mock shell actions.
  $$('.action-card, [data-toast]').forEach((element) => {
    element.addEventListener('click', () => showToast(element.dataset.toast || 'Action opened'));
  });
  $('#newTradeButton')?.addEventListener('click', () => showToast('New Trade panel is ready.'));

  // Position size calculator.
  const accountSize = $('#accountSize');
  const riskPercent = $('#riskPercent');
  const entryPrice = $('#entryPrice');
  const stopLoss = $('#stopLoss');
  const riskAmount = $('#riskAmount');
  const positionSize = $('#positionSize');
  const pipRisk = $('#pipRisk');

  const safeNumber = (value, fallback = 0) => {
    const parsed = Number.parseFloat(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  };

  const updateCalculator = () => {
    const balance = Math.max(0, safeNumber(accountSize?.value));
    const risk = Math.max(0, safeNumber(riskPercent?.value));
    const entry = safeNumber(entryPrice?.value);
    const stop = safeNumber(stopLoss?.value);
    const amount = balance * (risk / 100);
    const pips = Math.abs(entry - stop) * 10000;
    const lots = pips > 0 ? amount / (pips * 10) : 0;

    riskAmount.textContent = `$${amount.toFixed(2)}`;
    pipRisk.textContent = `${pips.toFixed(1)} Pips`;
    positionSize.textContent = `${lots.toFixed(2)} Lots`;
  };

  [accountSize, riskPercent, entryPrice, stopLoss].forEach((input) => input?.addEventListener('input', updateCalculator));
  updateCalculator();

  // Static, deterministic risk heatmap.
  const heatmap = $('#riskHeatmap');
  const heatmapValues = [
    1,1,2,1,1,2,3,2,1,1,2,1,1,2,1,1,1,1,
    1,2,1,1,2,1,2,3,2,1,1,2,1,1,2,1,1,1,
    2,1,1,2,1,1,2,2,3,2,1,2,1,1,1,2,1,1,
    1,2,2,3,2,1,1,2,3,4,2,2,1,1,2,1,1,1,
    2,3,3,2,2,3,4,3,2,2,3,2,1,2,1,1,2,1,
    1,1,2,1,1,2,1,1,2,1,1,2,1,1,1,1,1,1,
    1,1,1,2,1,1,2,1,1,1,2,1,1,1,1,1,1,1
  ];
  const riskClasses = ['risk-low', 'risk-mid', 'risk-warn', 'risk-high', 'risk-max'];
  heatmapValues.forEach((value) => {
    const cell = document.createElement('span');
    cell.className = `heatmap-cell ${riskClasses[Math.max(0, Math.min(value, 4))]}`;
    cell.title = ['Low risk', 'Low risk', 'Moderate risk', 'High risk', 'Maximum risk'][value] || 'Risk';
    heatmap?.appendChild(cell);
  });

  // Countdown timer for daily risk budget reset.
  const resetTimer = $('#resetTimer');
  let remainingSeconds = (8 * 3600) + (15 * 60) + 43;
  const updateTimer = () => {
    if (!resetTimer) return;
    remainingSeconds = Math.max(0, remainingSeconds - 1);
    const hours = Math.floor(remainingSeconds / 3600);
    const minutes = Math.floor((remainingSeconds % 3600) / 60);
    const seconds = remainingSeconds % 60;
    resetTimer.textContent = [hours, minutes, seconds].map((n) => String(n).padStart(2, '0')).join(':');
  };
  window.setInterval(updateTimer, 1000);
})();
