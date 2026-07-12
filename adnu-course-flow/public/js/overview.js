// overview.js — full overview mode (all years side by side)

function switchView(viewName) {
  appState.currentView = viewName;

  document.querySelectorAll('.view-btn').forEach(function(btn) {
    btn.classList.toggle('active', btn.dataset.view === viewName);
  });

  if (viewName === 'year') {
    getEl('yearView').hidden     = false;
    getEl('overviewView').hidden = true;
    requestAnimationFrame(drawArrows);
  } else {
    getEl('yearView').hidden     = true;
    getEl('overviewView').hidden = false;
    renderOverview();
  }

  closeDetail();
}

function renderOverview() {
  var grid = getEl('overviewGrid');
  grid.innerHTML = '';

  appState.currentCourse.years.forEach(function(yearData) {
    yearData.semesters.forEach(function(sem) {
      // Skip empty Summer columns
      if (sem.semester === 3 && sem.subjects.length === 0) return;

      var col = document.createElement('div');
      col.className = 'overview-sem-col';
      col.innerHTML =
        '<h3>' + (YEAR_LABELS[yearData.year] || 'Year ' + yearData.year) + '</h3>' +
        '<div class="ov-sem-sub">' + (SEM_LABELS[sem.semester] || 'Sem ' + sem.semester) + '</div>';

      if (sem.subjects.length === 0) {
        var empty = document.createElement('div');
        empty.className   = 'empty-slot';
        empty.textContent = 'No subjects';
        col.appendChild(empty);
      }

      sem.subjects.forEach(function(sub) {
        var pill = document.createElement('button');
        pill.className        = 'overview-pill';
        pill.id               = 'ovpill-' + sub.id;
        pill.style.background = sub.color;
        pill.title            = sub.name; // tooltip on hover

        pill.innerHTML =
          '<span class="ov-code">' + sub.code + '</span>' +
          '<span class="ov-units">' + sub.units + 'u</span>';

        pill.addEventListener('click', function() { openSubjectDetail(sub.id); });

        col.appendChild(pill);
      });

      grid.appendChild(col);
    });
  });
}