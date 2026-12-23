try {
  const saved = localStorage.getItem('lh-theme');
  document.documentElement.dataset.theme = ['dark', 'light'].includes(saved)
    ? saved
    : matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
} catch {
  document.documentElement.dataset.theme = 'light';
}

// Match the browser chrome to the selected site theme.
document.querySelector('meta[name="theme-color"]')?.setAttribute(
  'content', document.documentElement.dataset.theme === 'dark' ? '#0C1527' : '#FFFFFF',
);
