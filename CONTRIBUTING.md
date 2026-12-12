# Geliştirme ve sürüm süreci

1. Güncel main üzerinden feat/kisa-ad veya fix/kisa-ad dalı açın. Her değişikliği kapsamı açıklayan ayrı bir commit ile kaydedin.
2. README'deki derleme ve testleri çalıştırın. Menü değişikliklerinde klavye, odak sırası, ekran okuyucu ve mobil görünümü kontrol edin. İzinleri kabul, ret ve geri alma akışlarında sınayın.
3. git diff --cached ve git diff --cached --check çıktılarını inceleyin. PR açıklamasına test sonuçlarını, bekleyen kontrolleri ve geri alma adımını yazın.
4. Sürüm hazırlarken package.json ve kilit dosyasını birlikte güncelleyin. Geriye uyumlu düzeltme için yama, yeni işlev için alt, uyumsuz değişiklik için ana sürüm numarasını artırın. WordPress eklentilerinin kendi sürümlerini ayrıca kontrol edin.
5. CHANGELOG.md içindeki bekleyen kayıtları tarihli sürüm başlığına taşıyın. İncelenmiş main commit'ini onaydan sonra vX.Y.Z biçiminde etiketleyin. Yayın ayrı bir işlemdir.

Geri alma için yeni dalda git revert ile ilgili commit'i geri çevirip testleri tekrarlayın. Veritabanı değişikliklerinde önce yalıtılmış kopyada veri kaybı riskini değerlendirin. Git geri alma işlemi veritabanını geri yüklemez.
