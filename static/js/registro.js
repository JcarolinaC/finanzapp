document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById("registroForm");
    const textarea = document.getElementById("texto");

    if (!form) return;

    form.addEventListener("submit", async (e) => {
        e.preventDefault(); // ❌ evita GET automático

        const texto = textarea.value.trim();

        if (!texto) return;

        try {
            const response = await fetch("/registros", {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded"
                },
                body: `texto=${encodeURIComponent(texto)}`
            });

            const html = await response.text();

            // 🔥 recarga la vista con respuesta del backend
            document.open();
            document.write(html);
            document.close();

        } catch (error) {
            console.error("Error enviando registro:", error);
        }
    });

});