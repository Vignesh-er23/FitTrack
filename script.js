// ========================================
//   FITTRACK — script.js
//   Cross-browser compatible version
//   Supports: Chrome 60+, Firefox 60+,
//   Safari 11+, Edge 16+, iOS Safari 11+,
//   Android Chrome 60+
// ========================================

'use strict';

// ---------- Constants ----------
var DEFAULT_WEIGHT = [82, 81.5, 81, 80.8, 80.3, 80, 79.5];
var DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

var WORKOUT_ICONS = {
  'Running':        '🏃',
  'Cycling':        '🚴',
  'Swimming':       '🏊',
  'Weight Training':'🏋️',
  'Yoga':           '🧘',
  'HIIT':           '⚡',
  'Walking':        '🚶',
  'Other':          '💪'
};

// Emoji-free icon fallback for browsers that don't render emoji well (older Android)
var WORKOUT_TEXT = {
  'Running':        '[Run]',
  'Cycling':        '[Cycle]',
  'Swimming':       '[Swim]',
  'Weight Training':'[Weights]',
  'Yoga':           '[Yoga]',
  'HIIT':           '[HIIT]',
  'Walking':        '[Walk]',
  'Other':          '[Other]'
};

// ---------- localStorage with try/catch (Safari Private Mode throws) ----------
function loadWorkouts() {
  try {
    var data = localStorage.getItem('fittrack_workouts');
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
}

function saveWorkouts(workouts) {
  try {
    localStorage.setItem('fittrack_workouts', JSON.stringify(workouts));
  } catch (e) {
    // localStorage unavailable (private mode / storage full) — show warning
    showToast('Storage unavailable. Data may not persist.', 'error');
  }
}

// ---------- Chart instances ----------
var weightChart   = null;
var durationChart = null;

// ---------- Initialize Charts ----------
function initCharts() {
  var tickColor  = '#64748B';
  var gridColor  = 'rgba(45,63,85,0.6)';
  var tooltipBg  = '#1E293B';
  var tooltipBorder = '#2D3F55';
  var tooltipTitle  = '#F1F5F9';
  var tooltipBody   = '#94A3B8';

  var axisConfig = {
    ticks: { color: tickColor, font: { family: 'Inter, sans-serif' } },
    grid:  { color: gridColor }
  };

  // Weight Chart (line)
  var wCtx = document.getElementById('weightChart').getContext('2d');
  weightChart = new Chart(wCtx, {
    type: 'line',
    data: {
      labels: DAYS,
      datasets: [{
        label: 'Weight (kg)',
        data: DEFAULT_WEIGHT,
        borderColor: '#0EA5E9',
        backgroundColor: 'rgba(14,165,233,0.1)',
        borderWidth: 2.5,
        pointBackgroundColor: '#0EA5E9',
        pointRadius: 4,
        tension: 0.4,
        fill: true
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: tooltipBg,
          borderColor: tooltipBorder,
          borderWidth: 1,
          titleColor: tooltipTitle,
          bodyColor: tooltipBody,
          callbacks: {
            label: function(ctx) { return ' ' + ctx.parsed.y + ' kg'; }
          }
        }
      },
      scales: { x: axisConfig, y: axisConfig }
    }
  });

  // Duration Chart (bar)
  var dCtx = document.getElementById('durationChart').getContext('2d');
  durationChart = new Chart(dCtx, {
    type: 'bar',
    data: {
      labels: DAYS,
      datasets: [{
        label: 'Duration (min)',
        data: [0, 0, 0, 0, 0, 0, 0],
        backgroundColor: 'rgba(168, 85, 247, 0.6)',
        borderColor: '#A855F7',
        borderWidth: 1.5,
        borderRadius: 6,
        borderSkipped: false
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: tooltipBg,
          borderColor: tooltipBorder,
          borderWidth: 1,
          titleColor: tooltipTitle,
          bodyColor: tooltipBody,
          callbacks: {
            label: function(ctx) { return ' ' + ctx.parsed.y + ' min'; }
          }
        }
      },
      scales: { x: axisConfig, y: axisConfig }
    }
  });
}

// ---------- Get start of current week (Monday) ----------
function getStartOfWeek() {
  var now = new Date();
  var start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  var day = start.getDay();
  // Monday = 1, so subtract (day - 1); Sunday (0) goes back 6
  var diff = (day === 0) ? 6 : day - 1;
  start.setDate(start.getDate() - diff);
  return start;
}

// ---------- Parse date string safely (cross-browser) ----------
// 'YYYY-MM-DD' can parse as UTC midnight in some browsers, causing off-by-one
function parseDate(dateStr) {
  if (!dateStr) return null;
  var parts = dateStr.split('-');
  if (parts.length !== 3) return null;
  return new Date(
    parseInt(parts[0], 10),
    parseInt(parts[1], 10) - 1,
    parseInt(parts[2], 10)
  );
}

// ---------- Update Duration Chart ----------
function updateDurationChart(workouts) {
  var startOfWeek = getStartOfWeek();
  var durations = [0, 0, 0, 0, 0, 0, 0];

  for (var i = 0; i < workouts.length; i++) {
    var w = workouts[i];
    var d = parseDate(w.date);
    if (!d) continue;
    if (d >= startOfWeek) {
      var day = d.getDay();
      var idx = (day === 0) ? 6 : day - 1; // Mon=0 … Sun=6
      durations[idx] += parseInt(w.duration, 10) || 0;
    }
  }

  durationChart.data.datasets[0].data = durations;
  durationChart.update();
}

// ---------- Get this week's workouts ----------
function getThisWeekWorkouts(workouts) {
  var startOfWeek = getStartOfWeek();
  var result = [];
  for (var i = 0; i < workouts.length; i++) {
    var d = parseDate(workouts[i].date);
    if (d && d >= startOfWeek) result.push(workouts[i]);
  }
  return result;
}

// ---------- Safe number formatting (toLocaleString can be unreliable on old Android) ----------
function formatNumber(n) {
  var s = String(Math.round(n));
  // Insert commas every 3 digits
  return s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

// ---------- Update summary cards ----------
function updateSummaryCards(workouts) {
  var weekWorkouts = getThisWeekWorkouts(workouts);
  var totalCalories = 0;
  for (var i = 0; i < weekWorkouts.length; i++) {
    totalCalories += parseInt(weekWorkouts[i].calories, 10) || 0;
  }

  document.getElementById('totalWorkouts').textContent = weekWorkouts.length;
  document.getElementById('totalCalories').textContent = formatNumber(totalCalories);

  var trendEl = document.getElementById('workoutTrend');
  trendEl.textContent = '\u2191 ' + weekWorkouts.length + ' this week';
  trendEl.className   = 'card-trend positive';

  document.getElementById('calorieTrend').textContent = '\uD83D\uDD25 ' + formatNumber(totalCalories) + ' kcal';
}

// ---------- Sanitize text to prevent XSS ----------
function sanitize(str) {
  var div = document.createElement('div');
  div.appendChild(document.createTextNode(str));
  return div.innerHTML;
}

// ---------- Update activity list ----------
function updateActivityList(workouts) {
  var list = document.getElementById('activityList');

  if (workouts.length === 0) {
    list.innerHTML = '<li class="activity-empty">No workouts logged yet. Add one below!</li>';
    return;
  }

  // Show latest 5 — slice from end without spread operator
  var recent = workouts.slice().reverse().slice(0, 5);

  var html = '';
  for (var i = 0; i < recent.length; i++) {
    var w = recent[i];
    var icon = WORKOUT_ICONS[w.type] || '\uD83D\uDCAA';
    var safeType  = sanitize(w.type);
    var safeCal   = sanitize(w.calories);
    var safeDur   = sanitize(w.duration);
    var safeNotes = w.notes ? ' &middot; ' + sanitize(w.notes) : '';

    html += '<li class="activity-item">' +
      '<div class="activity-icon" aria-hidden="true">' + icon + '</div>' +
      '<div class="activity-info">' +
        '<div class="activity-name">' + safeType + '</div>' +
        '<div class="activity-meta">' + formatDate(w.date) + safeNotes + '</div>' +
      '</div>' +
      '<div class="activity-stats">' +
        '<div class="activity-calories">' + safeCal + ' kcal</div>' +
        '<div class="activity-duration">' + safeDur + ' min</div>' +
      '</div>' +
    '</li>';
  }
  list.innerHTML = html;
}

// ---------- Update workout table ----------
function updateWorkoutTable(workouts) {
  var tbody = document.getElementById('workoutTableBody');

  if (workouts.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="empty-table">No workouts logged yet.</td></tr>';
    return;
  }

  var reversed = workouts.slice().reverse();
  var html = '';

  for (var i = 0; i < reversed.length; i++) {
    var w = reversed[i];
    var realIdx = workouts.length - 1 - i;
    var icon     = WORKOUT_ICONS[w.type] || '\uD83D\uDCAA';
    var safeType  = sanitize(w.type);
    var safeCal   = sanitize(w.calories);
    var safeDur   = sanitize(w.duration);
    var safeNotes = w.notes ? sanitize(w.notes) : '\u2014';

    html += '<tr>' +
      '<td>' + formatDate(w.date) + '</td>' +
      '<td>' + icon + ' ' + safeType + '</td>' +
      '<td>' + safeDur + ' min</td>' +
      '<td>' + safeCal + ' kcal</td>' +
      '<td style="color: var(--muted)">' + safeNotes + '</td>' +
      '<td><button class="delete-btn" data-index="' + realIdx + '" title="Delete this workout" aria-label="Delete ' + safeType + ' workout">\uD83D\uDDD1\uFE0F</button></td>' +
    '</tr>';
  }
  tbody.innerHTML = html;

  // Attach delete listeners using event delegation (works in IE9+)
  tbody.onclick = function(e) {
    var btn = e.target;
    // Walk up in case emoji inside button was clicked
    while (btn && btn !== tbody) {
      if (btn.classList && btn.classList.contains('delete-btn')) {
        deleteWorkout(parseInt(btn.getAttribute('data-index'), 10));
        return;
      }
      btn = btn.parentNode;
    }
  };
}

// ---------- Delete a workout ----------
function deleteWorkout(index) {
  var workouts = loadWorkouts();
  workouts.splice(index, 1);
  saveWorkouts(workouts);
  refreshAll();
  showToast('Workout removed.');
}

// ---------- Update goals section ----------
function updateGoals(workouts) {
  var weekWorkouts = getThisWeekWorkouts(workouts);
  var weekCalories = 0;
  for (var i = 0; i < weekWorkouts.length; i++) {
    weekCalories += parseInt(weekWorkouts[i].calories, 10) || 0;
  }
  var weekCount = weekWorkouts.length;

  var steps = 8240, stepsGoal = 10000;
  var water = 1.8,  waterGoal = 2.5;
  var calGoal = 2500, workoutGoal = 5;

  var stepsP    = Math.min(100, Math.round(steps / stepsGoal * 100));
  var calP      = Math.min(100, Math.round(weekCalories / calGoal * 100));
  var workoutsP = Math.min(100, Math.round(weekCount / workoutGoal * 100));
  var waterP    = Math.min(100, Math.round(water / waterGoal * 100));

  // Circumference = 2 * π * 40 ≈ 251.2
  var C = 251.2;

  function setRing(id, pct) {
    var el = document.getElementById(id);
    if (el) {
      el.style.strokeDashoffset = String(C - (C * pct / 100));
    }
  }

  setRing('stepsRing',    stepsP);
  setRing('caloriesRing', calP);
  setRing('workoutsRing', workoutsP);
  setRing('waterRing',    waterP);

  // Percentages
  document.getElementById('stepsPercent').textContent    = stepsP    + '%';
  document.getElementById('caloriesPercent').textContent = calP      + '%';
  document.getElementById('workoutsPercent').textContent = workoutsP + '%';
  document.getElementById('waterPercent').textContent    = waterP    + '%';

  // Progress bars
  document.getElementById('stepsBar').style.width    = stepsP    + '%';
  document.getElementById('caloriesBar').style.width = calP      + '%';
  document.getElementById('workoutsBar').style.width = workoutsP + '%';
  document.getElementById('waterBar').style.width    = waterP    + '%';

  // ARIA valuenow updates for screen readers
  function setAria(barId, pct) {
    var bar = document.getElementById(barId);
    if (bar && bar.parentNode) bar.parentNode.setAttribute('aria-valuenow', pct);
  }
  setAria('stepsBar',    stepsP);
  setAria('caloriesBar', calP);
  setAria('workoutsBar', workoutsP);
  setAria('waterBar',    waterP);

  // Numbers
  document.getElementById('stepsVal').textContent    = formatNumber(steps);
  document.getElementById('caloriesVal').textContent = formatNumber(weekCalories);
  document.getElementById('workoutsVal').textContent = weekCount;
  document.getElementById('waterVal').textContent    = water + 'L';
}

// ---------- Update profile ----------
function updateProfile(workouts) {
  var totalCal = 0, totalMin = 0;
  for (var i = 0; i < workouts.length; i++) {
    totalCal += parseInt(workouts[i].calories, 10) || 0;
    totalMin += parseInt(workouts[i].duration, 10) || 0;
  }
  document.getElementById('profileTotalWorkouts').textContent = workouts.length;
  document.getElementById('profileTotalCalories').textContent = formatNumber(totalCal);
  document.getElementById('profileTotalMinutes').textContent  = totalMin;
}

// ---------- Refresh everything ----------
function refreshAll() {
  var workouts = loadWorkouts();
  updateSummaryCards(workouts);
  updateActivityList(workouts);
  updateWorkoutTable(workouts);
  updateDurationChart(workouts);
  updateGoals(workouts);
  updateProfile(workouts);
}

// ---------- Form submission ----------
var workoutForm = document.getElementById('workoutForm');
workoutForm.addEventListener('submit', function(e) {
  e.preventDefault();
  handleLogWorkout();
});

// Also handle button click for older browsers that don't fire submit on button click
document.getElementById('logWorkoutBtn').addEventListener('click', function() {
  handleLogWorkout();
});

function handleLogWorkout() {
  var typeEl     = document.getElementById('workoutType');
  var dateEl     = document.getElementById('workoutDate');
  var durEl      = document.getElementById('workoutDuration');
  var calEl      = document.getElementById('workoutCalories');
  var notesEl    = document.getElementById('workoutNotes');

  var type     = typeEl.value;
  var date     = dateEl.value;
  var duration = durEl.value.replace(/[^0-9]/g, '').trim();
  var calories = calEl.value.replace(/[^0-9]/g, '').trim();
  var notes    = notesEl.value.trim();

  // Clear error states
  durEl.classList.remove('error');
  calEl.classList.remove('error');
  dateEl.classList.remove('error');

  // Validation
  var valid = true;
  if (!date) {
    dateEl.classList.add('error');
    showToast('Please select a date.', 'error');
    dateEl.focus();
    valid = false;
  } else if (!duration || isNaN(duration) || parseInt(duration, 10) < 1) {
    durEl.classList.add('error');
    showToast('Enter a valid duration (minutes).', 'error');
    durEl.focus();
    valid = false;
  } else if (!calories || isNaN(calories) || parseInt(calories, 10) < 1) {
    calEl.classList.add('error');
    showToast('Enter valid calories burned.', 'error');
    calEl.focus();
    valid = false;
  }
  if (!valid) return;

  var workouts = loadWorkouts();
  workouts.push({
    type:     type,
    date:     date,
    duration: duration,
    calories: calories,
    notes:    notes.substring(0, 200) // enforce maxlength
  });
  saveWorkouts(workouts);
  refreshAll();

  // Reset form (keep type and date)
  durEl.value   = '';
  calEl.value   = '';
  notesEl.value = '';

  showToast('Workout logged!');
  switchSection('dashboard');
}

// ---------- Navigation ----------
function switchSection(name) {
  var navItems = document.querySelectorAll('.nav-item');
  for (var i = 0; i < navItems.length; i++) {
    var item = navItems[i];
    if (item.getAttribute('data-section') === name) {
      item.classList.add('active');
      item.setAttribute('aria-current', 'page');
    } else {
      item.classList.remove('active');
      item.removeAttribute('aria-current');
    }
  }

  var sections = document.querySelectorAll('.section');
  for (var j = 0; j < sections.length; j++) {
    if (sections[j].id === 'section-' + name) {
      sections[j].classList.add('active');
    } else {
      sections[j].classList.remove('active');
    }
  }

  // Close mobile sidebar
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('overlay').classList.remove('show');
  document.getElementById('hamburgerBtn').setAttribute('aria-expanded', 'false');

  // Scroll to top of content on mobile
  var main = document.getElementById('main-content');
  if (main) main.scrollTop = 0;
  window.scrollTo(0, 0);
}

// Attach nav click listeners
var navItems = document.querySelectorAll('.nav-item');
for (var navIdx = 0; navIdx < navItems.length; navIdx++) {
  (function(item) {
    item.addEventListener('click', function(e) {
      e.preventDefault();
      switchSection(item.getAttribute('data-section'));
    });
  })(navItems[navIdx]);
}

// ---------- Mobile hamburger ----------
var hamburgerBtn = document.getElementById('hamburgerBtn');
var sidebar      = document.getElementById('sidebar');
var overlay      = document.getElementById('overlay');

hamburgerBtn.addEventListener('click', function() {
  var isOpen = sidebar.classList.contains('open');
  if (isOpen) {
    sidebar.classList.remove('open');
    overlay.classList.remove('show');
    hamburgerBtn.setAttribute('aria-expanded', 'false');
  } else {
    sidebar.classList.add('open');
    overlay.classList.add('show');
    hamburgerBtn.setAttribute('aria-expanded', 'true');
  }
});

overlay.addEventListener('click', function() {
  sidebar.classList.remove('open');
  overlay.classList.remove('show');
  hamburgerBtn.setAttribute('aria-expanded', 'false');
});

// Close sidebar on Escape key
document.addEventListener('keydown', function(e) {
  var key = e.key || e.keyCode;
  if ((key === 'Escape' || key === 27) && sidebar.classList.contains('open')) {
    sidebar.classList.remove('open');
    overlay.classList.remove('show');
    hamburgerBtn.setAttribute('aria-expanded', 'false');
    hamburgerBtn.focus();
  }
});

// ---------- Clear data ----------
document.getElementById('clearDataBtn').addEventListener('click', function() {
  if (window.confirm('Are you sure? This will delete all logged workouts.')) {
    try {
      localStorage.removeItem('fittrack_workouts');
    } catch (e) { /* ignore */ }
    refreshAll();
    showToast('All data cleared.');
  }
});

// ---------- Toast helper ----------
function showToast(msg, type) {
  var existing = document.querySelector('.toast');
  if (existing && existing.parentNode) existing.parentNode.removeChild(existing);

  var toast = document.createElement('div');
  toast.className  = 'toast';
  toast.textContent = msg;
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');

  if (type === 'error') {
    toast.style.background = '#EF4444';
  }

  document.body.appendChild(toast);

  setTimeout(function() {
    if (toast.parentNode) toast.parentNode.removeChild(toast);
  }, 2600);
}

// ---------- Format date (cross-browser, no locale issues) ----------
var MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

function formatDate(dateStr) {
  var d = parseDate(dateStr);
  if (!d) return '';
  return MONTH_NAMES[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear();
}

// ---------- Set today's date as default ----------
function setDefaultDate() {
  var now   = new Date();
  var year  = now.getFullYear();
  var month = now.getMonth() + 1;
  var day   = now.getDate();
  // Zero-pad month and day
  var mm = month < 10 ? '0' + month : String(month);
  var dd = day   < 10 ? '0' + day   : String(day);
  document.getElementById('workoutDate').value = year + '-' + mm + '-' + dd;
}

// ---------- Set current date in header ----------
var DAY_NAMES = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

function setHeaderDate() {
  var d = new Date();
  var text = DAY_NAMES[d.getDay()] + ', ' +
             MONTH_NAMES[d.getMonth()] + ' ' +
             d.getDate();
  document.getElementById('currentDate').textContent = text;
}

// ---------- On page load ----------
window.addEventListener('load', function() {
  initCharts();
  setDefaultDate();
  setHeaderDate();
  refreshAll();

  // Delay ring animation so it visually animates on load
  setTimeout(function() {
    var workouts = loadWorkouts();
    updateGoals(workouts);
  }, 150);
});
