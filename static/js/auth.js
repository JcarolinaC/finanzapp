
document.addEventListener("DOMContentLoaded", () => {

    // ======================================
    // MENSAJES PARA LOS FORMULARIOS
    // ======================================

    function mostrarMensaje(formulario, mensaje, tipo = "error") {
        let contenedor = formulario.querySelector(".auth-message");

        if (!contenedor) {
            contenedor = document.createElement("div");
            contenedor.className = "auth-message";
            formulario.prepend(contenedor);
        }

        contenedor.textContent = mensaje;
        contenedor.style.padding = "10px";
        contenedor.style.marginBottom = "12px";
        contenedor.style.borderRadius = "6px";
        contenedor.style.background =
            tipo === "success" ? "#d1e7dd" : "#f8d7da";
        contenedor.style.color =
            tipo === "success" ? "#0f5132" : "#842029";
    }

    // ======================================
    // INICIO DE SESIÓN
    // ======================================

    const formularioLogin = document.querySelector(
        'form[action="/login"]'
    );

    if (formularioLogin) {
        formularioLogin.addEventListener("submit", async (event) => {
            event.preventDefault();

            const email = formularioLogin.querySelector(
                '[name="email"]'
            )?.value.trim();

            const password = formularioLogin.querySelector(
                '[name="password"]'
            )?.value;

            if (!email || !password) {
                mostrarMensaje(
                    formularioLogin,
                    "Ingresa tu correo y contraseña."
                );
                return;
            }

            const boton = formularioLogin.querySelector(
                'button[type="submit"]'
            );

            if (boton) boton.disabled = true;

            try {
                const resultado = await window.api.loginUser(
                    email,
                    password
                );

                mostrarMensaje(
                    formularioLogin,
                    resultado.mensaje || "Inicio de sesión exitoso.",
                    "success"
                );

                setTimeout(() => {
                    window.location.href = "/dashboard";
                }, 1000);

                // La sesión JWT queda guardada en sessionStorage.
                // La navegación al dashboard se conectará en el siguiente paso.

            } catch (error) {
                mostrarMensaje(
                    formularioLogin,
                    error.message || "No fue posible iniciar sesión."
                );
            } finally {
                if (boton) boton.disabled = false;
            }
        });
    }

    // ======================================
    // REGISTRO DE USUARIOS
    // ======================================

    const formularioRegistro = document.querySelector(
        'form[action="/crearusuario"]'
    );

    if (formularioRegistro) {
        formularioRegistro.addEventListener("submit", async (event) => {
            event.preventDefault();

            const nombre = formularioRegistro.querySelector(
                '[name="nombre"]'
            )?.value.trim();

            const email = formularioRegistro.querySelector(
                '[name="email"]'
            )?.value.trim();

            const password = formularioRegistro.querySelector(
                '[name="password"]'
            )?.value;

            const confirmar = formularioRegistro.querySelector(
                '[name="confirmar"]'
            )?.value;

            if (!nombre || !email || !password || !confirmar) {
                mostrarMensaje(
                    formularioRegistro,
                    "Completa todos los campos."
                );
                return;
            }

            if (password.length < 8) {
                mostrarMensaje(
                    formularioRegistro,
                    "La contraseña debe tener al menos 8 caracteres."
                );
                return;
            }

            if (password !== confirmar) {
                mostrarMensaje(
                    formularioRegistro,
                    "Las contraseñas no coinciden."
                );
                return;
            }

            const boton = formularioRegistro.querySelector(
                'button[type="submit"]'
            );

            if (boton) boton.disabled = true;

            try {
                const resultado = await window.api.registrarUsuario(
                    nombre,
                    email,
                    password
                );

                mostrarMensaje(
                    formularioRegistro,
                    resultado.mensaje + ". Redirigiendo al inicio de sesión...",
                    "success"
                );

                formularioRegistro.reset();

                setTimeout(() => {
                    window.location.href = "/";
                }, 1500);

            } catch (error) {
                mostrarMensaje(
                    formularioRegistro,
                    error.message || "No fue posible registrar el usuario."
                );
            } finally {
                if (boton) boton.disabled = false;
            }
        });
    }

});
