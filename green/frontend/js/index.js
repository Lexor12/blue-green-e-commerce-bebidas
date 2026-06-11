function setupNavbar(){
    const token = localStorage.getItem("access_token");
    if (!token) return;
    const payload = JSON.parse(atob(token.split(".")[1]));        
    document.getElementById("nav-login").classList.add("d-none");
    document.getElementById("nav-logout").classList.remove("d-none");
    document.getElementById("nav-historial").classList.remove("d-none");
    document.getElementById("nav-escuela").classList.remove("d-none");
    document.getElementById("nav-chat").classList.remove("d-none");

    if (payload.rol === "admin") {
        document.getElementById("nav-admin").classList.remove("d-none");
    }
}
async function cerrarSesion() {
    await logout();
}
async function cargarCatalogo(){
    try{
        const respuesta = await fetch(`${BASE_URL}/bebidas`);
        const bebidas = await respuesta.json()
        document.getElementById("loading").classList.add("d-none")
        if(bebidas.length===0){
            document.getElementById("empty").classList.remove("d-none")
        }
        const catalogo = document.getElementById("catalogo")
        catalogo.classList.remove("d-none");

        bebidas.forEach(bebida => {
            if (bebida.estatus){
                catalogo.innerHTML += `
                    <div class="col-sm-6 col-md-4 col-lg-3">
                        <div class="card h-100 shadow-sm">
                            <img src="${bebida.imagen_url || 'https://placehold.co/300x200?text=Sin+imagen'}" 
                                class="card-img-top" style="height:180px; object-fit:contain;">
                            <div class="card-body d-flex flex-column">
                                <h5 class="card-title">${bebida.nombre}</h5>
                                <p class="text-muted small mb-1">${bebida.marca} — ${bebida.litros}L</p>
                                <p class="text-muted small mb-2">Stock: ${bebida.cantidad}</p>
                                <p class="fw-bold text-primary mt-auto mb-2">$${bebida.precio}</p>
                                <a href="pedido.html?id=${bebida.id_bebida}" class="btn btn-primary btn-sm mt-2">
                                    Pedir
                                </a>
                            </div>
                        </div>
                    </div>
                `;
            }
        });
    }
    catch{
        document.getElementById("loading").innerHTML = '<p class="text-danger">Error al cargar el catálogo.</p>';
    }
}
async function cargarPagina(){
    setupNavbar();
    cargarCatalogo();
}
window.addEventListener('load',cargarPagina)