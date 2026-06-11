async function login(username,password){
    const formData = new URLSearchParams()
    formData.append("username",username)
    formData.append("password",password)

    const response=await fetch(`${BASE_URL}/auth/login`,{
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: formData
    });

    if(!response.ok){
        const error = await response.json()
        throw new Error(error.detail || "Credenciales inválidas")
    }
    const datos = await response.json()
    localStorage.setItem("access_token", datos.access_token);
    localStorage.setItem("refresh_token", datos.refresh_token);
    return datos;
}

async function registrar(username,password){
    const response=await fetch(`${BASE_URL}/auth/registrar`,{
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
    })

    if(!response.ok){
        const error=await response.json();
        throw new Error(error.detail||"Error al registrarse")
    }
    return await response.json()
}

async function logout() {
    const refresh = localStorage.getItem("refresh_token");
    
    if (refresh) {
        try {
            await fetch(`${BASE_URL}/auth/logout`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ refresh_token: refresh })
            });
        } catch {}
    }
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");

    if (window.location.pathname.includes("/admin/")) {
        window.location.href = "../login.html";
    } else {
        window.location.href = "login.html";
    }
}

function requireLogin() {
    if (!localStorage.getItem("access_token")) {
        if (window.location.pathname.includes("/admin/")) {
            window.location.href = "../login.html";
        } else {
            window.location.href = "login.html";
        }
    }
}

function requireAdmin() {
    requireLogin();
    const token = localStorage.getItem("access_token");
    if (!token) return;

    try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        if (payload.rol !== "admin") {
            if (window.location.pathname.includes("/admin/")) {
                window.location.href = "../index.html";
            } else {
                window.location.href = "index.html";
            }
        }
    } catch {
        logout();
    }
}