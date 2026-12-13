# Engellektüel • Devam notu

## SaaS merkez güncellemesi 1.2.2

Merkezin bildirdiği ve indirdiği müşteri eklentisi 1.14.1 sürümüdür. Paketleme işlemi aynı müşteri ZIP dosyasını siteye ve merkeze ekler. Engellektuel-Merkez-1.2.2.zip hizmeti sunan WordPress sitesine yüklenir. Sonraki eşitlemede 1.14.0 kullanan bağlı kurulum güncelleme bildirimi alır.


## WordPress 9.16.4 · Ana sayfa, üyelik ve kurulum

Ürün tanıtımı gerçek menünün üst kısmını gösterir. Eğitim kartının metni üstten hizalanır. Altı platform ana sayfada ve üye panelinde görünür. Panel, kişiye özel kurulum için mevcut hizmet API’sini kullanır. Manuel platform tercihi site adresine göre bu tarayıcıda saklanır. WordPress indirmeleri 1.14.1 paketini kullanır. Bireysel kayıtta parola tekrarı ve iki alanda göster/gizle düğmeleri eklenmiştir. Dil metinleri at/install-locales.json içindedir.


## Ortak menü ve WordPress 1.14.1

Bağımsız WordPress istemcisi 1.14.1 sürümünde profil açıklamalarını içerir. HTML, Wix, Magento, Shopify ve XenForo kurulum kodu aynı menu.js yükleyicisini çağırır. Ortak dağıtım ZIP dosyasındaki menu-v1.js ve menu-v2.js alan adının kök dizinine yerleştirilir. Mevcut menu.js yükleyicisi üyelik ve çerez seçeneklerini yönetmeye devam eder.

## WordPress 9.16.3 · Profil açıklamaları

Ana sayfa, ürün sayfası ve site paketinden dağıtılan yerel WordPress menüsü on profil kartında bağımsız bir soru işareti gösterir. Açıklama seçilen dilde açılır ve profil durumunu korur. Paketleme işlemi paylaşılan araç ile her iki müşteri ZIP kopyasına aynı düzeltmeyi uygular. İndirme adresleri korunur.


## WordPress 9.16.2 · Erişilebilirlik menüsü

Ürün sayfası `?eng_v9=erisilebilirlik&dil=tr` adresinde çalışır. Şablon accessibility-product.php, dil metinleri at/product-locales.json dosyasındadır. Menüyü sayfada açma, hızlı ayarlar, on profil ve sayfa gezgini eklendi. Kurulum bağlantısı ana sayfadaki kurulum bölümünü açar. Yayına almak için site paketini WordPress yönetiminde güncelleyin.


## 13 Aralık 2026 · WordPress 9.16.1

Tam simülatörün ilk HTML yanıtı, ekran okuyucu etiketleri, filtreler, doğrulama mesajları ve üç senaryo at/sim-locales.json üzerinden seçilen dilde sunulur. Her dil için üç görevin tamamı yerel WordPress üzerinde ziyaretçi olarak denendi. Blog bağlantılarında dil korunur; yazılar ile yönetimden yayımlanan politika metinleri kendi yayın dillerinde kalabilir.

Canlı HTTP uçlarında önceki sürümün Türkçe simülatör hatası doğrulandı. HTTPS gerektiren eğitim ve üyelik hedeflerine bu oturumdan 503 yanıtı alındı. Yeni ZIP yönetimden kurulduktan sonra aynı ziyaretçi yolculuğunu canlıda tekrarlayın.


## 13 Aralık 2026 · WordPress 9.16.0

Onaylanan ana sayfa ve header logosu site paketine işlendi. Önce wordpress-suite/engellektuel-v9 altındaki home.html, home-*.html, at/approved-home.js, at/approved-home.css ve at/common.js dosyalarını okuyun. Blog kartları WordPress yazılarını portal.php üzerinden alır.

Ana sayfa 12 dilde çalışır. Logo sloganı Türkçe, İngilizce, Rusça, Almanca ve Çince arasında iki saniyede bir döner. Hareketi azaltma tercihinde sabit görsel yüklenir. Masaüstü ve mobil tarayıcıda dil seçimi, sağdan sola düzen, örnek senaryolar, menü, indirme ve tarama yönlendirmeleri denendi. Canlı WordPress kurulumu ayrıca doğrulanmalıdır.

Mevcut üç kaynak arşiviyle aşağıdaki paketleme komutu çalıştırıldığında site için Engellektuel-V9.16.0-WordPress.zip üretilir. Çıktıdaki ana sayfa, önceki sürümün sabit ana sayfasının yerini alır. Merkez ve müşteri paketlerinin sürümleri aynıdır.


