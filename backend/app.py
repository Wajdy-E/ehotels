# app.py
from flask import Flask, jsonify
from flask_cors import CORS
from api.db import init_db_if_needed
from api.routes import api

init_db_if_needed()

app = Flask(__name__)
CORS(app)

app.register_blueprint(api, url_prefix='/api')


@app.route('/')
def index():
    """Root URL: this service is an API only; the React UI runs separately (e.g. port 3000)."""
    return jsonify({
        'service': 'eHotels API',
        'ui': 'Run the frontend (npm start) and open http://localhost:3000',
        'api_base': '/api',
        'examples': {
            'customers': '/api/customers',
            'search': 'POST /api/search with JSON {"address": "", "capacity": 1}',
        },
    })

if __name__ == '__main__':
    app.run(debug=True, port=5000)
