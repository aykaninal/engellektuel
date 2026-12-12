# Mimari

## Teknolojiler
- Node.js ES modules, esbuild, Wrangler ve JavaScript tabanlı Cloudflare Worker.
- Python 3 içerik/site üretimi ve WordPress ZIP paketleme betikleri.
- D1 uyumlu SQL, Drizzle ORM/Kit ve drizzle/ altındaki sıralı geçişler.
- WordPress PHP kaynakları wordpress/ ve wordpress-content/ altında.
- Statik web arayüzü HTML, CSS, JavaScript ve JSON dil dosyalarıdır.

## Akış
- build.py ve build_*.py kaynaklardan dist çıktısını ve dağıtım arşivlerini üretir.
- central/build-worker.mjs, Worker dağıtım girişini dist/server altında derler.
- central/worker.mjs istekleri modül yönlendiricilerine verir. accounts, api, scanners, members ve feedback modülleri işleri paylaşır.
- src/ ve standalone/ eklenebilir bileşenleri, site/ tarayıcı ve site içeriğini tutar.
- db/ ve drizzle/ veritabanı tanımlarını taşır.

## Önemli
- Bazı derleme adımları izlenen dist statik varlıklarını girdi olarak okur. Tüm dist'i temizlemek derlemeyi bozabilir.
- .openai/hosting.json yerel proje metadatasıdır ve repoda tutulmaz. CI betiği güvenli yerel dosyayı oluşturur.
- CI yayın yapmaz. Üretim hesapları ve kimlikleri belgeye veya repoya konmaz.