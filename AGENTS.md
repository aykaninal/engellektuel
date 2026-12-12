# Proje talimatları

- Mevcut 1.8.0 davranışlarını koruyun. Önce ilgili modül ve testleri okuyun. Çalışan özellikleri yeniden yazmayın.
- Her iş için main tabanlı kısa ömürlü dal açın. Test edip Pull Request hazırlayın. Birleştirme ve yayın Aykan'ın onayından sonra yapılır.
- Canlı siteye, üretim veritabanına ve gerçek kullanıcı verilerine dokunmayın. Yeni özellik bu hazırlık aşamasının kapsamı dışındadır.
- Gizli değerleri ve kişisel verileri commit etmeyin. .env, .dev.vars, hosting ayarları, yedekler, üyelik verileri ve izin makbuzlarını dışarıda tutun. Sızıntı görürseniz durun.
- Node 24, Python 3.12 gereklidir. README, TESTING ve DEPLOYMENT yönergelerine uyun.
- Çeviri anahtarlarını mevcut JSON dosyalarıyla uyumlu tutun. Yerelleştirme mimarisi ROADMAP kararı alınmadan değiştirilmez.
- GitHub Actions sadece derleme ve test yapar. Yayın, ücretli servis veya üretim sırrı eklemeyin.
## WordPress güncellemeleri

Sonraki site ve eklenti güncellemelerinde önce GitHub main dalını ve açık PR'leri inceleyin. wordpress-tracking/README.md ile versions.json kayıtlarını referans alın. İlgili teslim paketini scripts/wp-track.py ile karşılaştırın. Farkları açıklamadan eski derlemeyi temel almayın. Değişiklikte dosya kayıtlarını, sürüm tablosunu ve CHANGELOG.md dosyasını birlikte güncelleyin.
