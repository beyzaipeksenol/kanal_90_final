from flask import Flask, render_template, request, jsonify
import sqlite3
from seed import DB, init
app = Flask(__name__)
init()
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
    with sqlite3.connect(DB) as con:
        con.row_factory = sqlite3.Row
        if request.method == 'GET':
            return jsonify([dict(r) for r in con.execute('SELECT * FROM icerik ORDER BY id')])
        data = request.get_json(silent=True)
        if not isinstance(data, dict): return jsonify(hata='Geçersiz veri.'),400
        fields = [data.get(k,'') for k in ('baslik','aciklama','bilgi')]
        if not all(isinstance(v,str) for v in fields): return jsonify(hata='Geçersiz alan.'),400
        baslik, aciklama, bilgi = [v.strip() for v in fields]
        if not baslik or not aciklama: return jsonify(hata='Başlık ve açıklama boş olamaz.'),400
        cur = con.execute('INSERT INTO icerik(baslik,aciklama,bilgi) VALUES (?,?,?)',(baslik,aciklama,bilgi))
        return jsonify(id=cur.lastrowid),201
if __name__ == '__main__': app.run(debug=True)
