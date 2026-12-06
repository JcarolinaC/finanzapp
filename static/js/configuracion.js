
document.addEventListener("DOMContentLoaded", async () => {

    const nombreUsuario = document.getElementById("nombreUsuario");
    const correoUsuario = document.getElementById("correoUsuario");

    const moneda = document.getElementById("moneda");
    const presupuestoMensual = document.getElementById("presupuestoMensual");
    const metaAhorro = document.getElementById("metaAhorro");

    const tema = document.getElementById("tema");

    const alertasPresupuesto = document.getElementById("alertasPresupuesto");
    const resumenFinanciero = document.getElementById("resumenFinanciero");

    const botonGuardar = document.getElementById("guardarConfiguracion");
    const mensaje = document.getElementById("mensajeConfiguracion");

    // =====================================
    // MOSTRAR MENSAJES
    // =====================================
    function mostrarMensaje(texto, tipo) {
        mensaje.textContent = texto;
        mensaje.className = `mt-3 text-${tipo}`;
    }

    // =====================================
    // CARGAR CONFIGURACIÓN
    // =====================================
    async function cargarConfiguracion() {
        try {
            const token = sessionStorage.getItem("token");

            if (!token) {
                mostrarMensaje(
                    "Debes iniciar sesión para consultar tu configuración.",
                    "danger"
                );
                return;
            }

            const respuesta = await window.api.obtenerConfiguracion();

            // Datos del usuario
            if (respuesta.usuario) {
                nombreUsuario.value = respuesta.usuario.nombre || "";
                correoUsuario.value = respuesta.usuario.email || "";
            }

            // Preferencias guardadas
            const config = respuesta.configuracion;

            if (config) {
                moneda.value = config.moneda || "COP";

                presupuestoMensual.value =
                    config.presupuestoMensual ?? 0;

                metaAhorro.value =
                    config.metaAhorro ?? 0;

                tema.value = config.tema || "oscuro";
                aplicarTema(tema.value);

                alertasPresupuesto.checked =
                    config.alertasPresupuesto ?? false;

                resumenFinanciero.checked =
                    config.resumenFinanciero ?? false;
            }

        } catch (error) {
            console.error("Error al cargar configuración:", error);

            mostrarMensaje(
                error.message || "No fue posible cargar la configuración.",
                "danger"
            );
        }
    }

    // =====================================
    // GUARDAR CONFIGURACIÓN
    // =====================================
    async function guardar() {
        try {
            botonGuardar.disabled = true;
            botonGuardar.textContent = "Guardando...";

            const presupuesto = Number(presupuestoMensual.value || 0);
            const ahorro = Number(metaAhorro.value || 0);

            if (
                !Number.isFinite(presupuesto) ||
                !Number.isFinite(ahorro) ||
                presupuesto < 0 ||
                ahorro < 0
            ) {
                mostrarMensaje(
                    "El presupuesto y la meta de ahorro deben ser valores iguales o mayores que cero.",
                    "danger"
                );
                return;
            }

            const datos = {
                nombre: nombreUsuario.value.trim(),
                moneda: moneda.value,
                presupuestoMensual: presupuesto,
                metaAhorro: ahorro,
                tema: tema.value,
                alertasPresupuesto: alertasPresupuesto.checked,
                resumenFinanciero: resumenFinanciero.checked
            };

            const respuesta = await window.api.guardarConfiguracion(datos);

            // Actualizar nombre en la sesión del navegador
            if (respuesta.usuario) {
                nombreUsuario.value = respuesta.usuario.nombre || "";

                const usuarioActual = window.api.obtenerUsuarioActual();

                if (usuarioActual) {
                    usuarioActual.nombre = respuesta.usuario.nombre;
                    usuarioActual.email = respuesta.usuario.email;

                    sessionStorage.setItem(
                        "usuario",
                        JSON.stringify(usuarioActual)
                    );
                }
            }

            mostrarMensaje(
                "¡Configuración guardada correctamente!",
                "success"
            );
            // Redirigir al Dashboard después de guardar
            setTimeout(() => {
                window.location.href = "/dashboard";
            }, 1000);

            // =====================================
            // APLICAR TEMA VISUAL
            // =====================================
            function aplicarTema(valor) {
                document.documentElement.setAttribute("data-tema", valor);
                document.body.setAttribute("data-tema", valor);
            }

        } catch (error) {
            console.error("Error al guardar configuración:", error);

            mostrarMensaje(
                error.message || "No fue posible guardar la configuración.",
                "danger"
            );

        } finally {
            botonGuardar.disabled = false;
            botonGuardar.textContent = "💾 Guardar configuración";
        }
    }

    botonGuardar.addEventListener("click", guardar);
    tema.addEventListener("change", () => {
        aplicarTema(tema.value);
    });

    // Cargar información al entrar a la página
    await cargarConfiguracion();

});
