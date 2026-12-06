from flask import Flask, render_template, request, redirect, url_for, session
import json
import os
import re
from pymongo import MongoClient

app = Flask(__name__)
app.secret_key = "finanzapp_secret_key"

# =========================
# MONGO DB
# =========================
client = MongoClient("mongodb://localhost:27017/")
db = client["finanzapp"]

usuarios_db = db["usuarios"]  # colección clara

# =========================
# JSON FILES
# =========================
RUTA_PALABRAS = "data/palabras.json"
RUTA_TRANSACCIONES = "data/transacciones.json"


# =========================
# UTILIDADES JSON
# =========================
def cargar_json(ruta, default):
    if not os.path.exists(ruta):
        return default
    with open(ruta, "r", encoding="utf-8") as f:
        return json.load(f)


def guardar_json(ruta, data):
    with open(ruta, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=4, ensure_ascii=False)


# =========================
# HOME
# =========================
@app.route("/")
def home():
    return render_template("index.html")


# =========================
# LOGIN (MONGO REAL)
# =========================
@app.route("/login", methods=["POST"])
def login():
    email = request.form.get("email")
    password = request.form.get("password")

    user = usuarios_db.find_one({"email": email, "password": password})

    if user:
        session["user"] = email
        return redirect(url_for("dashboard"))

    return render_template("index.html", error="Credenciales incorrectas")


# =========================
# LOGOUT
# =========================
@app.route("/logout")
def logout():
    session.pop("user", None)
    return redirect(url_for("home"))


# =========================
# DASHBOARD (PROTEGIDO)
# =========================
@app.route("/dashboard")
def dashboard():
    if "user" not in session:
        return redirect(url_for("home"))

    return render_template("dashboard.html", user=session["user"])


# =========================
# CREAR USUARIO (MONGO)
# =========================
@app.route("/crearusuario", methods=["GET", "POST"])
def crearusuario():
    if request.method == "POST":
        nombre = request.form["nombre"]
        email = request.form["email"]
        password = request.form["password"]

        if usuarios_db.find_one({"email": email}):
            return render_template("crearusuario.html", error="❌ El correo ya está registrado")

        usuarios_db.insert_one({
            "nombre": nombre,
            "email": email,
            "password": password
        })

        return render_template("crearusuario.html", success="✔ Usuario creado correctamente")

    return render_template("crearusuario.html")


# =========================
# REGISTROS (JSON + NLP)
# =========================
@app.route("/registros", methods=["POST", "GET"])
def registros():

    texto = request.form.get("texto", "").lower()

    print("🔥 TEXTO RECIBIDO:", texto)

    categoria = None
    montos_detectados = []

    # detectar montos
    import re
    patron = r"\$?\d+"
    montos = re.findall(patron, texto)

    for m in montos:
        limpio = m.replace("$", "")
        if limpio.isdigit():
            montos_detectados.append(int(limpio))

    # detectar categoría (MUY SIMPLE)
    if "compre" in texto or "gaste" in texto:
        categoria = "gasto"
    elif "recibi" in texto or "vend" in texto:
        categoria = "ingreso"

    print("📌 categoria:", categoria)
    print("💰 montos:", montos_detectados)

    # 🔥 GUARDA EN MONGO SIN CONDICIÓN (PRUEBA)
    if montos_detectados:
        db.transacciones.insert_one({
            "email": session.get("user", "anon"),
            "tipo": categoria or "desconocido",
            "monto": montos_detectados[0],
            "texto": texto
        })

        print("✅ GUARDADO EN MONGO")

    return render_template("registros.html", mensaje="OK")
# =========================
# REPORTES
# =========================
@app.route("/reportes")
def reportes():
    if "user" not in session:
        return redirect(url_for("home"))

    email = session["user"]

    movimientos = list(db.transacciones.find({"email": email}))

    ingresos = sum(m["monto"] for m in movimientos if m["tipo"] == "ingreso")
    gastos = sum(m["monto"] for m in movimientos if m["tipo"] == "gasto")

    balance = ingresos - gastos

    graf_data = {
        "labels": ["Ingresos", "Gastos"],
        "values": [ingresos, gastos]
    }

    reporte = {
        "ingresos": ingresos,
        "gastos": gastos,
        "balance": balance,
        "analisis": "OK"
    }

    return render_template("reportes.html",
    reporte=reporte,
    graf_data=graf_data)

@app.route("/demo")
def demo():
    return render_template("demo.html")

# =========================
# MAIN
# =========================
if __name__ == "__main__":
    app.run(debug=True)