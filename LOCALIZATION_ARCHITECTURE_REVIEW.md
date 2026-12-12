# Yerelleştirme mimarisi incelemesi

Bu belge mevcut Engellektüel 1.8.0 kaynaklarının incelenmesine dayanır. Önerileri kayda alır. Bu PR uygulama kodunu değiştirmez.

## Mevcut durum

Ürün arayüzlerinde 11 dil kullanılır: Türkçe (tr), İngilizce (en), Rusça (ru), Almanca (de), Fransızca (fr), Yunanca (el), Azerice (az), Türkmence (tk), Arapça (ar), Farsça (fa) ve Çince (zh).

Çeviriler tek bir ortak katalogda değil, modül ve sayfa gruplarına ayrılmış JSON dosyalarında tutulur.

| Kaynak | Kullanım |
| --- | --- |
| src/locales/{dil}.json | Erişilebilirlik menüsünün seçenekleri ve kullanıcıya görünen metinleri |
| site-locales/{dil}.json | Ana site metinleri ve marka bilgileri |
| site/scanner-locales/{dil}.json | Çerez tarayıcısı metinleri |
| site/access-scanner-locales/{dil}.json | Erişilebilirlik tarayıcısı metinleri |
| site/*-locales.json | İletişim, demo, SEO, standartlar ve panel sayfalarının ilgili metin grupları |
| central/ui/words.js | Üye panelinin arayüz sözlüğü |

build_site.py içinde LANGUAGES adlı dil kodu ve görünen ad eşlemesi var. build.py bu eşlemeden bazı paketleme adımlarını besliyor. build_studio.py ve build_wordpress_content.py aynı eşlemeyi içe aktarıyor. Bazı diğer üretim betiklerinde dil listelerinin veya dil bazlı dosya yollarının ayrıca tanımlanmış olma ihtimali, ekleme maliyetini artırıyor.

Mevcut üretim kodu zorunlu sözlük dosyalarını doğrudan okuyor. build_site.py sayfa SEO metadatasının 11 dilin tümünü ve sabit anahtar kümesini içerdiğini doğruluyor. Bu yararlı bir doğrulama olsa da bütün modüller için ortak bir sözlük şema denetimi bulunmuyor.

## Yeni dil ekleme neden bugün yalnızca bir JSON dosyası eklemek değil?

Yeni dil için ilgili kaynak dosyalarını oluşturmanın yanı sıra şu noktaların da güncellenmesi gerekebilir:

- build_site.py içindeki LANGUAGES eşlemesi
- Üretim betiklerinin kullandığı dil listeleri, URL ve sayfa yolları
- Her modülün sözlük dosyaları ve gerekli anahtarları
- Dil seçici bayrakları ve dil adları
- HTML lang niteliği ve sağdan sola dillerin yön ayarları
- Testlerde ve paketlerde beklenen dil sayısı veya kod listeleri

Bu noktaların tümünü etkileyen tek bir kayıt kaynağı olmadığından bir dili atlamak, sayfalarda eksik metne veya eksik paket çıktısına yol açabilir.

## Önerilen mimari

### 1. Tek dil kataloğu

Bir merkezi, makinece okunabilir katalogda her dil için en az şu bilgiler tanımlansın:

- BCP 47 dil kodu ve ekranda gösterilecek dil adı
- HTML lang etiketi
- Metin yönü, ltr veya rtl
- Varsayılan/fallback dil
- Çevirinin etkin olup olmadığı
- Modül sözlükleri ve sayfa sürümlerinin dosya konumları

İlk aşamada mevcut dizin düzenini koruyup kataloğa dosya yollarını kaydetmek, var olan tüketicileri daha az değiştirecek bir geçiş sağlar. Dosyaların tek dizine taşınması bu tasarımın parçası değildir.

### 2. Ortak doğrulama aracı

Derleme öncesi çalışan bir denetim şu kontrolleri yapsın:

- Her etkin dil için zorunlu modül dosyalarının bulunması
- JSON sözdiziminin geçerli olması
- Referans dil ile aynı anahtarların bulunması
- Boş veya yalnızca boşluk içeren zorunlu metinlerin raporlanması
- Placeholder adları ve tekrar sayılarının eşleşmesi
- RTL dillerin yön bilgisinin katalogla tutarlı olması
- Çeviri dosyasında tanımsız fazladan anahtarların raporlanması

HTML olarak işaretlenmesine izin verilen alanlar açıkça tanımlanmalı. Her çeviri metni varsayılan olarak düz metin kabul edilmeli ve uygun şekilde kaçırılmalı.

### 3. Fallback davranışı

Fallback yalnızca çalışma zamanı arayüzü için tanımlanmalı. Bir anahtar seçili dilde yoksa referans dile dönülebilir ve eksiklik geliştirme/test ortamında hata olarak raporlanmalı. Üretim derlemesinde zorunlu anahtar veya dosya eksikliği sessizce gizlenmemeli.

Mevcut ürünün dağıtım dosyaları derleme sırasında hazırlanıyor. Bu nedenle önerilen ilk uygulama aşamasında sözlüklerin derleme zamanında birleştirilmesi, çalışma zamanında dinamik dosya indirme gerektirmemesi uygun görünüyor.

### 4. Dil ekleme iş akışı

Yeni dil ekleneceğinde katalog kaydı, bütün zorunlu sözlükler, dil seçici varlıkları ve test fixture'ları tek PR içinde bulunmalı. CI, anahtar ve placeholder denetimini çalıştırmalı. Bir dil ancak bütün zorunlu yüzeyler hazır olduğunda etkinleştirilmeli.

## Aşamalı geçiş

1. Dil kataloğunun şemasını ve mevcut dosya gruplarıyla eşlemesini kararlaştır.
2. Salt okunur envanter/denetim betiğini ekle ve mevcut 11 dilde sıfır açıklanmamış eksik anahtar ile çalıştığını doğrula.
3. Dil listelerini üretim betiklerinde kataloğa geçir. Her modülde mevcut çıktıların aynı kaldığını test et.
4. Yeni bir test dili veya mevcut destekli bir dil için örnek PR açıp tüm sayfaları, widget'ı, tarayıcıları, paneli ve WordPress paketini doğrula.
5. Geçişten sonra yeni diller için contributor adımlarını güncelle.

Her aşama kendi dalında geliştirilmeli, test edilmeli ve PR olarak sunulmalı. Davranış değiştiren aşamalar Aykan'ın incelemesi ve onayı olmadan birleştirilmemeli.

## Karar gerektiren konular

- Referans dil olarak Türkçe mi, İngilizce mi kullanılmalı? Öneri: Türkçe kaynak öncelikli, İngilizce ikincil inceleme dili olarak tutulmalı. Türkçe metinler ürünün birincil içeriğidir.
- Eksik çeviri CI'da derlemeyi durdursun mu? Öneri: tüm etkin dillerde zorunlu sözlükler eksikse CI başarısız olsun; taslak/etkin olmayan dil katalogda tutulabilir.
- Üye paneli sözlüğü `central/ui/words.js` içinden JSON'a taşınsın mı? Öneri: ilk geçişte taşımayın. Önce ortak doğrulama ve katalog eklensin; paneli ayrı ve testli bir aşamada taşıyın.
- Dizinler aynı kalsın mı? Öneri: evet, ilk geçişte dosya yollarını katalogda toplayarak yapısal değişikliği sınırlayın.

## Kapsam ve güvence

Bu belge mevcut üretim yaklaşımını değiştirmez. Yeni dil, yeni kullanıcı özelliği, canlı yayın veya ücretli servis eklemez. İlk kod değişikliği yalnızca dil kataloğu/denetim tasarımı onaylandıktan sonra ayrı bir PR olarak hazırlanmalıdır.
