requireLogin();

function formatearFecha(fechaStr) {
    const fecha = new Date(fechaStr);
    return fecha.toLocaleDateString("es-MX", {
        day: "2-digit", month: "short", year: "numeric",
        hour: "2-digit", minute: "2-digit"
    });
}

async function cargarHistorial() {
    try {
        const res = await apiFetch("/pedidos/usuarios/me");
        if (!res.ok) {
            mostrarError("Error al obtener los pedidos.");
            return;
        }
        const pedidos = await res.json();
        if (!pedidos || pedidos.length === 0) {
            document.getElementById("sin-pedidos").classList.remove("d-none");
            document.getElementById("loading").classList.add("d-none");
            return;
        }
        console.log(pedidos)
        const lista = document.getElementById("lista-pedidos");
        
        for(const pedido of pedidos){
            lista.innerHTML += `
                <div class="card shadow-sm">
                    <div class="row g-0">
                        <div class="col-3">
                            <img src="${pedido.bebida_imagen  || 'https://placehold.co/100x120?text=?'}" 
                                class="img-fluid rounded-start" 
                                style="height:100%; min-height:120px; object-fit:cover;">
                        </div>
                        <div class="col-9">
                            <div class="card-body p-3 small">
                                <div class="d-flex justify-content-between mb-2">
                                    <span class="text-muted">Pedido #${pedido.id_pedido}</span>
                                    <span class="fw-bold text-primary">$${parseFloat(pedido.total).toFixed(2)}</span>
                                </div>
                                <hr class="my-1">
                                <div class="d-flex justify-content-between py-1">
                                    <span class="text-muted">Bebida</span>
                                    <span>${pedido.bebida_nombre}</span>
                                </div>
                                <div class="d-flex justify-content-between py-1">
                                    <span class="text-muted">Repartidor</span>
                                    <span>${pedido.repartidor_nombre}</span>
                                </div>
                                <div class="d-flex justify-content-between py-1">
                                    <span class="text-muted">Fecha</span>
                                    <span>${formatearFecha(pedido.fecha_hora)}</span>
                                </div>
                                <div class="d-flex justify-content-between py-1">
                                    <span class="text-muted">Cantidad</span>
                                    <span>${pedido.cantidad}</span>
                                </div>
                                <div class="d-flex justify-content-between py-1">
                                    <span class="text-muted">Entrega</span>
                                    <span>${pedido.modo_entrega}</span>
                                </div>
                                <div class="d-flex justify-content-between py-1">
                                    <span class="text-muted">Pago</span>
                                    <span>${pedido.metodo_pago}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>`;
        }
        document.getElementById("loading").classList.add("d-none");
        lista.classList.remove("d-none");

    } catch {
        document.getElementById("loading").innerHTML =
            '<p class="text-danger text-center">Error de conexión.</p>';
    }
}

window.addEventListener("load", cargarHistorial);