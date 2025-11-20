import os
from flask import request
from flask_jwt_extended import decode_token
from flask_socketio import SocketIO, emit, join_room, leave_room
from .extensions import db, socketio
from .models import User, Room, Message
from .config import Config
import json

sid_user = {}

@socketio.on("connect")
def on_connect(auth=None):
    token = request.args.get("token") or (auth and auth.get("token"))
    if not token:
        return False
    
    try:
        data = decode_token(token)
        user_id = data["sub"]
    except:
        return False
    
    sid_user[request.sid] = user_id
    emit("connected", {"user_id": user_id})

@socketio.on("disconnect")
def on_disconnect():
    sid = request.sid
    sid_user.pop(sid, None)

@socketio.on("join_room")
def handle_join(data):
    room_id = data.get("room")
    user_id = sid_user.get(request.sid)
    
    if not user_id or not room_id:
        emit("error", {"msg": "invalid join request"})
        return
    join_room(f"room:{room_id}")
    emit("user_joined", {"user_id": user_id, "room_id": room_id}, room=f"room:{room_id}")
    
@socketio.on("leave_room")
def handle_leave(data):
    room_id = data.get('room')
    user_id = data.get(request.sid)
    if not user_id or not room_id:
        return
    
    leave_room(f"room:{room_id}")
    emit("user_left", {"user_id": user_id, "room_id": room_id}, room=f"room:{room_id}")
    
@socketio.on("chat_message")
def handle_chat(data):
    room_id = data.get("room")
    text = data.get("text")
    user_id = sid_user.get(request.sid)
    if not user_id or not room_id or not text:
        return
    
    try:
        m = Message(room_id=room_id, sender_id=user_id, content=text)
        db.session.add(m)
        db.session.commit()
    except:
        db.session.rollback()
    emit("chat_message", {"room_id": room_id, "sender_id": user_id, "text": text}, room=f"room:{room_id}")