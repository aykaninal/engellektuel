# WordPress ve merkezi hizmet için geçiş planı

Bu öneri kurulu siteleri değiştirmez. İlk pilotu yalıtılmış bir WordPress sitesinde yapın.

## Başlangıç durumu

- Depo 7262ec9 içindeki WordPress eklentisi 1.11.3. wordpress/hosted.php site anahtarını doğruluyor. central/embed.mjs etkin hizmetleri merkezi yapılandırmadan okuyor.
- Ayrı dağıtılan 1.12.9 paketinde yükleyici ve çerez betiği yerel. wordpress/consent.php karşılığı olan dosyada enabled değeri 1, menü ayarlarında credits değeri 0. Bu paket depo derlemesiyle aynı değil. Önce 1.12.9 kaynaklarını ve üretim betiklerini karşılaştırın. Eski ZIP ile yükseltme yapmayın.

## Pilot

1. Yerel kurulumu koruyun. Yöneticiye hizmet adresini, gönderilen verileri, saklama süresini, marka görünümünü ve bağlantıyı kesme yolunu açıklayın. Bağlanmadan harici istek göndermeyin.
2. HTTPS ve alan adı doğrulamasından sonra siteye özel anahtar kullanın. İlk bağlantıda serviceMode değerini açıkça accessibility gönderin. API gizlilik adresi varsa both seçebiliyor. Yeni kurulumda yerel çerez seçeneğini de kapalı başlatın. Mevcut tercihleri koruyun.
3. Hizmet, site ayarlarını yönetip sürümlü menüyü sunacak. Yönetici çerezleri açtığında gizlilik adresini ve politika sürümünü doğrulayın. Yerel kapatma öncelikli olsun. Aynı sayfada iki panel başlatmayın.
4. Yerel tanıtımı varsayılan kapalı tutun. Ücretsiz hizmette sabit marka yalnız hizmetin ürettiği arayüz için değerlendirilsin. WordPress.org inceleme ekibiyle kapsamı netleştirin. Ek tanıtım bağlantıları ayrı onaya bağlı kalsın. [Eklenti kuralları, maddeler 6–10](https://developer.wordpress.org/plugins/wordpress-org/detailed-plugin-guidelines/).
5. Pilot sırasında kullanılabilirliği, hata oranını, istek sayısını ve aktarılan veri miktarını izleyin. Aylık maliyeti ölçümden sonra hesaplayın.

## Kabul ve geri dönüş

- Temiz kurulumda yalnız menü yüklenir. Çerez betiği ve izin kaydı isteği yoktur. Açıldığında kabul, ret ve geri alma çalışır. Yerel kapatma merkezi ayarı geçersiz kılar.
- Yanlış alan adı, zaman aşımı ve sertifika hatasında sayfa kullanılabilir kalır. İzin gerektiren betikler onay olmadan başlamaz. Klavye, ekran okuyucu ve mobil görünümü kontrol edin.
- Pilot öncesi ayarları ve çalışan paketi yedekleyin. Sorunda merkezi yükleyiciyi devreden çıkarın, önceki yerel paketi ve ayarları geri yükleyin. İzin kayıtlarını silmeden yeniden test edin. Birleştirme ve canlı yayın ayrı onay gerektirir.
