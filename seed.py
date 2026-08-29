# seed.py
from main import app
from database import db
from models import Painting, Artist, ChemicalCompound, PaintingPigment, ActivePainting

def seed_database():
    with app.app_context():
        print("Cleaning up old data...")
        db.drop_all()
        db.create_all()

        print("Inserting artists...")
        artists = [
            Artist(
                name="Benette Casaretto Motta",
                photo_filename="benette.png",
                biography="Nascida em Pelotas/RS em 1925, estudou desenho desde a infância e integrou a primeira turma da Escola de Belas Artes de Pelotas, em 1949. Produziu obras com temáticas de flores, naturezas-mortas, paisagens, retratos, figuras religiosas, bailarinas, palhaços e representações femininas. Nelas utilizou diferentes suportes e técnicas, como telas de tecido, chapas de Eucatex, técnicas pictóricas variadas e combinações de cores. Em 1982, recebeu a distinção Mérito Zona Sul por sua contribuição à arte regional. \n\nEm 2022, durante estudos de conservação e restauração de pinturas do Palácio Piratini, uma obra registrada como de autoria desconhecida chamou a atenção das pesquisadoras. Na parte inferior direita da pintura, havia uma assinatura: “BENETTE 63”. A obra não estava identificada como sendo de Benette, apesar de trazer sua assinatura. Este achado abriu caminho para novas pesquisas sobre sua trajetória, suas obras, seus materiais e suas técnicas. A investigação também indicou que ela era, até então, a única mulher artista representada no acervo do Palácio Piratini. \n\nA história de Benette permite pensar como o reconhecimento em seu próprio tempo não garante a permanência na memória histórica, especialmente quando se trata de mulheres no campo das artes.",
                reference="A HORA DO SUL. Abençoada Benedicta: relembra a trajetória de Benette Casaretto Motta. A hora do Sul, 9 abr. 2026. Disponível em: https://ahoradosul.com.br/conteudos/2026/04/09/abencoada-benedicta-relembra-a-trajetoria-de-benette-casaretto-motta-1/ . Acesso em: 12 ago. 2026.\n\nLOPES, L. Q. et al. Investigação e contextualização de técnicas e materiais da artista pelotense Benette Casaretto Motta – ações preliminares. Revista Eletrônica Ventilando Acervos, Florianópolis, v. especial, n. 1, p. 90-105, 2023."
            )
        ]
        db.session.add_all(artists)
        db.session.flush()

        print("Inserting chemical compounds...")
        
        compounds = [
            ChemicalCompound(
                name="Nenhuma", 
                formula="", 
                description="Não há pigmento aqui...",
                color_hex="#000000",
                structure="Nenhum",
                absorption_edge_nm=0,
                molecule_filename=None
            ),
            ChemicalCompound(
                name="Negro de Carbono", 
                formula="C₇₂H₂₆O₇S", 
                description="Um dos pigmentos mais antigos da humanidade, obtido historicamente através da queima de materiais orgânicos (como madeira ou ossos). Apresenta excelente estabilidade, opacidade e coloração preta profunda.",
                color_hex="#000000",
                structure="Alotrópico de Carbono (Amorfo/Grafítico)",
                absorption_edge_nm=700,
                molecule_filename="carbon_black.sdf"
            ),
            ChemicalCompound(
                name="Lake Red", 
                formula="C₁₇H₁₃ClN₂O₄S", 
                description="Pigmento orgânico sintético de tom vermelho vibrante. Faz parte da família dos corantes azóicos fixados em uma base mineral insolúvel, muito popular na pintura comercial e artística do século XX por sua intensidade cromática.",
                color_hex="#9F3543",
                structure="Orgânico Sintético (Corante Azóico Precipitado)",
                absorption_edge_nm=600,
                molecule_filename="lake_red.sdf"
            ),
            ChemicalCompound(
                name="Amarelo de Cádmio", 
                formula="CdS", 
                description="Baseado em sulfeto de cádmio, este pigmento brilhante revolucionou a paleta dos artistas a partir do século XIX. Oferece um amarelo caloroso, extremamente saturado e com grande resistência à luz.",
                color_hex="#FFF600",
                structure="Inorgânico Covalente (Semicondutor Cristalino)",
                absorption_edge_nm=520,
                molecule_filename="cadmium_yellow.sdf"
            ),
            ChemicalCompound(
                name="Carbonato de Cálcio", 
                formula="CaCO₃", 
                description="Mineral abundante e de baixo custo, amplamente utilizado como pigmento branco de carga ou opacificante. Confere textura, corpo e alvura a tintas, papéis e plásticos.",
                color_hex="#EAE6DF",
                structure="Inorgânico Iônico (Mineral Carbonato)",
                absorption_edge_nm=400,
                molecule_filename="calcium_carbonate.sdf"
            ),
            # Guessed pigments
            ChemicalCompound(
                name="Terra Verde", 
                formula="K [ (Al,Fe 3+ ),(Fe 2+ ,Mg)](AlSi 3 ,Si 4 )O 10 (OH) 2", 
                description="Pigmento natural de origem mineral (silicatos). Possui um tom verde-oliva suave e transparente, consagrado desde a Idade Média e a Renascença para a criação de subtons de pele e sombras de paisagens rústicas.",
                color_hex="#41472F",
                structure="Inorgânico (Silicato Complexo / Filossilicato)",
                absorption_edge_nm=500,
                molecule_filename=None
            ), 
            ChemicalCompound(
                name="Umbra Natural", 
                formula="SiO₂ + Al₂O₃ + Fe₂O₃ + Fe₃O₄ + H₂O", 
                description="Uma argila natural rica em óxidos de ferro e manganês. Fornece um tom castanho (marrom) escuro ligeiramente esverdeado. É amplamente apreciada por sua secagem rápida e versatilidade na pintura a óleo.",
                color_hex="#635147",
                structure="Inorgânico (Mistura de Óxidos e Argilominerais)",
                absorption_edge_nm=550,
                molecule_filename=None
            )
        ]
        db.session.add_all(compounds)
        db.session.flush()

        print("Inserting paintings catalog...")

        paintings = [
            Painting(
                title="Sem Nome",
                image_filename="benette.png",
                mask_filename="benette_mask.png",
                description="Pintura a óleo retratando um grande buquê de rosas de diversas cores, dispostas diagonalmente da esquerda para a direita sobre uma superfície de pedra clara. As rosas variam entre tons de rosa, amarelo, vermelho e pêssego, com folhagem verde entremeada. No canto inferior esquerdo, algumas pétalas soltas caem sobre a superfície. O fundo é escuro, em tons de marrom e verde-oliva, contrastando com as cores vivas das flores. No canto inferior esquerdo da tela, há a assinatura da artista.",
                artist_id=artists[0].id
            ),
        ]
        db.session.add_all(paintings)
        db.session.flush()

        print("Linking pigments to painting using example mask hex colors...")
        # Maps the pigments chemical compounds to the paintings using standard hex color values
        pigment_links = [
            PaintingPigment(painting_id=paintings[0].id, compound_id=compounds[0].id, mask_color_hex="#000000"),
            PaintingPigment(painting_id=paintings[0].id, compound_id=compounds[1].id, mask_color_hex="#101010"),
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