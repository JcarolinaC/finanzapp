
from flask import Flask, render_template, request, redirect, url_for, session, jsonify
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

usuarios_db = db["usuarios"]

# =========================
# JSON FILES
# =========================
RUTA_PALABRAS = "data/palabras.json"
RUTA_TRANSACCIONES = "data/transacciones.json"
RUTA_CATEGORIAS = "data/categorias.json"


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
# LOGIN (MONGO)
# =========================
@app.route("/login", methods=["POST"])
def login():
    email = request.form.get("email")
    password = request.form.get("password")

    user = usuarios_db.find_one({
        "email": email,
        "password": password
    })

    if user:
        session["user"] = email
        return redirect(url_for("dashboard"))

    return render_template(
        "index.html",
        error="Credenciales incorrectas"
    )


# =========================
# LOGOUT
# =========================
@app.route("/logout")
def logout():
    session.pop("user", None)
    return redirect(url_for("home"))


# =========================
# DASHBOARD
# =========================
@app.route("/dashboard")
def dashboard():
    return render_template(
        "dashboard.html",
        user=session.get("user", "Usuario")
    )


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
            return render_template(
                "crearusuario.html",
                error="❌ El correo ya está registrado"
            )

        usuarios_db.insert_one({
            "nombre": nombre,
            "email": email,
            "password": password
        })

        return render_template(
            "crearusuario.html",
            success="✔ Usuario creado correctamente"
        )

    return render_template("crearusuario.html")


# =========================
# INTERPRETACIÓN DE MOVIMIENTOS (PLN)
# =========================
@app.route("/api/interpretar", methods=["POST"])
def interpretar():

    try:

        # 1. Recibir texto del frontend
        datos = request.get_json(silent=True) or {}
        texto_original = datos.get("texto", "").strip()

        if not texto_original:
            return jsonify({
                "error": "Debes escribir una descripción del movimiento."
            }), 400

        # 2. Normalizar texto
        texto = texto_original.lower()

        # 3. Cargar palabras clave
        palabras = cargar_json(RUTA_PALABRAS, {
            "ingreso": [],
            "gasto": []
        })

        # 4. Identificar tipo de movimiento
        coincidencias_ingreso = [
            palabra for palabra in palabras.get("ingreso", [])
            if re.search(
                r"(?<!\w)" + re.escape(palabra.lower()) + r"(?!\w)",
                texto
            )
        ]

        coincidencias_gasto = [
            palabra for palabra in palabras.get("gasto", [])
            if re.search(
                r"(?<!\w)" + re.escape(palabra.lower()) + r"(?!\w)",
                texto
            )
        ]

        tipo = None

        if coincidencias_ingreso and not coincidencias_gasto:
            tipo = "ingreso"

        elif coincidencias_gasto and not coincidencias_ingreso:
            tipo = "gasto"

        # 5. Identificar categoría
        categorias = cargar_json(RUTA_CATEGORIAS, {})
        categoria_detectada = None

        if tipo:

            diccionario_tipo = categorias.get(tipo, {})

            for nombre_categoria, palabras_clave in diccionario_tipo.items():

                for palabra in palabras_clave:

                    patron_categoria = (
                        r"(?<!\w)" +
                        re.escape(palabra.lower()) +
                        r"(?!\w)"
                    )

                    if re.search(patron_categoria, texto):
                        categoria_detectada = nombre_categoria
                        break

                if categoria_detectada:
                    break

        # 6. Detectar montos
        patron_monto = r"\$?\s*\d+(?:[.,]\d{3})*(?:[.,]\d{1,2})?"
        coincidencias_montos = re.findall(patron_monto, texto)

        monto = None

        if coincidencias_montos:

            valor = coincidencias_montos[0]
            valor = valor.replace("$", "").replace(" ", "")

            if "," in valor and "." in valor:

                if valor.rfind(",") > valor.rfind("."):
                    valor = valor.replace(".", "").replace(",", ".")
                else:
                    valor = valor.replace(",", "")

            elif "," in valor or "." in valor:

                separador = "," if "," in valor else "."
                partes = valor.split(separador)

                if len(partes[-1]) == 3:
                    valor = valor.replace(separador, "")
                else:
                    valor = valor.replace(separador, ".")

            monto = float(valor)

        # 7. Devolver interpretación sin guardar
        return jsonify({
            "texto_original": texto_original,
            "tipo": tipo,
            "monto": monto,
            "categoria": categoria_detectada,
            "requiere_confirmacion": True,
            "coincidencias": {
                "ingreso": coincidencias_ingreso,
                "gasto": coincidencias_gasto
            }
        }), 200

    except Exception as error:

        print("Error al interpretar movimiento:", str(error))

        return jsonify({
            "error": "No fue posible interpretar el movimiento."
        }), 500


# =========================
# REGISTROS (RUTA LEGACY)
# =========================
@app.route("/registros", methods=["POST", "GET"])
def registros():

    texto = request.form.get("texto", "").lower()

    print("🔥 TEXTO RECIBIDO:", texto)

    categoria = None
    montos_detectados = []

    # Detectar montos
    patron = r"\$?\d+"
    montos = re.findall(patron, texto)

    for m in montos:

        limpio = m.replace("$", "")

        if limpio.isdigit():
            montos_detectados.append(int(limpio))

    # Detectar tipo de movimiento
    if "compre" in texto or "gaste" in texto:
        categoria = "gasto"

    elif "recibi" in texto or "vend" in texto:
        categoria = "ingreso"

    print("📌 categoria:", categoria)
    print("💰 montos:", montos_detectados)

    # Guardado antiguo en MongoDB.
    # Se conserva para no eliminar la funcionalidad anterior.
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

    # Flask solamente carga la página.
    # reportes.js consulta los movimientos mediante Node.js
    # y utiliza el token JWT guardado en sessionStorage.

    return render_template("reportes.html")


# =========================
# CONFIGURACIÓN
# =========================
@app.route("/configuracion")
def configuracion():
    return render_template("configuracion.html")
# =========================
# DEMO
# =========================
@app.route("/demo")
def demo():
    return render_template("demo.html")


# =========================
# MAIN
# =========================
if __name__ == "__main__":
    app.run(debug=True)
