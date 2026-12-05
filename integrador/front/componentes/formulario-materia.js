class FormularioMateria extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  connectedCallback() {
    this.render();

    this.dialog = this.shadowRoot.querySelector("dialog");
    this.form = this.shadowRoot.querySelector("form");
    this.formTitle = this.shadowRoot.querySelector("#subject-form-title");
    this.errorMessage = this.shadowRoot.querySelector(".error-message");
    this.submitButton = this.shadowRoot.querySelector("button[type='submit']");

    this.shadowRoot.querySelector(".cancel-button").addEventListener("click", () => {
      this.close();
    });
    this.form.addEventListener("submit", (event) => this.saveSubject(event));
  }

  open(subject = null) {
    this.subjectId = subject?.id ?? null;
    this.form.reset();
    this.errorMessage.textContent = "";
    this.formTitle.textContent = this.subjectId === null ? "Nueva materia" : "Modificar materia";

    if (subject) {
      this.form.elements.nombre.value = subject.nombre;
      this.form.elements.codigo.value = subject.codigo;
      this.form.elements.color.value = subject.color || "#7C3AED";
      this.form.elements.creditos.value = subject.creditos ?? 3;
    } else {
      this.form.elements.color.value = "#7C3AED";
      this.form.elements.creditos.value = 3;
    }

    this.dialog.showModal();
    this.shadowRoot.querySelector("#subject-name").focus();
  }

  close() {
    this.dialog.close();
  }

  async saveSubject(event) {
    event.preventDefault();
    this.errorMessage.textContent = "";
    this.submitButton.disabled = true;

    const formData = new FormData(this.form);
    const subject = {
      nombre: String(formData.get("nombre")).trim(),
      codigo: String(formData.get("codigo")).trim(),
      color: String(formData.get("color")).trim(),
      creditos: Number(formData.get("creditos")),
      activa: true,
    };

    const isEditing = this.subjectId !== null;
    const apiBase =
      window.location.protocol === "file:" || window.location.pathname.includes("/integrador/front")
        ? "http://localhost:3001"
        : "";
    const endpoint = isEditing
      ? `${apiBase}/api/v1/materias/${this.subjectId}`
      : `${apiBase}/api/v1/materias`;

    try {
      const response = await fetch(endpoint, {
        method: isEditing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(subject),
      });
      const payload = await response.json();

      if (!response.ok || !payload.success) {
        throw new Error(payload.error?.message || "No fue posible guardar la materia.");
      }

      this.dispatchEvent(new CustomEvent("subject-saved", {
        bubbles: true,
        detail: payload.data,
      }));
      this.close();
    } catch (error) {
      this.errorMessage.textContent = error.message;
    } finally {
      this.submitButton.disabled = false;
    }
  }

  render() {
    this.shadowRoot.innerHTML = `
      <style>
        * { box-sizing: border-box; }
        dialog {
          width: min(460px, calc(100vw - 32px));
          padding: 0;
          color: #111827;
          background: #fff;
          border: 0;
          border-radius: 12px;
          box-shadow: 0 20px 50px rgba(17, 24, 39, 0.22);
          font-family: "Segoe UI", Arial, sans-serif;
        }
        dialog::backdrop { background: rgba(17, 24, 39, 0.45); }
        h2 {
          margin: 0;
          padding: 16px 20px;
          background: #f9fafb;
          border-bottom: 1px solid #e5e7eb;
          font-size: 17px;
        }
        form { padding: 20px; }
        label {
          display: grid;
          gap: 6px;
          margin-bottom: 14px;
          font-size: 13px;
          font-weight: 600;
          color: #374151;
        }
        input {
          width: 100%;
          min-height: 38px;
          padding: 7px 10px;
          color: #111827;
          background: #fff;
          border: 1px solid #d1d5db;
          border-radius: 8px;
          font: inherit;
        }
        input[type="color"] {
          padding: 4px 6px;
          cursor: pointer;
        }
        .row-2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }
        input:focus {
          outline: 2px solid #7c3aed;
          outline-offset: 1px;
        }
        .error-message {
          min-height: 18px;
          margin: 0 0 12px;
          color: #b42318;
          font-size: 13px;
        }
        .actions {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
        }
        button {
          min-height: 36px;
          padding: 7px 16px;
          border-radius: 8px;
          font: inherit;
          font-weight: 600;
          cursor: pointer;
        }
        .cancel-button {
          color: #374151;
          background: #fff;
          border: 1px solid #d1d5db;
        }
        button[type="submit"] {
          color: #fff;
          background: #6d28d9;
          border: 1px solid #6d28d9;
        }
        button:disabled { opacity: 0.65; cursor: wait; }
      </style>
      <dialog aria-labelledby="subject-form-title">
        <h2 id="subject-form-title">Nueva materia</h2>
        <form>
          <label for="subject-name">
            Nombre de la materia
            <input id="subject-name" name="nombre" type="text" placeholder="Ej: Algoritmos" maxlength="80" required>
          </label>
          <label for="subject-code">
            Código
            <input id="subject-code" name="codigo" type="text" placeholder="Ej: ALG-101" maxlength="20" required>
          </label>
          <div class="row-2">
            <label for="subject-color">
              Color identificador
              <input id="subject-color" name="color" type="color" value="#7C3AED" required>
            </label>
            <label for="subject-credits">
              Créditos
              <input id="subject-credits" name="creditos" type="number" min="1" max="20" value="3" required>
            </label>
          </div>
          <p class="error-message" role="alert" aria-live="polite"></p>
          <div class="actions">
            <button class="cancel-button" type="button">Cancelar</button>
            <button type="submit">Guardar</button>
          </div>
        </form>
      </dialog>
    `;
  }
}

customElements.define("formulario-materia", FormularioMateria);
