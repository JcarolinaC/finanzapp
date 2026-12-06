
document.addEventListener("DOMContentLoaded", () => {

    // =========================
    // ELEMENTOS HTML
    // =========================
    const formulario = document.getElementById("formReportes");
    const fechaInicio = document.getElementById("fechaInicio");
    const fechaFin = document.getElementById("fechaFin");
    const botonGenerar = document.getElementById("btnGenerarReporte");
    const mensaje = document.getElementById("mensajeReporte");

    const elementoIngresos = document.getElementById("totalIngresos");
    const elementoGastos = document.getElementById("totalGastos");
    const elementoBalance = document.getElementById("balanceTotal");
    const elementoAnalisis = document.getElementById("analisisFinanciero");

    const canvas = document.getElementById("barChart");

    let grafico = null;
    let graficoCategorias = null;

    // =========================
    // FORMATO DE MONEDA
    // =========================
    const formatoMoneda = (valor) => {
        return new Intl.NumberFormat("es-CO", {
            style: "currency",
            currency: "COP",
            maximumFractionDigits: 0
        }).format(valor);
    };

    // =========================
    // FECHAS INICIALES
    // =========================
    const hoy = new Date();
    const primerDiaMes = new Date(
        hoy.getFullYear(),
        hoy.getMonth(),
        1
    );

    const convertirFechaLocal = (fecha) => {
        const anio = fecha.getFullYear();
        const mes = String(fecha.getMonth() + 1).padStart(2, "0");
        const dia = String(fecha.getDate()).padStart(2, "0");

        return `${anio}-${mes}-${dia}`;
    };

    fechaInicio.value = convertirFechaLocal(primerDiaMes);
    fechaFin.value = convertirFechaLocal(hoy);

    // =========================
    // CONVERTIR FECHA DE MONGODB
    // =========================
    function obtenerFechaLocal(fecha) {

        const fechaMovimiento = new Date(fecha);

        if (Number.isNaN(fechaMovimiento.getTime())) {
            return null;
        }

        return convertirFechaLocal(fechaMovimiento);
    }

    // =========================
    // ACTUALIZAR RESUMEN
    // =========================
    function actualizarResumen(ingresos, gastos) {

        const balance = ingresos - gastos;

        elementoIngresos.textContent = formatoMoneda(ingresos);
        elementoGastos.textContent = formatoMoneda(gastos);
        elementoBalance.textContent = formatoMoneda(balance);

        return balance;
    }

    // =========================
    // ANÁLISIS INTELIGENTE
    // =========================
    function generarAnalisis(movimientos, ingresos, gastos, balance) {

        if (movimientos.length === 0) {
            return "No hay movimientos registrados durante el periodo seleccionado.";
        }

        const resultados = [];

        // 1. ANÁLISIS DEL BALANCE
        if (balance > 0) {

            resultados.push(
                `Tus ingresos superan tus gastos en ${formatoMoneda(balance)}.`
            );

        } else if (balance < 0) {

            resultados.push(
                `Tus gastos superan tus ingresos en ${formatoMoneda(Math.abs(balance))}.`
            );

        } else {

            resultados.push(
                "Tus ingresos y gastos están equilibrados durante este periodo."
            );
        }

        // 2. ANÁLISIS DEL PORCENTAJE DE GASTOS
        if (ingresos > 0) {

            const porcentajeGastos = (gastos / ingresos) * 100;

            resultados.push(
                `Tus gastos representan el ${porcentajeGastos.toFixed(1)}% de tus ingresos.`
            );

            if (porcentajeGastos > 100) {

                resultados.push(
                    "Estás gastando más dinero del que recibes. Es importante revisar tus gastos."
                );

            } else if (porcentajeGastos >= 80) {

                resultados.push(
                    "Tus gastos están utilizando una proporción alta de tus ingresos. Procura reservar una parte para el ahorro."
                );

            } else {

                resultados.push(
                    "Tus gastos se mantienen por debajo del 80% de tus ingresos."
                );
            }

        } else if (gastos > 0) {

            resultados.push(
                "No registras ingresos en este periodo, pero sí tienes gastos. Revisa el origen de los recursos utilizados."
            );
        }

        // 3. IDENTIFICAR CATEGORÍA CON MAYOR GASTO
        const gastosPorCategoria = {};

        movimientos
            .filter(movimiento => movimiento.tipo === "gasto")
            .forEach(movimiento => {

                const categoria = (
                    movimiento.categoria || "Sin clasificar"
                ).trim();

                const clave = categoria.toLowerCase();

                if (!gastosPorCategoria[clave]) {

                    gastosPorCategoria[clave] = {
                        nombre: categoria,
                        total: 0
                    };
                }

                gastosPorCategoria[clave].total += Number(movimiento.monto);
            });

        const categoriasOrdenadas = Object.values(gastosPorCategoria)
            .sort((a, b) => b.total - a.total);

        if (categoriasOrdenadas.length > 0) {

            const principal = categoriasOrdenadas[0];

            resultados.push(
                `Tu categoría con mayor gasto es "${principal.nombre}", con ${formatoMoneda(principal.total)}.`
            );
        }

        // 4. RECOMENDACIÓN FINAL
        if (balance < 0) {

            resultados.push(
                "Recomendación: identifica los gastos que puedes reducir y establece un presupuesto."
            );

        } else if (ingresos > 0 && gastos / ingresos >= 0.8) {

            resultados.push(
                "Recomendación: revisa tus gastos y busca oportunidades para fortalecer tu ahorro."
            );

        } else if (balance > 0) {

            resultados.push(
                "Recomendación: mantén el control de tus movimientos y destina una parte del excedente al ahorro."
            );

        } else {

            resultados.push(
                "Recomendación: continúa registrando tus movimientos para conocer mejor tu comportamiento financiero."
            );
        }

        return resultados.join(" ");
    }


    // =========================
    // GRÁFICA DE INGRESOS Y GASTOS
    // =========================
    function actualizarGrafico(ingresos, gastos) {

        if (grafico) {
            grafico.destroy();
        }

        grafico = new Chart(canvas, {
            type: "bar",

            data: {
                labels: ["Ingresos", "Gastos"],

                datasets: [{
                    label: "Movimientos financieros",
                    data: [ingresos, gastos],

                    backgroundColor: [
                        "rgba(0, 229, 255, 0.5)",
                        "rgba(255, 60, 110, 0.5)"
                    ],

                    borderColor: [
                        "rgba(0, 229, 255, 1)",
                        "rgba(255, 60, 110, 1)"
                    ],

                    borderWidth: 2,
                    borderRadius: 12
                }]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,

                plugins: {
                    legend: {
                        labels: {
                            color: "white"
                        }
                    }
                },

                scales: {
                    y: {
                        beginAtZero: true,

                        ticks: {
                            color: "white",
                            callback: (valor) => formatoMoneda(valor)
                        },

                        grid: {
                            color: "rgba(255,255,255,0.1)"
                        }
                    },

                    x: {
                        ticks: {
                            color: "white"
                        },

                        grid: {
                            display: false
                        }
                    }
                }
            }
        });
    }


    // =========================
    // GRÁFICA DE DONA POR CATEGORÍA
    // =========================
    function actualizarGraficoCategorias(movimientos) {

        const canvasCategorias = document.getElementById("expenseChart");
        const mensajeCategorias = document.getElementById("mensajeCategorias");

        if (graficoCategorias) {
            graficoCategorias.destroy();
        }

        // Obtener solamente los gastos
        const gastos = movimientos.filter(
            movimiento => movimiento.tipo === "gasto"
        );

        // Agrupar gastos por categoría
        const gastosPorCategoria = {};

        gastos.forEach(movimiento => {

            const categoria = (
                movimiento.categoria || "Sin clasificar"
            ).trim();

            const clave = categoria.toLowerCase();

            if (!gastosPorCategoria[clave]) {
                gastosPorCategoria[clave] = {
                    nombre: categoria,
                    total: 0
                };
            }

            gastosPorCategoria[clave].total += Number(movimiento.monto || 0);
        });

        // Ordenar categorías de mayor a menor gasto
        const categoriasOrdenadas = Object.values(gastosPorCategoria)
            .sort((a, b) => b.total - a.total);

        // Si no existen gastos
        if (categoriasOrdenadas.length === 0) {

            canvasCategorias.style.display = "none";

            mensajeCategorias.textContent =
                "No hay gastos registrados en el periodo seleccionado.";

            return;
        }

        canvasCategorias.style.display = "block";
        mensajeCategorias.textContent =
            "Distribución de tus gastos según las categorías registradas.";

        const colores = [
            "#00E5FF",
            "#FF3C6E",
            "#FFC857",
            "#8A63D2",
            "#36C98F",
            "#FF914D",
            "#5B8DEF",
            "#E879F9",
            "#A3A3A3",
            "#B8D66D"
        ];

        graficoCategorias = new Chart(canvasCategorias, {

            type: "doughnut",

            data: {
                labels: categoriasOrdenadas.map(
                    categoria => categoria.nombre
                ),

                datasets: [{
                    data: categoriasOrdenadas.map(
                        categoria => categoria.total
                    ),

                    backgroundColor: categoriasOrdenadas.map(
                        (_, indice) => colores[indice % colores.length]
                    ),

                    borderColor: "#1c1c2e",
                    borderWidth: 3,
                    hoverOffset: 10
                }]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: "65%",

                plugins: {

                    legend: {
                        position: "bottom",

                        labels: {
                            color: "white",
                            padding: 18,
                            usePointStyle: true
                        }
                    },

                    tooltip: {
                        callbacks: {
                            label: function (context) {

                                const total = context.dataset.data.reduce(
                                    (suma, valor) => suma + valor,
                                    0
                                );

                                const valor = context.raw;
                                const porcentaje = total > 0
                                    ? (valor / total * 100).toFixed(1)
                                    : 0;

                                return `${context.label}: ${formatoMoneda(valor)} (${porcentaje}%)`;
                            }
                        }
                    }
                }
            }
        });
    }


    // =========================
    // GENERAR REPORTE
    // =========================
    async function generarReporte() {

        const inicio = fechaInicio.value;
        const fin = fechaFin.value;

        if (!inicio || !fin) {

            mensaje.textContent = "Selecciona ambas fechas.";
            return;
        }

        if (inicio > fin) {

            mensaje.textContent =
                "La fecha inicial no puede ser posterior a la fecha final.";

            return;
        }

        botonGenerar.disabled = true;
        botonGenerar.textContent = "Generando reporte...";

        mensaje.textContent = "Consultando movimientos financieros...";

        try {

            // Obtener movimientos del usuario autenticado
            const transacciones = await window.api.obtenerTransacciones();

            if (!Array.isArray(transacciones)) {

                throw new Error(
                    "La respuesta del servidor no contiene una lista de movimientos."
                );
            }

            // Filtrar por periodo seleccionado
            const movimientosFiltrados = transacciones.filter(movimiento => {

                const fecha = obtenerFechaLocal(movimiento.fecha);

                if (!fecha) {
                    return false;
                }

                return fecha >= inicio && fecha <= fin;
            });

            // Calcular ingresos
            const ingresos = movimientosFiltrados
                .filter(movimiento => movimiento.tipo === "ingreso")
                .reduce(
                    (total, movimiento) =>
                        total + Number(movimiento.monto || 0),
                    0
                );

            // Calcular gastos
            const gastos = movimientosFiltrados
                .filter(movimiento => movimiento.tipo === "gasto")
                .reduce(
                    (total, movimiento) =>
                        total + Number(movimiento.monto || 0),
                    0
                );

            // Actualizar resumen
            const balance = actualizarResumen(ingresos, gastos);

            // Generar análisis inteligente
            const analisis = generarAnalisis(
                movimientosFiltrados,
                ingresos,
                gastos,
                balance
            );

            elementoAnalisis.textContent = analisis;

            // Actualizar gráfica
            actualizarGrafico(ingresos, gastos);

            actualizarGraficoCategorias(movimientosFiltrados);

            // Mensaje de resultado
            mensaje.textContent =
                `Reporte generado correctamente. ${movimientosFiltrados.length} movimiento(s) encontrado(s).`;

        } catch (error) {

            console.error("Error generando reporte:", error);

            mensaje.textContent =
                `No se pudo generar el reporte: ${error.message}`;

            elementoAnalisis.textContent =
                "No fue posible realizar el análisis financiero.";

        } finally {

            botonGenerar.disabled = false;
            botonGenerar.textContent = "⚡ Generar análisis";
        }
    }

    // =========================
    // EVENTO DEL FORMULARIO
    // =========================
    formulario.addEventListener("submit", (event) => {

        event.preventDefault();

        generarReporte();
    });

    // =========================
    // CARGA INICIAL
    // =========================
    generarReporte();

});
