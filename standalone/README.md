# Engellektuel · Site sahibi paneli

## Türkçe kurulum

Bu paket tek bir HTTPS sitesi ve bir site sahibi hesabı içindir. PHP 8.1 veya üzeri, PDO SQLite, PHP oturumları ve ilk kurulum için komut satırı erişimi gerekir.

1. Paketi web kökünün dışında açın. Yalnızca `public/` içindeki dosyaları sitenizin `/engellektuel/` dizinine kopyalayın. ZIP’i, `setup.php` dosyasını ve özel veri dizinini herkese açık alana koymayın.
2. Komutu paket dizininden, aşağıdaki örnek değerleri kendi sunucunuza göre değiştirerek çalıştırın. Web kökü olarak sitenin gerçekten yayımladığı dizini verin. PHP işleminin okuyup yazabildiği, bu siteye ayrılmış özel bir veri dizini kullanın. İlk kurulumda sürüm otomatik olarak 1 olur. Kullanıcı adı size aittir ve şifreyi terminalde görünmeden iki kez girersiniz.

   ```sh
   php setup.php --data-dir=/srv/engellektuel/site1 --document-root=/var/www/site1/public --origin=https://site.example --username=site-owner
   ```

3. Web PHP işlemi için `ENGELLEKTUEL_DATA_DIR=/srv/engellektuel/site1` ortam değişkenini tanımlayın. Örneğin PHP-FPM havuzunda `env[ENGELLEKTUEL_DATA_DIR] = /srv/engellektuel/site1` kullanın ve havuzu yeniden yükleyin. PHP işçisinin özel dizinde yazma yetkisi olmalıdır. HTTPS ters vekilde sonlandırılıyorsa güvenilen sunucu yapılandırmasında PHP’ye `HTTPS=on` iletin. Panel, tanımlanan HTTPS adresinden çalışır.
4. Ortak sayfa şablonundaki `<head>` bölümüne bu betiği ekleyin. Örnek gizlilik adresini çerezlerinizin amaçlarını ve sağlayıcılarını açıklayan kendi aydınlatma sayfanızla değiştirin.

   ```html
   <script src="/engellektuel/engellektuel-consent.js"
           data-endpoint="/engellektuel/consent.php"
           data-policy="1" data-privacy="/cerez-politikasi" data-language="auto"></script>
   ```

5. İzne tabi işlevsel, performans, analiz veya pazarlama betiklerinin mevcut doğrudan yüklemelerini, etiket yöneticisindeki kopyaları dahil, kaldırın. Gerçek betik adreslerinizi aşağıdaki biçimde işaretleyin. Panel yalnızca bu şekilde bağlanan betikleri bekletir. Seçim geri alındığında daha önce yazılmış sağlayıcı çerezlerinin temizlenmesi gibi işlemler için ilgili sağlayıcının silme ve durdurma ayarlarını uygulayın.

   ```html
   <script type="text/plain" data-eng-consent="functional" data-src="/js/islevsel.js"></script>
   <script type="text/plain" data-eng-consent="performance" data-src="/js/performans.js"></script>
   <script type="text/plain" data-eng-consent="analytics" data-src="/js/analiz.js"></script>
   <script type="text/plain" data-eng-consent="marketing" data-src="/js/pazarlama.js"></script>
   ```

6. `https://site.example/engellektuel/index.php` adresinde kurduğunuz kullanıcı adı ve şifreyle giriş yapın. Üstteki dört sayı yürürlükteki politika için her tarayıcı kayıt kimliğinin sunucuya en son ulaşan kararını gösterir. Aşağıdaki geçmiş tüm politika sürümlerindeki kararları sunucuda alınma zamanıyla (UTC) listeler. Karara veya tarihe göre filtreleyebilir ve aynı kayıtları CSV olarak indirebilirsiniz. Bu sayılar kayıt kimliklerine aittir. Aynı kişi farklı cihaz kullandığında veya tarayıcı verilerini temizlediğinde yeni bir kayıt kimliği oluşabilir.

### Üyelik hesabını bir karara bağlamak (isteğe bağlı)

Varsayılan kurulum kullanıcı adı göndermez. Üyenin kendi sitenizde oturum açtığı sırada verdiği yeni çerez kararında kullanıcı adını görmek için aşağıdaki bağlantıyı kurun. Bu bilgiler bu sitenin özel SQLite veritabanında ve site sahibi panelinde görünür. Engellektuel’in merkezi hesabına gönderim yapılmaz.

