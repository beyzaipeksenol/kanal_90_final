import sqlite3
from pathlib import Path
ROOT = Path(__file__).resolve().parent
DB = ROOT / 'data' / 'site.db'
def init():
    DB.parent.mkdir(exist_ok=True)
    with sqlite3.connect(DB) as con:
        con.executescript((ROOT / 'schema.sql').read_text(encoding='utf-8'))
        columns = {row[1] for row in con.execute('PRAGMA table_info(icerik)')}
        if 'image_path' not in columns:
            con.execute('ALTER TABLE icerik ADD COLUMN image_path TEXT')
        if not con.execute('SELECT COUNT(*) FROM icerik').fetchone()[0]:
            con.executemany('INSERT INTO icerik(baslik,aciklama,bilgi) VALUES (?,?,?)', [
                ('Avrupa Yakası','Nişantaşı çevresinde aile, iş ve arkadaşlık ilişkilerini mizahla anlatan bir sitcom.','2004 · Dizi · Komedi'),
                ('İkinci Bahar','Samimiyeti ve mahalle kültürüyle hatırlanan bir aile hikâyesi.','1998 · Dizi · Dram'),
                ('Vizontele','Bir kasabanın televizyonla tanışmasını sıcak bir mizahla anlatır.','2001 · Film · Komedi'),
                ('Asmalı Konak','Kapadokya atmosferinde aile gelenekleri ve aşkı konu alır.','2002 · Dizi · Dram'),
                ('Ekmek Teknesi','Mahalle dayanışmasını ve gündelik hayatı anlatan sıcak bir hikâye.','2002 · Dizi · Aile'),
                ('Babam ve Oğlum','Aile bağları ve geçmişle yüzleşme üzerine duygusal bir film.','2005 · Film · Dram'),
                ('Çiçek Taksi','Bir taksi durağının renkli karakterleri ve gündelik maceraları.','1995 · Dizi · Komedi'),
                ('Hababam Sınıfı Merhaba','Okul hayatına nostaljik bir komediyle yeniden bakar.','2004 · Film · Komedi')])
if __name__ == '__main__': init()
