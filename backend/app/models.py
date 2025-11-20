from .extensions import db
from datetime import datetime
from sqlalchemy.dialects.postgresql import JSON

class User(db.Model):
    __tablename__ = "users"
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(250), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow())
    profile = db.relationship("Profile", uselist=False, back_populates="user")
    messages = db.relationship("Message", back_populates="sender")
    
class Profile(db.Model):
    __tablename__ = 'profiles'
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    display_name = db.Column(db.String(120))
    avatar = db.Column(db.String(256))
    bio = db.Column(db.Text)
    skill_rating = db.Column(db.Integer, default=1000)
    user = db.relationship("User", back_populates='profile')
    
class Room(db.Model):
    __tablename__ = "rooms"
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    game_name = db.Column(db.String(80), nullable=False)
    host_id = db.Column(db.Integer, db.ForeignKey('users.id'))
    max_players = db.Column(db.Integer, default=4)
    is_public = db.Column(db.Boolean, default=True)
    room_metadata = db.Column(JSON, default={})
    created_at = db.Column(db.DateTime, default=datetime.utcnow())
    members = db.relationship("RoomMember", back_populates="room")
    messages = db.relationship("Message", back_populates="room")
    
class RoomMember(db.Model):
    __tablename__ = 'room_members'
    id = db.Column(db.Integer, primary_key=True)
    room_id = db.Column(db.Integer, db.ForeignKey("rooms.id"))
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"))
    role = db.Column(db.String(20), default='member')
    joined_at = db.Column(db.DateTime, default=datetime.utcnow())
    room = db.relationship("Room", back_populates="members")

class Message(db.Model):
    __tablename__ = "messages"
    id = db.Column(db.Integer, primary_key=True)
    room_id = db.Column(db.Integer, db.ForeignKey("rooms.id"))
    sender_id = db.Column(db.Integer, db.ForeignKey("users.id"))
    content = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow())
    room = db.relationship("Room", back_populates="messages")
    sender = db.relationship("User", back_populates="messages")
    
class Match(db.Model):
    __tablename__ = "matches"
    id = db.Column(db.Integer, primary_key=True)
    room_id = db.Column(db.Integer, db.ForeignKey("rooms.id"))
    players = db.Column(JSON)
    status = db.Column(db.String(32), default="pending")
    created_at = db.Column(db.DateTime, default=datetime.utcnow())