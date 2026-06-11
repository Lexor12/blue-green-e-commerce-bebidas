requireLogin();

let id_escuela = -1;

async function cargarEscuela(id=id_escuela) {
    try {
        const res = await apiFetch(`/escuelas/${id}`);
        const escuela = await res.json();
        mostrarEscuela(escuela);
    } catch {
        mostrarError("Error al cargar los datos de la escuela.");
    }
}

function mostrarEscuela(escuela) {
    document.getElementById("esc-nombre").textContent = escuela.nombre;
    document.getElementById("esc-ubicacion").textContent = escuela.ubicacion;
    document.getElementById("esc-nivel").textContent = escuela.nivel_academico;
    document.getElementById("esc-telefono").textContent = escuela.telefono;
    document.getElementById("esc-id").textContent = `#${escuela.id_escuela}`;

    const badge = document.getElementById("escuela-estatus");
    if (escuela.estatus) {
        badge.textContent = "Activa";
        badge.className = "badge bg-success";
    } else {
        badge.textContent = "Inactiva";
        badge.className = "badge bg-secondary";
    }

    document.getElementById("loading").classList.add("d-none");
    document.getElementById("vista-escuela").classList.remove("d-none");
}

async function registrarEscuela() {
    const nombre = document.getElementById("form-nombre").value.trim();
    const ubicacion = document.getElementById("form-ubicacion").value.trim();
    const nivel_academico = document.getElementById("form-nivel").value;
    const telefono = document.getElementById("form-telefono").value.trim();

    if (!nombre || !ubicacion || !nivel_academico || !telefono) {
        mostrarError("Completa todos los campos.");
        return;
    }

    if (telefono.length < 10) {
        mostrarError("El teléfono debe tener al menos 10 dígitos.");
        return;
    }

    try {
        const response = await apiFetch("/escuelas", {
            method: "POST",
            body: JSON.stringify({ nombre, ubicacion, nivel_academico, telefono })
        });

        if (!response.ok) {
            const error = await response.json();
            mostrarError(error.detail || "Error al registrar la escuela.");
            return;
        }
        const escuela = await response.json();
        console.log(escuela)
        id_escuela = escuela.id;
        document.getElementById("vista-formulario").classList.add("d-none");
        mostrarOk("¡Escuela registrada exitosamente!");
        cargarEscuela(id_escuela);
    } catch {
        mostrarError("Error de conexión.");
    }
}

async function cargarPagina() {
    try {
        const res = await apiFetch("/escuelas/usuarios/me");

        if (!res.ok) {
            document.getElementById("loading").classList.add("d-none");
            document.getElementById("vista-formulario").classList.remove("d-none");
            return;
        }

        const escuela = await res.json();
        id_escuela = escuela.id_escuela;
        mostrarEscuela(escuela);

    } catch {
        document.getElementById("loading").classList.add("d-none");
        document.getElementById("vista-formulario").classList.remove("d-none");
    }
}

function mostrarError(msg) {
    borrarAlertas()
    const alerta = document.getElementById("alerta");
    alerta.textContent = msg;
    alerta.classList.remove("d-none");
}

function mostrarOk(msg) {
    borrarAlertas()
    const alerta = document.getElementById("alertaOk");
    alerta.textContent = msg;
    alerta.classList.remove("d-none");
}
function borrarAlertas(){
    document.getElementById("alerta").classList.add("d-none");
    document.getElementById("alertaOk").classList.add("d-none");
}

window.addEventListener("load", cargarPagina);