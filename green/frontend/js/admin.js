requireAdmin()

function formatearFecha(fechaStr) {
    const fecha = new Date(fechaStr);
    return fecha.toLocaleDateString("es-MX", {
        day: "2-digit", month: "short", year: "numeric",
        hour: "2-digit", minute: "2-digit"
    });
}

const modalBebida = new bootstrap.Modal(document.getElementById("modalBebida"));//Para permitir los modales
const modalRepartidor = new bootstrap.Modal(document.getElementById("modalRepartidor"))
let modoEdicion = false;

async function cargarConteos() {
    const resBebidas=await apiFetch("/bebidas");
    const resPedidos=await apiFetch("/pedidos");
    const resEscuelas=await apiFetch("/escuelas");
    const resRepartidores=await apiFetch("/repartidores");
    document.getElementById("count-bebidas").textContent = (await resBebidas.json()).length;
    document.getElementById("count-pedidos").textContent = (await resPedidos.json()).length;
    document.getElementById("count-escuelas").textContent = (await resEscuelas.json()).length;
    document.getElementById("count-repartidores").textContent = (await resRepartidores.json()).length;
}

async function cargarBebidas() {
    const resBebidas=await apiFetch("/bebidas");
    const bebidas = await resBebidas.json();
    const lista = document.getElementById("lista-bebidas");
    lista.innerHTML = "";
    bebidas.forEach(bebida => {
        lista.innerHTML += `
            <div class="card shadow-sm">
                <div class="row g-0">
                    <div class="col-3">
                        <img src="${bebida.imagen_url || 'https://placehold.co/100x120?text=?'}"
                            class="img-fluid rounded-start"
                            style="height:100%; min-height:100px; object-fit:cover;">
                    </div>
                    <div class="col-9">
                        <div class="card-body p-3 small">
                            <div class="d-flex justify-content-between mb-2">
                                <span class="fw-semibold">${bebida.nombre}</span>
                                <span class="${bebida.estatus ? 'text-success' : 'text-muted'}">${bebida.estatus ? 'Activa' : 'Inactiva'}</span>
                            </div>
                            <hr class="my-1">
                            <div class="d-flex justify-content-between py-1">
                                <span class="text-muted">Marca</span><span>${bebida.marca}</span>
                            </div>
                            <div class="d-flex justify-content-between py-1">
                                <span class="text-muted">Litros</span><span>${bebida.litros}L</span>
                            </div>
                            <div class="d-flex justify-content-between py-1">
                                <span class="text-muted">Precio</span><span>$${parseFloat(bebida.precio).toFixed(2)}</span>
                            </div>
                            <div class="d-flex justify-content-between py-1">
                                <span class="text-muted">Stock</span><span>${bebida.cantidad}</span>
                            </div>
                            <div class="d-flex gap-2 mt-2">
                                <button class="btn btn-outline-secondary btn-sm" onclick='abrirModalEditarBebida(${JSON.stringify(bebida)})'>Editar</button>
                                <button class="btn btn-outline-${bebida.estatus ? 'danger' : 'success'} btn-sm"
                                    onclick="${bebida.estatus ? `desactivarBebida(${bebida.id_bebida})` : `activarBebida(${bebida.id_bebida})`}">
                                    ${bebida.estatus ? 'Desactivar' : 'Activar'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>`;
    });
    document.getElementById("loading-bebidas").classList.add("d-none");
    lista.classList.remove("d-none");
}

function abrirModalAgregarBebida() {
    modoEdicion = false;
    document.getElementById("modal-titulo").textContent = "Agregar bebida";
    document.getElementById("modal-id").value = "";
    document.getElementById(`modal-nombre`).value = ""
    document.getElementById(`modal-marca`).value = ""
    document.getElementById(`modal-litros`).value = ""
    document.getElementById(`modal-cantidad`).value = ""
    document.getElementById(`modal-precio`).value = ""
    document.getElementById(`modal-ingredientes`).value = ""
    document.getElementById(`modal-advertencias`).value = ""
    document.getElementById('modal-imagen').value = null;
    document.getElementById("alerta-modal").classList.add("d-none");
    modalBebida.show();
}

function abrirModalAgregarRepartidor(){
    modoEdicion=false;
    document.getElementById("modal-rep-id").value = "";
    document.getElementById("modal-rep-nombre").value=""
    document.getElementById("modal-rep-cal").value="5"
    document.getElementById("modal-rep-tel").value=""
    modalRepartidor.show();
}

function abrirModalEditarBebida(bebida) {
    modoEdicion = true;
    document.getElementById("modal-titulo").textContent = "Editar bebida";
    document.getElementById("modal-id").value = bebida.id_bebida;
    document.getElementById("modal-nombre").value = bebida.nombre;
    document.getElementById("modal-marca").value = bebida.marca;
    document.getElementById("modal-litros").value = bebida.litros;
    document.getElementById("modal-cantidad").value = bebida.cantidad;
    document.getElementById("modal-precio").value = bebida.precio;
    document.getElementById("modal-ingredientes").value = bebida.ingredientes || "";
    document.getElementById("modal-advertencias").value = bebida.advertencias || "";
    document.getElementById("alerta-modal").classList.add("d-none");
    modalBebida.show();
}

