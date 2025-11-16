from flask import Flask, request, jsonify
from flask_cors import CORS
import os
from supabase import create_client, Client
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
CORS(app)

# تهيئة Supabase
url: str = os.environ.get("SUPABASE_URL", "https://piqglluepffjzomhuuod.supabase.co")
key: str = os.environ.get("SUPABASE_KEY", "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBpcWdsbHVlcGZmanpvbWh1dW9kIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIzNTY5ODksImV4cCI6MjA3NzkzMjk4OX0.sor5lDUNhI_hnbtuuWDqEZu0XBhYQC4dLnlerHl6xBk")
supabase: Client = create_client(url, key)

@app.route('/')
def home():
    return jsonify({"message": "Ontigalofa API is running", "status": "success"})

@app.route('/api/animals', methods=['GET'])
def get_animals():
    try:
        type_filter = request.args.get('type', '')
        
        query = supabase.table('animals').select('*').eq('status', 'available')
        
        if type_filter:
            query = query.eq('type', type_filter)
            
        response = query.execute()
        return jsonify({"animals": response.data, "status": "success"})
    except Exception as e:
        return jsonify({"error": str(e), "status": "error"}), 500

@app.route('/api/animals', methods=['POST'])
def add_animal():
    try:
        data = request.get_json()
        
        # التحقق من البيانات المطلوبة
        required_fields = ['name', 'type', 'owner_id']
        for field in required_fields:
            if field not in data:
                return jsonify({"error": f"Field {field} is required", "status": "error"}), 400
        
        response = supabase.table('animals').insert(data).execute()
        return jsonify({"animal": response.data, "status": "success"})
    except Exception as e:
        return jsonify({"error": str(e), "status": "error"}), 500

@app.route('/api/lost-pets', methods=['GET'])
def get_lost_pets():
    try:
        response = supabase.table('lost_pets').select('*').execute()
        return jsonify({"lost_pets": response.data, "status": "success"})
    except Exception as e:
        return jsonify({"error": str(e), "status": "error"}), 500

@app.route('/api/lost-pets', methods=['POST'])
def add_lost_pet():
    try:
        data = request.get_json()
        
        # التحقق من البيانات المطلوبة
        required_fields = ['name', 'type', 'user_id', 'last_seen_location', 'contact_info']
        for field in required_fields:
            if field not in data:
                return jsonify({"error": f"Field {field} is required", "status": "error"}), 400
        
        response = supabase.table('lost_pets').insert(data).execute()
        return jsonify({"lost_pet": response.data, "status": "success"})
    except Exception as e:
        return jsonify({"error": str(e), "status": "error"}), 500

@app.route('/api/adoption-requests', methods=['POST'])
def create_adoption_request():
    try:
        data = request.get_json()
        
        # التحقق من البيانات المطلوبة
        required_fields = ['animal_id', 'user_id']
        for field in required_fields:
            if field not in data:
                return jsonify({"error": f"Field {field} is required", "status": "error"}), 400
        
        response = supabase.table('adoption_requests').insert(data).execute()
        return jsonify({"adoption_request": response.data, "status": "success"})
    except Exception as e:
        return jsonify({"error": str(e), "status": "error"}), 500

@app.route('/api/stats', methods=['GET'])
def get_stats():
    try:
        # إحصائيات وهمية - يمكنك استبدالها ببيانات حقيقية
        stats = {
            "adopted_animals": 1247,
            "happy_families": 893,
            "volunteers": 156,
            "found_pets": 342
        }
        return jsonify({"stats": stats, "status": "success"})
    except Exception as e:
        return jsonify({"error": str(e), "status": "error"}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)