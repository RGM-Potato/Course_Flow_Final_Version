// grid.js — year tabs, subject pill grid, and prerequisite arrows (year view)

function renderYearTabs() {
  var tabs = getEl('yearTabs');
  tabs.hidden    = false;
  tabs.innerHTML = '';

  appState.currentCourse.years.forEach(function(yearData) {
    var btn = document.createElement('button');
    btn.className   = 'year-tab' + (yearData.year === appState.activeYear ? ' active' : '');
    btn.textContent = YEAR_LABELS[yearData.year] || 'Year ' + yearData.year;

    btn.addEventListener('click', function() {
      appState.activeYear = yearData.year;
      renderYearTabs();
      renderGrid();
    });

    tabs.appendChild(btn);
  });
}

function renderGrid() {
  var grid = getEl('flowGrid');
  grid.innerHTML = '';

  var yearData = appState.currentCourse.years.find(function(y) {
    return y.year === appState.activeYear;
  });
  if (!yearData) return;

  // Track which subject IDs are visible so we can flag off-page prereqs
  var visibleIds = new Set();
  yearData.semesters.forEach(function(sem) {
    sem.subjects.forEach(function(sub) { visibleIds.add(sub.id); });
  });

  yearData.semesters.forEach(function(sem) {
    // Skip empty Summer columns
    if (sem.semester === 3 && sem.subjects.length === 0) return;

    var col = document.createElement('div');
    col.className = 'semester-col';

    var heading = document.createElement('h4');
    heading.textContent = SEM_LABELS[sem.semester] || 'Semester ' + sem.semester;
    col.appendChild(heading);

    if (sem.subjects.length === 0) {
      var empty = document.createElement('div');
      empty.className   = 'empty-slot';
      empty.textContent = 'No subjects added yet';
      col.appendChild(empty);
    }

    sem.subjects.forEach(function(sub) {
      var pill = document.createElement('button');
      pill.className        = 'subject-pill';
      pill.id               = 'pill-' + sub.id;
      pill.style.background = sub.color;

      // Prereqs on other years get a "!" badge with a tooltip
      var offPage = (sub.prerequisites || []).filter(function(pid) {
        return !visibleIds.has(pid);
      });

      var badgeHtml = '';
      if (offPage.length > 0) {
        var labels = offPage.map(function(pid) {
          var found = findSubjectById(pid);
          return found ? found.code + ' (Yr ' + found.year + ')' : '';
        }).filter(Boolean).join(', ');

        badgeHtml = '<span class="cross-badge" title="Requires: ' + labels + '">!</span>';
      }

      pill.innerHTML =
        '<span>' + sub.code + ' — ' + sub.name + '</span>' +
        '<span class="pill-right">' +
          badgeHtml +
          '<span class="pill-units">' + sub.units + 'u</span>' +
        '</span>';

      pill.addEventListener('click', function() { openSubjectDetail(sub.id); });

      pill.addEventListener('mouseenter', function() {
        var prereqs = new Set(sub.prerequisites || []);
        var postreqs = new Set();
        appState.currentCourse.years.forEach(function(y) {
          y.semesters.forEach(function(sm) {
            sm.subjects.forEach(function(s) {
              if ((s.prerequisites || []).indexOf(sub.id) !== -1) {
                postreqs.add(s.id);
              }
            });
          });
        });

        document.querySelectorAll('.subject-pill').forEach(function(p) {
          var pid = p.id.replace('pill-', '');
          p.classList.remove('active-hover', 'highlight-prereq', 'highlight-postreq', 'dimmed');
          if (pid === sub.id) {
            p.classList.add('active-hover');
          } else if (prereqs.has(pid)) {
            p.classList.add('highlight-prereq');
          } else if (postreqs.has(pid)) {
            p.classList.add('highlight-postreq');
          }
        });

        document.querySelectorAll('#arrowLayer path').forEach(function(path) {
          var fromId = path.getAttribute('data-from');
          var toId = path.getAttribute('data-to');
          var pathColor = path.getAttribute('data-color') || '#cbd5e1';
          path.classList.remove('highlight-prereq', 'highlight-postreq', 'dimmed');
          if (toId === sub.id) {
            path.classList.add('highlight-prereq');
            path.style.color = pathColor;
            path.style.stroke = pathColor;
            path.setAttribute('marker-end', 'url(#ah-prereq)');
          } else if (fromId === sub.id) {
            path.classList.add('highlight-postreq');
            path.style.color = pathColor;
            path.style.stroke = pathColor;
            path.setAttribute('marker-end', 'url(#ah-postreq)');
          } else {
            path.style.color = pathColor;
            path.style.stroke = pathColor;
            path.setAttribute('marker-end', 'url(#ah)');
          }
        });
      });

      pill.addEventListener('mouseleave', function() {
        document.querySelectorAll('.subject-pill').forEach(function(p) {
          p.classList.remove('active-hover', 'highlight-prereq', 'highlight-postreq', 'dimmed');
        });
        document.querySelectorAll('#arrowLayer path').forEach(function(path) {
          path.classList.remove('highlight-prereq', 'highlight-postreq', 'dimmed');
          var pathColor = path.getAttribute('data-color') || '#cbd5e1';
          path.style.color = pathColor;
          path.style.stroke = pathColor;
          path.setAttribute('marker-end', 'url(#ah)');
        });
      });

      col.appendChild(pill);
    });

    grid.appendChild(col);
  });

  requestAnimationFrame(drawArrows);
}

function drawArrows() {
  var svg = getEl('arrowLayer');
  if (!svg) return;

  svg.innerHTML = '';
}
