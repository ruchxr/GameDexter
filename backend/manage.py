from app import create_app
from flask.cli import FlaskGroup
from app.extensions import db
import os

app = create_app()
cli = FlaskGroup(create_app=create_app)

if __name__ == '__main__':
    host = os.getenv("HOST", "0.0.0.0")
    port = int(os.getenv("PORT", 5000))
    
    from app import socketio
    socketio.run(app, host=host, port=port, debug=True)