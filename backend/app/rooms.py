from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from .extensions import db
from .models import Room, RoomMember, User, Profile

rooms_bp = Blueprint("rooms", __name__)

@rooms_bp.route('/room_info', methods=['GET'])
@jwt_required()
def get_room_info():
    room_id = request.args.get('room_id')
    
    if not room_id:
        return jsonify({"msg": "room_id is required"}), 400

    room = Room.query.filter_by(id=room_id).first()
    if not room:
        return jsonify({"msg": "Room not found"}), 404

    room_members = RoomMember.query.filter_by(room_id=room_id).all()
    member_count = RoomMember.query.filter_by(room_id=room_id).count()

    output = []

    for member in room_members:
        profile = Profile.query.filter_by(user_id=member.user_id).first()

        output.append({
            "room_id": member.room_id,
            "user": {
                "user_id": profile.user_id,
                "display_name": profile.display_name,
                "avatar": profile.avatar,
                "skill_rating": profile.skill_rating
            }
        })

    profile_json = {
        "profiles": output,
        "room_info": {
            "id": room.id,
            "name": room.name,
            "game_name": room.game_name,
            "max_players": room.max_players,
            "is_public": room.is_public,
            "member_count": member_count,
            "created_at": room.created_at.isoformat()
        }
    }

    return jsonify(profile_json)


@rooms_bp.route('', methods=['GET'])
@jwt_required()
def list_rooms():
    game_name = request.args.get("game_name")
    q = Room.query
    
    if game_name:
        q = q.filter_by(game_name=game_name)
    
    rooms = q.order_by(Room.created_at.desc()).limit(100).all()
    
    if not rooms:
        return jsonify({})
    
    out = []
    
    for r in rooms:
        out.append({
            "id": r.id,
            "name": r.name,
            "game_name": r.game_name,
            "max_players": r.max_players,
            "is_public": r.is_public,
            "created_at": r.created_at.isoformat(),
            "players": RoomMember.query.filter_by(room_id=r.id).count()
        })
    
    return jsonify(out)

@rooms_bp.route('', methods=['POST'])
@jwt_required()
def create_room():
    user_id = int(get_jwt_identity())
    data = request.get_json() or {}
    name = data.get("name")
    game_name = data.get("game_name")
    max_players = data.get("max_players")
    is_public = data.get("is_public")
    
    if max_players <= 0:
        return jsonify({"msg": "please choose valid number of players"}), 400
    
    r = Room(name=name, game_name=game_name, max_players=max_players, is_public=is_public,host_id=user_id)
    
    db.session.add(r)
    db.session.commit()
    
    rm = RoomMember(room_id = r.id, user_id=user_id,role="host")
    
    db.session.add(rm)
    db.session.commit()
    
    return jsonify({"id": r.id, "name": r.name})

@rooms_bp.route("/<int:room_id>/join", methods=['POST'])
@jwt_required()
def join_room(room_id):
    user_id = int(get_jwt_identity())
    r = Room.query.get_or_404(room_id)
    exists = RoomMember.query.filter_by(room_id=room_id, user_id=user_id).first()
    
    if exists:
        return jsonify({"msg": "already in room"})
    
    count = RoomMember.query.filter_by(room_id=room_id).count()
    
    if count >= r.max_players:
        return jsonify({"msg": "room full"}), 400
    
    rm = RoomMember(room_id=room_id, user_id=user_id)
    
    db.session.add(rm)
    db.session.commit()
    
    return jsonify({"msg": "joined", "room_id": room_id})