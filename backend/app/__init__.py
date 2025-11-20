import os
from flask import Flask
from .config import Config
from .extensions import db, jwt, migrate, socketio
from . import models
from .auth import auth_bp
from .rooms import rooms_bp
from .sockets import socketio as socketio_handlers
from .games import games_bp
from .messages import messages_bp
from .profiles import view_bp
from flask_cors import CORS

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)
    
    db.init_app(app)
    jwt.init_app(app)
    migrate.init_app(app, db)
    CORS(app, supports_credentials=True)
    
    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(rooms_bp, url_prefix="/api/rooms")
    app.register_blueprint(games_bp, url_prefix="/api/games")
    app.register_blueprint(view_bp, url_prefix="/view_profile")
    app.register_blueprint(messages_bp)
    
    socketio_handlers.init_app(app)
    
    @app.route('/')
    def health():
        return {"status":"ok"}
    
    return app

from .sockets import socketio