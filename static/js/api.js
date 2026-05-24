// ===============================
// FINANZAPP - API.JS
// Puente FRONT ↔ BACKEND (Flask)
// ===============================

const API_URL = ""; // mismo servidor Flask

// ===============================
// 🔐 LOGIN (opcional AJAX futuro)
// ===============================
async function loginUser(email, password) {
    try {
        const response = await fetch(`${API_URL}/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
                "X-Requested-With": "XMLHttpRequest"
            },
            body: new URLSearchParams({
                email,
                password
            })
        });

        return response;
    } catch (error) {
        console.error("Error en login:", error);
    }
}

// ===============================
// 🧠 REGISTROS (NLP)
// ===============================
async function enviarRegistro(texto) {
    try {
        const response = await fetch(`${API_URL}/registros`, {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
                "X-Requested-With": "XMLHttpRequest"
            },
            body: new URLSearchParams({
                texto: texto
            })
        });

        const data = await response.json();
        return data;

    } catch (error) {
        console.error("Error en registros:", error);
        return {
            mensaje: "Error de conexión con el servidor",
            resultado: [],
            categoria: null
        };
    }
}

// ===============================
// 📊 REPORTES (futuro AJAX)
// ===============================
async function obtenerReporte(inicio, fin) {
    try {
        const response = await fetch(`${API_URL}/reportes`, {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
                "X-Requested-With": "XMLHttpRequest"
            },
            body: new URLSearchParams({
                inicio,
                fin
            })
        });

        const data = await response.json();
        return data;

    } catch (error) {
        console.error("Error en reportes:", error);
    }
}

// ===============================
// 📈 DASHBOARD (KPIs futuros)
// ===============================
async function obtenerDashboard() {
    try {
        const response = await fetch(`${API_URL}/dashboard-data`, {
            method: "GET",
            headers: {
                "X-Requested-With": "XMLHttpRequest"
            }
        });

        const data = await response.json();
        return data;

    } catch (error) {
        console.error("Error dashboard:", error);
    }
}

// ===============================
// 🔒 EXPORT GLOBAL (IMPORTANTE)
// ===============================
window.api = {
    loginUser,
    enviarRegistro,
    obtenerReporte,
    obtenerDashboard
};