function abrirModalEditarRepartidor(repartidor){
    modoEdicion=true;//Solo podemos tener un modal abierto a la vez, asi que pues hay que reciclar y reutilizar claro que si
    document.getElementById("modal-rep-id").value = repartidor.id_repartidor  
    document.getElementById("modal-rep-nombre").value = repartidor.nombre
    document.getElementById("modal-rep-cal").value = repartidor.calificacion  
    document.getElementById("modal-rep-tel").value = repartidor.telefono
    modalRepartidor.show();
}

async function guardarBebida() {
    const id = document.getElementById("modal-id").value;
    const body = {
        nombre: document.getElementById("modal-nombre").value,
        marca: document.getElementById("modal-marca").value,
        litros: parseFloat(document.getElementById("modal-litros").value),
        cantidad: parseInt(document.getElementById("modal-cantidad").value),
        precio: parseFloat(document.getElementById("modal-precio").value),
        ingredientes: document.getElementById("modal-ingredientes").value,
        advertencias: document.getElementById("modal-advertencias").value,
    };
    try {
        let res = modoEdicion? await apiFetch(`/bebidas/${id}`, { method: "PATCH", body: JSON.stringify(body) }): await apiFetch("/bebidas", { method: "POST", body: JSON.stringify(body) });
        if (!res.ok) {
            const err = await res.json();
            document.getElementById("alerta-modal").textContent = err.detail || "Error.";
            document.getElementById("alerta-modal").classList.remove("d-none");
            return;
        }
        const resultado = await res.json();
        const archivo = document.getElementById("modal-imagen").files[0];
        if (archivo) {
            const idBebida = modoEdicion ? id : resultado.id;
            const formData = new FormData();
            formData.append("file", archivo);
            await apiFetch(`/bebidas/${idBebida}/imagen`, { method: "POST", body: formData, sinContentType: true });
        }
        modalBebida.hide();
        cargarBebidas();
        cargarConteos();
    } catch {
        document.getElementById("alerta-modal").textContent = "Error de conexión.";
        document.getElementById("alerta-modal").classList.remove("d-none");
    }
}
async function guardarRepartidor() {
    const id = document.getElementById("modal-rep-id").value;//Este solo almacena el id, es un input simple, puede ser lit cualquier cosa
    const body = {
        nombre: document.getElementById("modal-rep-nombre").value,
        calificacion: parseFloat(document.getElementById("modal-rep-cal").value),
        telefono: document.getElementById("modal-rep-tel").value
    };
    try {
        let res = modoEdicion? await apiFetch(`/repartidores/${id}`, { method: "PATCH", body: JSON.stringify(body) }): await apiFetch("/repartidores", { method: "POST", body: JSON.stringify(body) });
        if (!res.ok) {
            const err = await res.json();
            document.getElementById("alerta-modal").textContent = err.detail || "Error.";
            document.getElementById("alerta-modal").classList.remove("d-none");
            return;
        }
        const resultado = await res.json();
        modalRepartidor.hide();
        cargarRepartidores();
        cargarConteos();
    } catch {
        document.getElementById("alerta-modal").textContent = "Error de conexión.";
        document.getElementById("alerta-modal").classList.remove("d-none");
    }
}



async function desactivarBebida(id) {
    await apiFetch(`/bebidas/${id}`, { method: "DELETE" });
    cargarBebidas(); cargarConteos();
}

async function activarBebida(id) {
    await apiFetch(`/bebidas/${id}/activar`, { method: "PATCH" });
    cargarBebidas(); cargarConteos();
}

async function desactivarRepartidor(id) {
    await apiFetch(`/repartidores/${id}`, { method: "DELETE" });
    cargarRepartidores(); cargarConteos();
}

async function activarRepartidor(id) {
    await apiFetch(`/repartidores/${id}/activar`, { method: "PATCH" });
    cargarRepartidores(); cargarConteos();
}

