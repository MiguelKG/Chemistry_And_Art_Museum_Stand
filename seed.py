# seed.py
from main import app
from database import db
from models import ChemicalCompound, Painting, PaintingPigment, ActivePainting

def seed_database():
    with app.app_context():
        print("Cleaning up old data...")
        db.drop_all()
        db.create_all()

        print("Inserting chemical compounds...")
        
        compounds = [
            ChemicalCompound(
                name="Nenhuma", 
                formula="", 
                description="Não há pigmento aqui...",
                color_hex="#000000"
            ),
            ChemicalCompound(
                name="Negro de Carbono", 
                formula="C", 
                description="Um dos pigmentos mais antigos da humanidade, obtido historicamente através da queima de materiais orgânicos (como madeira ou ossos). Apresenta excelente estabilidade, opacidade e coloração preta profunda.",
                color_hex="#000000"
            ),
            ChemicalCompound(
                name="Lake Red", 
                formula="C₁₇H₁₂ClN₂NaO₄S", 
                description="Pigmento orgânico sintético de tom vermelho vibrante. Faz parte da família dos corantes azóicos fixados em uma base mineral insolúvel, muito popular na pintura comercial e artística do século XX por sua intensidade cromática.",
                color_hex="#9F3543"
            ),
            ChemicalCompound(
                name="Amarelo de Cádmio", 
                formula="CdS", 
                description="Baseado em sulfeto de cádmio, este pigmento brilhante revolucionou a paleta dos artistas a partir do século XIX. Oferece um amarelo caloroso, extremamente saturado e com grande resistência à luz.",
                color_hex="#FFF600"
            ),
            # Guessed pigments
            ChemicalCompound(
                name="Branco de Zinco", 
                formula="ZnO", 
                description="Composto por óxido de zinco, ganhou força na virada do século XX como uma alternativa segura e não tóxica ao antigo Branco de Chumbo. É um branco mais frio e semi-transparente, ideal para misturas delicadas.",
                color_hex="#FDF8FF"
            ),
            ChemicalCompound(
                name="Terra Verde", 
                formula="K [ (Al,Fe 3+ ),(Fe 2+ ,Mg)](AlSi 3 ,Si 4 )O 10 (OH) 2", 
                description="Pigmento natural de origem mineral (silicatos). Possui um tom verde-oliva suave e transparente, consagrado desde a Idade Média e a Renascença para a criação de subtons de pele e sombras de paisagens rústicas.",
                color_hex="#41472F"
            ), 
            ChemicalCompound(
                name="Umbra Natural", 
                formula="SiO₂ + Al₂O₃ + Fe₂O₃ + Fe₃O₄ + H₂O", 
                description="Uma argila natural rica em óxidos de ferro e manganês. Fornece um tom castanho (marrom) escuro, profundo e ligeiramente esverdeado. É amplamente apreciada por sua secagem rápida e versatilidade na pintura a óleo.",
                color_hex="#635147"
            )
        ]
        db.session.add_all(compounds)
        db.session.flush()

        print("Inserting paintings catalog...")

        paintings = [
            Painting(title="Sem Nome", artist="Benette Casaretto Motta", image_filename="benette.png", mask_filename="benette_mask.png"),
            Painting(title="A Noite Estrelada", artist="Vincent van Gogh", image_filename="test.jpeg", mask_filename="starry_night_mask.png"),
            Painting(title="Monalisa", artist="Leonardo da Vinci", image_filename="test2.jpeg", mask_filename="monalisa_mask.png")
        ]
        db.session.add_all(paintings)
        db.session.flush()

        print("Linking pigments to painting using example mask hex colors...")
        # Map your compounds to the painting using standard hex color values
        pigment_links = [
            PaintingPigment(painting_id=paintings[0].id, compound_id=compounds[0].id, mask_color_hex="#000000"),
            PaintingPigment(painting_id=paintings[0].id, compound_id=compounds[1].id, mask_color_hex="#010101"),
            PaintingPigment(painting_id=paintings[0].id, compound_id=compounds[2].id, mask_color_hex="#ff0000"),
            PaintingPigment(painting_id=paintings[0].id, compound_id=compounds[3].id, mask_color_hex="#ffff00"),
            PaintingPigment(painting_id=paintings[0].id, compound_id=compounds[4].id, mask_color_hex="#ffffff"),
            PaintingPigment(painting_id=paintings[0].id, compound_id=compounds[5].id, mask_color_hex="#008000"),
            PaintingPigment(painting_id=paintings[0].id, compound_id=compounds[6].id, mask_color_hex="#964b00")
        ]
        db.session.add_all(pigment_links)

        print("Setting active painting...")
        active = ActivePainting(painting_id=paintings[0].id)
        db.session.add(active)
        
        db.session.commit()
        print("Database populated successfully!")

if __name__ == "__main__":
    seed_database()