13 Aralık 2026 • feat/engellektuel-site-915 • main tabanı 7262ec9

Önce AGENTS.md, bu dosya, PROJECT_STATUS.md ve en son açık PR ile commit geçmişini karşılaştırın. Bu dalın main ile birleştiğini veya canlıya yüklendiğini varsaymayın. Yeni bir sürüm varsa onu esas alın. Mevcut özellikleri yeniden yazmayın.

## Nerede kaldık?

- wordpress-suite/engellektuel-v9 9.15.0 site paketidir. Üst menü, dil seçimi, logo ve sloganlar, alt bilgi, üye paneli ve ortak genişlikler at/common.js, at/common.css ve at/skip.css içindedir. Onaylı üst menüyü koruyun.
- home.html ana sayfadır. Eğitim ve simülatör kartları 2/3 ve 1/3 oranındadır. at/sim.js içinde vapur, üyelik ve alışveriş senaryoları vardır.
- Eğitim 12 dil, 6 ders ve 20 sorudur. Başarı eşiği 16 doğrudur. training.php, at/course.js, at/bank.php, at/certificate.html ve üye arşivini birlikte inceleyin. Sertifikada sınav puanı yoktur.
- Sayfalar menüsünde Engellektüel İletişim ile Alt Bilgi ve Sayfalar düzenleyicileri vardır. Sosyal simgeler, alt bağlantılar ve dil metinleri düzenlenebilir. Hakkımda ve iki politika için Türkçe kaynak bulunur. Diğer çeviriler ve politika yayını ayrıca kontrol edilmelidir. Yönetici notlarını yayımlamayın.
- wordpress-suite/engellektuel-cloud 1.2.1 merkez hizmetidir. wordpress-suite/erisim-dugmesi 1.14.0 müşteri eklentisidir. Çerez yönetiminin yeni kurulumda kapalı kalmasını koruyun. Kök dizindeki eski WordPress derleme süreci bu üç paketi üretmez.

## 9.15.0 sürümünün önceki notları

Ana sayfada Eklenti indir bölümünün mevcut görünümü beğenilmedi. guest.html içindeki gölge DOM stilinde son main kenar boşluğu kuralı masaüstü hizalamasını geçersiz kılıyor. Yeni açık renkli iki sütunlu Sitenize ekleyin taslağı onay bekliyor. Uygulamadan önce taslağı teyit edin. Başlık, rehber ve kartları mobilde ve 12 dilde kontrol edin. İndirme paketlerini sessizce değiştirmeyin. Site ZIP dosyasındaki eski 1.12.6 kopyaları ile 1.14.0 müşteri paketinin hangi kanallarda sunulduğunu ayrıca inceleyin.

Canlı HTTPS, merkezi hesap bağlantısı, e-posta teslimi ve gerçek kurulumun durumu ayrıca doğrulanmalı. Eğitim istatistiklerinin toplu raporlanmasını üretimde doğrulanmış saymayın. WordPress veri tabanı bu depoya dahil değildir.

## Yeniden paketleme

Engellektuel-915-Kaynak-Paketleri.zip dosyasını proje sahibinin dosyalarından alın ve depo dışında açın. İçindeki üç ZIP'i açmadan aynı klasörde tutun. Görseller, yerleşik medya, indirilebilir arşivler ve iletişim değerleri bu kaynaklardan tamamlanır. Ham şablonları doğrudan WordPress'e yüklemeyin.

```sh
python3 wordpress-suite/package.py /path/to/inputs /path/to/output
```

sources.json girdi özetlerini tutar. Şablonlarda __CONTACT_ ve __MEDIA_ alanlarını koruyun. 9.15.0 aktarımında üç arşivdeki 227 dosyanın içeriği birebir doğrulandı. Paketleme ZIP üst bilgilerini değiştirebilir. Merkez içindeki dağıtım ZIP'i kaynak arşivden gelir. Müşteri sürümü değişince bağımlı paket ve sürüm bilgileri de güncellenmelidir.

Kök derleme, dil doğrulama ve 141 Node testi geçti. Bu testler paketlerin tüm davranışlarını kapsamaz. Yeni admin ekranının kaydetme, taslak, yayın, geri alma ve dil geçişleri yerel WordPress ve tarayıcı denemelerinde kontrol edildi. Bir sonraki değişiklikte bu dosyayı güncelleyin.
