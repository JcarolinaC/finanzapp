
document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById("registroForm");
    const textarea = document.getElementById("texto");

    if (!form || !textarea) return;

    // Crear área para mostrar la interpretación
    const resultado = document.createElement("div");
    resultado.id = "resultadoInterpretacion";
    resultado.style.marginTop = "20px";
    form.appendChild(resultado);

    let movimientoPendiente = null;

    // Formatear moneda colombiana
    const formatoMoneda = (valor) => {
        return new Intl.NumberFormat("es-CO", {
            style: "currency",
            currency: "COP",
            maximumFractionDigits: 0
        }).format(valor);
    };

    // 1. Enviar texto a Python para interpretarlo
    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const texto = textarea.value.trim();

        if (!texto) {
            alert("Escribe una descripción del movimiento.");
            return;
        }

        resultado.innerHTML = "<p>Interpretando movimiento...</p>";

        try {
            const response = await fetch("/api/interpretar", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ texto })
            });

            const datos = await response.json();

            if (!response.ok) {
                throw new Error(datos.error || "No se pudo interpretar.");
            }

            movimientoPendiente = datos;

            // Verificar que Python haya reconocido tipo y monto
            if (!datos.tipo || !datos.monto || datos.monto <= 0) {
                resultado.innerHTML = `
                    <p>No fue posible identificar correctamente el movimiento.</p>
                    <p>Verifica que incluya una expresión de ingreso o gasto
                    y un monto.</p>
                `;
                movimientoPendiente = null;
                return;
            }

            // Mostrar interpretación para confirmar
            resultado.innerHTML = `
                <div class="registro-msg">
                    <h4>Movimiento interpretado</h4>

                    <p><strong>Descripción:</strong>
                    ${datos.texto_original}</p>

                    <p><strong>Tipo:</strong>
                    ${datos.tipo}</p>

                    <p><strong>Monto:</strong>
                    ${formatoMoneda(datos.monto)}</p>

                  <div class="mb-3">
    <label for="categoriaMovimiento">
        <strong>Categoría:</strong>
    </label>

    <input
        type="text"
        id="categoriaMovimiento"
        class="form-control"
        value="${datos.categoria || ""}"
        placeholder="Ej: Salario, Alimentación, Transporte"
        required
    >
</div>

                    <button type="button" id="confirmarMovimiento">
                        Confirmar y guardar
                    </button>

                    <button type="button" id="cancelarMovimiento">
                        Cancelar
                    </button>
                </div>
            `;

            document.getElementById("confirmarMovimiento")
                .addEventListener("click", guardarMovimiento);

            document.getElementById("cancelarMovimiento")
                .addEventListener("click", () => {
                    movimientoPendiente = null;
                    resultado.innerHTML = "";
                });

        } catch (error) {
            console.error("Error interpretando movimiento:", error);
            resultado.textContent = error.message;
        }
    });

    // 2. Guardar movimiento en Node.js
    async function guardarMovimiento() {

        if (!movimientoPendiente) return;

        const boton = document.getElementById("confirmarMovimiento");
        boton.disabled = true;
        boton.textContent = "Guardando...";

        try {
            const categoria = document
                .getElementById("categoriaMovimiento")
                .value.trim();

            if (!categoria) {
                alert("Debes ingresar una categoría.");
                boton.disabled = false;
                boton.textContent = "Confirmar y guardar";
                return;
            }

            const respuesta = await window.api.crearTransaccion({
                tipo: movimientoPendiente.tipo,
                categoria: categoria,
                monto: movimientoPendiente.monto,
                descripcion: movimientoPendiente.texto_original,
                fecha: new Date().toISOString()
            });

            resultado.innerHTML = `
                <div class="registro-msg">
                    <h4>Movimiento guardado correctamente</h4>
                    <p>${formatoMoneda(respuesta.transaccion.monto)}</p>
                    <p>El movimiento ya está asociado a tu usuario.</p>
                </div>
            `;

            textarea.value = "";
            movimientoPendiente = null;

        } catch (error) {
            console.error("Error guardando movimiento:", error);

            resultado.innerHTML = `
                <p>Error al guardar: ${error.message}</p>
                <button type="button" id="reintentarGuardado">
                    Reintentar
                </button>
            `;

            document.getElementById("reintentarGuardado")
                .addEventListener("click", guardarMovimiento);
        }
    }

});
