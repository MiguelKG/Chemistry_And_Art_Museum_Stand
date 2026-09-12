from database import db, ma

class ChemicalCompound(db.Model):
    """
    Represents the chemical compounds of the pigments.
    """
    __tablename__ = 'chemical_compounds'
    
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    name = db.Column(db.String(100), nullable=False, unique=True)
    formula = db.Column(db.String(100), nullable=True)
    structure = db.Column(db.Text, nullable=True)
    color_hex = db.Column(db.String(7), nullable=False, default="#FFFFFF")
    history = db.Column(db.Text, nullable=True)
    color_explanation = db.Column(db.Text, nullable=True)
    curiosities = db.Column(db.JSON, nullable=True)
    references = db.Column(db.JSON, nullable=True)
    molecule_references = db.Column(db.JSON, nullable=True)
    molecule_filename = db.Column(db.String(255), nullable=True)

class Painting(db.Model):
    """
    Represents the paintings available in the system.
    """
    __tablename__ = 'paintings'
    
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    title = db.Column(db.String(150), nullable=False)
    image_filename = db.Column(db.String(255), nullable=False)
    mask_filename = db.Column(db.String(255), nullable=False)
    description = db.Column(db.Text, nullable=True)
    artist_id = db.Column(db.Integer, db.ForeignKey('artists.id'), nullable=True)
    artist = db.relationship('Artist')

class PaintingPigment(db.Model):
    """
    Associative table mapping paintings to their specific chemical compounds
    using a unique Hex color code defined in the painting's digital mask.
    """
    __tablename__ = 'painting_pigments'
    
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    painting_id = db.Column(db.Integer, db.ForeignKey('paintings.id'), nullable=False)
    compound_id = db.Column(db.Integer, db.ForeignKey('chemical_compounds.id'), nullable=False)
    
    mask_color_hex = db.Column(db.String(7), nullable=False)

    painting = db.relationship('Painting')
    compound = db.relationship('ChemicalCompound')

    # Composite index targeting the lookup by painting and hex color code
    __table_args__ = (db.Index('idx_painting_id', 'painting_id'),)

class Artist(db.Model):
    """
    Represents an artist associated with a painting.
    """
    __tablename__ = 'artists'
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    name = db.Column(db.String(100), nullable=False)
    photo_filename = db.Column(db.String(255), nullable=True)
    biography = db.Column(db.Text, nullable=True)
    reference = db.Column(db.Text, nullable=True)

class ActivePainting(db.Model):
    """
    Tracks the single painting currently active.
    """
    __tablename__ = 'active_painting'
    painting_id = db.Column(db.Integer, db.ForeignKey('paintings.id'), nullable=False, primary_key=True)
    painting = db.relationship('Painting')

# Schemas for automated serialization
class ChemicalCompoundSchema(ma.SQLAlchemyAutoSchema):
    class Meta:
        model = ChemicalCompound
        load_instance = True

class PaintingPigmentSchema(ma.SQLAlchemyAutoSchema):
    compound = ma.Nested(ChemicalCompoundSchema)
    class Meta:
        model = PaintingPigment
        load_instance = True
        include_fk = True

class ArtistSchema(ma.SQLAlchemyAutoSchema):
    class Meta:
        model = Artist
        load_instance = True