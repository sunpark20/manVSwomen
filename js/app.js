/**
 * 올림픽 남녀 기록 비교 앱
 * Olympic Records: Men vs Women
 */

(function () {
  'use strict';

  let data = null;
  let filteredEvents = [];

  // DOM Elements
  const sportFilter = document.getElementById('sport-filter');
  const categoryFilter = document.getElementById('category-filter');
  const genderFilter = document.getElementById('gender-filter');
  const sortBy = document.getElementById('sort-by');
  const searchInput = document.getElementById('search');
  const showDiscontinued = document.getElementById('show-discontinued');
  const showNotes = document.getElementById('show-notes');
  const recordsContainer = document.getElementById('records-container');
  const discontinuedGrid = document.getElementById('discontinued-grid');
  const discontinuedSection = document.getElementById('discontinued-section');

  // Format time value to human-readable
  function formatTime(seconds, unit) {
    if (unit === 'points' || unit === 'kg' || unit === 'm') {
      return seconds + (unit === 'kg' ? 'kg' : unit === 'points' ? '점' : 'm');
    }

    if (unit !== 's') return String(seconds);

    if (seconds < 60) {
      return seconds.toFixed(2) + '초';
    } else if (seconds < 3600) {
      const min = Math.floor(seconds / 60);
      const sec = (seconds % 60).toFixed(2);
      return min + ':' + sec.padStart(5, '0');
    } else {
      const hr = Math.floor(seconds / 3600);
      const min = Math.floor((seconds % 3600) / 60);
      const sec = Math.floor(seconds % 60);
      return hr + ':' + String(min).padStart(2, '0') + ':' + String(sec).padStart(2, '0');
    }
  }

  // Format time for compact display (no unit suffix)
  function formatTimeCompact(seconds, unit) {
    if (unit === 'points') return String(seconds);
    if (unit === 'kg') return seconds + 'kg';
    if (unit === 'm') return seconds + 'm';

    if (seconds < 60) {
      return seconds.toFixed(2) + 's';
    } else if (seconds < 3600) {
      const min = Math.floor(seconds / 60);
      const sec = (seconds % 60).toFixed(2);
      return min + ':' + sec.padStart(5, '0');
    } else {
      const hr = Math.floor(seconds / 3600);
      const min = Math.floor((seconds % 3600) / 60);
      const sec = Math.floor(seconds % 60);
      return hr + ':' + String(min).padStart(2, '0') + ':' + String(sec).padStart(2, '0');
    }
  }

  // Calculate gap percentage between men and women
  function calculateGap(event) {
    if (!event.men || !event.women) return null;

    const menVal = event.men.or.record;
    const womenVal = event.women.or.record;

    if (event.lower_is_better) {
      // Time-based: women's time is higher (worse)
      return ((womenVal - menVal) / menVal) * 100;
    } else {
      // Distance/weight-based: men's value is higher (better)
      return ((menVal - womenVal) / menVal) * 100;
    }
  }

  // Get sport info by ID
  function getSport(sportId) {
    return data.sports.find(s => s.id === sportId) || { name: sportId, icon: '' };
  }

  // Get note icon
  function getNoteIcon(type) {
    const icons = {
      drug: '\uD83D\uDC8A',
      wind: '\uD83D\uDCA8',
      tech: '\u2699\uFE0F',
      controversy: '\u26A0\uFE0F',
      info: '\u2139\uFE0F'
    };
    return icons[type] || '\u2139\uFE0F';
  }

  // Populate sport filter dropdown
  function populateSportFilter() {
    const sports = data.sports.filter(s => !s.winter);
    sports.forEach(sport => {
      const opt = document.createElement('option');
      opt.value = sport.id;
      opt.textContent = sport.icon + ' ' + sport.name;
      sportFilter.appendChild(opt);
    });
  }

  // Update category filter based on selected sport
  function updateCategoryFilter() {
    const sportId = sportFilter.value;
    categoryFilter.innerHTML = '<option value="all">전체</option>';

    if (sportId === 'all') {
      // Collect all unique categories
      const cats = new Set();
      data.events.forEach(e => cats.add(e.category));
      cats.forEach(cat => {
        const opt = document.createElement('option');
        opt.value = cat;
        opt.textContent = cat;
        categoryFilter.appendChild(opt);
      });
    } else {
      const sport = getSport(sportId);
      if (sport.categories) {
        sport.categories.forEach(cat => {
          const opt = document.createElement('option');
          opt.value = cat;
          opt.textContent = cat;
          categoryFilter.appendChild(opt);
        });
      }
    }
  }

  // Filter and sort events
  function filterEvents() {
    const sportId = sportFilter.value;
    const category = categoryFilter.value;
    const gender = genderFilter.value;
    const search = searchInput.value.toLowerCase().trim();
    const includeDiscontinued = showDiscontinued.checked;

    filteredEvents = data.events.filter(event => {
      // Sport filter
      if (sportId !== 'all' && event.sport !== sportId) return false;

      // Category filter
      if (category !== 'all' && event.category !== category) return false;

      // Discontinued filter
      if (!includeDiscontinued && event.status !== 'active') return false;

      // Gender filter
      if (gender === 'M' && !event.men) return false;
      if (gender === 'F' && !event.women) return false;

      // Search
      if (search) {
        const eventName = (event.event + ' ' + event.event_en).toLowerCase();
        const menName = event.men ? event.men.or.athlete.toLowerCase() : '';
        const womenName = event.women ? event.women.or.athlete.toLowerCase() : '';
        const sportName = getSport(event.sport).name.toLowerCase();
        if (!eventName.includes(search) && !menName.includes(search) &&
            !womenName.includes(search) && !sportName.includes(search)) {
          return false;
        }
      }

      return true;
    });

    // Sort
    const sortVal = sortBy.value;
    filteredEvents.sort((a, b) => {
      switch (sortVal) {
        case 'gap-desc': {
          const gA = calculateGap(a);
          const gB = calculateGap(b);
          if (gA === null && gB === null) return 0;
          if (gA === null) return 1;
          if (gB === null) return -1;
          return gB - gA;
        }
        case 'gap-asc': {
          const gA = calculateGap(a);
          const gB = calculateGap(b);
          if (gA === null && gB === null) return 0;
          if (gA === null) return 1;
          if (gB === null) return -1;
          return gA - gB;
        }
        case 'year-desc': {
          const yA = Math.max(
            a.men ? a.men.or.year : 0,
            a.women ? a.women.or.year : 0
          );
          const yB = Math.max(
            b.men ? b.men.or.year : 0,
            b.women ? b.women.or.year : 0
          );
          return yB - yA;
        }
        case 'year-asc': {
          const yA = Math.max(
            a.men ? a.men.or.year : 9999,
            a.women ? a.women.or.year : 9999
          );
          const yB = Math.max(
            b.men ? b.men.or.year : 9999,
            b.women ? b.women.or.year : 9999
          );
          return yA - yB;
        }
        default: // sport order (original)
          return 0;
      }
    });

    render();
    updateStats();
  }

  // Update statistics bar
  function updateStats() {
    const eventsWithGap = filteredEvents
      .map(e => ({ event: e, gap: calculateGap(e) }))
      .filter(e => e.gap !== null);

    document.getElementById('total-events').textContent = filteredEvents.length;

    if (eventsWithGap.length > 0) {
      const avgGap = eventsWithGap.reduce((sum, e) => sum + e.gap, 0) / eventsWithGap.length;
      document.getElementById('avg-gap').textContent = avgGap.toFixed(1) + '%';

      const maxGap = eventsWithGap.reduce((max, e) => e.gap > max.gap ? e : max, eventsWithGap[0]);
      const minGap = eventsWithGap.reduce((min, e) => e.gap < min.gap ? e : min, eventsWithGap[0]);

      document.getElementById('max-gap-event').textContent =
        maxGap.event.event + ' (' + maxGap.gap.toFixed(1) + '%)';
      document.getElementById('min-gap-event').textContent =
        minGap.event.event + ' (' + minGap.gap.toFixed(1) + '%)';
    } else {
      document.getElementById('avg-gap').textContent = '-';
      document.getElementById('max-gap-event').textContent = '-';
      document.getElementById('min-gap-event').textContent = '-';
    }
  }

  // Render a single record cell
  function renderRecordCell(recordData, gender, unit, lowerIsBetter) {
    if (!recordData) {
      return '<div class="record-cell empty ' + gender + '">해당 없음</div>';
    }

    const or = recordData.or;
    const wr = recordData.wr;
    const genderLabel = gender === 'male' ? 'M' : 'F';
    const genderKr = gender === 'male' ? '남자 OR' : '여자 OR';

    let wrHtml = '';
    if (wr && wr.record !== or.record) {
      wrHtml = '<div class="record-wr"><strong>WR</strong> ' +
        formatTime(wr.record, unit) + ' - ' + wr.athlete +
        ' (' + wr.country + ', ' + wr.year + ')</div>';
    } else if (wr && wr.record === or.record) {
      wrHtml = '<div class="record-wr"><strong>= WR</strong> (올림픽 기록 = 세계 기록)</div>';
    }

    return '<div class="record-cell ' + gender + '">' +
      '<div class="record-type-label">' +
        '<span class="gender-badge ' + gender + '">' + genderLabel + '</span> ' + genderKr +
      '</div>' +
      '<div class="record-value">' + formatTime(or.record, unit) + '</div>' +
      '<div class="record-athlete">' + or.athlete + '</div>' +
      '<div class="record-detail">' +
        '<span class="country-flag">' + or.country + '</span>' +
        '<span>' + or.year + ' ' + (or.games || '') + '</span>' +
      '</div>' +
      wrHtml +
    '</div>';
  }

  // Render gap column
  function renderGapColumn(event) {
    const gap = calculateGap(event);

    if (gap === null) {
      return '<div class="gap-column">' +
        '<div class="gap-arrow">-</div>' +
        '<div class="gap-label">비교 불가</div>' +
      '</div>';
    }

    // Gap bar: max at 30% for visual scaling
    const barWidth = Math.min(gap / 30 * 100, 100);

    return '<div class="gap-column">' +
      '<div class="gap-label">격차</div>' +
      '<div class="gap-value">' + gap.toFixed(1) + '%</div>' +
      '<div class="gap-bar-container">' +
        '<div class="gap-bar" style="width:' + barWidth + '%"></div>' +
      '</div>' +
    '</div>';
  }

  // Render notes section
  function renderNotes(notes) {
    if (!notes || notes.length === 0) return '';
    if (!showNotes.checked) return '';

    let html = '<div class="event-card-notes">';
    notes.forEach(note => {
      const genderClass = note.gender === 'M' ? 'male' : note.gender === 'F' ? 'female' : 'both';
      const genderText = note.gender === 'M' ? '남' : note.gender === 'F' ? '여' : '공통';

      html += '<div class="note-item">' +
        '<span class="note-icon-small">' + getNoteIcon(note.type) + '</span>' +
        '<span class="note-gender-tag ' + genderClass + '">' + genderText + '</span>' +
        '<span class="note-text">' + note.text + '</span>' +
      '</div>';
    });
    html += '</div>';
    return html;
  }

  // Main render function
  function render() {
    const gender = genderFilter.value;

    if (filteredEvents.length === 0) {
      recordsContainer.innerHTML = '<div class="no-results">검색 결과가 없습니다</div>';
      return;
    }

    let html = '';
    let currentSport = null;

    filteredEvents.forEach(event => {
      // Sport header
      if (event.sport !== currentSport) {
        currentSport = event.sport;
        const sport = getSport(event.sport);
        const sportEventCount = filteredEvents.filter(e => e.sport === currentSport).length;

        html += '<div class="sport-header">' +
          '<span class="sport-icon">' + sport.icon + '</span>' +
          sport.name + ' (' + sport.name_en + ')' +
          '<span class="event-count">' + sportEventCount + '개 종목</span>' +
        '</div>';
      }

      // Event card
      const isDiscontinued = event.status !== 'active';
      const discontinuedYear = isDiscontinued ? event.status.replace('discontinued-', '') : '';

      html += '<div class="event-card' + (isDiscontinued ? ' discontinued' : '') + '">';

      // Header
      html += '<div class="event-card-header">';
      html += '<span class="event-name">' + event.event + '</span>';
      html += '<span class="event-category">' + event.category + '</span>';

      if (isDiscontinued) {
        html += '<span class="discontinued-badge">-' + discontinuedYear + '년 폐지</span>';
      }

      if (event.gender_note) {
        const isM = event.gender_note.includes('남자');
        html += '<span class="gender-only-label ' + (isM ? 'male-only' : 'female-only') + '">' +
          event.gender_note + '</span>';
      }

      html += '</div>';

      // Body
      const singleGender = gender === 'M' || gender === 'F';
      html += '<div class="event-card-body' + (singleGender ? ' single-gender' : '') + '">';

      if (gender !== 'F') {
        html += renderRecordCell(event.men, 'male', event.unit, event.lower_is_better);
      }

      if (!singleGender) {
        html += renderGapColumn(event);
      }

      if (gender !== 'M') {
        html += renderRecordCell(event.women, 'female', event.unit, event.lower_is_better);
      }

      html += '</div>';

      // Notes
      html += renderNotes(event.notes);

      html += '</div>';
    });

    recordsContainer.innerHTML = html;

    // Discontinued section
    renderDiscontinued();
  }

  // Render discontinued sports section
  function renderDiscontinued() {
    if (!showDiscontinued.checked || !data.discontinued_sports) {
      discontinuedSection.style.display = 'none';
      return;
    }

    discontinuedSection.style.display = 'block';
    let html = '';

    data.discontinued_sports.forEach(sport => {
      html += '<div class="discontinued-card">';
      html += '<div class="disc-title">' + sport.icon + ' ' + sport.sport +
        ' <small>(' + sport.sport_en + ')</small></div>';
      html += '<div class="disc-years">활동기간: ' + sport.years_active + ' ' +
        '<span class="disc-year-tag">-' + sport.discontinued_year + '년 폐지</span>';
      if (sport.returning) {
        html += ' <span class="disc-returning">' + sport.returning + '년 복귀 예정</span>';
      }
      html += '</div>';
      html += '<div class="disc-reason">' + sport.reason + '</div>';
      html += '</div>';
    });

    discontinuedGrid.innerHTML = html;
  }

  // Initialize
  async function init() {
    recordsContainer.innerHTML = '<div class="loading">데이터 로딩 중</div>';

    try {
      const response = await fetch('data/olympic_records.json');
      data = await response.json();
    } catch (e) {
      recordsContainer.innerHTML = '<div class="no-results">데이터를 불러올 수 없습니다. 로컬에서 실행할 경우 HTTP 서버가 필요합니다.</div>';
      return;
    }

    populateSportFilter();
    updateCategoryFilter();

    // Event listeners
    sportFilter.addEventListener('change', () => {
      updateCategoryFilter();
      filterEvents();
    });
    categoryFilter.addEventListener('change', filterEvents);
    genderFilter.addEventListener('change', filterEvents);
    sortBy.addEventListener('change', filterEvents);
    searchInput.addEventListener('input', filterEvents);
    showDiscontinued.addEventListener('change', filterEvents);
    showNotes.addEventListener('change', filterEvents);

    filterEvents();
  }

  // Start app
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
