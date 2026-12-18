# Kanal 90
90’lar ve 2000’lerin Türk dizi ve filmlerini tanıtan rehber.
## Kurulum
`python -m pip install -r requirements.txt`
`python seed.py`
`python app.py`
Tarayıcı: http://127.0.0.1:5000
SQLite data/site.db otomatik oluşturulur; mevcut kayıtlar korunur. Eski veritabanlarına `image_path` alanı otomatik eklenir. Şema: icerik(id, baslik, aciklama, bilgi, olusturma, image_path). GET /api/icerikler görsel yolunu da içeren JSON liste döndürür. POST aynı uçta başlık, açıklama ve bilgi alanlarını alır; form gönderimlerinde isteğe bağlı JPG, PNG, WEBP veya GIF görselini `static/images` içine kaydedip yolunu veritabanına yazar (en fazla 8 MB). JSON POST kullanımı geriye dönük olarak desteklenir.
GitHub bağlantısı: öğrenci ekleyecek.
