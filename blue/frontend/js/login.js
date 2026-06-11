if (localStorage.getItem("access_token")) {
    const token = localStorage.getItem("access_token");
    const payload = JSON.parse(atob(token.split(".")[1]));
    if (payload.rol === "admin") {
        window.location.href = "admin/index.html";
    } else {
        window.location.href = "index.html";
    }
}
function showTab(tab) {
    document.getElementById("form-login").classList.toggle("d-none", tab !== "login");
    document.getElementById("form-register").classList.toggle("d-none", tab !== "register");
    document.getElementById("tab-login").classList.toggle("active", tab === "login");
    document.getElementById("tab-register").classList.toggle("active", tab === "register");
    ocultarAlertas();
}
function mostrarError(msg) {
    const alerta = document.getElementById("alerta");
    alerta.textContent = msg;
    alerta.classList.remove("d-none");
}

function mostrarOk(msg) {
    const alerta = document.getElementById("alertaOk");
    alerta.textContent = msg;
    alerta.classList.remove("d-none");
}

function ocultarAlertas() {
    document.getElementById("alerta").classList.add("d-none");
    document.getElementById("alertaOk").classList.add("d-none");
}

async function handleLogin() {
    const username = document.getElementById("login-username").value.trim();
    const password = document.getElementById("login-password").value.trim();

    if (!username || !password) {
        mostrarError("Por favor llena todos los campos.");
        return;
    }
    try {
        const datos = await login(username, password);
        const payload = JSON.parse(atob(datos.access_token.split(".")[1]));        
        if (payload.rol === "admin") {
            window.location.href = "./admin/index.html";
        } else {
            window.location.href = "./index.html";
        }
    } catch (e) {
        mostrarError(e.message);
    }
}
async function handleRegistro() {
    const username = document.getElementById("reg-username").value.trim();
    const password = document.getElementById("reg-password").value.trim();
    const password2 = document.getElementById("reg-password2").value.trim();

    if (!username || !password || !password2) {
        mostrarError("Por favor llena todos los campos.");
        return;
    }
    if (password !== password2) {
        mostrarError("Las contraseñas no coinciden.");
        return;
    }
    if (password.length < 8) {
        mostrarError("La contraseña debe tener al menos 8 caracteres.");
        return;
    }
    try {
        await registrar(username, password);
        mostrarOk("¡Cuenta creada! Ahora inicia sesión.");
        showTab("login");
    } catch (e) {
        mostrarError(e.message);
    }
}