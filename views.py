import os
from main import app
from flask import render_template, send_from_directory, Response
import io
import qrcode

@app.route("/")
def pc():
    return render_template("pc.html")

@app.route("/phone")
def phone():
    return render_template("phone.html")

# This route serves files from the 'uploads' folder
@app.route('/paintings/<filename>')
def paintings(filename):
    return send_from_directory(app.config['PAINTINGS_FOLDER'], filename)

@app.route('/qr_code')
def qr_code():
    base_url = os.getenv("SERVER_IP", "https://127.0.0.1:8000")

    qr = qrcode.make(f"{base_url}/phone")
    
    # Save in RAM
    buf = io.BytesIO()
    qr.save(buf)
    buf.seek(0)
    
    return Response(buf.getvalue(), mimetype='image/png')