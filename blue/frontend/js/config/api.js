function getToken(){
    return localStorage.getItem("access_token")
}

async function apiFetch(endpoint,options={}){
    const token = getToken()

    const headers={
        ...(!(options.body instanceof FormData) && { "Content-Type": "application/json" }),
        ...(token && { "Authorization": `Bearer ${token}` }),  
        ...options.headers
    }
    let respuesta = await fetch(`${BASE_URL}${endpoint}`,{...options,headers})
    if(respuesta.status==401){//token expiro, y tenemos que actualizar
        const refreshed=await refreshToken();
        if(refreshed){
            headers["Authorization"]=`Bearer ${getToken()}`;
            respuesta = await fetch(`${BASE_URL}${endpoint}`,{...options,headers})
        }
        else{
            window.location.href="/login.html"
            return
        }
    }   
    return respuesta;
}
async function refreshToken(){
    const refresh=localStorage.getItem("refresh_token");
    if(!refresh)return false
    try{
        const respuesta=await fetch(`${BASE_URL}/auth/refresh`,{
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ refresh_token: refresh })
        });
        if(respuesta.ok){
            const data = await respuesta.json();
            localStorage.setItem("access_token",data.access_token)
            return true
        }
        return false
    }catch(e){
        return false
    }
}
function isLoggedIn() {
    return getToken() != null;//No hay problema si el usuario de manera maliciosa reemplaza el token con datos falsos ya que en cada peticion se verifica
}
function getUserData(){
    const token=getToken()
    if(!token){
        return null;
    }
    const payload = JSON.parse(atob(token.split(".")[1]));
    return payload
}
function isAdmin(){
    const user = getUserData();
    return user && user.rol === "admin";
}