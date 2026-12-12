# Yerelleştirme

## Mevcut durum
site-locales/ içinde ar, az, de, el, en, fa, fr, ru, tk, tr ve zh JSON dosyaları bulunur. Ana sayfa ve tarayıcı arayüzleri için site/scanner-locales/ ve site/access-scanner-locales/ altında da aynı 11 dilde dosyalar vardır. Başka site/*-locales.json içerik sözlükleri ve merkezi UI sözlükleri de build tarafından kullanılır.

## Yeni dil ekleme bulguları
Diller bir merkezi kayıt listesine dayanmıyor. Dil adlarının build betiklerinde, HTML üretiminde, URL/alternatif bağlantı kurallarında ve dil bazlı dosya yollarında tekrarlanması olasıdır. Bu nedenle yeni dil eklemek yalnızca çeviri JSON'u eklemekten ibaret olmayabilir.

Gelecekte yeniden yazım ihtiyacını azaltmak için önce dil kayıt tablosu, ortak fallback kuralı, anahtar/şema doğrulayıcısı, eksik çeviri raporu ve dil bazlı metin yönü/bölge metadata'sı tasarlanmalıdır. Üreticiler ve arayüzler bu kayıttan beslenmelidir. Bu aşamada kaynak kodu değiştirilmemiştir.

## Katkı kontrolü
Her kaynak sözlüğünde JSON geçerliliğini, anahtar eşitliğini ve RTL dillerde yön bilgisini doğrulayın. Çeviri metinlerini HTML olarak ekleyen alanlarda güvenli kaçış uygulamasını kontrol edin.