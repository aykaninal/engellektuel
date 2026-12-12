# Yayın ve dağıtım

GitHub Actions yalnızca derleme ve otomatik test içindir. Workflow içinde deploy adımı, üretim anahtarı veya ücretli servis yoktur.

Mevcut mimaride Worker derlemesi Wrangler'a, SQL geçişleri D1'e, WordPress paketleri ise build betiklerine dayanır. Bu depo ayarları yerel önizleme içindir. Üretime yayın, üretim DB migrasyonu ve WordPress yüklemesi bu proje hazırlık aşamasının parçası değildir.

Herhangi bir gelecekteki yayın için ayrı bir plan ve Aykan'ın açık onayı gerekir. Önce staging/önizleme, yedekleme, migration değerlendirmesi, geri dönüş adımı ve doğrulama listesi hazırlanmalıdır.