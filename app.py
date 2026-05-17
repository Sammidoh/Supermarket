from flask import Flask, request, jsonify, send_from_directory, send_file
from flask_cors import CORS
import mysql.connector
import re
import os

app = Flask(__name__, static_folder='static')
CORS(app)

# Database configuration – UPDATE YOUR PASSWORD!
DB_CONFIG = {
    'host': 'localhost',
    'user': 'root',
    'password': '@Sammidoh.com',  # Change this
    'database': 'Supermarket'
}

def get_db_connection():
    try:
        conn = mysql.connector.connect(**DB_CONFIG)
        return conn
    except mysql.connector.Error as err:
        print(f"Database error: {err}")
        return None

# Serve main HTML file from static folder
@app.route('/')
def serve_frontend():
    return send_from_directory('static', 'index.html')

# Serve any other static files (CSS, JS, images)
@app.route('/<path:filename>')
def serve_static_files(filename):
    return send_from_directory('static', filename)

# ---------- API ROUTES ----------
@app.route('/api/categories', methods=['GET'])
def get_categories():
    conn = get_db_connection()
    if not conn:
        return jsonify({'error': 'Database connection failed'}), 500
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT id, name, description, image_url FROM categories ORDER BY name")
    categories = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(categories)

@app.route('/api/products', methods=['GET'])
def get_products():
    category_id = request.args.get('category_id')
    conn = get_db_connection()
    if not conn:
        return jsonify({'error': 'Database connection failed'}), 500
    cursor = conn.cursor(dictionary=True)
    if category_id:
        cursor.execute("SELECT id, name, price, description, image_url, stock FROM products WHERE category_id = %s", (category_id,))
    else:
        cursor.execute("SELECT id, name, price, description, image_url, stock FROM products LIMIT 12")
    products = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(products)

@app.route('/api/products/<int:product_id>', methods=['GET'])
def get_product_detail(product_id):
    conn = get_db_connection()
    if not conn:
        return jsonify({'error': 'Database connection failed'}), 500
    cursor = conn.cursor(dictionary=True)
    cursor.execute("""
        SELECT p.id, p.name, p.price, p.description, p.image_url, p.stock,
               c.name as category_name, c.id as category_id
        FROM products p
        JOIN categories c ON p.category_id = c.id
        WHERE p.id = %s
    """, (product_id,))
    product = cursor.fetchone()
    cursor.close()
    conn.close()
    if product:
        return jsonify(product)
    return jsonify({'error': 'Product not found'}), 404

@app.route('/api/chat', methods=['POST'])
def chatbot():
    data = request.json
    user_message = data.get('message', '').lower()
    responses = {
        r'hello|hi|hey': "Hello! Welcome to FreshMart Supermarket. How can I help you?",
        r'store hours|timing|open': "Open daily 8:00 AM – 10:00 PM.",
        r'return|refund|exchange': "30-day returns with receipt. Items must be unused.",
        r'delivery|shipping': "Free delivery on orders over $50. Standard fee $3.99.",
        r'payment|pay': "We accept Visa, MasterCard, PayPal, and cash on delivery.",
        r'vegetables|fruits|produce': "Fresh organic produce in our Fruits & Vegetables section!",
        r'meat|seafood': "High-quality fresh meat and seafood available daily.",
        r'discount|sale': "Check weekly deals on the homepage!",
        r'thank': "You're welcome! Happy shopping!",
    }
    response = "I can help with store hours, delivery, returns, products, and more. Just ask!"
    for pattern, reply in responses.items():
        if re.search(pattern, user_message):
            response = reply
            break
    return jsonify({'response': response})

if __name__ == '__main__':
    app.run(debug=True, port=5000)