1. Çerez bilgilendirmenizde hangi üye kararlarını kullanıcı adıyla, ne amaçla ve ne kadar süreyle sakladığınızı açıklayın. Oturumu açık üyenin seçim yapmadan önce bu bilgiyi görebilmesini sağlayın.
2. Web kökü dışında, örneğin `/srv/engellektuel/site1/member-auth.php` yolunda şu dosyayı oluşturun. Örnekteki uygulama yolu, fonksiyonu ve alanları sitenizin mevcut üyelik sistemine göre değiştirin. Üye oturum çerezi bu HTTPS adresinin ve `/engellektuel/member-consent.php` yolunun kapsamına girmelidir. Kullandığınız uygulama üyeyi kendi sunucu oturumundan doğrular. Panel yöneticisinin oturumu ayrı tutulur.

   ```php
   <?php
   declare(strict_types=1);
   require_once '/srv/site1/app/auth.php';
   return static function (): ?array {
       // Sitenizin geçerli giriş oturumunu doğrular. Misafir için null döner.
       $account = currentAuthenticatedAccount();
       if ($account === null) { return null; }
       return ['id' => (string)$account->id, 'username' => $account->username];
   };
   ```

   `id` kalıcı, hesaba özel uygulama kimliğidir. `username` panelde gösterilecek takma ad veya kullanıcı adıdır (en çok 80 karakter). Tarayıcıdan gönderilen bir ad, URL parametresi veya kimlik başlığı kullanmayın. Oturum, e-posta ve profil bilgilerini aktarmayın. PHP işleminin dosyayı okuyabilmesi gerekir.
3. İlgili PHP-FPM havuzuna `env[ENGELLEKTUEL_MEMBER_BOOTSTRAP] = /srv/engellektuel/site1/member-auth.php` ekleyip havuzu yeniden yükleyin. Ortak şablondaki betik etiketine `data-member-endpoint="/engellektuel/member-consent.php"` ekleyin. `data-endpoint` ayarını koruyun. Üyelik bağlantısı hazır olduğunda tek etiket şöyle görünür.

   ```html
   <script src="/engellektuel/engellektuel-consent.js"
           data-endpoint="/engellektuel/consent.php"
           data-member-endpoint="/engellektuel/member-consent.php"
           data-policy="1" data-privacy="/cerez-politikasi" data-language="auto"></script>
   ```

4. Çıkış yapmışken ve test üyesi olarak giriş yapmışken ayrı birer tercih kaydedin. Panelde ve CSV’de yalnızca üye oturumu doğrulanan yeni tercihte kullanıcı adı görünür. Misafirlerin, üyelik bağlantısı kapalıyken alınan kararların ve eski kayıtların kullanıcı adı alanı boş kalır. Misafir ve farklı üye hesapları aynı tarayıcıda ayrı kayıt kimlikleri kullanır. Bir tercihi siteye bağlanınca yeniden iletmek onu sonradan bir üyeye bağlamaz.
5. Özelliği kapatmak için `data-member-endpoint` niteliğini ve `ENGELLEKTUEL_MEMBER_BOOTSTRAP` tanımını kaldırıp PHP havuzunu yeniden yükleyin. Önceden kaydedilen kullanıcı adları saklama sürenize göre silinene kadar geçmişte görünür. Mevcut paketi yükseltirken tüm `public/` dosyalarını ve güncel betiği birlikte yenileyin. İlk istekte veritabanı şeması güncellenir ve eski satırlara ad eklenmez.

### Bakım

