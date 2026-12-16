# Totem Interativo de Pigmentos

Aplicação web que permite explorar, a partir do celular, a composição química dos pigmentos de uma pintura exibida em um totem. O visitante aponta a câmera para a obra, toca em uma região da imagem e consulta informações sobre o pigmento correspondente, incluindo a visualização tridimensional de sua estrutura molecular.

O projeto foi desenvolvido na Universidade Federal de Pelotas (UFPel), em cooperação com os cursos de Química e Artes Visuais, como Trabalho de Conclusão de Curso em Ciência da Computação.

O desenvolvimento da aplicação foi voltado para uma das obras da artista pelotense Benette Casaretto Motta, com dados de pigmentos provenientes de estudos arqueométricos da equipe de Química da UFPel. A ferramenta, no entanto, é genérica: qualquer pintura pode ser cadastrada, desde que o usuário forneça sua imagem, uma máscara de cores e os dados dos pigmentos (ver [Dados necessários](#dados-necessários)).

## Funcionamento

O sistema é formado por duas interfaces web que compartilham um mesmo servidor:

- **Totem:** exibe a pintura cercada por quatro marcadores ArUco e um QR Code de acesso.
- **Celular:** acessado pelo QR Code, usa a câmera do dispositivo para detectar os marcadores e delimitar a área da obra na tela.

Ao tocar em um ponto da pintura detectada, a coordenada é convertida para o plano da obra por homografia e comparada com uma máscara de cores, que associa cada região a um pigmento. As informações do pigmento são então exibidas em um painel lateral.

Todo o processamento de imagem ocorre no navegador do usuário. O servidor fornece apenas os arquivos estáticos e os dados.

## Funcionalidades

- Detecção de marcadores ArUco em tempo real (dicionário `4x4_50`)
- Identificação do pigmento a partir do ponto tocado
- Painel com nome, fórmula, estrutura, contexto histórico, origem da cor, curiosidades e referências
- Visualização 3D interativa das moléculas dos compostos
- Seção de informações sobre a artista
- Leitura em voz alta dos conteúdos (síntese de fala do navegador)

## Tecnologias

- **Front-end:** HTML, CSS, JavaScript, OpenCV.js, 3Dmol.js
- **Back-end:** Python, Flask, SQLAlchemy, Marshmallow
- **Banco de dados:** PostgreSQL (SQLite como alternativa)

## Instalação

```bash
git clone https://github.com/MiguelKG/Chemistry_And_Art_Museum_Stand
cd Chemistry_And_Art_Museum_Stand

python -m venv venv
source venv/bin/activate

pip install -r requirements_py.txt
```

### Bibliotecas JavaScript

O projeto carrega as bibliotecas localmente, sem depender de internet. Baixe os arquivos abaixo e coloque-os em `static/lib/`:

- `opencv.js`
- `3Dmol-min.js`

## Dados necessários

O repositório conta com informações textuais e modelos moleculares (`static/molecules/`) de exemplo referentes à obra para a qual foi inicialmente concebido. As imagens da pintura original e da artista não são distribuídas neste repositório.

**Para cadastrar suas próprias obras:** o `seed.py` popula as informações no banco (artista, compostos, pintura e vínculos entre pigmentos e cores da máscara). Para usar seu próprio conteúdo, edite as listas presentes no arquivo seguindo o mesmo formato e coloque os arquivos de imagem e de moléculas com os nomes ali referenciados em suas respectivas pastas.

| Pasta | Conteúdo |
|---|---|
| `static/paintings/` | Imagem da pintura |
| `static/masks/` | Máscara de cores da pintura |
| `static/artists/` | Foto do artista |
| `static/molecules/` | Modelos `.sdf` ou `.cif` dos compostos, para novos pigmentos |

**Máscara de cores:** é uma cópia simplificada da pintura em que cada área de pigmento recebe uma cor sólida. Essa cor deve coincidir com o valor `mask_color_hex` cadastrado para o pigmento correspondente. A cor `#ff00ff` é reservada à região que abre a seção do artista, normalmente a assinatura (constante `ARTIST_SIGNATURE_COLOR` em `static/js/phone.js`).

## Configuração

Copie o arquivo de exemplo e edite as variáveis:

```bash
cp .env.example .env
```

| Variável | Descrição |
|---|---|
| `SERVER_IP` | Endereço do servidor, usado para gerar o QR Code (ex.: `https://<ip-do-servidor>:8000`) |
| `DATABASE_URL` | String de conexão do banco (ex.: `postgresql://usuario:senha@localhost:5432/museum_db`) |
| `DEBUG` | Modo de depuração do Flask |

## Execução

```bash
python seed.py    # cria as tabelas e popula o banco (apaga dados existentes)
python main.py    # inicia o servidor na porta 8000
```

Acesse `https://<ip-do-servidor>:8000` para abrir o totem e escaneie o QR Code com o celular.

A câmera exige HTTPS. O servidor usa um certificado autoassinado, portanto o navegador exibirá um aviso de segurança que deve ser confirmado manualmente.

## Estrutura

```
.
├── main.py               # Inicialização do Flask
├── views.py              # Rotas e API
├── models.py             # Modelos e schemas
├── database.py           # Instâncias do banco e do Marshmallow
├── seed.py               # Carga inicial dos dados
├── requirements_py.txt   # Dependências Python
├── requirements_js.txt   # Instruções das bibliotecas JavaScript
├── .env.example          # Exemplo de variáveis de ambiente
├── templates/
│   ├── pc.html           # Interface do totem
│   └── phone.html        # Interface do celular
└── static/
    ├── aruco_markers/    # Marcadores ArUco (IDs 0 a 3)
    ├── css/              # Estilização dos clientes
    ├── js/               # Lógica dos clientes
    ├── masks/            # Máscaras de cor das pinturas
    ├── molecules/        # Modelos moleculares (.sdf e .cif)
    ├── lib/              # opencv.js e 3Dmol-min.js (não versionado)
    ├── paintings/        # Imagens das pinturas (não versionado)
    └── artists/          # Fotos dos artistas (não versionado)
```

## Como citar

Se este projeto ou o texto do trabalho forem úteis para você, cite:

CARRARO, Miguel. Desenvolvimento de totem interativo integrando química e artes visuais baseado em interação web mobile. 2026. 56 f. Trabalho de Conclusão de Curso (Bacharelado em Ciência da Computação) – Centro de Desenvolvimento Tecnológico, Universidade Federal de Pelotas, Pelotas, 2026.

## Créditos

- **Pigmentos identificados:** LOPES, L. Q. et al. Investigação e contextualização de técnicas e materiais da artista pelotense Benette Casaretto Motta - ações preliminares. *Revista Eletrônica Ventilando Acervos*, v. especial, n. 1, p. 90-105, 2023.
- **Modelos moleculares:** [Materials Project](https://materialsproject.org/) e [PubChem](https://pubchem.ncbi.nlm.nih.gov/).
