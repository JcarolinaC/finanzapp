
// ======================================
// FINANZAPP - API.JS
// Comunicación FRONTEND ↔ BACKEND
// ======================================

const API_BACKEND_URL = "http://localhost:3000/api";

// ======================================
// FUNCIÓN GENERAL PARA CONSUMIR LA API
// ======================================

async function solicitarAPI(endpoint, opciones = {}) {
    const token = sessionStorage.getItem("token");

    const headers = {
        "Content-Type": "application/json",
        ...opciones.headers
    };

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(
        `${API_BACKEND_URL}${endpoint}`,
        {
            ...opciones,
            headers
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.error || "Error al comunicarse con el servidor"
        );
    }

    return data;
}

// ======================================
// AUTENTICACIÓN
// ======================================

async function loginUser(email, password) {
    const data = await solicitarAPI("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password })
    });

    sessionStorage.setItem("token", data.token);
    sessionStorage.setItem("usuario", JSON.stringify(data.usuario));

    return data;
}

async function registrarUsuario(nombre, email, password) {
    return await solicitarAPI("/auth/registro", {
        method: "POST",
        body: JSON.stringify({ nombre, email, password })
    });
}

function cerrarSesion() {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("usuario");
}

function obtenerUsuarioActual() {
    const usuario = sessionStorage.getItem("usuario");
    return usuario ? JSON.parse(usuario) : null;
}

// ======================================
// TRANSACCIONES
// ======================================

async function crearTransaccion(datos) {
    return await solicitarAPI("/transacciones", {
        method: "POST",
        body: JSON.stringify(datos)
    });
}

async function obtenerTransacciones() {
    return await solicitarAPI("/transacciones", {
        method: "GET"
    });
}

async function obtenerTransaccion(id) {
    return await solicitarAPI(`/transacciones/${id}`, {
        method: "GET"
    });
}

async function actualizarTransaccion(id, datos) {
    return await solicitarAPI(`/transacciones/${id}`, {
        method: "PUT",
        body: JSON.stringify(datos)
    });
}

async function eliminarTransaccion(id) {
    return await solicitarAPI(`/transacciones/${id}`, {
        method: "DELETE"
    });
}

async function obtenerBalance() {
    return await solicitarAPI("/transacciones/balance", {
        method: "GET"
    });
}

// ======================================
// CONFIGURACIÓN
// ======================================

async function obtenerConfiguracion() {
    return await solicitarAPI("/configuracion", {
        method: "GET"
    });
}

async function guardarConfiguracion(datos) {
    return await solicitarAPI("/configuracion", {
        method: "PUT",
        body: JSON.stringify(datos)
    });
}

// ======================================
// API GLOBAL
// ======================================

window.api = {
    loginUser,
    registrarUsuario,
    cerrarSesion,
    obtenerUsuarioActual,

    crearTransaccion,
    obtenerTransacciones,
    obtenerTransaccion,
    actualizarTransaccion,
    eliminarTransaccion,
    obtenerBalance,

    obtenerConfiguracion,
    guardarConfiguracion
};