- Şifreyi veya kullanıcı adını değiştirmek için komutu aynı veri dizini ve aynı adresle yeniden çalıştırın. Oturumlar kapanır ve geçmiş kayıtlar korunur. Otomasyon için şifreyi standart girdiden okumak üzere `--password-stdin` kullanılabilir; şifreyi komut satırı argümanına vermeyin.
- Politika değiştiğinde eski aydınlatma metnini arşivleyin, yeni bir sürüm belirleyin ve hem kurulum komutundaki `--policy` hem de site şablonundaki `data-policy` değerini güncelleyin. Panel yalnızca güncel sürüm için yeni kayıt alır.
- Kayıtlar kendi özel SQLite veritabanınızdadır. Saklama ve silme sürenizi belirleyin ve yedeklerinize de uygulayın. Canlı yedek için SQLite’ın çevrimiçi yedekleme yöntemini kullanın. Web sunucusunun erişim günlükleri kendi ayarlarına tabidir. Panelin karar kayıtlarına ziyaretçinin IP adresi, sayfa adresi veya erişilebilirlik profili eklenmez. Kullanıcı adı yalnızca isteğe bağlı üyelik bağlantısı kurulduğunda yeni üye kararlarıyla kaydedilir. Kısa süreli hız sınırlaması için uzak adres süreli, anahtarlı bir özete dönüştürülür.
- Her siteye ayrı veri dizini, HTTPS adresi ve hesap tanımlayın. Sanal sunucuların diğer sitelerin özel verilerine erişimini dosya izinleriyle sınırlayın.

## English installation

This package serves one HTTPS site and one owner. It requires PHP 8.1+, PDO SQLite, PHP sessions and shell access for setup.

1. Extract the archive outside the web root. Publish only the contents of `public/` at `/engellektuel/`. Keep the setup program, archive and private data directory outside the public document root.
2. Run the setup command shown above from the extracted package. Substitute your actual document root, HTTPS origin, a dedicated private directory writable by your PHP worker and your chosen username. Enter your password at the hidden prompt. Configure the website PHP process with `ENGELLEKTUEL_DATA_DIR` pointing at that directory. For PHP-FPM, add `env[ENGELLEKTUEL_DATA_DIR] = /your/private/path` to the appropriate pool and reload it. If TLS terminates at a reverse proxy, configure your trusted web server to pass `HTTPS=on` to PHP.
3. Add the first script example to the shared page head and replace `data-privacy` with your cookie notice URL. Replace existing direct functional, performance, analytics and marketing tags, including duplicates in your tag manager, with the matching inert examples above. Only integrated tags are gated. Use vendor controls for any further cleanup of previously set cookies or running integrations on withdrawal.
4. Sign in at `/engellektuel/index.php` on the configured site. Counters show the latest decision received per browser receipt for the current policy. The history covers all policy versions and displays the server receipt time in UTC. Date and action filters apply to the history and CSV download. Clearing browser storage may generate a new receipt ID.
5. Re-run setup with the same data path and origin to rotate credentials. This invalidates current sessions and keeps records. For noninteractive setup use `--password-stdin` with a secret on standard input. When your notice changes, retain its old text, update the version in both setup and the embed, and publish the new notice.
6. Set and apply a record retention schedule for your database and backups. Use SQLite online backup tools for live backups. Decision records contain no IP address, page URL or accessibility profile. A username is saved only for new decisions made with the optional member integration. Temporary rate limits use keyed address digests. Web-server access logs follow your hosting configuration. Give each site its own origin, account and private directory with suitable per-site filesystem permissions.


### Optional member usernames

The basic embed records decisions without usernames. To enable usernames on new decisions from signed-in members, follow the PHP adapter and HTML examples above. Configure the private `ENGELLEKTUEL_MEMBER_BOOTSTRAP` file outside the web root to call your application's existing authentication bootstrap. Return a callable that yields `null` for guests or the verified account's stable `id` (string) and `username` (up to 80 characters). Choose a public-facing handle rather than an email address. Use an application session cookie valid for the relay path. Trust only the site's authenticated server session. Client parameters, headers and the panel owner's separate login cannot establish member identity.

Explain the account linkage, purpose and retention period to members before their choice. After enabling the PHP environment variable and reloading the pool, add `data-member-endpoint="/engellektuel/member-consent.php"` beside the existing ordinary endpoint in the shared embed. Test while signed out and signed in. Only fresh choices with verified membership show a username in this site's SQLite-backed dashboard and CSV. Shared browsers keep different accounts and guest decisions separate. Previously recorded choices and offline retries stay unattributed. Remove the optional attribute and server setting to disable new member records. Existing usernames follow your retention policy. Upgrading all public scripts together migrates existing SQLite records in place. This package records decisions locally and does not synchronise them to the hosted dashboard.

## Installation en français

Ce panneau gère un site HTTPS et un compte propriétaire. Il nécessite PHP 8.1 ou une version ultérieure, PDO SQLite, les sessions PHP et un accès en ligne de commande.

