from flask import Flask, render_template, request, jsonify, flash, redirect, url_for, session
import sqlite3
import os
from datetime import datetime
import re
from functools import wraps
from werkzeug.security import generate_password_hash, check_password_hash

app = Flask(__name__)
app.secret_key = 'your-secret-key-change-this-in-production'  # Change this to a random string

# Admin credentials (In production, store these securely in environment variables)
ADMIN_USERNAME = 'admin'
ADMIN_PASSWORD_HASH = generate_password_hash('admin123')  # Change this password!

# Database configuration
DATABASE = 'database/startup.db'


def get_db_connection():
    """Create a database connection"""
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    """Initialize the database with required tables"""
    if not os.path.exists('database'):
        os.makedirs('database')

    conn = get_db_connection()
    cursor = conn.cursor()

    # Create waitlist table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS waitlist (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')

    # Create suggestions table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS suggestions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL,
            message TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')

    conn.commit()
    conn.close()


def validate_email(email):
    """Basic email validation"""
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    return re.match(pattern, email) is not None


def login_required(f):
    """Decorator to require login for admin routes"""

    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'admin_logged_in' not in session:
            flash('Please log in to access the admin panel', 'error')
            return redirect(url_for('admin_login'))
        return f(*args, **kwargs)

    return decorated_function


# Routes
@app.route('/')
def index():
    """Main landing page"""
    return render_template('index.html')


@app.route('/about')
def about():
    """About us page"""
    return render_template('about.html')


@app.route('/impact')
def impact():
    """Impact page"""
    return render_template('impact.html')


@app.route('/business')
def business():
    """Business model page"""
    return render_template('business.html')


@app.route('/contact')
def contact():
    """Contact page"""
    return render_template('contact.html')


@app.route('/api/waitlist', methods=['POST'])
def join_waitlist():
    """Handle waitlist signup"""
    try:
        data = request.get_json()
        name = data.get('name', '').strip()
        email = data.get('email', '').strip()

        # Validation
        if not name or len(name) < 2:
            return jsonify({
                'success': False,
                'message': 'Please provide a valid name (at least 2 characters)'
            }), 400

        if not email or not validate_email(email):
            return jsonify({
                'success': False,
                'message': 'Please provide a valid email address'
            }), 400

        # Insert into database
        conn = get_db_connection()
        cursor = conn.cursor()

        try:
            cursor.execute(
                'INSERT INTO waitlist (name, email) VALUES (?, ?)',
                (name, email)
            )
            conn.commit()

            return jsonify({
                'success': True,
                'message': 'Thank you for joining our waitlist! We\'ll be in touch soon.'
            }), 200

        except sqlite3.IntegrityError:
            return jsonify({
                'success': False,
                'message': 'This email is already on our waitlist'
            }), 400

        finally:
            conn.close()

    except Exception as e:
        return jsonify({
            'success': False,
            'message': 'An error occurred. Please try again later.'
        }), 500


@app.route('/api/suggestions', methods=['POST'])
def submit_suggestion():
    """Handle suggestion/message submission"""
    try:
        data = request.get_json()
        name = data.get('name', '').strip()
        email = data.get('email', '').strip()
        message = data.get('message', '').strip()

        # Validation
        if not name or len(name) < 2:
            return jsonify({
                'success': False,
                'message': 'Please provide a valid name (at least 2 characters)'
            }), 400

        if not email or not validate_email(email):
            return jsonify({
                'success': False,
                'message': 'Please provide a valid email address'
            }), 400

        if not message or len(message) < 10:
            return jsonify({
                'success': False,
                'message': 'Please provide a message (at least 10 characters)'
            }), 400

        # Insert into database
        conn = get_db_connection()
        cursor = conn.cursor()

        cursor.execute(
            'INSERT INTO suggestions (name, email, message) VALUES (?, ?, ?)',
            (name, email, message)
        )
        conn.commit()
        conn.close()

        return jsonify({
            'success': True,
            'message': 'Thank you for your message! We\'ll get back to you soon.'
        }), 200

    except Exception as e:
        return jsonify({
            'success': False,
            'message': 'An error occurred. Please try again later.'
        }), 500


# ===================================
# Admin Routes
# ===================================

@app.route('/admin/login', methods=['GET', 'POST'])
def admin_login():
    """Admin login page"""
    if 'admin_logged_in' in session:
        return redirect(url_for('admin_data'))

    if request.method == 'POST':
        username = request.form.get('username', '').strip()
        password = request.form.get('password', '').strip()

        if username == ADMIN_USERNAME and check_password_hash(ADMIN_PASSWORD_HASH, password):
            session['admin_logged_in'] = True
            session['admin_username'] = username
            flash('Successfully logged in!', 'success')
            return redirect(url_for('admin_data'))
        else:
            flash('Invalid username or password', 'error')

    return render_template('admin_login.html')


@app.route('/admin/logout')
def admin_logout():
    """Admin logout"""
    session.pop('admin_logged_in', None)
    session.pop('admin_username', None)
    flash('Successfully logged out', 'success')
    return redirect(url_for('admin_login'))


@app.route('/admin/data')
@login_required
def admin_data():
    """View all waitlist and suggestion data - NOW PROTECTED WITH LOGIN"""
    conn = get_db_connection()

    waitlist = conn.execute('SELECT * FROM waitlist ORDER BY created_at DESC').fetchall()
    suggestions = conn.execute('SELECT * FROM suggestions ORDER BY created_at DESC').fetchall()

    conn.close()

    return render_template('admin.html', waitlist=waitlist, suggestions=suggestions)


if __name__ == '__main__':
    init_db()
    app.run(debug=True, host='0.0.0.0', port=5000)