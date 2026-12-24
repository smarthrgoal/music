// تحميل البيانات
let DATA = { albums: [], songs: [] };

async function loadData() {
  try {
    const res = await fetch('data.json');
    DATA = await res.json();
    renderAll();
  } catch (e) {
    console.error('فشل تحميل البيانات:', e);
    document.getElementById('songsGrid').innerHTML = '<p class="text-red-400">تعذر تحميل الأرشيف. تأكد من وجود data.json.</p>';
  }
}

// عرض الأغاني مع الفلاتر
function renderSongs(filterYear = '', filterType = '', searchTerm = '') {
  const grid = document.getElementById('songsGrid');
  let songs = DATA.songs;

  if (filterYear) songs = songs.filter(s => s.year == filterYear);
  if (filterType) songs = songs.filter(s => s.type === filterType);
  if (searchTerm) {
    const q = searchTerm.toLowerCase();
    songs = songs.filter(s =>
      (s.title_ar || '').toLowerCase().includes(q) ||
      (s.title_en || '').toLowerCase().includes(q)
    );
  }

  if (songs.length === 0) {
    grid.innerHTML = '<p class="text-gray-500 col-span-full text-center">لا توجد نتائج مطابقة.</p>';
    return;
  }

  grid.innerHTML = songs.map(song => {
    const album = DATA.albums.find(a => a.id === song.album_id);
    const ytSearch = `https://www.youtube.com/results?search_query=${encodeURIComponent(song.title_ar + ' محمد منير')}`;
    const ytMusicSearch = `https://music.youtube.com/search?q=${encodeURIComponent(song.title_ar + ' محمد منير')}`;
    const igSearch = `https://www.instagram.com/explore/search/keyword/?q=${encodeURIComponent(song.title_ar + ' محمد منير')}`;

    return `
      <div class="song-card bg-zinc-900 border border-yellow-600/20 rounded-2xl p-6">
        <div class="flex justify-between items-start mb-3">
          <span class="text-xs font-bold bg-yellow-500/20 text-yellow-400 px-3 py-1 rounded-full">${song.year}</span>
          <span class="text-xs text-gray-500">${song.type === 'album' ? 'ألبوم' : song.type === 'single' ? 'منفردة' : song.type === 'collaboration' ? 'دويتو' : song.type === 'movie' ? 'سينمائية' : song.type === 'national' ? 'وطنية' : ''}</span>
        </div>
        <h4 class="text-lg font-black text-white mb-1">${song.title_ar}</h4>
        ${song.title_en ? `<p class="text-sm text-gray-400 mb-2">${song.title_en}</p>` : ''}
        <p class="text-xs text-yellow-600 mb-4">${album ? album.title_ar : 'أغنية منفردة'}</p>
        <div class="flex flex-wrap gap-2">
          <a href="${ytSearch}" target="_blank" class="text-xs bg-red-600/20 text-red-400 px-3 py-1 rounded-full hover:bg-red-600/40 transition">▶ YouTube</a>
          <a href="${ytMusicSearch}" target="_blank" class="text-xs bg-red-500/20 text-red-300 px-3 py-1 rounded-full hover:bg-red-500/40 transition">♪ YouTube Music</a>
          <a href="${igSearch}" target="_blank" class="text-xs bg-pink-600/20 text-pink-400 px-3 py-1 rounded-full hover:bg-pink-600/40 transition">📷 Instagram</a>
        </div>
      </div>
    `;
  }).join('');
}

// عرض الألبومات
function renderAlbums() {
  const grid = document.getElementById('albumsGrid');
  grid.innerHTML = DATA.albums.map(alb => `
    <div class="bg-zinc-900 border border-yellow-600/20 rounded-2xl overflow-hidden hover:border-yellow-500/60 transition">
      <div class="h-48 bg-gradient-to-br from-yellow-900/40 to-black flex items-center justify-center">
        <span class="text-6xl font-black text-yellow-500/20">${alb.year}</span>
      </div>
      <div class="p-5">
        <h4 class="text-xl font-black text-yellow-400">${alb.title_ar}</h4>
        <p class="text-sm text-gray-400">${alb.title_en || ''}</p>
        <p class="text-xs text-gray-500 mt-2">${alb.tracks.length} أغنية ${alb.incomplete ? '• قائمة غير مكتملة' : ''}</p>
        <p class="text-xs text-gray-600 mt-1">${alb.source || ''}</p>
      </div>
    </div>
  `).join('');
}

// ملء فلتر السنوات
function populateYearFilter() {
  const select = document.getElementById('filterYear');
  const years = [...new Set(DATA.songs.map(s => s.year))].sort((a, b) => b - a);
  years.forEach(y => {
    const opt = document.createElement('option');
    opt.value = y;
    opt.textContent = y;
    select.appendChild(opt);
  });
}

// ربط الفلاتر
function bindFilters() {
  document.getElementById('filterYear').addEventListener('change', update);
  document.getElementById('filterType').addEventListener('change', update);
  document.getElementById('searchInput').addEventListener('input', update);

  function update() {
    renderSongs(
      document.getElementById('filterYear').value,
      document.getElementById('filterType').value,
      document.getElementById('searchInput').value
    );
  }
}

// مشغل وهمي (محاكاة)
function initPlayer() {
  document.querySelectorAll('.song-card').forEach(card => {
    card.addEventListener('click', () => {
      const title = card.querySelector('h4')?.textContent || 'أغنية';
      document.getElementById('playerTitle').textContent = title;
      const album = card.querySelector('.text-yellow-600')?.textContent || '';
      document.getElementById('playerAlbum').textContent = album;
      // محاكاة تقدم
      let progress = 0;
      const bar = document.getElementById('playerProgress');
      clearInterval(window._playerInterval);
      window._playerInterval = setInterval(() => {
        progress += 1;
        if (progress > 100) { clearInterval(window._playerInterval); progress = 100; }
        bar.style.width = progress + '%';
      }, 200);
    });
  });
}

// تبديل الوضع
function initDarkToggle() {
  document.getElementById('darkToggle').addEventListener('click', () => {
    document.body.classList.toggle('light-mode');
  });
}

// التشغيل
function renderAll() {
  renderSongs();
  renderAlbums();
  populateYearFilter();
  bindFilters();
  initPlayer();
  initDarkToggle();
}

loadData();
