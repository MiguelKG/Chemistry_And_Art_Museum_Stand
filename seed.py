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
                structure=None,
                color_hex="#000000",
                history="Não há pigmento aqui",
                color_explanation=None,
                curiosities=None,
                references=None,
                molecule_references=None,
                molecule_filename=None
            ),
            ChemicalCompound(
                name="Negro de Osso",
                formula="C + Ca₁₀(PO₄)₆(OH)₂ + CaCO₃ (Representação Simplificada)",
                structure="Pigmento inorgânico/orgânico de origem animal obtido por carbonização (aquecimento com oxigênio limitado). Tem composição bifásica, sendo cerca de 10% a 20% fase carbonácea (domínios desorganizados de carbono com redes hexagonais semelhantes a fragmentos de grafeno) com o resto sendo fase mineral (composta predominantemente por hidroxiapatita (Ca₁₀(PO₄)₆(OH)₂), acrescida de cerca de 6% de carbonato de cálcio (CaCO₃) e traços de fosfato de magnésio).",
                color_hex="#000000",
                history="Pigmento negro de origem animal tradicional. O Ivory Black autêntico era obtido da carbonização de marfim, mas com o tempo os nomes tornaram-se sinônimos comerciais para variedades refinadas do Bone Black.",
                color_explanation="A cor preta é produzida exclusivamente pela fase carbonácea, que absorve intensamente a luz visível em toda a amplitude do espectro, refletindo pouquíssima luz.",
                curiosities=[
                    "Diferente do pigmento \"negro de carbono\" (quase 100% carbono), o Bone Black conserva mais de 80% de sua massa em fase mineral óssea.",
                ],
                references=[
                    "DAVERI, Alessia; MALAGODI, Marco; VAGNINI, Manuela. The Bone Black Pigment Identification by Noninvasive, In Situ Infrared Reflection Spectroscopy. Journal of Analytical Methods in Chemistry, 2018, art. 6595643, 8 p. DOI: 10.1155/2018/6595643",
                    "HADDAD, Abed; RANDALL, Megan; ZYCHERMAN, Lynda; MARTINS, Ana. Reviving Alexander Calder's Man-Eater with Pennants: A Technical Examination of the Original Paint Palette. Heritage, v. 4, n. 3, p. 1920–1937, 2021. DOI: 10.3390/heritage4030109",
                    "KHODABAKHSHI, Saeed; FULVIO, Pasquale F.; ANDREOLI, Enrico. Carbon black reborn: Structure and chemistry for renewable energy harnessing. Carbon, v. 162, p. 604–649, 2020. DOI: 10.1016/j.carbon.2020.02.058",
                    "SKIPPER, Lynda Karen; BARON, Mark; SANCHO, Natalia; ALKASEEM, Mohammad. The technical examination of nineteenth-century artists' pigments from John Opie's paintbox. Studies in Conservation, v. 70, n. 1, p. 37–50, 2025. DOI: 10.1080/00393630.2024.2325841",
                    "MUSEUM OF FINE ARTS, BOSTON. Bone black. CAMEO: Conservation and Art Materials Encyclopedia Online, [s. d.]. Disponível em: https://cameo.mfa.org/wiki/Bone_black. Acesso em: 6 set. 2026.",
                    "MUSEUM OF FINE ARTS, BOSTON. Ivory black. CAMEO: Conservation and Art Materials Encyclopedia Online, [s. d.]. Disponível em: https://cameo.mfa.org/wiki/Ivory_black. Acesso em: 6 set. 2026.",
                    "ROYAL SOCIETY OF CHEMISTRY. Periodic Table. London: Royal Society of Chemistry. Disponível em: https://periodic-table.rsc.org/."
                ],
                molecule_references=[
                    "Kim, S., Chen, J., Cheng, T., Gindulyte, A., He, J., He, S., Li, Q., Shoemaker, B. A., Thiessen, P. A., Yu, B., Zaslavsky, L., Zhang, J., & Bolton, E. E. (2025). PubChem 2025 update. Nucleic Acids Res., 53(D1), D1516–D1525. https://doi.org/10.1093/nar/gkae1059",
                    "National Center for Biotechnology Information (2026). PubChem Compound Summary for CID 172866199, Carbon Black. Retrieved September 11, 2026 from https://pubchem.ncbi.nlm.nih.gov/compound/172866199.",
                ],
                molecule_filename="bone_black.sdf"
            ),
            ChemicalCompound(
                name="Red Lake, provável Alizarina",
                formula="C₁₄H₈O₄ (Fórmula Representativa)",
                structure="Pigmento orgânico do tipo laca (lake pigment), formado pela precipitação ou adsorção de um corante orgânico solúvel sobre um substrato inorgânico sólido e insolúvel. O substrato pode conter alumina hidratada, hidróxido de alumínio, sais de alumínio (Al³⁺), giz, gesso, argila, sulfato de bário ou óxido de zinco. A Alizarina (1,2-di-hidroxiantraquinona) pertence à família das antraquinonas, apresentando anéis aromáticos interligados, grupos carbonila e hidroxilas (-OH) que formam complexos com cátions metálicos como o Al(III).",
                color_hex="#9F3543",
                history="Historicamente, o corante era extraído de insetos e fontes vegetais, como o famoso pau-brasil. A partir da patente da síntese da alizarina em 1868, versões sintéticas do pigmento começaram a surgir no final do século XIX.",
                color_explanation="Os elétrons conjugados dos anéis da antraquinona e seus complexos metálicos absorvem comprimentos de onda específicos da luz visível, refletindo a faixa do vermelho.",
                curiosities=[
                    "É utilizado para criar tons vermelhos profundos e luminosos em vestimentas, sendo aplicado em camadas finas.",
                    "Seu processo de fabricação converte um corante originalmente solúvel em um pigmento sólido praticamente insolúvel."
                ],
                references=[
                    "ACETO, Maurizio. Pigments: the palette of organic colourants in wall paintings. Archaeological and Anthropological Sciences, v. 13, art. 159, 2021. DOI: 10.1007/s12520-021-01392-3.",
                    "GRAZIA, Chiara et al. Photophysical properties of alizarin and purpurin Al(III) complexes in solution and in solid state. Photochemical & Photobiological Sciences, v. 10, n. 7, p. 1249–1254, 2011. DOI: 10.1039/C1PP05039G.",
                    "KIRBY, Jo; WHITE, Raymond. The identification of red lake pigment dyestuffs and a discussion of their use. National Gallery Technical Bulletin, v. 17, p. 56–80, 1996.",
                    "KIRBY, Jo; SPRING, Marika; HIGGITT, Catherine. The technology of red lake pigment manufacture: study of the dyestuff substrate. National Gallery Technical Bulletin, v. 26, p. 71–87, 2005.",
                    "KIRBY, Jo; SPRING, Marika; HIGGITT, Catherine. The technology of eighteenth- and nineteenth-century red lake pigments. National Gallery Technical Bulletin, v. 28, p. 69–87, 2007.",
                    "ROYAL SOCIETY OF CHEMISTRY. Periodic table. London: Royal Society of Chemistry, [s. d.]. Acesso em: 5 set. 2026.",
                    "STRIOVA, J. et al. Surface-enhanced Raman spectroscopy for madder lake detection in painting layers. The European Physical Journal Plus, 2023.",
                    "VEIGA, Tiago et al. A first approach to the study of Winsor & Newton's 19th-century manufacture of madder red lake pigments. Heritage, v. 6, n. 4, art. 192, 2023."
                ],
                molecule_references=[
                    "Horton, M.K., Huck, P., Yang, R.X. et al. Accelerated data-driven materials science with the Materials Project. Nat. Mater. 24, 1522–1532 (2025). https://doi.org/10.1038/s41563-025-02272-0",
                    "Anubhav Jain, Shyue Ping Ong, Geoffroy Hautier, Wei Chen, William Davidson Richards, Stephen Dacek, Shreyas Cholia, Dan Gunter, David Skinner, Gerbrand Ceder, Kristin A. Persson; Commentary: The Materials Project: A materials genome approach to accelerating materials innovation. APL Mater. 1 July 2013; 1 (1): 011002. https://doi.org/10.1063/1.4812323"
                ],
                molecule_filename="lake_red.cif"
            ),
            ChemicalCompound(
                name="Amarelo de Cádmio",
                formula="CdS",
                structure="Pigmento inorgânico (sal/composto inorgânico semicondutor) de caráter misto (contribuição iônica e covalente), com transferência de carga do Cádmio (Cd²⁺) para o Enxofre (S²⁻). Ocorre na natureza principalmente em duas formas polimórficas cristalinas: a greenockita (estrutura hexagonal / wurtzita) e a hawleyita (estrutura cúbica / blenda de zinco).",
                color_hex="#FFF600",
                history="Surgiu no século XIX como uma alternativa vibrante ao \"Amarelo de Nápoles\",  devido à sua toxicidade. O elemento cádmio foi descoberto em 1817 por Friedrich Stromeyer, e a síntese do CdS foi descrita por Gay-Lussac em 1818, sendo comercializado a partir da década de 1840. Tornou-se famoso ao ser amplamente adotado por artistas impressionistas e pós-impressionistas, como Van Gogh, Henri Matisse, Edvard Munch e James Ensor",
                color_explanation="O CdS é um semicondutor com uma energia de banda proibida de aproximadamente 2,42eV. Quando a luz incide sobre o pigmento, os elétrons absorvem energia e saltam da banda de valência para a banda de condução. Os comprimentos de onda não absorvidos correspondem às faixas do amarelo ao alaranjado, sendo estes refletidos até os nossos olhos.",
                curiosities=[
                    "Sofre um processo rápido de fotodegradação e oxidação na presença de luz UV/azul e umidade, formando compostos esbranquiçados (como carbonato, sulfato e oxalato de cádmio), o que provoca clareamento, lascamento e esfarelamento em pinturas onde foi utilizado.",
                    "Tem uso tecnológico devido a sua alta fotoatividade e propriedade semicondutora, sendo empregado em fotorresistores e na fabricação de células solares fotovoltaicas."
                ],
                references=[
                    "PINHEIRO, Bruna Duailibe Ferreira; BEZERRA, Cícero Wellington Brito. A Química na arte: composição, reações e o desenvolvimento de materiais artísticos. Mens Agitat, v. 17, p. 66-81, 2022.",
                    "VOLPE, André Luis Della. Pigmentos inorgânicos como tema para interdisciplinaridade e contextualização no ensino de química. 2018. 272 f. Dissertação (Mestrado em Ensino de Química) – Universidade Federal de São Carlos, São Carlos, 2018.",
                    "SCHWARTZ, Michael O. Cadmium in zinc deposits: economic geology of a polluting element. International Geology Review, v. 42, n. 5, p. 445–469, 2000. DOI: 10.1080/00206810009465091.",
                    "GABBY, J. L. Toxicity of cadmium sulfide and cadmium sulfoselenide pigments. Archives of Industrial Hygiene and Occupational Medicine, v. 1, n. 6, p. 677–684, 1950. PMID: 15433510.",
                    "VARMAZYARI, Atefeh et al. Cadmium sulfide-induced toxicity in the cortex and cerebellum: in vitro and in vivo studies. Toxicology Reports, v. 7, p. 637–648, 2020. DOI: 10.1016/j.toxrep.2020.04.011.",
                    "PFAFF, Gerhard. The world of inorganic pigments. ChemTexts, v. 8, art. 15, 2022. DOI: https://doi.org/10.1007/s40828-022-00166-1",
                    "HOLLEMAN, A. F. A textbook of inorganic chemistry. New York: John Wiley and Sons, 1905.",
                    "PING, Zhou; ZHIFENG, Liu; XINQIANG, Wang; MU, Zhou; CHENGHUA, Hu; ZHOU, Zheng; JINGHE, Wu. First-principle study of phase stability, electronic structure and thermodynamic properties of cadmium sulfide under high pressure. Journal of Physics and Chemistry of Solids, v. 75, p. 662-669, 2014. Disponível em: https://doi.org/10.1016/j.jpcs.2014.01.021. Acesso em: 2 jul. 2026.",
                    "CARRINO, Thais Andressa et al. Das Artes Visuais às Geociências: uma biblioteca espectral de pigmentos sintéticos e minerais para ensino multi e interdisciplinar. Terrae Didatica, v. 21, n. 00, p. e025026-e025026, 2025.",
                    "MALIK, M. A. Compound Semiconductors: Chalcogenides. In: Comprehensive Inorganic Chemistry II. 2013. p. 177–210. DOI: 10.1016/B978-0-08-097774-4.00411-3.",
                    "MELO, T. F. Obtenção de uma célula solar fotovoltaica baseada em CdS e TiO₂ fotossensibilizada com corante em substrato de vidro com camada condutora. 2014. Dissertação (Mestrado em Engenharia Mecânica) – Centro de Tecnologia, Departamento de Engenharia Mecânica e de Produção, Universidade Federal do Ceará, Fortaleza, 2014.",
                    "EDOSSA, Teshome Gerbaba; WOLDEMARIAM, Menberu Mengasha. Electronic, structural and optical properties of cadmium sulfide (CdS) with zinc blende and wurtzite structures using density functional theory. Advances in Condensed Matter Physics, 2020, artigo 4693654, 8 p., 2020. Disponível em: https://doi.org/10.1155/2020/4693654.",
                    "OJEDA DURÁN, Esteban. Estudio y desarrollo de películas de Cu₂ZnSnS₄ obtenidas por sputtering para su posible aplicación en dispositivos fotovoltáicos. 2020. Tese (Doutorado em Dispositivos Semiconductores) – Instituto de Ciencias, Centro de Investigaciones en Dispositivos Semiconductores, Benemérita Universidad Autónoma de Puebla, Puebla, 2020.",
                    "WIBERG, E.; HOLLEMAN, A. F. Inorganic Chemistry. Amsterdam: Elsevier, 2001.",
                    "PISU, Francesca A. et al. Cadmium yellow pigments in oil paintings: Optical degradation studies utilizing 3D fluorescence mapping supported by Raman spectroscopy and colorimetry. Heritage, v. 7, n. 5, p. 2426-2443, 2024."
                ],
                molecule_references=[
                    "Horton, M.K., Huck, P., Yang, R.X. et al. Accelerated data-driven materials science with the Materials Project. Nat. Mater. 24, 1522–1532 (2025). https://doi.org/10.1038/s41563-025-02272-0",
                    "Anubhav Jain, Shyue Ping Ong, Geoffroy Hautier, Wei Chen, William Davidson Richards, Stephen Dacek, Shreyas Cholia, Dan Gunter, David Skinner, Gerbrand Ceder, Kristin A. Persson; Commentary: The Materials Project: A materials genome approach to accelerating materials innovation. APL Mater. 1 July 2013; 1 (1): 011002. https://doi.org/10.1063/1.4812323"
                ],
                molecule_filename="cadmium_yellow.cif"
            ),
            ChemicalCompound(
                name="Carbonato de Cálcio",
                formula="CaCO₃",
                structure="Sal inorgânico (Pigmento inorgânico branco), sendo adotada na caracterização do pigmento como sua principal forma mineral a calcita (sistema cristalino trigonal / romboédrico). No cristal de calcita, os cátions Ca²⁺ ocupam posições coordenadas por seis oxigênios (octaedros), enquanto os grupos carbonato (CO₃²⁻) formam arranjos planares com a carga negativa deslocalizada entre os três átomos de oxigênio.",
                color_hex="#EAE6DF",
                history="É considerado provavelmente o pigmento branco mais antigo do mundo, utilizado desde períodos pré-históricos e na antiguidade a partir de fontes minerais como calcário, giz, mármore e fontes biogênicas, tal como conchas de ostras, corais e cascas de ovos. Devido ao seu limitado poder de cobertura em meios oleosos, foi utilizado principalmente na preparação de fundos para pintura e em afrescos.",
                color_explanation="Diferente de pigmentos coloridos que absorvem comprimentos de onda específicos, o carbonato de cálcio promove um intenso espalhamento da luz visível. As partículas desviam a luz visível em múltiplas direções sem absorção seletiva, fazendo com que a luz refletida retorne integralmente aos olhos e seja percebida como branca.",
                curiosities=[
                    "Carbonato de cálcio (CaCO₃) é o composto químico em sí, mas pode assumir forma de mineral cristalino (calcita), rocha sedimentar (calcário) e giz, sendo uma forma porosa de calcário rica em microfósseis de calcita.",
                    "É amplamente empregado na indústria moderna como carga e agente de preenchimento em tintas, plásticos, papéis e materiais de construção (cimento e cal)."
                ],
                references=[
                    "PALAMARA, E. et al. Towards building a Cathodoluminescence (CL) database for pigments: characterization of white pigments. npj Heritage Science, 2021.",
                    "JANOVEC, Jozef; DOLADO, Jorge S.; AYUELA, Andrés. Optical and excitonic properties of calcite CaCO₃. Journal of Materials Chemistry C, v. 13, n. 12, p. 6267–6276, 2025. DOI: 10.1039/D4TC04921G.",
                    "SIDDALL, Ruth. Mineral pigments in archaeology: their analysis and the range of available materials. Minerals, Basel, v. 8, n. 5, art. 201, 2018. DOI: 10.3390/min8050201.",
                    "ROY, Ashok (ed.). Artists' Pigments: A Handbook of Their History and Characteristics. Volume 2. Washington: National Gallery of Art, 1993.",
                    "GETTENS, Rutherford J.; FITZHUGH, Elisabeth West; FELLER, Robert L. Calcium carbonate whites. In: ROY, Ashok (ed.). Artists' Pigments: A Handbook of Their History and Characteristics. Washington, D.C.: National Gallery of Art, 1993. v. 2, p. 203–226.",
                    "ELERT, Kerstin; HERRERA, Agustin; CARDELL, Carolina. Pigment-binder interactions in calcium-based tempera paints. Dyes and Pigments, v. 148, p. 236-248, 2018.",
                    "ROYAL SOCIETY OF CHEMISTRY. Periodic Table. London: Royal Society of Chemistry. Disponível em: https://periodic-table.rsc.org/."
                ],
                molecule_references=[
                    "Horton, M.K., Huck, P., Yang, R.X. et al. Accelerated data-driven materials science with the Materials Project. Nat. Mater. 24, 1522–1532 (2025). https://doi.org/10.1038/s41563-025-02272-0",
                    "Anubhav Jain, Shyue Ping Ong, Geoffroy Hautier, Wei Chen, William Davidson Richards, Stephen Dacek, Shreyas Cholia, Dan Gunter, David Skinner, Gerbrand Ceder, Kristin A. Persson; Commentary: The Materials Project: A materials genome approach to accelerating materials innovation. APL Mater. 1 July 2013; 1 (1): 011002. https://doi.org/10.1063/1.4812323"
                ],
                molecule_filename="calcium_carbonate.cif"
            ),
            # Unidentified pigments
            ChemicalCompound(
                name="Óxido de cromo(III) (Possível)",
                formula="Cr₂O₃",
                structure="Pigmento inorgânico verde com estrutura cristalina do tipo coríndon. Os centros Cr(III) encontram-se coordenados a seis átomos de oxigênio em ambientes octaédricos; o material apresenta elevada estabilidade química e resistência à luz.",
                color_hex="#41472F",
                history=None,
                color_explanation=None,
                curiosities=None,
                references=[
                    "AYUB, I. et al. Tin-, titanium-, and magnesium-doped α-Cr₂O₃: characterisation and rationalisation of the structures. Solid State Communications, v. 123, n. 3–4, p. 141–145, 2002. DOI: 10.1016/S0038-1098(02)00213-2. Disponível em: https://doi.org/10.1016/S0038-1098(02)00213-2",
                    "MUSEUM OF FINE ARTS, BOSTON. Chromic oxide. CAMEO: Conservation and Art Materials Encyclopedia Online. Boston: MFA, s.d.-c. Disponível em: https://cameo.mfa.org/wiki/Chromic_oxide"
                ],
                molecule_references=[
                    "Horton, M.K., Huck, P., Yang, R.X. et al. Accelerated data-driven materials science with the Materials Project. Nat. Mater. 24, 1522–1532 (2025). https://doi.org/10.1038/s41563-025-02272-0",
                    "Anubhav Jain, Shyue Ping Ong, Geoffroy Hautier, Wei Chen, William Davidson Richards, Stephen Dacek, Shreyas Cholia, Dan Gunter, David Skinner, Gerbrand Ceder, Kristin A. Persson; Commentary: The Materials Project: A materials genome approach to accelerating materials innovation. APL Mater. 1 July 2013; 1 (1): 011002. https://doi.org/10.1063/1.4812323"
                ],
                molecule_filename="chromic_oxide.sdf"
            ),
            ChemicalCompound(
                name="Hematita (Possível)",
                formula="α-Fe₂O₃",
                structure="Componente de pigmentos terrosos; presença não confirmada na pintura. Óxido de ferro(III) de fórmula α-Fe₂O₃, com estrutura cristalina do tipo coríndon, constituída por centros Fe(III) em coordenação aproximadamente octaédrica com oxigênio, formando unidades FeO₆.",
                color_hex="#635147",
                history=None,
                color_explanation=None,
                curiosities=None,
                references=[
                    "MUSEUM OF FINE ARTS, BOSTON. Hematite. CAMEO: Conservation and Art Materials Encyclopedia Online. Boston: MFA, s.d.-d. Disponível em: https://cameo.mfa.org/wiki/Hematite",
                    "ROBERTS, A. P. et al. Magnetic Domain State and Anisotropy in Hematite (α-Fe₂O₃) From First-Order Reversal Curve Diagrams. Journal of Geophysical Research: Solid Earth, 2021. DOI: 10.1029/2021JB023027. Disponível em: https://agupubs.onlinelibrary.wiley.com/doi/10.1029/2021JB023027"
                ],
                molecule_references=[
                    "Horton, M.K., Huck, P., Yang, R.X. et al. Accelerated data-driven materials science with the Materials Project. Nat. Mater. 24, 1522–1532 (2025). https://doi.org/10.1038/s41563-025-02272-0",
                    "Anubhav Jain, Shyue Ping Ong, Geoffroy Hautier, Wei Chen, William Davidson Richards, Stephen Dacek, Shreyas Cholia, Dan Gunter, David Skinner, Gerbrand Ceder, Kristin A. Persson; Commentary: The Materials Project: A materials genome approach to accelerating materials innovation. APL Mater. 1 July 2013; 1 (1): 011002. https://doi.org/10.1063/1.4812323"
                ],
                molecule_filename="hematite.sdf"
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