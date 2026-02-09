from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import sqlite3

app = Flask(__name__)
CORS(app)

# -------------------------
# Database Helper
# -------------------------
def get_db_connection():
    conn = sqlite3.connect("database.db")
    conn.row_factory = sqlite3.Row
    return conn


# -------------------------
# Serve Frontend Files
# -------------------------
@app.route("/frontend/<path:path>")
def serve_frontend(path):
    return send_from_directory("../frontend", path)


# -------------------------
# Home Route
# -------------------------
@app.route("/")
def home():
    return "QuickCut Backend Running ✅"


# -------------------------
# Initialize Database
# -------------------------
@app.route("/init-db")
def init_db():
    conn = get_db_connection()

    # Barbers table
    conn.execute("""
        CREATE TABLE IF NOT EXISTS barbers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            shop_name TEXT NOT NULL,
            whatsapp TEXT NOT NULL
        )
    """)

    # Bookings table
    conn.execute("""
        CREATE TABLE IF NOT EXISTS bookings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            service TEXT,
            date TEXT NOT NULL,
            time TEXT NOT NULL
        )
    """)
    conn.execute("""
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        email TEXT UNIQUE,
        password TEXT
    )
""")


    conn.commit()
    conn.close()
    return "Database Initialized ✅"


# -------------------------
# Barber Registration
# -------------------------
@app.route("/barber/register", methods=["POST"])
def register_barber():
    data = request.json

    shop = data.get("shop_name")
    whatsapp = data.get("whatsapp")

    if not shop or not whatsapp:
        return jsonify({"error": "Missing barber details"}), 400

    conn = get_db_connection()
    conn.execute(
        "INSERT INTO barbers (shop_name, whatsapp) VALUES (?, ?)",
        (shop, whatsapp)
    )
    conn.commit()
    conn.close()

    return jsonify({"status": "barber registered"})


# -------------------------
# Get Barber by ID
# -------------------------
@app.route("/barber/<int:barber_id>")
def get_barber(barber_id):
    conn = get_db_connection()
    barber = conn.execute(
        "SELECT id, shop_name, whatsapp FROM barbers WHERE id = ?",
        (barber_id,)
    ).fetchone()
    conn.close()

    if barber is None:
        return jsonify({"error": "Barber not found"}), 404

    return jsonify(dict(barber))
#signup form
@app.route("/signup", methods=["POST"])
def signup():
    data = request.json
    name = data.get("name")
    email = data.get("email")
    password = data.get("password")

    if not name or not email or not password:
        return jsonify({"error": "Missing fields"}), 400

    conn = get_db_connection()
    try:
        conn.execute(
            "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
            (name, email, password)
        )
        conn.commit()
    except:
        return jsonify({"error": "User already exists"}), 400
    finally:
        conn.close()

    return jsonify({"message": "Signup successful"})
#login
@app.route("/login", methods=["POST"])
def login():
    data = request.json
    email = data.get("email")
    password = data.get("password")

    conn = get_db_connection()
    user = conn.execute(
        "SELECT * FROM users WHERE email=? AND password=?",
        (email, password)
    ).fetchone()
    conn.close()

    if user:
        return jsonify({"status": "success", "user": dict(user)})
    else:
        return jsonify({"error": "Invalid credentials"}), 401

# -------------------------
# Save Booking
# -------------------------
@app.route("/book", methods=["POST"])
def book_slot():
    data = request.json

    name = data.get("name")
    service = data.get("service")
    date = data.get("date")
    time = data.get("time")

    if not name or not date or not time:
        return jsonify({"error": "Missing booking data"}), 400

    conn = get_db_connection()
    conn.execute(
        "INSERT INTO bookings (name, service, date, time) VALUES (?, ?, ?, ?)",
        (name, service, date, time)
    )
    conn.commit()
    conn.close()

    return jsonify({
        "status": "success",
        "message": "Booking saved successfully"
    })


# -------------------------
# Get All Bookings
# -------------------------
@app.route("/bookings")
def get_bookings():
    conn = get_db_connection()
    rows = conn.execute("SELECT * FROM bookings").fetchall()
    conn.close()

    return jsonify([dict(row) for row in rows])


# -------------------------
# Run Server
# -------------------------
if __name__ == "__main__":
    # Ensure all tables (including users) exist before starting
    try:
        init_db()
    except Exception as e:
        print("DB init error:", e)
    app.run(debug=True)
