import os
from main import app
from flask import render_template, Response, request, jsonify, url_for
import io
import qrcode
from database import db
from models import Painting, ActivePainting, PaintingPigment, PaintingPigmentSchema

painting_pigment_schema = PaintingPigmentSchema(many=True)

@app.route("/")
def pc():
    return render_template("pc.html")

@app.route("/phone")
def phone():
    return render_template("phone.html")

@app.route('/qr_code')
def qr_code():
    base_url = os.getenv("SERVER_IP", "https://127.0.0.1:8000")

    qr = qrcode.make(f"{base_url}/phone")
    
    # Save in RAM
    buf = io.BytesIO()
    qr.save(buf)
    buf.seek(0)
    
    return Response(buf.getvalue(), mimetype='image/png')

@app.route('/api/current-painting-data', methods=['GET'])
def get_current_painting_data():
    active = ActivePainting.query.first()
    if not active:
        return jsonify({"error": "No active painting configured on totem"}), 404
        
    pigments = PaintingPigment.query.filter_by(painting_id=active.painting_id).all()
    
    return jsonify({
        "painting_id": active.painting.id,
        "title": active.painting.title,
        "description": active.painting.description,
        "image_url": url_for('static', filename=f"paintings/{active.painting.image_filename}"),
        "mask_url": url_for('static', filename=f"masks/{active.painting.mask_filename}"),
        "pigments": painting_pigment_schema.dump(pigments),
        "artist": {
            "name": active.painting.artist.name,
            "photo_url": url_for('static', filename=f"artists/{active.painting.artist.photo_filename}"),
            "biography": active.painting.artist.biography,
            "reference": active.painting.artist.reference
        } if active.painting.artist else None
    }), 200

@app.route('/api/update-active-painting', methods=['POST'])
def update_active_painting():

    data = request.get_json()
    new_painting_id = data.get('painting_id')
        
    if not new_painting_id:
        return jsonify({"error": "painting_id parameter is required"}), 400
    
    painting_exists = Painting.query.get(new_painting_id)
    if not painting_exists:
        return jsonify({"error": "Painting not found in database catalog"}), 404
        
    active = ActivePainting.query.first()
    if not active:
        active = ActivePainting(painting_id=new_painting_id)
        db.session.add(active)
    else:
        active.painting_id = new_painting_id
        
    db.session.commit()
    return jsonify({"message": f"Totem updated to painting: {painting_exists.title}"}), 200