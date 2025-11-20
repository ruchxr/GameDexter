from flask import Blueprint, request, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
from .extensions import db
from .models import User, Profile
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from datetime import timedelta

auth_bp = Blueprint("auth", __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json() or {}
    username = data.get("username")
    email = data.get("email")
    password = data.get("password")
    
    if not username or not password:
        return jsonify({"msg": "username & password required"}), 400
    if User.query.filter_by(username=username).first():
        return jsonify({"msg":"username already taken"}), 400
    
    u = User(email=email, username=username, password_hash=generate_password_hash(password))
    
    db.session.add(u)
    db.session.commit()
    
    p = Profile(user_id=u.id, display_name=username)
    db.session.add(p)
    db.session.commit()
    
    return jsonify({"msg": "user has been registered successfully"}), 200

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json() or {}
    username = data.get("username")
    password = data.get("password")
    
    if not username or not password:
        return jsonify({"msg": "username & password required"}), 400
    u = User.query.filter_by(username=username).first()
    
    if not u or not check_password_hash(u.password_hash, password):
        return jsonify({"msg": "bad username or password"}), 401
    
    token = create_access_token(identity=str(u.id), expires_delta=timedelta(hours=2))
    
    return jsonify({"access_token": token, "user": {"id": u.id, "username": u.username}})