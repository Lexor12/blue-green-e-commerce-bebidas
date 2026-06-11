requireLogin();
let precioBebida = 0;
let stockBebida = 0;

const params = new URLSearchParams(window.location.search);
const id_bebida = params.get("id");
if (!id_bebida) window.location.href = "index.html";

async function cargarDatos() {
    try {
        const resBebida = await fetch(`${BASE_URL}/bebidas/${id_bebida}`);
        const bebida = await resBebida.json();
        precioBebida = parseFloat(bebida.precio);
        stockBebida = bebida.cantidad;
        document.getElementById("bebida-img").src = bebida.imagen_url || "https://placehold.co/300x200?text=Sin+imagen";
        document.getElementById("bebida-nombre").textContent = bebida.nombre;
        document.getElementById("bebida-marca").textContent = bebida.marca;
        document.getElementById("bebida-litros").textContent = `${bebida.litros}L`;
        document.getElementById("bebida-precio").textContent = `$${bebida.precio} por unidad`;
        document.getElementById("bebida-stock").textContent = `Stock disponible: ${bebida.cantidad}`;
        document.getElementById("cantidad").max = bebida.cantidad;
        calcularTotal();
        const resRep = await apiFetch(`/repartidores`);
        const repartidores = await resRep.json();
        console.log(repartidores)
        const select = document.getElementById("repartidor");
        select.innerHTML = "";
        repartidores.forEach(r => {
            if (r.estatus) {
                select.innerHTML += `<option value="${r.id_repartidor}">${r.nombre} ⭐${r.calificacion}</option>`;
            }
        });
        document.getElementById("loading").classList.add("d-none");
        document.getElementById("contenido").classList.remove("d-none");
    } catch {
        document.getElementById("loading").innerHTML = '<p class="text-danger text-center">Error al cargar los datos.</p>';
    }
}
function calcularTotal() {
    const cantidad = parseInt(document.getElementById("cantidad").value) || 1;
    const total = (precioBebida * cantidad).toFixed(2);
    document.getElementById("total").textContent = `$${total}`;
}

async function confirmarPedido() {
    document.getElementById("btnConfirmarPedido").disabled =true;
    //ESTA ES LA DIFERENCIA ENTRE BLUE Y GREEN
    const res = await apiFetch("/escuelas/usuarios/me");
    if (!res.ok) {
        window.location.href="escuela.html"
        return;
    }
    //ESTA ES LA DIFERENCIA ENTRE BLUE Y GREEN
    const cantidad = parseInt(document.getElementById("cantidad").value);
    const id_repartidor = document.getElementById("repartidor").value;
    const modo_entrega = document.getElementById("modo_entrega").value;
    const metodo_pago = document.getElementById("metodo_pago").value;
    if (!cantidad || cantidad < 1) {
        mostrarError("La cantidad debe ser mayor a 0.");
        document.getElementById("btnConfirmarPedido").disabled =false;
        return;
    }
    if (cantidad > stockBebida) {
        mostrarError(`No hay suficiente stock. Máximo: ${stockBebida}`);
        document.getElementById("btnConfirmarPedido").disabled =false;
        return;
    }
    if (!id_repartidor) {
        mostrarError("Selecciona un repartidor.");
        document.getElementById("btnConfirmarPedido").disabled =false;
        return;
    }
    try {
        const token = localStorage.getItem("access_token");
        const response = await apiFetch(`/pedidos`, {
            method: "POST",
            body: JSON.stringify({
                id_bebida: parseInt(id_bebida),
                id_repartidor: parseInt(id_repartidor),
                modo_entrega,
                metodo_pago,
                cantidad
            })
        });
        if (!response.ok) {
            const error = await response.json();
            mostrarError(error.detail || "Error al realizar el pedido.");
            document.getElementById("btnConfirmarPedido").disabled =false;
            return;
        }
        mostrarOk("¡Pedido realizado exitosamente!");
        cargarDatos();
        //setTimeout(() => window.location.href = "historial.html", 3500);
    } catch {
        mostrarError("Error de conexión.");
    }
    document.getElementById("btnConfirmarPedido").disabled =false;
}
function mostrarError(msg) {
    const alerta = document.getElementById("alerta");
    alerta.textContent = msg;
    alerta.classList.remove("d-none");
    document.getElementById("alertaOk").classList.add("d-none");
}
function mostrarOk(msg) {
    const alerta = document.getElementById("alertaOk");
    alerta.textContent = msg;
    alerta.classList.remove("d-none");
    document.getElementById("alerta").classList.add("d-none");
}
cargarDatos();