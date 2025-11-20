from flask import Request, jsonify, Blueprint
from flask_jwt_extended import jwt_required, get_jwt_identity
from .models import Message, User
from datetime import datetime

messages_bp = Blueprint("msg_bp", __name__, url_prefix='/messages')

@messages_bp.route('/<int:room_id>/history', methods=['GET'])
@jwt_required()
def get_room_messages(room_id):
    user_id = int(get_jwt_identity())
    messages = Message.query.filter_by(room_id=room_id).order_by(Message.created_at.asc()).all()
    
    out = []
    
    for m in messages:
        user = User.query.filter_by(id = m.sender_id).first()
        out.append({
            "id": m.id,
            "room_id": m.room_id,
            "sender_id": m.sender_id,
            "username": user.username,
            "msg": m.content,
            "created_at": m.created_at
        })
        
    return jsonify(out)