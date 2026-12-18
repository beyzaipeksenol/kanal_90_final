from flask import Flask, render_template, request, jsonify
import sqlite3
import uuid
from pathlib import Path
from seed import DB, init
from werkzeug.exceptions import RequestEntityTooLarge

app = Flask(__name__)
app.config['MAX_CONTENT_LENGTH'] = 8 * 1024 * 1024
IMAGE_DIR = Path(app.static_folder) / 'images'
ALLOWED_IMAGE_EXTENSIONS = {'.jpg', '.jpeg', '.png', '.webp', '.gif'}
init()


@app.errorhandler(RequestEntityTooLarge)
def request_too_large(_error):
    return jsonify(hata='Görsel boyutu en fazla 8 MB olabilir.'), 413


@app.get('/')
def index():
    with sqlite3.connect(DB) as con:
        count = con.execute('SELECT COUNT(*) FROM icerik').fetchone()[0]
    return render_template('index.html', count=count)
@app.get('/icerikler')
def icerikler(): return render_template('icerikler.html')
@app.get('/ekle')
def ekle(): return render_template('ekle.html')
@app.get('/hakkinda')
def hakkinda(): return render_template('hakkinda.html')
@app.route('/api/icerikler', methods=['GET','POST'])
def api():
    if request.method == 'GET':
        with sqlite3.connect(DB) as con:
            con.row_factory = sqlite3.Row
            return jsonify([dict(r) for r in con.execute('SELECT * FROM icerik ORDER BY id')])

    image_file = None
    if request.is_json:
        data = request.get_json(silent=True)
        if not isinstance(data, dict): return jsonify(hata='Geçersiz veri.'),400
        fields = [data.get(k,'') for k in ('baslik','aciklama','bilgi')]
    else:
        fields = [request.form.get(k, '') for k in ('baslik','aciklama','bilgi')]
        image_file = request.files.get('gorsel')

    if not all(isinstance(v,str) for v in fields): return jsonify(hata='Geçersiz alan.'),400
    baslik, aciklama, bilgi = [v.strip() for v in fields]
    if not baslik or not aciklama: return jsonify(hata='Başlık ve açıklama boş olamaz.'),400

    image_path = None
    saved_image = None
    if image_file and image_file.filename:
        extension = Path(image_file.filename).suffix.lower()
        if extension not in ALLOWED_IMAGE_EXTENSIONS:
            return jsonify(hata='Yalnızca JPG, PNG, WEBP veya GIF görselleri yüklenebilir.'),400
        IMAGE_DIR.mkdir(parents=True, exist_ok=True)
        saved_image = IMAGE_DIR / f'{uuid.uuid4().hex}{extension}'
        image_path = f'images/{saved_image.name}'
        try:
            image_file.save(saved_image)
        except OSError:
            if saved_image.exists():
                saved_image.unlink()
            return jsonify(hata='Görsel dosyası kaydedilemedi.'),500

    try:
        with sqlite3.connect(DB) as con:
            cur = con.execute(
                'INSERT INTO icerik(baslik,aciklama,bilgi,image_path) VALUES (?,?,?,?)',
                (baslik,aciklama,bilgi,image_path))
    except sqlite3.Error:
        if saved_image is not None and saved_image.exists():
            saved_image.unlink()
        raise
    return jsonify(id=cur.lastrowid, image_path=image_path),201


if __name__ == '__main__': app.run(debug=True)
