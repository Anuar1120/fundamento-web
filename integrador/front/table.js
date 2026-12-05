const body = document.querySelector("#table-body");
const addSubjectButton = document.querySelector("#add-subject-button");
const subjectForm = document.querySelector("#subject-form");
const tableInfo = document.querySelector("#table-info");
const pagination = document.querySelector("#pagination");
const pageSizeSelect = document.querySelector("#page-size");
const searchInput = document.querySelector("#search-input");
const sortButtons = document.querySelectorAll("button[data-sort]");
const API_BASE =
  window.location.protocol === "file:" || window.location.pathname.includes("/integrador/front")
    ? "http://localhost:3001"
    : "";
const SUBJECTS_ENDPOINT = `${API_BASE}/api/v1/materias`;

let pageSize = Number(pageSizeSelect.value);
let currentPage = 1;
let sortKey = "id";
let sortOrder = "asc";
let searchTerm = "";
let currentSubjects = [];

function showMessage(message) {
  const row = document.createElement("tr");
  const cell = document.createElement("td");

  cell.className = "empty";
  cell.colSpan = 5;
  cell.textContent = message;
  row.append(cell);
  body.replaceChildren(row);
}

function createIconButton(action, subjectId, label, className, svgMarkup) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `icon-action-btn ${className}`;
  button.dataset.action = action;
  button.dataset.subjectId = subjectId;
  button.setAttribute("aria-label", `${label} materia ${subjectId}`);
  button.title = label;
  button.innerHTML = svgMarkup;
  return button;
}

const EDIT_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>`;
const DELETE_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>`;

function renderSubjects(subjects) {
  currentSubjects = subjects;
  body.replaceChildren();

  if (subjects.length === 0) {
    showMessage("No se encontraron materias.");
    return;
  }

  subjects.forEach((subject) => {
    const row = document.createElement("tr");

    // Materia (badge + nombre)
    const nameCell = document.createElement("td");
    const nameWrap = document.createElement("div");
    nameWrap.className = "subject-name-cell";
    const badge = document.createElement("span");
    badge.className = "subject-badge";
    badge.style.backgroundColor = subject.color || "#7C3AED";
    const nameText = document.createElement("span");
    nameText.textContent = subject.nombre;
    nameWrap.append(badge, nameText);
    nameCell.append(nameWrap);
    row.append(nameCell);

    // Código
    const codeCell = document.createElement("td");
    codeCell.className = "code-cell";
    codeCell.textContent = subject.codigo;
    row.append(codeCell);

    // Color
    const colorCell = document.createElement("td");
    const dot = document.createElement("span");
    dot.className = "color-dot";
    dot.style.backgroundColor = subject.color || "#7C3AED";
    dot.title = subject.color;
    colorCell.append(dot);
    row.append(colorCell);

    // Créditos
    const creditsCell = document.createElement("td");
    creditsCell.textContent = `${subject.creditos} créditos`;
    row.append(creditsCell);

    // Acciones
    const actionsCell = document.createElement("td");
    actionsCell.className = "row-actions";
    actionsCell.append(
      createIconButton("edit", subject.id, "Modificar", "edit-button", EDIT_SVG),
      createIconButton("delete", subject.id, "Borrar", "delete-button", DELETE_SVG),
    );
    row.append(actionsCell);

    body.append(row);
  });
}

function createPaginationButton(label, page, options = {}) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  button.dataset.page = page;
  button.disabled = options.disabled ?? false;

  if (options.current) {
    button.setAttribute("aria-current", "page");
  }

  return button;
}

function renderPagination(meta) {
  const { page, limit, total, pages } = meta;
  const firstRecord = total === 0 ? 0 : (page - 1) * limit + 1;
  const lastRecord = Math.min(page * limit, total);

  tableInfo.textContent = `Mostrando ${firstRecord} a ${lastRecord} de ${total} registros`;
  pagination.replaceChildren();
  pagination.append(
    createPaginationButton("Anterior", page - 1, { disabled: page <= 1 }),
  );

  for (let pageNumber = 1; pageNumber <= pages; pageNumber += 1) {
    pagination.append(
      createPaginationButton(String(pageNumber), pageNumber, {
        current: pageNumber === page,
      }),
    );
  }

  pagination.append(
    createPaginationButton("Siguiente", page + 1, {
      disabled: page >= pages || pages === 0,
    }),
  );
}

