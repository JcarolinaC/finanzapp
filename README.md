# 💰 FinanzApp

Aplicación web para la gestión financiera personal con análisis automático, reportes gráficos y procesamiento de lenguaje natural (PLN).

---

## 🚀 Características principales

### ✔ Gestión financiera

- Registro de ingresos y gastos
- Categorización automática
- Balance general
- Reportes por rango de fechas

### ✔ Gráficos profesionales

- Gráfica de barras (Ingresos vs Gastos)
- Gráfica de pastel (Distribución por categorías)
- Gráfica de balance económico

### ✔ Procesamiento de Lenguaje Natural (PLN)

- Detección inteligente de palabras clave (“gasté”, “ingresé”, “compré”, etc.)
- Interpretación de transacciones escritas en lenguaje humano
- Análisis automático de sentimiento financiero
- Recomendaciones personalizadas según balance

### ✔ Modo invitado

Permite usar FinanzApp sin registrarse.

---

## 🛠️ Tecnologías utilizadas

- **Python 3**
- **Flask (Backend)**
- **HTML5 / CSS3 / JS**
- **Bootstrap 5**
- **Chart.js (gráficas)**
- **NLTK / spaCy (PLN, si aplica)**
- **SQLite o JSON (almacenamiento local)**

---

## 📂 Estructura del proyecto

finanzapp/
│ app.py
│ requirements.txt
│ README.md
│
├── static/
│ ├── style.css
│ ├── script.js
│ └── logo.png
│
└── templates/
├── index.html
├── login.html
├── dashboard.html
└── reportes.html
└──confirmar_palabra.html
└── registros.html
|
└──venv
└──include
└──lib
└──scripts

## ▶️ Cómo ejecutar el proyecto

### 1️⃣ Crear entorno virtual

```sh
python -m venv venv

Activar entorno

```sh
venv\Scripts\activate
```

Instalar dependencias

```sh
pip install -r requirements.txt
```

Ejecutar el servidor

```sh
python app.py
```

Luego ir a:

```sh
👉 http://127.0.0.1:5000
```

```sh
Modo Invitado
Puedes acceder sin cuenta mediante:
```

```sh
http://127.0.0.1:5000/dashboard
```

📊 Reportes financieros

El botón "Ver reportes" muestra:

Total de ingresos
Total de gastos
Balance económico
Análisis automático
Gráficas profesionales
Distribución por categorías

🧠 PLN aplicado

La aplicación es capaz de interpretar frases como:

“Ayer gasté 20 mil en transporte”
“Ingresé $900.000 por un trabajo”

Detecta:

Monto
Acción (gasto/ingreso)
Categoría
Fecha aproximada

🎉 Autor

 Proyecto universitario FinanzApp (2025)

 Ismael Carvajal ID Banner 100146869 Ingienieria de Datos
 Carolina Ceballos ID Banner 100210074 Ingenieria de Software