
document.addEventListener("DOMContentLoaded", async () => {

    // ======================================
    // FORMATO DE MONEDA COLOMBIANA
    // ======================================

    const formatoMoneda = (valor) => {
        return new Intl.NumberFormat("es-CO", {
            style: "currency",
            currency: "COP",
            maximumFractionDigits: 0
        }).format(valor);
    };

    // ======================================
    // MOSTRAR NOMBRE DEL CLIENTE
    // ======================================

    async function cargarNombreUsuario() {
        const elementoNombre = document.getElementById("nombreBienvenida");

        if (!elementoNombre) return;

        try {
            const respuesta = await window.api.obtenerConfiguracion();
            // Aplicar el tema guardado en MongoDB
            if (respuesta.configuracion) {
                const temaGuardado = respuesta.configuracion.tema || "oscuro";

                document.documentElement.setAttribute("data-tema", temaGuardado);
                document.body.setAttribute("data-tema", temaGuardado);
            }

            if (respuesta.usuario && respuesta.usuario.nombre) {
                elementoNombre.textContent = respuesta.usuario.nombre;
            } else {
                elementoNombre.textContent = "Usuario";
            }

        } catch (error) {
            console.error("Error al consultar el nombre del usuario:", error);
            elementoNombre.textContent = "Usuario";
        }
    }

    // ======================================
    // CONSULTAR BALANCE
    // ======================================

    async function cargarBalance() {

        const elementoIngresos = document.getElementById("totalIngresos");
        const elementoGastos = document.getElementById("totalGastos");
        const elementoBalance = document.getElementById("balanceTotal");

        try {
            const datos = await window.api.obtenerBalance();

            elementoIngresos.textContent = formatoMoneda(datos.ingresos);
            elementoGastos.textContent = formatoMoneda(datos.gastos);
            elementoBalance.textContent = formatoMoneda(datos.balance);

        } catch (error) {
            console.error("Error al cargar el balance:", error);

            elementoIngresos.textContent = "No disponible";
            elementoGastos.textContent = "No disponible";
            elementoBalance.textContent = "No disponible";
        }
    }

    // ======================================
    // CERRAR SESIÓN
    // ======================================

    const botonCerrarSesion = document.getElementById("cerrarSesion");

    if (botonCerrarSesion) {
        botonCerrarSesion.addEventListener("click", (event) => {
            event.preventDefault();

            window.api.cerrarSesion();
            window.location.href = "/";
        });
    }

    // ======================================
    // INICIALIZAR DASHBOARD
    // ======================================

    await cargarNombreUsuario();
    await cargarBalance();

});
