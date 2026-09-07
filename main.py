import os
from flask import Flask
from dotenv import load_dotenv
from database import db, ma

load_dotenv()

app = Flask(__name__)

app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv(
    "DATABASE_URL", 
    "sqlite:///museum.db"  # fallback if PostgreSQL not configured
)
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db.init_app(app)
ma.init_app(app)

debug_mode = os.getenv("DEBUG", "False")

from views import *

if __name__ == "__main__":
    with app.app_context():
        db.create_all()
        
    app.run(host='0.0.0.0', port=8000, debug=debug_mode, ssl_context='adhoc')