1. Décompressez l’archive hors du répertoire public. Copiez uniquement le contenu de `public/` dans `/engellektuel/` sur le site. Conservez l’archive, `setup.php` et le répertoire des données en dehors du répertoire public.
2. Exécutez la commande `php setup.php` donnée au début du guide avec votre répertoire de données, votre répertoire public, votre origine HTTPS, votre nom d’utilisateur et votre version de politique. Entrez le mot de passe à l’invite masquée. Configurez la variable `ENGELLEKTUEL_DATA_DIR` pour le processus PHP du site. Le compte exécutant PHP doit pouvoir écrire dans ce répertoire privé. Avec PHP-FPM, rechargez le groupe de processus après la modification. Si un proxy termine la connexion TLS, configurez le serveur de confiance pour transmettre `HTTPS=on` à PHP.
3. Insérez le premier exemple de balise de script dans l’en-tête commun des pages du site. Remplacez `data-privacy` par l’adresse de votre politique de cookies. Associez chaque script facultatif à sa catégorie et supprimez les anciennes balises qui le chargent directement, y compris dans le gestionnaire de balises. Pour effacer d’anciens cookies ou arrêter un service déjà chargé après un retrait, utilisez les fonctions du fournisseur concerné.
4. Connectez-vous à `/engellektuel/index.php?lang=fr` sur votre site. Pour la politique en vigueur, les totaux indiquent la dernière décision associée à chaque identifiant de reçu du navigateur. L’historique couvre toutes les versions, avec l’heure de réception en UTC. Les filtres de date et de décision s’appliquent aussi à l’export CSV.
5. Pour renouveler vos identifiants, relancez la configuration avec la même origine et le même répertoire de données. Les sessions en cours expirent et les données sont conservées. Lors d’une modification de la politique, archivez le texte précédent et mettez à jour la version dans la configuration et dans `data-policy`. Appliquez votre durée de conservation à la base et aux sauvegardes. Utilisez la sauvegarde en ligne de SQLite pour une base en cours d’utilisation.

### Association facultative aux comptes membres

Informez les membres du but et de la durée de conservation avant leur choix. Pour associer les nouvelles décisions aux comptes connectés, adaptez l’exemple PHP de ce guide à la session authentifiée de votre site. Définissez `ENGELLEKTUEL_MEMBER_BOOTSTRAP` avec le chemin du fichier privé placé hors du répertoire public. Il doit fournir une fonction qui renvoie `null` pour un visiteur non connecté ou les champs `id` et `username` du compte vérifié. Utilisez un identifiant stable sous forme de chaîne et un nom public de 80 caractères au maximum. Vérifiez que le cookie de session couvre l’adresse du relais. Ajoutez `data-member-endpoint="/engellektuel/member-consent.php"` à la balise existante, puis testez en tant que membre et en tant que visiteur. Les anciens choix restent sans attribution rétroactive. Pour arrêter les nouveaux enregistrements avec nom, retirez cet attribut et la variable du serveur. Les enregistrements sont conservés dans la base SQLite de votre site.

## Εγκατάσταση στα ελληνικά

Ο πίνακας εξυπηρετεί έναν ιστότοπο HTTPS και έναν λογαριασμό ιδιοκτήτη. Απαιτούνται PHP 8.1 ή νεότερη έκδοση, PDO SQLite, συνεδρίες PHP και πρόσβαση στη γραμμή εντολών.

