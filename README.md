# Kanal 90
90’lar ve 2000’lerin Türk dizi ve filmlerini tanıtan rehber.
## Kurulum
`python -m pip install -r requirements.txt`
`python seed.py`
`python app.py`
Tarayıcı: http://127.0.0.1:5000
SQLite data/site.db otomatik oluşturulur; mevcut kayıtlar korunur. Şema: icerik(id, baslik, aciklama, bilgi, olusturma). GET /api/icerikler JSON liste döndürür; POST aynı uçta başlık, açıklama ve bilgi alır; başarılı kayıt 201, geçersiz veri 400.
GitHub bağlantısı: öğrenci ekleyecek.