async function loadSubjects(page = currentPage) {
  try {
    const query = new URLSearchParams({
      page: String(page),
      limit: String(pageSize),
      sort: sortKey,
      order: sortOrder,
    });
    if (searchTerm) {
      query.set("search", searchTerm);
    }

    const response = await fetch(`${SUBJECTS_ENDPOINT}?${query}`);
    const payload = await response.json();

    if (
      !response.ok
      || !payload.success
      || !Array.isArray(payload.data)
      || !payload.meta
    ) {
      throw new Error(payload.error?.message || "No fue posible consultar las materias.");
    }

    if (payload.data.length === 0 && payload.meta.total > 0 && page > 1) {
      currentPage = Math.max(1, payload.meta.pages);
      await loadSubjects(currentPage);
      return;
    }

    currentPage = payload.meta.page;
    renderSubjects(payload.data);
    renderPagination(payload.meta);
  } catch (error) {
    console.error("Error al cargar las materias:", error);
    showMessage("No fue posible cargar las materias.");
    tableInfo.textContent = "";
    pagination.replaceChildren();
  }
}

function listenAddSubjectButton() {
  addSubjectButton.addEventListener("click", () => {
    subjectForm.open();
  });

  subjectForm.addEventListener("subject-saved", () => {
    loadSubjects();
  });
}

async function deleteSubject(subject, button) {
  const confirmed = window.confirm(
    `¿Desea borrar la materia "${subject.nombre}"?`,
  );

  if (!confirmed) {
    return;
  }

  button.disabled = true;

  try {
    const response = await fetch(`${SUBJECTS_ENDPOINT}/${subject.id}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      const payload = await response.json();
      throw new Error(payload.error?.message || "No fue posible borrar la materia.");
    }

    await loadSubjects();
  } catch (error) {
    window.alert(error.message);
    button.disabled = false;
  }
}

function listenTableActions() {
  body.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");

    if (!button) {
      return;
    }

    const subjectId = Number(button.dataset.subjectId);
    const subject = currentSubjects.find((item) => item.id === subjectId);

    if (!subject) {
      return;
    }

    if (button.dataset.action === "edit") {
      subjectForm.open(subject);
      return;
    }

    if (button.dataset.action === "delete") {
      deleteSubject(subject, button);
    }
  });
}

function listenPagination() {
  pagination.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-page]");

    if (!button || button.disabled) {
      return;
    }

    const selectedPage = Number(button.dataset.page);

    if (!Number.isInteger(selectedPage) || selectedPage < 1 || selectedPage === currentPage) {
      return;
    }

    currentPage = selectedPage;
    loadSubjects(currentPage);
  });
}

function listenPageSizeSelector() {
  pageSizeSelect.addEventListener("change", () => {
    const selectedSize = Number(pageSizeSelect.value);

    if (!Number.isInteger(selectedSize) || selectedSize < 1 || selectedSize > 100) {
      return;
    }

    pageSize = selectedSize;
    currentPage = 1;
    loadSubjects(currentPage);
  });
}

function listenSearchInput() {
  searchInput.addEventListener("input", () => {
    searchTerm = searchInput.value.trim();
    currentPage = 1;
    loadSubjects(currentPage);
  });
}

function updateSortIndicators() {
  sortButtons.forEach((button) => {
    const header = button.closest("th");
    const isActive = button.dataset.sort === sortKey;

    header.setAttribute(
      "aria-sort",
      isActive
        ? (sortOrder === "asc" ? "ascending" : "descending")
        : "none",
    );
  });
}

function listenColumnSorting() {
  sortButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const selectedKey = button.dataset.sort;

      if (selectedKey === sortKey) {
        sortOrder = sortOrder === "asc" ? "desc" : "asc";
      } else {
        sortKey = selectedKey;
        sortOrder = "asc";
      }

      currentPage = 1;
      updateSortIndicators();
      loadSubjects(currentPage);
    });
  });
}

listenAddSubjectButton();
listenTableActions();
listenPagination();
listenPageSizeSelector();
listenSearchInput();
listenColumnSorting();
updateSortIndicators();
loadSubjects();

window.addEventListener("focus", () => {
  loadSubjects(currentPage);
});

document.addEventListener("visibilitychange", () => {
  if (!document.hidden) {
    loadSubjects(currentPage);
  }
});
