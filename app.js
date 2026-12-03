document.addEventListener('DOMContentLoaded', () => {
  // ==========================================
  // 1. ข้อมูลธีมหลัก 4 รูปแบบ และจานสี 12 เฉดสีครบทุกโทน
  // ==========================================
  const baseThemes = {
    abyssal:  { label: 'ABYSSAL',   defaultHex: '#38bdf8' },
    phosphor: { label: 'PHOSPHOR',  defaultHex: '#4ade80' },
    amber:    { label: 'AMBER CRT', defaultHex: '#fbbf24' },
    titanium: { label: 'TITANIUM',  defaultHex: '#0284c7' }
  };

  const shadePresets = [
    { name: 'Sky Blue',   hex: '#38bdf8' },
    { name: 'Cobalt',     hex: '#3b82f6' },
    { name: 'Indigo',     hex: '#818cf8' },
    { name: 'Violet',     hex: '#a78bfa' },
    { name: 'Fuchsia',    hex: '#e879f9' },
    { name: 'Rose Pink',  hex: '#f472b6' },
    { name: 'Coral Red',  hex: '#f87171' },
    { name: 'Orange',     hex: '#fb923c' },
    { name: 'Amber Gold', hex: '#fbbf24' },
    { name: 'Lime',       hex: '#a3e635' },
    { name: 'Emerald',    hex: '#4ade80' },
    { name: 'Teal Cyan',  hex: '#2dd4bf' }
  ];

  let activeThemeId = localStorage.getItem('seiko_labs_theme') || 'abyssal';
  if (!baseThemes[activeThemeId]) activeThemeId = 'abyssal';

  let activeAccentHex = localStorage.getItem('seiko_custom_accent') || baseThemes[activeThemeId].defaultHex;

  // แปลงรหัสสี HEX เป็น RGB เพื่อคำนวณความโปร่งแสงและความสว่างตัวอักษรบนปุ่ม
  function hexToRgb(hex) {
    const clean = hex.replace('#', '');
    const bigint = parseInt(clean, 16);
    return {
      r: (bigint >> 16) & 255,
      g: (bigint >> 8) & 255,
      b: bigint & 255
    };
  }

  function applyThemeAndShade(themeId, customHex) {
    activeThemeId = themeId;
    activeAccentHex = customHex.toLowerCase();

    const root = document.documentElement;
    root.setAttribute('data-theme', activeThemeId);

    const { r, g, b } = hexToRgb(activeAccentHex);
    // คำนวณความสว่าง (Luminance) เพื่อเลือกสีตัวอักษรบนปุ่มให้ตัดกันชัดเจน
    const brightness = (r * 299 + g * 587 + b * 114) / 1000;
    const contrastText = brightness > 145 ? '#03060e' : '#ffffff';

    root.style.setProperty('--accent', activeAccentHex);
    root.style.setProperty('--accent-contrast', contrastText);
    root.style.setProperty('--accent-soft', `rgba(${r}, ${g}, ${b}, 0.16)`);
    root.style.setProperty('--border-strong', `rgba(${r}, ${g}, ${b}, 0.58)`);

    // บันทึกค่าลง localStorage เพื่อซิงก์ร่วมกันทั้งเครือข่าย
    localStorage.setItem('seiko_labs_theme', activeThemeId);
    localStorage.setItem('seiko_custom_accent', activeAccentHex);

    // อัปเดตข้อความแสดงสถานะทุกจุด
    const upperHex = activeAccentHex.toUpperCase();
    const themeTitle = baseThemes[activeThemeId].label;

    document.getElementById('themeLabel').textContent = themeTitle;
    document.getElementById('syncThemeReadout').textContent = `${themeTitle} (${upperHex})`;
    document.getElementById('activeHexBadge').textContent = upperHex;
    document.getElementById('nativeColorPicker').value = activeAccentHex;

    // อัปเดตไฮไลต์แถวในตารางธีมหลัก
    document.querySelectorAll('[data-theme-row]').forEach(row => {
      const isCurrent = row.dataset.themeRow === activeThemeId;
      row.classList.toggle('active-theme-row', isCurrent);
      const btn = row.querySelector('.btn-select-theme');
      if (btn) {
        btn.classList.toggle('is-current', isCurrent);
        btn.textContent = isCurrent ? '✓ กำลังใช้งาน' : 'เลือกธีมนี้';
      }
    });

    // อัปเดตไฮไลต์ปุ่มเฉดสีในจานสี
    document.querySelectorAll('.shade-swatch-btn').forEach(btn => {
      btn.classList.toggle('selected', btn.dataset.hex === activeAccentHex);
    });
  }

  // ==========================================
  // 2. สร้างปุ่มจานสี 12 เฉดสีลงในตาราง
  // ==========================================
  const shadePaletteGrid = document.getElementById('shadePaletteGrid');
  shadePresets.forEach(item => {
    const btn = document.createElement('button');
    btn.className = 'shade-swatch-btn';
    btn.style.backgroundColor = item.hex;
    btn.dataset.hex = item.hex.toLowerCase();
    btn.title = `${item.name} (${item.hex.toUpperCase()})`;
    btn.addEventListener('click', () => {
      applyThemeAndShade(activeThemeId, item.hex);
    });
    shadePaletteGrid.appendChild(btn);
  });

  // ==========================================
  // 3. EVENT LISTENERS สำหรับตารางธีมและตัวเลือกสีอิสระ
  // ==========================================
  document.querySelectorAll('[data-set-theme]').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetTheme = btn.dataset.setTheme;
      // เมื่อเปลี่ยนธีมหลัก ให้ใช้เฉดสีมาตรฐานของธีมนั้นก่อน (และผู้ใช้สามารถกดเลือกเฉดสีทับต่อได้ทันที)
      applyThemeAndShade(targetTheme, baseThemes[targetTheme].defaultHex);
    });
  });

  document.getElementById('nativeColorPicker').addEventListener('input', (e) => {
    applyThemeAndShade(activeThemeId, e.target.value);
  });

  document.getElementById('syncThemeShadeBtn').addEventListener('click', () => {
    applyThemeAndShade(activeThemeId, baseThemes[activeThemeId].defaultHex);
  });

  document.getElementById('resetDefaultThemeBtn').addEventListener('click', () => {
    applyThemeAndShade('abyssal', baseThemes.abyssal.defaultHex);
  });

  // เริ่มต้นโหลดธีมและเฉดสี
  applyThemeAndShade(activeThemeId, activeAccentHex);

  // ==========================================
  // 4. ระบบค้นหาพอร์ทัลและโมดูลแบบ Real-Time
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