async function cargarPedidos() {
    const res = await apiFetch("/pedidos");
    const pedidos = await res.json();
    const lista = document.getElementById("lista-pedidos");
    lista.innerHTML = "";
    pedidos.forEach(pedido => {
        lista.innerHTML += `
            <div class="card shadow-sm">
                <div class="card-body p-3 small">
                    <div class="d-flex justify-content-between mb-2">
                        <span class="text-muted">Pedido #${pedido.id_pedido}</span>
                        <span class="fw-bold text-primary">$${parseFloat(pedido.total).toFixed(2)}</span>
                    </div>
                    <hr class="my-1">
                    <div class="d-flex justify-content-between py-1">
                        <span class="text-muted">Fecha</span><span>${formatearFecha(pedido.fecha_hora)}</span>
                    </div>
                    <div class="d-flex justify-content-between py-1">
                        <span class="text-muted">Cantidad</span><span>${pedido.cantidad}</span>
                    </div>
                    <div class="d-flex justify-content-between py-1">
                        <span class="text-muted">Entrega</span><span>${pedido.modo_entrega}</span>
                    </div>
                    <div class="d-flex justify-content-between py-1">
                        <span class="text-muted">Pago</span><span>${pedido.metodo_pago}</span>
                    </div>
                </div>
            </div>`;
    });
    document.getElementById("loading-pedidos").classList.add("d-none");
    lista.classList.remove("d-none");
}
async function cargarRepartidores(){
    const solicitud = await apiFetch("/repartidores")
    const repartidores=await solicitud.json()
    const lista = document.getElementById("lista-repartidores");
    lista.innerHTML = "";//Borramos para evitar duplicados
    repartidores.forEach(repartidor=>{
        lista.innerHTML+=`
            <div class="card shadow-sm">
                <div class="card-body p-3 small">
                    <div class="d-flex justify-content-between mb-2">
                        <span class="fw-semibold">${repartidor.nombre}</span>
                        <span class="${repartidor.estatus ? 'text-success' : 'text-muted'}">
                            ${repartidor.estatus ? 'Activo' : 'Inactivo'}
                        </span>
                    </div>
                    <hr class="my-1">
                    <div class="d-flex justify-content-between py-1">
                        <span class="text-muted">Fecha ingreso</span>
                        <span>${formatearFecha(repartidor.fecha_ingreso)}</span>
                    </div>
                    <div class="d-flex justify-content-between py-1">
                        <span class="text-muted">Calificación</span>
                        <span>${repartidor.calificacion}</span>
                    </div>
                    <div class="d-flex justify-content-between py-1">
                        <span class="text-muted">Teléfono</span>
                        <span>${repartidor.telefono}</span>
                    </div>
                    <div class="d-flex gap-2 mt-2">
                        <button class="btn btn-outline-secondary btn-sm" 
                            onclick='abrirModalEditarRepartidor(${JSON.stringify(repartidor)})'>
                            Editar
                        </button>
                        <button class="btn btn-outline-${repartidor.estatus ? 'danger' : 'success'} btn-sm"
                            onclick="${repartidor.estatus ? 
                                `desactivarRepartidor(${repartidor.id_repartidor})` : 
                                `activarRepartidor(${repartidor.id_repartidor})`}">
                            ${repartidor.estatus ? 'Desactivar' : 'Activar'}
                        </button>
                    </div>
                </div>
            </div>`;
    });


    document.getElementById("loading-repartidores").classList.add("d-none");
    lista.classList.remove("d-none");
}

async function cargarUsuariosChat() {
    try {
        const res = await apiFetch("/chats/usuarios");
        const usuarios = await res.json();
        const lista = document.getElementById("lista-usuarios-chat");
        lista.innerHTML = "";
        usuarios.forEach(u => {
            lista.innerHTML += `
                <div class="card shadow-sm">
                    <div class="card-body p-3 d-flex justify-content-between align-items-center small">
                        <span>${u.username}</span>
                        <button class="btn btn-outline-primary btn-sm" onclick="cargarConversacion(${u.id_usuario}, '${u.username}')">Ver chat</button>
                    </div>
                </div>`;
        });
        document.getElementById("loading-chat").classList.add("d-none");
        lista.classList.remove("d-none");
    } catch {
        document.getElementById("loading-chat").innerHTML = '<p class="text-muted small">No disponible.</p>';
    }
}

async function cargarConversacion(id_usuario, nombre) {
    document.getElementById("chat-titulo").textContent = `Conversación con ${nombre}`;
    const res = await apiFetch(`/chats/usuarios/${id_usuario}`);
    const mensajes = await res.json();
    const contenedor = document.getElementById("conversacion");
    contenedor.innerHTML = "";
    mensajes.forEach(m => {
        const esUsuario = m.de === "cliente";
        contenedor.innerHTML += `
            <div class="d-flex ${esUsuario ? 'justify-content-end' : 'justify-content-start'}">
                <div class="p-2 rounded small" style="max-width:80%; background:${esUsuario ? '#cfe2ff' : '#f0f0f0'}">
                    <p class="mb-0">${m.contenido}</p>
                    <p class="text-muted mb-0" style="font-size:0.7rem">${formatearFecha(m.timestamp)}</p>
                </div>
            </div>`;
    });
    document.getElementById("conversacion-container").classList.remove("d-none");
}

function cargarPagina(){
    cargarConteos();
    cargarBebidas();
    cargarPedidos();
    cargarRepartidores();
    cargarUsuariosChat();
}

window.addEventListener("load", cargarPagina);