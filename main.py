import os
from flask import Flask
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)

app.config['PAINTINGS_FOLDER'] = os.getenv('PAINTINGS_FOLDER', 'paintings')
debug_mode = os.getenv("DEBUG", "False")

from views import *

if __name__ == "__main__":
    app.run(host='0.0.0.0', port=8000, debug=debug_mode, ssl_context='adhoc')