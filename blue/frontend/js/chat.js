requireLogin()
function setupNavbar(){
    const payload = getUserData();
    if (payload.rol === "admin") {
        document.getElementById("nav-admin").classList.remove("d-none");
    }
}

let ws =null

function conectarWebSocket(){
    const token=getToken()
    ws = new WebSocket(`${WEB_SOCKET_URL}/ws/chat?token=${token}`)
    ws.onmessage=(event)=>{
        const data=JSON.parse(event.data)
        agregarMensaje(data.contenido,"bot");
    }
    ws.onclose = ()=>{ws=null}
}
function enviarMensaje(){
    const input = document.getElementById("chat-input")
    const texto=input.value.trim()
    if(!texto||!ws)return;

    ws.send(JSON.stringify({contenido:texto}));
    agregarMensaje(texto,"cliente")
    input.value=""
}
function agregarMensaje(texto, rol) {
    const contenedor = document.getElementById("chat-mensajes");

    const esUser = (rol === "cliente");
    contenedor.innerHTML += `
        <div class="d-flex justify-content-${esUser ? 'end' : 'start'}">
            <div class="p-2 rounded" style="max-width:75%; background:${esUser ? '#cfe2ff' : '#f0f0f0'};">
                ${texto}
            </div>
        </div>`;
    contenedor.scrollTop = contenedor.scrollHeight;
}
async function mostrarHistorial(){
    let solicitud = await apiFetch("/chats/usuarios/me");
    let respuesta=await solicitud.json()
    console.log(respuesta)
    respuesta.forEach(mensaje => {
        agregarMensaje(mensaje.contenido,mensaje.de)
    });
}
async function cargarPagina(){
    await mostrarHistorial()
    setupNavbar()
    conectarWebSocket()
}

window.addEventListener("load", cargarPagina);