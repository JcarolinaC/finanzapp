// =========================
// Mostrar / Ocultar contraseña
// =========================

document.addEventListener("DOMContentLoaded", function () {

    const togglePassword = document.getElementById("togglePassword");
    const password = document.getElementById("password");

    if (togglePassword && password) {
        togglePassword.addEventListener("click", () => {
            const tipo = password.getAttribute("type") === "password" ? "text" : "password";
            password.setAttribute("type", tipo);

            // Cambiar icono
            togglePassword.textContent = tipo === "password" ? "👁" : "🙈";
        });
    }

    // =========================
    // Validación del Login Demo
    // =========================
    const loginForm = document.getElementById("loginForm");

    if (loginForm) {
        loginForm.addEventListener("submit", function (e) {
            const email = document.getElementById("email").value;
            const pass = document.getElementById("password").value;

            if (email === "demo@finanzapp.com" && pass === "1234") {
                alert("Login exitoso");
            } else {
                alert("Credenciales incorrectas");
                e.preventDefault();
            }
        });
    }

    // =========================
    // 🔥 BOTÓN MODO DEMO → REDIRECCIÓN REAL
    // =========================
    const demoBtn = document.getElementById("demoBtn");

    if (demoBtn) {
        demoBtn.addEventListener("click", function () {
            window.location.href = "/demo";  // Ruta correcta
        });
    }

});

// =========================
// Continuar como invitado
// =========================
function continuarComoInvitado() {
    alert("Accediendo como invitado...");
}