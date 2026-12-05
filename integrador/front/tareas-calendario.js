(() => {
  const API_BASE =
    window.location.protocol === "file:" || window.location.pathname.includes("/integrador/front")
      ? "http://localhost:3001"
      : "";
  const TASKS_ENDPOINT = `${API_BASE}/api/v1/tareas`;
  const SUBJECTS_ENDPOINT = `${API_BASE}/api/v1/materias?limit=100`;

  const navItems = document.querySelectorAll(".nav-item[data-view]");
  const viewSections = document.querySelectorAll(".view-section");
  const tipText = document.querySelector("#sidebar-tip-text");
  const globalSearch = document.querySelector("#global-search");

  const TIPS = {
    materias: "Cada materia tendrá un color que la identifica en todo AcadPulse.",
    tareas: "Organiza tus tareas, asigna prioridad y cumple a tiempo tus entregas.",
    calendario: "Visualiza tus clases, entregas y actividades organizadas por fecha para no perder nada importante.",
  };

  const PLACEHOLDERS = {
    materias: "Buscar...",
    tareas: "Buscar tareas...",
    calendario: "Buscar eventos, tareas o materias...",
  };

  let activeView = "materias";
  let editingTaskId = null;
  let tasksPage = 1;
  let tasksPageSize = 5;
  let priorityFilter = "Todas";
  let taskSearch = "";
  let allTasks = [];

  // Calendar state (starts at May 2025, day 28 selected to match reference)
  let calYear = 2025;
  let calMonth = 4; // 0-indexed: 4 = Mayo
  let selectedDateStr = "2025-05-28";

  const STATIC_CALENDAR_EVENTS = [
    { date: "2025-05-01", time: "10:00", title: "Algoritmos (Clase)", type: "clase", detail: "Salón 201" },
    { date: "2025-05-02", time: "23:59", title: "Ensayo IA (Entrega)", type: "examen", detail: "Plataforma virtual" },
    { date: "2025-05-05", time: "14:00", title: "Diseño Web (Clase)", type: "evento", detail: "Laboratorio 3" },
    { date: "2025-05-07", time: "16:00", title: "Laboratorio 4 (Entrega)", type: "entrega", detail: "Consultas SQL" },
    { date: "2025-05-13", time: "08:00", title: "Bases de Datos (Clase)", type: "clase", detail: "Salón 104" },
    { date: "2025-05-16", time: "18:00", title: "Consulta SQL (Entrega)", type: "evento", detail: "Entrega parcial" },
    { date: "2025-05-21", time: "10:00", title: "Algoritmos (Tutoría)", type: "evento", detail: "Sala de estudio" },
    { date: "2025-05-23", time: "12:00", title: "IA Aplicada (Clase)", type: "clase", detail: "Auditorio B" },
    { date: "2025-05-27", time: "23:59", title: "Proyecto Módulo 2 (Entrega)", type: "examen", detail: "Repositorio Git" },
    { date: "2025-05-28", time: "10:00", title: "Algoritmos (Clase)", type: "clase", detail: "Salón 201" },
    { date: "2025-05-28", time: "14:00", title: "Reunión de grupo", type: "evento", detail: "Proyecto - Módulo 2" },
    { date: "2025-05-28", time: "16:00", title: "Estudiar para examen de Bases de Datos", type: "recordatorio", detail: "Repaso general" },
    { date: "2025-05-28", time: "20:00", title: "Bloque de estudio", type: "entrega", detail: "2 horas" },
  ];

  const MONTHS_ES = [
    "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
    "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
  ];
  const WEEKDAYS_FULL = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

  function switchView(viewName) {
    activeView = viewName;
    navItems.forEach((item) => {
      item.classList.toggle("active", item.dataset.view === viewName);
    });
    viewSections.forEach((section) => {
      section.classList.toggle("hidden", section.id !== `view-${viewName}`);
    });
    if (tipText) tipText.textContent = TIPS[viewName] || TIPS.materias;
    if (globalSearch) {
      globalSearch.placeholder = PLACEHOLDERS[viewName] || "Buscar...";
      globalSearch.value = "";
    }

    if (viewName === "tareas") {
      loadSubjectOptions();
      loadTasks();
    } else if (viewName === "calendario") {
      loadTasksForCalendar();
    }
  }

  navItems.forEach((item) => {
    item.addEventListener("click", (event) => {
      event.preventDefault();
      switchView(item.dataset.view);
    });
  });

  if (globalSearch) {
    globalSearch.addEventListener("input", () => {
      if (activeView === "tareas") {
        taskSearch = globalSearch.value.trim();
        tasksPage = 1;
        renderTasksView();
      }
    });
  }

  // --- TAREAS ---
  const taskForm = document.querySelector("#task-form");
  const taskFormHeading = document.querySelector("#task-form-heading");
  const taskSubjectSelect = document.querySelector("#task-subject-select");
  const taskTitleInput = document.querySelector("#task-title-input");
  const taskDateInput = document.querySelector("#task-date-input");
  const taskPrioritySelect = document.querySelector("#task-priority-select");
  const taskLoadInput = document.querySelector("#task-load-input");
  const taskStatusSelect = document.querySelector("#task-status-select");
  const taskClearBtn = document.querySelector("#task-clear-btn");
  const taskSubmitBtn = document.querySelector("#task-submit-btn");
  const taskFormError = document.querySelector("#task-form-error");
  const tasksTableBody = document.querySelector("#tasks-table-body");
  const tasksCountBadge = document.querySelector("#tasks-count-badge");
  const upcomingCountBadge = document.querySelector("#upcoming-count-badge");
  const upcomingList = document.querySelector("#upcoming-list");
  const tasksPageSizeSelect = document.querySelector("#tasks-page-size");
  const tasksPagination = document.querySelector("#tasks-pagination");
  const tasksFilterBtn = document.querySelector("#tasks-filter-btn");
  const tasksFilterLabel = document.querySelector("#tasks-filter-label");
  const seeAllBtn = document.querySelector("#see-all-deliveries-btn");

  const EDIT_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>`;
  const DELETE_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>`;

  function formatDisplayDate(isoDate) {
    if (!isoDate) return "";
    const [y, m, d] = isoDate.split("-");
    return `${d}/${m}/${y}`;
  }

  function hexToRgba(hex, alpha) {
    const clean = (hex || "#7C3AED").replace("#", "");
    const r = parseInt(clean.slice(0, 2), 16) || 124;
    const g = parseInt(clean.slice(2, 4), 16) || 58;
    const b = parseInt(clean.slice(4, 6), 16) || 237;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  async function loadSubjectOptions() {
    try {
      const response = await fetch(SUBJECTS_ENDPOINT);
      const payload = await response.json();
      if (!response.ok || !payload.success) return;

      const currentVal = taskSubjectSelect.value;
      taskSubjectSelect.innerHTML = `<option value="">Selecciona materia</option>`;
      payload.data.forEach((m) => {
        const option = document.createElement("option");
        option.value = String(m.id);
        option.textContent = m.nombre;
        taskSubjectSelect.append(option);
      });
      if (currentVal) taskSubjectSelect.value = currentVal;
    } catch (err) {
      console.error("Error cargando materias para tareas:", err);
    }
  }

  async function loadTasks() {
    try {
      const response = await fetch(`${TASKS_ENDPOINT}?limit=100&sort=id`);
      const payload = await response.json();
      if (!response.ok || !payload.success) {
        throw new Error(payload.error?.message || "Error al consultar tareas.");
      }
      allTasks = payload.data;
      renderTasksView();
      renderUpcomingDeliveries();
    } catch (err) {
      console.error("Error al cargar tareas:", err);
      tasksTableBody.innerHTML = `<tr><td class="empty" colspan="5">No fue posible cargar las tareas.</td></tr>`;
    }
  }

  function renderTasksView() {
    let filtered = allTasks.filter((t) => {
      if (priorityFilter !== "Todas" && t.prioridad !== priorityFilter) return false;
      if (taskSearch) {
        const q = taskSearch.toLowerCase();
        return t.titulo.toLowerCase().includes(q) || t.materia.nombre.toLowerCase().includes(q);
      }
      return true;
    });

    const pendingCount = allTasks.filter((t) => t.estado !== "Completada").length;
    tasksCountBadge.textContent = String(pendingCount);

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / tasksPageSize));
    if (tasksPage > totalPages) tasksPage = totalPages;

    const start = (tasksPage - 1) * tasksPageSize;
    const slice = filtered.slice(start, start + tasksPageSize);

    tasksTableBody.replaceChildren();
    if (slice.length === 0) {
      tasksTableBody.innerHTML = `<tr><td class="empty" colspan="5">No hay tareas para mostrar.</td></tr>`;
    } else {
      slice.forEach((task) => {
        const tr = document.createElement("tr");
        if (task.estado === "Completada") tr.classList.add("task-completed");

        // Tarea + checkbox
        const tdTitle = document.createElement("td");
        const titleWrap = document.createElement("label");
        titleWrap.className = "task-check-wrap";
        const cb = document.createElement("input");
        cb.type = "checkbox";
        cb.checked = task.estado === "Completada";
        cb.addEventListener("change", () => toggleTaskDone(task, cb.checked));
        const span = document.createElement("span");
        span.textContent = task.titulo;
        titleWrap.append(cb, span);
        tdTitle.append(titleWrap);

        // Materia pill
        const tdSubject = document.createElement("td");
        const pill = document.createElement("span");
        pill.className = "subject-pill";
        pill.textContent = task.materia.nombre;
        pill.style.backgroundColor = hexToRgba(task.materia.color, 0.18);
        pill.style.color = "#1f2937";
        tdSubject.append(pill);

        // Fecha
        const tdDate = document.createElement("td");
        tdDate.textContent = formatDisplayDate(task.fechaEntrega);

        // Prioridad
        const tdPrio = document.createElement("td");
        const prioBadge = document.createElement("span");
        prioBadge.className = `prio-pill prio-${task.prioridad.toLowerCase()}`;
        prioBadge.textContent = task.prioridad;
        tdPrio.append(prioBadge);

        // Acciones
        const tdActions = document.createElement("td");
        tdActions.className = "row-actions";
        const editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.className = "icon-action-btn edit-button";
        editBtn.innerHTML = EDIT_SVG;
        editBtn.title = "Modificar";
        editBtn.addEventListener("click", () => startEditTask(task));

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "icon-action-btn delete-button";
        delBtn.innerHTML = DELETE_SVG;
        delBtn.title = "Borrar";
        delBtn.addEventListener("click", () => deleteTask(task));

        tdActions.append(editBtn, delBtn);
        tr.append(tdTitle, tdSubject, tdDate, tdPrio, tdActions);
        tasksTableBody.append(tr);
      });
    }

    // Pagination
    tasksPagination.replaceChildren();
    const prev = document.createElement("button");
    prev.type = "button";
    prev.innerHTML = "&lsaquo;";
    prev.disabled = tasksPage <= 1;
    prev.addEventListener("click", () => {
      tasksPage -= 1;
      renderTasksView();
    });
    tasksPagination.append(prev);

    for (let p = 1; p <= totalPages; p += 1) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = String(p);
      if (p === tasksPage) btn.setAttribute("aria-current", "page");
      btn.addEventListener("click", () => {
        tasksPage = p;
        renderTasksView();
      });
      tasksPagination.append(btn);
    }

    const next = document.createElement("button");
    next.type = "button";
    next.innerHTML = "&rsaquo;";
    next.disabled = tasksPage >= totalPages;
    next.addEventListener("click", () => {
      tasksPage += 1;
      renderTasksView();
    });
    tasksPagination.append(next);
  }

  function renderUpcomingDeliveries(limit = 4) {
    const refDate = new Date("2025-05-26T00:00:00");
    const pending = allTasks
      .filter((t) => t.estado !== "Completada")
      .slice(0, limit);

    upcomingCountBadge.textContent = String(pending.length);
    upcomingList.replaceChildren();

    if (pending.length === 0) {
      upcomingList.innerHTML = `<p class="empty-note">No hay entregas próximas.</p>`;
      return;
    }

    pending.forEach((task) => {
      const target = new Date(`${task.fechaEntrega}T00:00:00`);
      const diffDays = Math.round((target - refDate) / (1000 * 60 * 60 * 24));

      const row = document.createElement("div");
      row.className = "upcoming-row";

      const dotCol = document.createElement("div");
      dotCol.className = "upcoming-task-col";
      const dot = document.createElement("span");
      dot.className = "upcoming-dot";
      dot.style.backgroundColor = task.materia.color || "#6d28d9";
      const info = document.createElement("div");
      const title = document.createElement("div");
      title.className = "upcoming-title";
      title.textContent = task.titulo;
      const sub = document.createElement("div");
      sub.className = "upcoming-sub";
      sub.textContent = task.descripcion || (task.cargaEstimada ? `${task.cargaEstimada} horas` : "Entrega programada");
      info.append(title, sub);
      dotCol.append(dot, info);

      const subjCol = document.createElement("div");
      const pill = document.createElement("span");
      pill.className = "subject-pill";
      pill.textContent = task.materia.nombre;
      pill.style.backgroundColor = hexToRgba(task.materia.color, 0.18);
      subjCol.append(pill);

      const dateCol = document.createElement("div");
      dateCol.className = "upcoming-date";
      dateCol.textContent = formatDisplayDate(task.fechaEntrega);

      const daysCol = document.createElement("div");
      const daysBox = document.createElement("span");
      daysBox.className = `days-box ${diffDays < 0 ? "days-late" : ""}`;
      const absLabel = Math.abs(diffDays) === 1 ? "día" : "días";
      daysBox.innerHTML = `<strong>${diffDays}</strong><span>${absLabel}</span>`;
      daysCol.append(daysBox);

      row.append(dotCol, subjCol, dateCol, daysCol);
      upcomingList.append(row);
    });
  }

  function resetTaskForm() {
    editingTaskId = null;
    taskForm.reset();
    taskFormError.textContent = "";
    taskFormHeading.textContent = "Nueva tarea";
    taskSubmitBtn.textContent = "Agregar tarea";
  }

  function startEditTask(task) {
    editingTaskId = task.id;
    taskFormHeading.textContent = "Modificar tarea";
    taskSubmitBtn.textContent = "Guardar cambios";
    taskTitleInput.value = task.titulo;
    taskSubjectSelect.value = String(task.materiaId);
    taskDateInput.value = task.fechaEntrega;
    taskPrioritySelect.value = task.prioridad;
    taskLoadInput.value = task.cargaEstimada ?? "";
    taskStatusSelect.value = task.estado;
    taskTitleInput.focus();
  }

  async function toggleTaskDone(task, isDone) {
    try {
      const response = await fetch(`${TASKS_ENDPOINT}/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ estado: isDone ? "Completada" : "Pendiente" }),
      });
      if (response.ok) {
        await loadTasks();
      }
    } catch (err) {
      console.error(err);
    }
  }

  async function deleteTask(task) {
    if (!window.confirm(`¿Desea eliminar la tarea "${task.titulo}"?`)) return;
    try {
      const response = await fetch(`${TASKS_ENDPOINT}/${task.id}`, { method: "DELETE" });
      if (response.ok) {
        await loadTasks();
      }
    } catch (err) {
      window.alert("No fue posible borrar la tarea.");
    }
  }

  taskForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    taskFormError.textContent = "";
    taskSubmitBtn.disabled = true;

    const payload = {
      titulo: taskTitleInput.value.trim(),
      materiaId: Number(taskSubjectSelect.value),
      fechaEntrega: taskDateInput.value,
      prioridad: taskPrioritySelect.value,
      cargaEstimada: taskLoadInput.value ? Number(taskLoadInput.value) : null,
      estado: taskStatusSelect.value,
    };

    try {
      const url = editingTaskId ? `${TASKS_ENDPOINT}/${editingTaskId}` : TASKS_ENDPOINT;
      const method = editingTaskId ? "PUT" : "POST";
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const resJson = await response.json();
      if (!response.ok || !resJson.success) {
        throw new Error(resJson.error?.message || "No fue posible guardar la tarea.");
      }
      resetTaskForm();
      await loadTasks();
    } catch (err) {
      taskFormError.textContent = err.message;
    } finally {
      taskSubmitBtn.disabled = false;
    }
  });

  taskClearBtn.addEventListener("click", resetTaskForm);

  tasksPageSizeSelect.addEventListener("change", () => {
    tasksPageSize = Number(tasksPageSizeSelect.value);
    tasksPage = 1;
    renderTasksView();
  });

  const PRIORITIES_CYCLE = ["Todas", "Alta", "Media", "Baja"];
  tasksFilterBtn.addEventListener("click", () => {
    const idx = PRIORITIES_CYCLE.indexOf(priorityFilter);
    priorityFilter = PRIORITIES_CYCLE[(idx + 1) % PRIORITIES_CYCLE.length];
    tasksFilterLabel.textContent = priorityFilter === "Todas" ? "Filtrar" : priorityFilter;
    tasksPage = 1;
    renderTasksView();
  });

  seeAllBtn.addEventListener("click", () => {
    renderUpcomingDeliveries(100);
  });

  // --- CALENDARIO ---
  const calGrid = document.querySelector("#cal-grid");
  const miniCalGrid = document.querySelector("#mini-cal-grid");
  const calMonthTitle = document.querySelector("#cal-month-title");
  const miniMonthLabel = document.querySelector("#mini-month-label");
  const agendaDatePill = document.querySelector("#agenda-date-pill");
  const agendaList = document.querySelector("#agenda-list");

  async function loadTasksForCalendar() {
    try {
      const response = await fetch(`${TASKS_ENDPOINT}?limit=100`);
      const payload = await response.json();
      if (response.ok && payload.success) {
        allTasks = payload.data;
      }
    } catch {
      // ignore if offline
    }
    renderCalendar();
  }

  function getEventsForDate(dateStr) {
    const events = STATIC_CALENDAR_EVENTS.filter((e) => e.date === dateStr);
    allTasks
      .filter((t) => t.fechaEntrega === dateStr)
      .forEach((t) => {
        const exists = events.some((e) => e.title.includes(t.titulo));
        if (!exists) {
          events.push({
            date: dateStr,
            time: "23:59",
            title: `${t.titulo} (Entrega)`,
            type: "entrega",
            detail: t.materia.nombre,
          });
        }
      });
    return events;
  }

  function formatIso(y, m, d) {
    return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  }

  function buildMonthCells(year, month) {
    const firstDay = new Date(year, month, 1);
    const startOffset = (firstDay.getDay() + 6) % 7; // Monday = 0
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const prevMonthDays = new Date(year, month, 0).getDate();

    const cells = [];
    for (let i = startOffset - 1; i >= 0; i -= 1) {
      const day = prevMonthDays - i;
      const pm = month === 0 ? 11 : month - 1;
      const py = month === 0 ? year - 1 : year;
      cells.push({ day, dateStr: formatIso(py, pm, day), outside: true });
    }
    for (let d = 1; d <= daysInMonth; d += 1) {
      cells.push({ day: d, dateStr: formatIso(year, month, d), outside: false });
    }
    let nextDay = 1;
    while (cells.length % 7 !== 0) {
      const nm = month === 11 ? 0 : month + 1;
      const ny = month === 11 ? year + 1 : year;
      cells.push({ day: nextDay, dateStr: formatIso(ny, nm, nextDay), outside: true });
      nextDay += 1;
    }
    return cells;
  }

  function renderCalendar() {
    const label = `${MONTHS_ES[calMonth]} ${calYear}`;
    calMonthTitle.textContent = label;
    miniMonthLabel.textContent = label;

    const cells = buildMonthCells(calYear, calMonth);
    calGrid.replaceChildren();
    miniCalGrid.replaceChildren();

    cells.forEach((cell) => {
      // Main calendar cell
      const box = document.createElement("div");
      box.className = `cal-cell ${cell.outside ? "cal-outside" : ""}`;
      if (cell.dateStr === selectedDateStr) box.classList.add("cal-selected");

      const num = document.createElement("span");
      num.className = "cal-day-num";
      num.textContent = String(cell.day);
      box.append(num);

      const events = getEventsForDate(cell.dateStr);
      events.slice(0, 2).forEach((ev) => {
        const chip = document.createElement("div");
        chip.className = `cal-chip cal-chip-${ev.type}`;
        chip.innerHTML = `<span class="chip-time">${ev.time}</span><span>${ev.title}</span>`;
        box.append(chip);
      });

      box.addEventListener("click", () => {
        selectedDateStr = cell.dateStr;
        renderCalendar();
      });
      calGrid.append(box);

      // Mini calendar button
      const mBtn = document.createElement("button");
      mBtn.type = "button";
      mBtn.className = `mini-day ${cell.outside ? "mini-outside" : ""}`;
      if (cell.dateStr === selectedDateStr) mBtn.classList.add("mini-selected");
      mBtn.textContent = String(cell.day);
      mBtn.addEventListener("click", () => {
        selectedDateStr = cell.dateStr;
        renderCalendar();
      });
      miniCalGrid.append(mBtn);
    });

    renderAgenda();
  }

  function renderAgenda() {
    const d = new Date(`${selectedDateStr}T00:00:00`);
    const dayName = WEEKDAYS_FULL[d.getDay()];
    const monthName = MONTHS_ES[d.getMonth()].toLowerCase();
    agendaDatePill.textContent = `${dayName}, ${d.getDate()} de ${monthName}`;

    const events = getEventsForDate(selectedDateStr);
    agendaList.replaceChildren();

    if (events.length === 0) {
      agendaList.innerHTML = `<p class="empty-note">Sin actividades registradas para este día.</p>`;
      return;
    }

    const dotMap = {
      clase: "#3b82f6",
      entrega: "#22c55e",
      evento: "#f59e0b",
      examen: "#7c3aed",
      recordatorio: "#ec4899",
    };

    events.forEach((ev) => {
      const item = document.createElement("div");
      item.className = "agenda-item";
      item.innerHTML = `
        <span class="agenda-dot" style="background:${dotMap[ev.type] || "#6d28d9"}"></span>
        <span class="agenda-time">${ev.time}</span>
        <div class="agenda-info">
          <div class="agenda-title">${ev.title}</div>
          <div class="agenda-sub">${ev.detail || ""}</div>
        </div>
      `;
      agendaList.append(item);
    });
  }

  function shiftMonth(delta) {
    calMonth += delta;
    if (calMonth < 0) {
      calMonth = 11;
      calYear -= 1;
    } else if (calMonth > 11) {
      calMonth = 0;
      calYear += 1;
    }
    renderCalendar();
  }

  document.querySelector("#cal-prev-btn").addEventListener("click", () => shiftMonth(-1));
  document.querySelector("#cal-next-btn").addEventListener("click", () => shiftMonth(1));
  document.querySelector("#mini-prev-btn").addEventListener("click", () => shiftMonth(-1));
  document.querySelector("#mini-next-btn").addEventListener("click", () => shiftMonth(1));
  document.querySelector("#cal-today-btn").addEventListener("click", () => {
    calYear = 2025;
    calMonth = 4;
    selectedDateStr = "2025-05-28";
    renderCalendar();
  });

  document.querySelectorAll(".seg-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".seg-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
    });
  });

  document.querySelector("#cal-goto-tasks-btn").addEventListener("click", () => {
    switchView("tareas");
  });
})();
