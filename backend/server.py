from flask import Flask, jsonify
from flask_cors import CORS
from data_manager import load_database, update_database
import os

app = Flask(__name__)
CORS(app)

@app.route('/properties', methods=['GET'])
def properties():
    # Load from the local JSON file
    data = load_database()

    # If file is empty/missing, try to scrape once
    if not data:
        data = update_database()

    return jsonify(data)

@app.route('/refresh', methods=['GET'])
def refresh():
    # Force a scrape and update the JSON file
    data = update_database()
    return jsonify({"status": "updated", "count": len(data)})

@app.route('/', methods=['GET'])
def home():
    return "Server is running. JSON data is stored in 'properties.json'."

if __name__ == '__main__':
    # Initial load/scrape on startup
    if not os.path.exists("properties.json"):
        print("No local data found. Running initial scrape...")
        update_database()

    app.run(host='0.0.0.0', port=5000, debug=True)
