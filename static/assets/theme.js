try {
  const state = document.documentElement.dataset;
  state.theme = localStorage.getItem('vl-theme') === 'dark' ? 'dark' : 'light';
  state.size = localStorage.getItem('blog:text-size') || 'medium';
} catch { /* Default appearance if storage is disabled. */ }