1. Αποσυμπιέστε το αρχείο έξω από τον δημόσιο κατάλογο του ιστοτόπου. Αντιγράψτε μόνο τα περιεχόμενα του `public/` στη διαδρομή `/engellektuel/` του ιστοτόπου. Κρατήστε το αρχείο εγκατάστασης, το `setup.php` και τον κατάλογο δεδομένων έξω από τον δημόσιο κατάλογο.
2. Εκτελέστε την εντολή `php setup.php` που εμφανίζεται στην αρχή του οδηγού, χρησιμοποιώντας τον δικό σας κατάλογο δεδομένων, δημόσιο κατάλογο, διεύθυνση προέλευσης HTTPS, όνομα χρήστη και έκδοση πολιτικής. Πληκτρολογήστε τον κωδικό πρόσβασης όταν σας ζητηθεί. Η πληκτρολόγηση δεν εμφανίζεται στην οθόνη. Ορίστε τη μεταβλητή `ENGELLEKTUEL_DATA_DIR` για τη διεργασία PHP του ιστοτόπου. Δώστε στη διεργασία δικαίωμα εγγραφής στον συγκεκριμένο ιδιωτικό κατάλογο. Με PHP-FPM χρειάζεται επαναφόρτωση της αντίστοιχης ομάδας διεργασιών. Αν η σύνδεση TLS τερματίζεται σε αντίστροφο διαμεσολαβητή, ρυθμίστε τον έμπιστο διακομιστή να μεταβιβάζει `HTTPS=on` στην PHP.
3. Προσθέστε την πρώτη ετικέτα script του παραδείγματος στην κοινή κεφαλίδα των σελίδων. Στο `data-privacy` γράψτε τη διεύθυνση της πολιτικής cookies. Συνδέστε κάθε προαιρετικό script με την κατηγορία του και αφαιρέστε τις παλιές ετικέτες που το εκτελούσαν απευθείας, ακόμη και από τον διαχειριστή ετικετών. Για τη διαγραφή παλιών cookies ή την παύση υπηρεσίας που έχει ήδη φορτωθεί μετά την ανάκληση, χρησιμοποιήστε τις δυνατότητες του συγκεκριμένου παρόχου.
4. Συνδεθείτε στο `/engellektuel/index.php?lang=el` του ιστοτόπου σας. Τα σύνολα για την τρέχουσα πολιτική περιλαμβάνουν την τελευταία απόφαση ανά αναγνωριστικό καταγραφής του προγράμματος περιήγησης. Το ιστορικό καλύπτει όλες τις εκδόσεις πολιτικής με ώρα παραλαβής UTC. Τα φίλτρα ημερομηνίας και απόφασης ισχύουν και για το αρχείο CSV.
5. Για ανανέωση των στοιχείων σύνδεσης, εκτελέστε ξανά την εγκατάσταση με την ίδια προέλευση και τον ίδιο κατάλογο δεδομένων. Οι ενεργές συνεδρίες λήγουν και οι καταγραφές διατηρούνται. Όταν αλλάζετε την πολιτική, αρχειοθετήστε το προηγούμενο κείμενο και ενημερώστε την έκδοση τόσο στην εγκατάσταση όσο και στο `data-policy`. Εφαρμόστε τους χρόνους διατήρησης στη βάση δεδομένων και στα αντίγραφα ασφαλείας. Για ενεργή βάση χρησιμοποιήστε τον μηχανισμό δημιουργίας αντιγράφων ασφαλείας της SQLite κατά τη λειτουργία της.

### Προαιρετική σύνδεση με λογαριασμούς μελών

Πριν από την επιλογή, εξηγήστε στα μέλη τον σκοπό και τον χρόνο διατήρησης. Για να συνδέσετε τις νέες αποφάσεις μελών με τον λογαριασμό τους, προσαρμόστε το παράδειγμα PHP του οδηγού στην επαληθευμένη συνεδρία του ιστοτόπου σας. Ορίστε το `ENGELLEKTUEL_MEMBER_BOOTSTRAP` με τη διαδρομή του ιδιωτικού αρχείου που βρίσκεται έξω από τον δημόσιο κατάλογο. Το αρχείο πρέπει να επιστρέφει συνάρτηση η οποία δίνει `null` για επισκέπτες χωρίς σύνδεση ή τα πεδία `id` και `username` του επαληθευμένου λογαριασμού. Χρησιμοποιήστε σταθερό αναγνωριστικό σε μορφή συμβολοσειράς και δημόσιο όνομα χρήστη έως 80 χαρακτήρων. Βεβαιωθείτε ότι το cookie συνεδρίας ισχύει στη διαδρομή της υπηρεσίας. Προσθέστε `data-member-endpoint="/engellektuel/member-consent.php"` στην υπάρχουσα ετικέτα και δοκιμάστε ως μέλος και ως επισκέπτης. Οι παλιές καταγραφές δεν αποκτούν όνομα αναδρομικά. Για να σταματήσετε τις νέες επώνυμες καταγραφές, αφαιρέστε το χαρακτηριστικό και τη μεταβλητή του διακομιστή. Οι καταγραφές αποθηκεύονται στη βάση SQLite του ιστοτόπου.
