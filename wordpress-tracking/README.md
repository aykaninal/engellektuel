# WordPress sürüm takibi

13 Aralık 2026 itibarıyla hazırlanan dosyalar esas alındı. Bu tablo canlı sitenin kurulu sürümlerini göstermez.

| Paket | Teslim sürümü | Başlangıç dosyası |
| --- | --- | --- |
| Merkezi Menü | 1.2.0 | engellektuel-merkez/merkez.php |
| Engellektüel V9 site | 9.7.2 | engellektuel-v9/engellektuel-v9.php |
| Erişilebilirlik ve çerez yönetimi | 1.12.6 | erisim-dugmesi/erisim-dugmesi.php |
| Ayrı içerik eklentisi | 1.16.10 | engellektuel-icerik/engellektuel-icerik.php |

[Dosya listesi ve SHA-256 değerleri](versions.json) teslim paketlerinin içeriğini tanımlar. Depodaki 1.8.0 uygulamasının wordpress ve wordpress-content kaynakları ayrı bir geliştirme hattıdır. Oradaki 1.11.3 ve 1.16.3 başlıkları bu teslimlerden eskidir. Bu dizin tek başına paketlerin kaynak kodunu içermez. Eski derlemeyi teslim sürümünün üzerine kurmayın.

## Sayfa ve bileşen haritası

| Alan | Paket içindeki dosyalar | Kontrol |
| --- | --- | --- |
| Ana sayfa | home.html, portal.php | Üç kart, başlık ve özet hizası |
| Üyeliksiz kurulum | guest.php, guest.html, downloads/ | Altı indirme, kurulum rehberi ve Wix betiği |
| Blog | extra.php, blog-shell.html | /?eng_v9=blog&dil=tr, kapaklar, sayfalama |
| Yazı detayı | portal.php, blog-shell.html | Etiketler, yorum, üst ve alt menü |
| Demo | demo.html | Menü ve seçili dilde kılavuz |
| İletişim ve kılavuz | contact-*.html, guide-*.html | 12 dilde bağlantılar |
| Üyelik | member/portal.php, member/account/ | Giriş, siteler, indirilen eklenti |
| Politikalar ve hizmetler | extra.php | Çerez ve gizlilik bağlantıları |
| Yönetici paneli | admin-nav.php, consent-admin.php, assets/dashboard.css | Tek Engellektuel menüsü ve iki ayar ekranı |

## Sonraki değişiklikler

1. GitHub üzerinde güncel main dalını alın. Açık PR varsa aynı dosyaları etkileyip etkilemediğine bakın. Bu kayıttaki sürümü ve başlangıç commit kimliğini doğrulayın.
2. İlgili paketi aşağıdaki komutla kontrol edin. Tek paket için yalnızca o seçeneği kullanabilirsiniz. Fark varsa dosyaları inceleyin ve doğru kaynağı belirlemeden ilerlemeyin.
3. Ayrı dalda kaynakları değiştirin. PHP sürümünü, ilgili sabitleri ve tabloyu güncelleyin. Eklenti değiştiğinde site içindeki indirilebilir kopyayı da güncelleyin.
4. Yeni paketleri hazırlayın. Bilinçli sürüm değişikliğinde aşağıdaki komuta `--record` ekleyin. Ardından aynı komutu bu seçenek olmadan tekrarlayın. Değişen dosyaları ve sürümleri PR içinde inceleyin.
5. İzole WordPress üzerinde kurulum, yükseltme, kaldırma ve sayfa testlerini yapın. Onaydan sonra birleştirin. Yayın ayrı bir adımdır.

```sh
python3 scripts/wp-track.py --center Engellektuel-Merkez-1.2.0.zip --site Engellektuel-V9.7.2-Site.zip \
  --plugin Engellektuel-WordPress-1.12.6.zip \
  --content Engellektuel-Icerik-1.16.10.zip
```

Parametresiz kontrol yalnızca kayıt yapısını ve site ile eklenti arasındaki eşleşmeyi doğrular. ZIP verildiğinde dosyalar diske çıkarılmadan karşılaştırılır. Site içindeki eklenti için iç dosya listesinin ve sürümün sıralanmış JSON özet değeri kullanılır. Böylece sıkıştırma tarihi değişse bile aynı içerik tanınır. Üye kayıtlarını, özel bağlantı anahtarlarını ve sunucu ayarlarını eklemeyin.

## WordPress.org için ayrı test paketi

Engellektuel-WordPress-1.12.7.zip yalnızca dizin adayıdır. Site paketindeki 1.12.6 değişmedi. GPLv2 veya sonrası lisansı, yerel betikler, isteğe bağlı tanıtım bağlantıları ve mobil çerez bildirimi düzeltmesi eklendi. WordPress 6.2.6 üzerinde yükseltme ve 6.5.5 üzerinde temiz kurulum PHP 8.3 ile sınandı. Resmî Plugin Check ve güncel WordPress sürümünde doğrulama bekliyor.

SHA-256 `4a626f5a2c56e22eafdd6b2d2108efcb4d508f991aab74f892e1cf7a08c84970`
