# Engellektüel · Erişilebilirlik ve çerez tercihleri

[WordPress sayfaları, eklentiler ve teslim sürümleri](wordpress-tracking/README.md)

Bu depo, erişilebilirlik menüsü, çerez izinleri, tarayıcılar, üye paneli ve WordPress dağıtımlarının kaynaklarını içerir. GitHub'a kayıt yapmak canlı yayın adımı değildir.

## Yerel kurulum

Node.js 24, npm ve Python 3.12 ile doğrulandı. Komutları depo kökünde Bash üzerinden çalıştırın.

```sh
npm ci
node scripts/prepare-local.mjs
npm run build
node --test tests/*.test.mjs central/tests/*.test.mjs
npm run dev
```

Önizlemeyi http://127.0.0.1:4173 adresinden açın. Hazırlık betiği yerel bir hosting.json oluşturur ve mevcut dosyanın üzerine yazmaz. Üretim kimliklerini kullanmayın. D1 gerektiren işlemler için yerel şemayı önizlemeden önce hazırlayın.

```sh
npx wrangler d1 migrations apply DB --config central/wrangler-preview.json --local
```

## Kaynak haritası

| Yol | İçerik |
| --- | --- |
| src, standalone | Erişilebilirlik bileşeni, izin kodu ve bağımsız kurulum |
| site, site-locales | Sayfa kaynakları, tarayıcılar, görseller ve çeviriler |
| central | Worker, üyelik, izin API'leri ve panel |
| db, drizzle | Şema ve sıralı SQL geçişleri |
| wordpress, wordpress-content | Eklenti ve içerik kaynakları |
| build.py, build_*.py | Sayfaları ve indirilebilir paketleri üretir |
| tests, central/tests | Yerel testler ve entegrasyon senaryoları |

**dist klasörünü silmeyin.** İlk aktarımda 51 statik dosya burada izleniyor. Derleme bazılarını doğrudan okur. Yeni çıktılar, ZIP paketleri ve sunucu derlemesi hariç tutulur. İzlenen dosyaları görmek için `git ls-files dist` kullanın. Marka görsellerini yeniden üretmek için ayrıca Inkscape gerekir.

## Doğrulama kapsamı

İlk aktarımda temiz kaynak kopyasında derleme ve 141 Node.js testi geçti. Tarayıcıdaki izin denetimleri için tests/consent-controls.browser.html dosyasını inceleyin. PHP testlerini yalnızca yalıtılmış WordPress kurulumunda, gerçek posta gönderimi kapalıyken çalıştırın. Bu iki entegrasyon kontrolü ilk aktarımda yapılmadı.

[Sürüm süreci](CONTRIBUTING.md) · [Değişiklikler](CHANGELOG.md) · [Gizli bilgiler](SECURITY.md)
