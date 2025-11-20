from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required
import json
import os
from werkzeug.utils import secure_filename

games_bp = Blueprint("games", __name__)

UPLOAD_FOLDER = r"C:\Users\Ruchir\GameDexter\backend\app\static\game_images"
GAMES_FOLDER = r"C:\Users\Ruchir\GameDexter\backend\app\games.json"

os.makedirs(UPLOAD_FOLDER, exist_ok=True)

@games_bp.route('/games/<string:game_name>', methods=['GET'])
@jwt_required()
def get_single_game(game_name):
    with open(GAMES_FOLDER) as f:
        data = json.load(f)
        
    for game in data:
        if game["name"].lower() == game_name.lower():
            return jsonify(game)
    
    return jsonify({"msg": "could not find the game"}), 404

@games_bp.route('/upload_games', methods=['POST'])
@jwt_required()
def add_game():
    description = request.form.get('description')
    developer = request.form.get('developer')
    game_type = request.form.get('game_type')
    genre = request.form.get('genre')
    max_players = request.form.get('max_players')
    name = request.form.get("name")
    platforms = request.form.getlist("platforms")
    release_year = request.form.get("release_year")
    
    image = request.files.get("image")
    
    if not name or not image:
        return jsonify({"error": "missing required fields"}), 400
    
    filename = secure_filename(image.filename)
    image_path = os.path.join(UPLOAD_FOLDER, filename)
    image.save(image_path)
    
    image_url = f"/static/game_images/{filename}"
    
    new_game = {
        "name": name,
        "description": description,
        "developer": developer,
        "game_type": game_type,
        "genre": genre,
        "max_players": max_players,
        "platforms": platforms,
        "release_year": release_year,
        "image_path": image_url
    }
    
    with open(GAMES_FOLDER, "r+") as f:
        data = json.load(f)
        data.append(new_game)
        f.seek(0)
        json.dump(data, f, indent=4)
        
    return jsonify({"msg": "new game added to the collection"}), 200
    

@games_bp.route('/get_games', methods=['GET'])
@jwt_required()
def get_games():
    with open(GAMES_FOLDER, "r") as f:
        data = json.load(f)
    
    return jsonify(data)