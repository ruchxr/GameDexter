from flask import Blueprint, request, jsonify, send_from_directory
from flask_jwt_extended import get_jwt_identity, jwt_required
from .models import Profile, User
from werkzeug.utils import secure_filename
from .extensions import db
import json
import os

view_bp = Blueprint("view_profile", __name__)

ALLOWED_EXTENSIONS = {'png','jpg','jpeg'}
UPLOAD_FOLDER = r'C:\Users\Ruchir\GameDexter\backend\app\static\avatar'

os.makedirs(UPLOAD_FOLDER, exist_ok=True)

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@view_bp.route('/<string:username>', methods=['GET'])
@jwt_required()
def get_profile(username):
    user_id = int(get_jwt_identity())
    profile = Profile.query.filter_by(user_id=user_id, display_name=username).first()
    user = User.query.filter_by(id=user_id).first()
    
    if profile is None:
        return jsonify({"msg": "Profile not found"}), 400
    
    return jsonify({
        "user_id": profile.user_id,
        "display_name": profile.display_name,
        "email": user.email,
        "bio": profile.bio,
        "skill_rating": profile.skill_rating,
        "image_path": profile.avatar
    }), 200
    
@view_bp.route('/update', methods=['POST'])
@jwt_required()
def update_profile():
    user_id = int(get_jwt_identity())
    profile = Profile.query.filter_by(user_id=user_id).first()
    
    username = request.form.get('username')
    email = request.form.get('email')
    bio = request.form.get('bio')
    skill_rating = request.form.get('skill_rating')
    
    if username:
        existing_user = User.query.filter(username==username, user_id!=user_id).first()
        if existing_user:
            return jsonify({"msg": "username already exists"}), 400
        profile.username = username
    
    if email:
        existing_user = User.query.filter(email==email, user_id!=user_id).first()
        if existing_user:
            return jsonify({"msg": "email already exists"}), 400
        profile.email = email
        
    if bio:
        profile.bio = bio
    
    if skill_rating:
        try:
            profile.skill_rating = int(skill_rating)
        except ValueError:
            return jsonify({"msg": "Skill rating must be a number"}), 400
    
    avatar = request.files.get('avatar')
    
    if avatar:
        if not allowed_file(avatar.filename):
            return jsonify({"msg":"Invalid file type. Only PNG/JPG allowed"}), 400
        
        filename = secure_filename(avatar.filename)
        filepath = os.path.join(UPLOAD_FOLDER, filename)
        avatar.save(filepath)
        
        profile.avatar = f'{filename}'
    
    db.session.commit()
    
    return jsonify({"msg": "user profile updated successfully"})

@view_bp.route('/uploads/<path:filename>')
def uploaded_file(filename):
    return send_from_directory(UPLOAD_FOLDER, filename)