document.addEventListener('DOMContentLoaded', () => {
  // ==========================================
  // 1. ซิงก์ระบบเปลี่ยนธีม (4 ธีม) ร่วมกับ SEIKOKAM และทุกเว็บย่อย
  // ==========================================
  const themes = [
    { id: 'abyssal',  label: 'ABYSSAL' },
    { id: 'phosphor', label: 'PHOSPHOR' },
    { id: 'amber',    label: 'AMBER CRT' },
    { id: 'titanium', label: 'TITANIUM' }
  ];

  let currentThemeIdx = 0;
  const savedThemeId = localStorage.getItem('seiko_labs_theme');
  if (savedThemeId) {
    const idx = themes.findIndex(t => t.id === savedThemeId);
    if (idx !== -1) currentThemeIdx = idx;
  }

  function applyTheme(idx) {
    const t = themes[idx];
    document.documentElement.setAttribute('data-theme', t.id);
    document.getElementById('themeLabel').textContent = t.label;
    const syncReadout = document.getElementById('syncThemeReadout');
    if (syncReadout) syncReadout.textContent = t.label;
    localStorage.setItem('seiko_labs_theme', t.id);
  }

  document.getElementById('themeBtn').addEventListener('click', () => {
    currentThemeIdx = (currentThemeIdx + 1) % themes.length;
    applyTheme(currentThemeIdx);
  });

  applyTheme(currentThemeIdx);

  // ==========================================
  // 2. ระบบค้นหาพอร์ทัลและโมดูลแบบ Real-Time
  // ==========================================
  const searchInput = document.getElementById('globalSearchInput');
  const searchableCards = document.querySelectorAll('[data-search]');

  searchInput.addEventListener('input', (e) => {
    const query = e.target.value.trim().toLowerCase();
    searchableCards.forEach(card => {
      const keywords = (card.dataset.search + ' ' + card.textContent).toLowerCase();
      card.style.display = query === '' || keywords.includes(query) ? '' : 'none';
    });
  });
});
