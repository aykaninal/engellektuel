/* Engellektuel · Optional cookie preferences */
(function () {
  'use strict';
  /* @flagPicker */
  const translations = {
    tr: {
      title: "Çerez tercihlerim",
      bannerTitle: "Bu sitede çerez kullanımı",
      preferenceTitle: "Çerez tercihlerim",
      intro: "Bu site, izninizle tercihlerinizi hatırlayabilir, ziyaretleri sayabilir, sayfa hızını ölçebilir ve ilgi alanlarınıza göre reklam gösterebilir. Hangi amaçlara izin vereceğinize siz karar verirsiniz. Seçiminizi istediğiniz zaman değiştirebilirsiniz.",
      memberDisclosure: "Üye girişi yaptıysanız site sahibi, bu seçimi kullanıcı adınızla birlikte görebilir.",
      accept: "Tümüne izin ver",
      reject: "İsteğe bağlı çerezleri reddet",
      choose: "Neye izin vereceğimi seç",
      necessary: "Gerekli çerezler her zaman açıktır. İsteğe bağlı kategoriler ilk ziyarette kapalıdır. İzin vermek istediklerinizi açıp “Seçimlerimi kaydet” düğmesine basın.",
      on: "Açık",
      off: "Kapalı",
      example: "Örnek",
      alwaysActive: "Her zaman açık",
      essential: "Gerekli çerezler",
      essentialHelp: "Sitede oturum açma gibi temel işlevlerin çalışmasına yardımcı olur.",
      essentialDetail: "Örneğin, siteye giriş yaptığınızda oturumunuzun açık kalmasına yardımcı olabilir.",
      functional: "Site tercihlerim",
      functionalHelp: "Ayarlarınızı bir sonraki ziyaretiniz için hatırlar.",
      functionalDetail: "Örneğin, sonraki ziyaretinizde site seçtiğiniz dilde açılabilir.",
      analytics: "Ziyaret istatistikleri",
      analyticsHelp: "Hangi sayfanın kaç kez açıldığını sayar.",
      analyticsDetail: "Örneğin, site sahibi en çok hangi yazıların okunduğunu görebilir.",
      performance: "Sayfa hızı",
      performanceHelp: "Sayfaların ne kadar sürede açıldığını ölçer.",
      performanceDetail: "Bu ölçümler, yavaş açılan sayfaları bulmaya yardımcı olabilir.",
      marketing: "İlgi alanlarıma göre reklamlar",
      marketingHelp: "Gördüğünüz reklamları ilgi alanlarınıza göre seçmek için kullanılır.",
      marketingDetail: "Örneğin, incelediğiniz bir ürüne benzer ürünlerin reklamlarını görebilirsiniz.",
      poweredBy: "{brand} tarafından sunulur",
      save: "Seçimlerimi kaydet",
      close: "Kapat",
      privacy: "Çerez aydınlatma metni",
      language: "Dil",
      auto: "Tarayıcı dilini kullan",
      saved: "Tercihiniz kaydedildi.",
      pending: "Seçiminiz bu cihazda geçerli. Kayıt sunucuya iletilmeyi bekliyor.",
      retry: "Yeniden dene",
      failed: "Tercihiniz bu tarayıcıda uygulanıyor. Sunucu kaydı tamamlanamadı.",
    },
    en: {
      title: "My cookie preferences",
      bannerTitle: "How this site uses cookies",
      preferenceTitle: "My cookie preferences",
      intro: "With your permission, this site can remember your settings, count visits, measure loading times or show ads based on your interests. You can choose which uses to allow and change your mind at any time.",
      memberDisclosure: "If you are signed in, the site owner can see this choice alongside your username.",
      accept: "Allow all",
      reject: "Reject optional cookies",
      choose: "Choose what to allow",
      necessary: "Essential cookies are always on. Optional categories start off on your first visit. Turn on the ones you want, then select “Save my choices”.",
      on: "On",
      off: "Off",
      example: "Example",
      alwaysActive: "Always on",
      essential: "Essential cookies",
      essentialHelp: "Help basic features work, such as signing in.",
      essentialDetail: "For example, they can keep you signed in as you move between pages.",
      functional: "Site preferences",
      functionalHelp: "Remember your settings for your next visit.",
      functionalDetail: "For example, the site can open in your chosen language the next time you visit.",
      analytics: "Visit statistics",
      analyticsHelp: "Count how many times people open each page.",
      analyticsDetail: "For example, the site owner can see which articles get the most visits.",
      performance: "Page speed",
      performanceHelp: "Measure how long pages take to load.",
      performanceDetail: "These measurements can help identify pages that load slowly.",
      marketing: "Ads based on my interests",
      marketingHelp: "Use your interests to choose which ads to show you.",
      marketingDetail: "For example, you might see ads for products similar to ones you viewed.",
      poweredBy: "Powered by {brand}",
      save: "Save my choices",
      close: "Close",
      privacy: "Cookie notice",
      language: "Language",
      auto: "Use browser language",
      saved: "Your choices have been saved.",
      pending: "Your choices apply on this device. Your record is waiting to be sent.",
      retry: "Try again",
      failed: "Your choices apply in this browser. The server could not save the record.",
    },
    ru: {
      title: "Мои настройки файлов cookie",
      bannerTitle: "Как этот сайт использует файлы cookie",
      preferenceTitle: "Мои настройки файлов cookie",
      intro: "С вашего разрешения сайт может запоминать настройки, считать посещения, измерять время загрузки страниц и подбирать рекламу по интересам. Вы можете выбрать цели по отдельности и изменить решение в любой момент.",
      memberDisclosure: "Если вы вошли в свой аккаунт, владелец сайта сможет увидеть ваш выбор вместе с вашим именем пользователя.",
      accept: "Разрешить все",
      reject: "Отклонить необязательные cookie",
      choose: "Выбрать, что разрешить",
      necessary: "Обязательные cookie всегда включены. При первом посещении необязательные категории выключены. Включите нужные и нажмите «Сохранить мой выбор».",
      on: "Включено",
      off: "Выключено",
      example: "Пример",
      alwaysActive: "Всегда включены",
      essential: "Необходимые файлы cookie",
      essentialHelp: "Нужны для основных действий на сайте, например для входа в аккаунт.",
      essentialDetail: "Например, помогают оставаться в учётной записи при переходе между страницами.",
      functional: "Настройки сайта",
      functionalHelp: "Сохраняют ваши настройки до следующего посещения.",
      functionalDetail: "Например, при следующем посещении сайт может открыться на выбранном вами языке.",
      analytics: "Статистика посещений",
      analyticsHelp: "Показывает, сколько раз открывали каждую страницу.",
      analyticsDetail: "Например, владелец сайта может узнать, какие статьи читают чаще всего.",
      performance: "Скорость загрузки страниц",
      performanceHelp: "Показывает, сколько времени занимает загрузка страниц.",
      performanceDetail: "Такие измерения помогают находить страницы, которые загружаются медленно.",
      marketing: "Реклама по интересам",
      marketingHelp: "Позволяет подбирать рекламу с учётом ваших интересов.",
      marketingDetail: "Например, вы можете увидеть рекламу товаров, похожих на те, что вы смотрели.",
      poweredBy: "Сервис {brand}",
      save: "Сохранить мой выбор",
      close: "Закрыть",
      privacy: "Информация о файлах cookie",
      language: "Язык",
      auto: "Использовать язык браузера",
      saved: "Ваш выбор сохранён.",
      pending: "Ваш выбор действует на этом устройстве. Запись ожидает отправки.",
      retry: "Повторить",
      failed: "Ваш выбор действует в этом браузере. Серверу не удалось сохранить запись.",
    },
    de: {
      title: "Meine Cookie-Einstellungen",
      bannerTitle: "So verwendet diese Website Cookies",
      preferenceTitle: "Meine Cookie-Einstellungen",
      intro: "Mit Ihrer Erlaubnis kann diese Website Einstellungen speichern, Besuche zählen, Ladezeiten messen oder Werbung nach Ihren Interessen auswählen. Sie entscheiden für jeden Zweck einzeln und können Ihre Auswahl jederzeit ändern.",
      memberDisclosure: "Wenn Sie angemeldet sind, kann der Websitebetreiber diese Auswahl zusammen mit Ihrem Benutzernamen sehen.",
      accept: "Alle erlauben",
      reject: "Optionale Cookies ablehnen",
      choose: "Cookies selbst auswählen",
      necessary: "Erforderliche Cookies sind immer aktiv. Beim ersten Besuch sind die optionalen Kategorien ausgeschaltet. Aktivieren Sie die gewünschten Kategorien und wählen Sie „Meine Auswahl speichern“.",
      on: "Ein",
      off: "Aus",
      example: "Beispiel",
      alwaysActive: "Immer aktiv",
      essential: "Notwendige Cookies",
      essentialHelp: "Ermöglichen grundlegende Funktionen wie die Anmeldung.",
      essentialDetail: "Sie können zum Beispiel dafür sorgen, dass Sie beim Wechsel zwischen Seiten angemeldet bleiben.",
      functional: "Website-Einstellungen",
      functionalHelp: "Speichern Ihre Einstellungen für den nächsten Besuch.",
      functionalDetail: "So kann die Website beim nächsten Besuch in der von Ihnen gewählten Sprache erscheinen.",
      analytics: "Besuchsstatistik",
      analyticsHelp: "Zeigt, wie oft einzelne Seiten aufgerufen werden.",
      analyticsDetail: "So lässt sich etwa erkennen, welche Artikel besonders häufig gelesen werden.",
      performance: "Ladezeiten",
      performanceHelp: "Zeigen, wie lange Seiten zum Laden brauchen.",
      performanceDetail: "Diese Messungen helfen dabei, langsam ladende Seiten zu erkennen.",
      marketing: "Werbung nach Interessen",
      marketingHelp: "Erlaubt die Auswahl von Werbung, die zu Ihren Interessen passt.",
      marketingDetail: "Sie sehen zum Beispiel Werbung für ähnliche Produkte wie die, die Sie sich angesehen haben.",
      poweredBy: "Bereitgestellt von {brand}",
      save: "Meine Auswahl speichern",
      close: "Schließen",
      privacy: "Cookie-Hinweise",
      language: "Sprache",
      auto: "Browsersprache verwenden",
      saved: "Ihre Auswahl wurde gespeichert.",
      pending: "Ihre Auswahl gilt auf diesem Gerät. Der Nachweis wird noch übermittelt.",
      retry: "Erneut versuchen",
      failed: "Ihre Auswahl gilt in diesem Browser. Der Server konnte den Nachweis nicht speichern.",
    },
    fr: {
      title: "Mes préférences de cookies",
      bannerTitle: "Les cookies sur ce site",
      preferenceTitle: "Mes préférences de cookies",
      intro: "Avec votre accord, ce site peut retenir vos réglages, compter les visites, mesurer le temps de chargement des pages ou choisir des publicités selon vos centres d’intérêt. Vous pouvez choisir chaque usage séparément et changer d’avis à tout moment.",
      memberDisclosure: "Si vous êtes connecté à votre compte, le propriétaire du site peut voir ce choix ainsi que votre nom d’utilisateur.",
      accept: "Tout autoriser",
      reject: "Refuser les cookies facultatifs",
      choose: "Choisir mes cookies",
      necessary: "Les cookies nécessaires sont toujours actifs. Les catégories facultatives sont désactivées à la première visite. Activez celles qui vous conviennent, puis sélectionnez « Enregistrer mes choix ».",
      on: "Activé",
      off: "Désactivé",
      example: "Exemple",
      alwaysActive: "Toujours actifs",
      essential: "Cookies indispensables",
      essentialHelp: "Assurent des fonctions de base comme la connexion à votre compte.",
      essentialDetail: "Ils peuvent par exemple maintenir votre session ouverte quand vous passez d’une page à l’autre.",
      functional: "Préférences du site",
      functionalHelp: "Gardent vos réglages en mémoire pour votre prochaine visite.",
      functionalDetail: "Par exemple, le site peut s’ouvrir dans votre langue à votre prochaine visite.",
      analytics: "Statistiques de visite",
      analyticsHelp: "Indiquent combien de fois chaque page est consultée.",
      analyticsDetail: "Le responsable du site peut ainsi savoir quels articles sont les plus lus.",
      performance: "Vitesse de chargement",
      performanceHelp: "Mesure le temps nécessaire pour afficher les pages.",
      performanceDetail: "Ces mesures peuvent aider à repérer les pages lentes à s’afficher.",
      marketing: "Publicités selon mes centres d’intérêt",
      marketingHelp: "Permettent de choisir les publicités en fonction de vos centres d’intérêt.",
      marketingDetail: "Vous pourriez par exemple voir une publicité pour un produit similaire à celui que vous avez consulté.",
      poweredBy: "Proposé par {brand}",
      save: "Enregistrer mes choix",
      close: "Fermer",
      privacy: "Informations sur les cookies",
      language: "Langue",
      auto: "Utiliser la langue du navigateur",
      saved: "Vos choix ont été enregistrés.",
      pending: "Vos choix s’appliquent sur cet appareil. Leur enregistrement est en attente d’envoi.",
      retry: "Réessayer",
      failed: "Vos choix s’appliquent dans ce navigateur. Le serveur n’a pas pu les enregistrer.",
    },
    el: {
      title: "Οι προτιμήσεις μου για τα cookie",
      bannerTitle: "Πώς χρησιμοποιούμε τα cookie",
      preferenceTitle: "Οι προτιμήσεις μου για τα cookie",
      intro: "Με την άδειά σας, ο ιστότοπος μπορεί να θυμάται τις ρυθμίσεις σας, να μετρά τις επισκέψεις και τον χρόνο φόρτωσης ή να εμφανίζει διαφημίσεις με βάση τα ενδιαφέροντά σας. Επιλέγετε ξεχωριστά κάθε χρήση και μπορείτε να αλλάξετε γνώμη οποιαδήποτε στιγμή.",
      memberDisclosure: "Αν έχετε συνδεθεί στον λογαριασμό σας, ο ιδιοκτήτης του ιστοτόπου μπορεί να δει την επιλογή σας μαζί με το όνομα χρήστη σας.",
      accept: "Να επιτρέπονται όλα",
      reject: "Απόρριψη προαιρετικών cookie",
      choose: "Επιλογή ανά κατηγορία",
      necessary: "Τα απαραίτητα cookie είναι πάντα ενεργά. Κατά την πρώτη επίσκεψη, οι προαιρετικές κατηγορίες είναι ανενεργές. Ενεργοποιήστε όσες θέλετε και πατήστε «Αποθήκευση επιλογών».",
      on: "Ενεργό",
      off: "Ανενεργό",
      example: "Παράδειγμα",
      alwaysActive: "Πάντα ενεργά",
      essential: "Απαραίτητα cookie",
      essentialHelp: "Εξυπηρετούν βασικές λειτουργίες, όπως η σύνδεση στον λογαριασμό σας.",
      essentialDetail: "Για παράδειγμα, διατηρούν τη σύνδεσή σας στον λογαριασμό σας καθώς μετακινείστε από σελίδα σε σελίδα.",
      functional: "Προτιμήσεις ιστοτόπου",
      functionalHelp: "Διατηρούν τις ρυθμίσεις σας για την επόμενη επίσκεψη.",
      functionalDetail: "Για παράδειγμα, στην επόμενη επίσκεψή σας ο ιστότοπος μπορεί να ανοίξει στη γλώσσα που επιλέξατε.",
      analytics: "Στατιστικά επισκέψεων",
      analyticsHelp: "Δείχνουν πόσες φορές ανοίγει κάθε σελίδα.",
      analyticsDetail: "Για παράδειγμα, ο ιδιοκτήτης του ιστοτόπου μπορεί να δει ποια άρθρα διαβάζονται περισσότερο.",
      performance: "Ταχύτητα φόρτωσης",
      performanceHelp: "Μετρά πόσο χρόνο χρειάζονται οι σελίδες για να φορτώσουν.",
      performanceDetail: "Οι μετρήσεις βοηθούν στον εντοπισμό των σελίδων που αργούν να φορτώσουν.",
      marketing: "Διαφημίσεις βάσει ενδιαφερόντων",
      marketingHelp: "Επιτρέπουν την επιλογή διαφημίσεων με βάση τα ενδιαφέροντά σας.",
      marketingDetail: "Για παράδειγμα, μπορεί να δείτε διαφημίσεις για προϊόντα παρόμοια με όσα έχετε ήδη δει.",
      poweredBy: "Παρέχεται από το {brand}",
      save: "Αποθήκευση επιλογών",
      close: "Κλείσιμο",
      privacy: "Πολιτική για τα cookie",
      language: "Γλώσσα",
      auto: "Χρήση της γλώσσας του προγράμματος περιήγησης",
      saved: "Οι επιλογές σας αποθηκεύτηκαν.",
      pending: "Οι επιλογές σας ισχύουν σε αυτή τη συσκευή. Η αποστολή τους στον διακομιστή εκκρεμεί.",
      retry: "Νέα προσπάθεια",
      failed: "Οι επιλογές σας ισχύουν σε αυτό το πρόγραμμα περιήγησης. Δεν ήταν δυνατή η αποθήκευσή τους στον διακομιστή.",
    },
    az: {
      title: "Kuki seçimlərim",
      bannerTitle: "Bu saytda kukilər necə istifadə olunur?",
      preferenceTitle: "Kuki seçimlərim",
      intro: "İcazənizlə sayt tənzimləmələrinizi yadda saxlaya, ziyarətləri saya, səhifələrin açılma vaxtını ölçə və ya maraqlarınıza uyğun reklam göstərə bilər. Hər məqsəd üçün ayrıca qərar verə və seçiminizi istənilən vaxt dəyişə bilərsiniz.",
      memberDisclosure: "Hesabınıza daxil olmusunuzsa, sayt sahibi bu seçimi istifadəçi adınızla birlikdə görə bilər.",
      accept: "Hamısına icazə ver",
      reject: "İstəyə bağlı kukiləri rədd et",
      choose: "Kukiləri özüm seçim",
      necessary: "Zəruri kukilər həmişə aktivdir. İlk ziyarətdə istəyə bağlı kateqoriyalar sönülü olur. İstədiklərinizi aktiv edib “Seçimlərimi yadda saxla” düyməsinə basın.",
      on: "Açıq",
      off: "Bağlı",
      example: "Nümunə",
      alwaysActive: "Həmişə aktivdir",
      essential: "Zəruri kukilər",
      essentialHelp: "Hesaba giriş kimi əsas funksiyaların işləməsinə kömək edir.",
      essentialDetail: "Məsələn, səhifələr arasında keçid edəndə hesabınızdan çıxmamağınıza kömək edə bilər.",
      functional: "Sayt seçimlərim",
      functionalHelp: "Tənzimləmələrinizi növbəti ziyarətiniz üçün yadda saxlayır.",
      functionalDetail: "Məsələn, növbəti ziyarətinizdə sayt seçdiyiniz dildə açıla bilər.",
      analytics: "Ziyarət statistikası",
      analyticsHelp: "Hər səhifənin neçə dəfə açıldığını göstərir.",
      analyticsDetail: "Məsələn, sayt sahibi hansı yazıların daha çox oxunduğunu görə bilər.",
      performance: "Səhifələrin açılma sürəti",
      performanceHelp: "Səhifələrin nə qədər vaxta açıldığını ölçür.",
      performanceDetail: "Bu ölçmələr gec açılan səhifələri müəyyən etməyə kömək edə bilər.",
      marketing: "Maraqlarıma uyğun reklamlar",
      marketingHelp: "Görəcəyiniz reklamları maraqlarınıza uyğun seçməyə imkan verir.",
      marketingDetail: "Məsələn, baxdığınız məhsullara bənzər məhsulların reklamlarını görə bilərsiniz.",
      poweredBy: "{brand} tərəfindən təqdim olunur",
      save: "Seçimlərimi yadda saxla",
      close: "Bağla",
      privacy: "Kukilər haqqında məlumat",
      language: "Dil",
      auto: "Brauzerin dilindən istifadə et",
      saved: "Seçimləriniz yadda saxlanıldı.",
      pending: "Seçimləriniz bu cihazda tətbiq edilir. Qeyd göndərilməyi gözləyir.",
      retry: "Yenidən cəhd et",
      failed: "Seçimləriniz bu brauzerdə tətbiq edilir. Server qeydi saxlaya bilmədi.",
    },
    tk: {
      title: "Kuki saýlawlarym",
      bannerTitle: "Bu saýt kukileri nähili ulanýar?",
      preferenceTitle: "Kuki saýlawlarym",
      intro: "Rugsat berseňiz, saýt sazlamalaryňyzy ýatda saklap, sahypalara näçe gezek girilýändigini sanap, açylyş wagtyny ölçäp ýa-da gyzyklanmalaryňyza görä mahabat görkezip biler. Her maksat üçin aýratyn rugsat berip, saýlawyňyzy islän wagtyňyz üýtgedip bilersiňiz.",
      memberDisclosure: "Hasabyňyza giren bolsaňyz, saýtyň eýesi bu saýlawy ulanyjy adyňyz bilen bilelikde görüp biler.",
      accept: "Ählisine rugsat ber",
      reject: "Hökmany däl kukileri ret et",
      choose: "Kukileri özüm saýlaýyn",
      necessary: "Zerur kukiler hemişe açyk. Ilkinji gezek gireniňizde hökmany däl toparlar öçürilen. Isleýänleriňizi açyň we “Saýlawlarymy ýatda sakla” düwmesine basyň.",
      on: "Açyk",
      off: "Öçük",
      example: "Mysal",
      alwaysActive: "Elmydama işjeň",
      essential: "Zerur kukiler",
      essentialHelp: "Hasabyňyza girmek ýaly esasy işleri ýerine ýetirmäge kömek edýär.",
      essentialDetail: "Mysal üçin, bir sahypadan beýlekisine geçeniňizde hasabyňyzdan çykmazlyga kömek edip biler.",
      functional: "Saýt sazlamalary",
      functionalHelp: "Saýtyň sazlamalaryňyzy indiki gezek üçin ýatda saklamagyna mümkinçilik berýär.",
      functionalDetail: "Mysal üçin, indiki gezek saýt saýlan diliňizde açylyp biler.",
      analytics: "Saparlaryň sany",
      analyticsHelp: "Her sahypanyň näçe gezek açylandygyny görkezýär.",
      analyticsDetail: "Mysal üçin, saýtyň eýesi haýsy makalalaryň köp okalýandygyny görüp biler.",
      performance: "Sahypalaryň açylyş tizligi",
      performanceHelp: "Sahypalaryň näçe wagtda açylýandygyny ölçeýär.",
      performanceDetail: "Bu ölçegler haýal açylýan sahypalary tapmaga kömek edip biler.",
      marketing: "Gyzyklanmalaryma görä mahabat",
      marketingHelp: "Görkezilýän mahabaty gyzyklanmalaryňyza görä saýlamaga mümkinçilik berýär.",
      marketingDetail: "Mysal üçin, gören harytlaryňyza meňzeş harytlaryň mahabatlaryny görüp bilersiňiz.",
      poweredBy: "{brand} tarapyndan hödürlenýär",
      save: "Saýlawlarymy ýatda sakla",
      close: "Ýap",
      privacy: "Kukiler barada maglumat",
      language: "Dil",
      auto: "Brauzeriň dilini ulan",
      saved: "Saýlawlaryňyz ýatda saklandy.",
      pending: "Saýlawlaryňyz şu enjamda güýje girýär. Ýazgy iberilmegine garaşýar.",
      retry: "Gaýtadan synanyş",
      failed: "Saýlawlaryňyz şu brauzerde güýje girýär. Serwer ýazgyny ýatda saklap bilmedi.",
    },
    ar: {
      title: "تفضيلاتي لملفات تعريف الارتباط",
      bannerTitle: "كيف يستخدم هذا الموقع ملفات الارتباط؟",
      preferenceTitle: "تفضيلاتي لملفات تعريف الارتباط",
      intro: "بإذنك، يمكن للموقع تذكّر إعداداتك، أو عدّ الزيارات، أو قياس وقت تحميل الصفحات، أو عرض إعلانات تناسب اهتماماتك. يمكنك اختيار كل استخدام على حدة وتغيير رأيك متى شئت.",
      memberDisclosure: "إذا سجّلت الدخول إلى حسابك، يمكن لمالك الموقع رؤية هذا الاختيار مع اسم المستخدم الخاص بك.",
      accept: "السماح بالكل",
      reject: "رفض ملفات تعريف الارتباط الاختيارية",
      choose: "اختيار ما أسمح به",
      necessary: "ملفات تعريف الارتباط الضرورية مفعّلة دائمًا. عند زيارتك الأولى تكون الفئات الاختيارية معطّلة. فعّل الفئات التي تريدها ثم اختر «حفظ اختياراتي».",
      on: "مفعّل",
      off: "معطّل",
      example: "مثال",
      alwaysActive: "مفعّلة دائمًا",
      essential: "ملفات الارتباط الضرورية",
      essentialHelp: "تساعد في تشغيل وظائف أساسية مثل تسجيل الدخول إلى حسابك.",
      essentialDetail: "قد تساعد مثلًا في إبقائك مسجّل الدخول أثناء التنقّل بين الصفحات.",
      functional: "تفضيلات الموقع",
      functionalHelp: "تحفظ إعداداتك للزيارة القادمة.",
      functionalDetail: "مثلًا، قد يفتح الموقع باللغة التي اخترتها عند زيارتك التالية.",
      analytics: "إحصاءات الزيارات",
      analyticsHelp: "تبيّن عدد مرات فتح كل صفحة.",
      analyticsDetail: "مثلًا، يمكن لصاحب الموقع معرفة المقالات الأكثر قراءة.",
      performance: "سرعة تحميل الصفحات",
      performanceHelp: "تقيس الوقت الذي تستغرقه الصفحات في التحميل.",
      performanceDetail: "يمكن لهذه القياسات أن تساعد في تحديد الصفحات البطيئة.",
      marketing: "إعلانات حسب اهتماماتي",
      marketingHelp: "تتيح اختيار الإعلانات التي تظهر لك بناءً على اهتماماتك.",
      marketingDetail: "مثلًا، قد تظهر لك إعلانات لمنتجات تشبه ما سبق أن اطّلعت عليه.",
      poweredBy: "مقدّم من {brand}",
      save: "حفظ اختياراتي",
      close: "إغلاق",
      privacy: "إشعار ملفات الارتباط",
      language: "اللغة",
      auto: "استخدام لغة المتصفح",
      saved: "حُفظت اختياراتك.",
      pending: "تسري اختياراتك على هذا الجهاز. السجل في انتظار الإرسال.",
      retry: "إعادة المحاولة",
      failed: "تسري اختياراتك في هذا المتصفح. تعذّر على الخادم حفظ السجل.",
    },
    fa: {
      title: "تنظیمات کوکی من",
      bannerTitle: "این سایت چگونه از کوکی‌ها استفاده می‌کند؟",
      preferenceTitle: "تنظیمات کوکی من",
      intro: "با اجازهٔ شما، سایت می‌تواند تنظیماتتان را به خاطر بسپارد، بازدیدها را بشمارد، زمان بارگذاری صفحه‌ها را بسنجد یا بر اساس علاقه‌هایتان تبلیغ نشان دهد. می‌توانید دربارهٔ هر کاربرد جداگانه تصمیم بگیرید و هر وقت خواستید نظرتان را تغییر دهید.",
      memberDisclosure: "اگر وارد حساب خود شده باشید، مالک سایت می‌تواند این انتخاب را همراه با نام کاربری شما ببیند.",
      accept: "اجازه به همه",
      reject: "رد کردن کوکی‌های اختیاری",
      choose: "انتخاب کوکی‌ها",
      necessary: "کوکی‌های ضروری همیشه روشن هستند. در نخستین بازدید، دسته‌های اختیاری خاموش‌اند. دسته‌های دلخواه را روشن کنید و «ذخیرهٔ انتخاب‌هایم» را بزنید.",
      on: "روشن",
      off: "خاموش",
      example: "نمونه",
      alwaysActive: "همیشه فعال",
      essential: "کوکی‌های ضروری",
      essentialHelp: "به کارکرد بخش‌های اصلی سایت، از جمله ورود به حساب، کمک می‌کنند.",
      essentialDetail: "برای نمونه، می‌توانند هنگام رفتن از یک صفحه به صفحهٔ دیگر شما را در حسابتان نگه دارند.",
      functional: "ترجیحات سایت",
      functionalHelp: "تنظیمات شما را برای بازدید بعدی نگه می‌دارد.",
      functionalDetail: "برای نمونه، در بازدید بعدی سایت می‌تواند به زبانی که انتخاب کرده‌اید باز شود.",
      analytics: "آمار بازدید",
      analyticsHelp: "نشان می‌دهد هر صفحه چند بار باز شده است.",
      analyticsDetail: "برای نمونه، صاحب سایت می‌تواند ببیند کدام نوشته‌ها بیشتر خوانده می‌شوند.",
      performance: "سرعت بارگذاری",
      performanceHelp: "مدت‌زمان بارگذاری صفحه‌ها را اندازه می‌گیرد.",
      performanceDetail: "این اندازه‌گیری‌ها می‌تواند به شناسایی صفحه‌هایی کمک کند که دیر باز می‌شوند.",
      marketing: "تبلیغات بر اساس علاقه‌هایم",
      marketingHelp: "تبلیغاتی را که می‌بینید بر اساس علاقه‌هایتان انتخاب می‌کند.",
      marketingDetail: "برای نمونه، ممکن است تبلیغ کالاهایی را ببینید که شبیه کالاهای دیده‌شدهٔ شما هستند.",
      poweredBy: "ارائه‌شده توسط {brand}",
      save: "ذخیرهٔ انتخاب‌هایم",
      close: "بستن",
      privacy: "اطلاعیهٔ کوکی‌ها",
      language: "زبان",
      auto: "استفاده از زبان مرورگر",
      saved: "انتخاب‌های شما ذخیره شد.",
      pending: "انتخاب‌های شما در این دستگاه اعمال می‌شود. سابقهٔ انتخاب در انتظار ارسال است.",
      retry: "تلاش دوباره",
      failed: "انتخاب‌های شما در این مرورگر اعمال می‌شود. سرور نتوانست سابقهٔ انتخاب را ذخیره کند.",
    },
    zh: {
      title: "我的 Cookie 偏好设置",
      bannerTitle: "本网站如何使用 Cookie",
      preferenceTitle: "我的 Cookie 偏好设置",
      intro: "经您同意，本站可以记住您的设置、统计访问次数、测量网页加载时间，或根据您的兴趣展示广告。您可以分别选择允许哪些用途，也可以随时更改选择。",
      memberDisclosure: "如果您已登录，网站所有者可以同时看到您的这项选择和用户名。",
      accept: "全部允许",
      reject: "拒绝可选 Cookie",
      choose: "选择允许的用途",
      necessary: "必要 Cookie 始终启用。首次访问时，可选类别默认关闭。开启你需要的类别，然后选择“保存我的选择”。",
      on: "已开启",
      off: "已关闭",
      example: "示例",
      alwaysActive: "始终开启",
      essential: "必要 Cookie",
      essentialHelp: "帮助网站提供登录账户等基本功能。",
      essentialDetail: "例如，当您切换页面时，这类 Cookie 可以帮助您保持登录状态。",
      functional: "网站偏好",
      functionalHelp: "记住您的设置，供下次访问时使用。",
      functionalDetail: "例如，下次访问时，网站可以使用您上次选择的语言。",
      analytics: "访问统计",
      analyticsHelp: "统计每个页面被打开的次数。",
      analyticsDetail: "例如，网站运营者可以了解哪些文章阅读量最高。",
      performance: "页面加载速度",
      performanceHelp: "测量打开页面需要多长时间。",
      performanceDetail: "这些测量结果可以帮助找出加载缓慢的页面。",
      marketing: "按兴趣展示广告",
      marketingHelp: "根据您的兴趣选择要展示的广告。",
      marketingDetail: "例如，您可能会看到与您浏览过的商品相似的产品广告。",
      poweredBy: "由 {brand} 提供",
      save: "保存我的选择",
      close: "关闭",
      privacy: "Cookie 使用说明",
      language: "语言",
      auto: "使用浏览器语言",
      saved: "已保存您的选择。",
      pending: "您的选择已在此设备上生效，记录正在等待发送。",
      retry: "重试",
      failed: "您的选择已在此浏览器中生效，但服务器未能保存记录。",
    },
  };
  const languageNames = {
    tr: 'Türkçe', en: 'English', ru: 'Русский', de: 'Deutsch', fr: 'Français', el: 'Ελληνικά',
    az: 'Azərbaycanca', tk: 'Türkmençe', ar: 'العربية', fa: 'فارسی', zh: '简体中文',
  };
  const source = document.currentScript;
  if (!source || window.EngellektuelConsent) return;
  const config = source.dataset;
  const preview = config.preview === 'true' && config.endpoint === undefined && config.engSiteKey === undefined;
  if (!preview && !config.endpoint) return;
  function webUrl(value) {
    try {
      const url = new URL(value, document.baseURI);
      if (/^https?:$/.test(url.protocol) && !url.username && !url.password) return url;
    } catch (_) { /* Invalid site configuration. */ }
    return null;
  }
  const endpoint = preview ? null : webUrl(config.endpoint);
  function configuredMemberRelay(value) {
    if (config.preview === 'true' || !value || !/^(?:\/(?!\/)|https?:\/\/)/i.test(value)
        || /[\\\s#]/.test(value)) return null;
    try {
      const url = new URL(value, location.origin);
      const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
      if (url.origin === location.origin && !url.username && !url.password
          && (url.protocol === 'https:' || (url.protocol === 'http:' && local))) return url;
    } catch (_) {}
    return null;
  }
  const memberRelay = configuredMemberRelay(config.memberEndpoint);
  const policy = (config.policy || (preview ? 'preview' : '')).trim();
  const uuidPattern = /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i;
  const central = config.engSiteKey !== undefined;
  if ((!preview && !endpoint) || !policy || policy.length > 100) return;
  let branded = false;
  if (central) {
    const provider = source.src && webUrl(source.src);
    if (!uuidPattern.test(config.engSiteKey) || !provider || provider.origin !== endpoint.origin || endpoint.hash) return;
    const legacy = provider.pathname === '/engellektuel-consent.js' && !endpoint.search
      && endpoint.pathname === '/api/central/c/' + config.engSiteKey + '/events';
    branded = provider.pathname === '/' && provider.search === '?eng_widget_asset=engellektuel-consent.js'
      && endpoint.pathname === '/' && endpoint.search === '?eng_widget_api=events&site=' + config.engSiteKey;
    if (!branded && !legacy) return;
  } else if (!preview && endpoint.origin !== location.origin) return;
  if (!window.crypto || !crypto.getRandomValues || (!preview && !window.fetch)) return;
  const privacy = preview ? (config.privacy?.startsWith('#') && {href:config.privacy})
    : config.privacy && webUrl(config.privacy);
  // Existing first-party choices and queued receipts keep their storage identity across the provider move.
  const receiptNamespace = branded && ['engellektuel.com', 'www.engellektuel.com'].includes(endpoint.hostname)
    ? 'https://erisim-dugmesi-aykan.aykaninal.chatgpt.site/api/central/c/' + config.engSiteKey + '/events' : endpoint?.href;
  const key = preview ? 'engellektuel.preview.consent' : central ? 'engellektuel.central.consent.v1:' + receiptNamespace
    : 'engellektuel.consent.v1:' + endpoint.pathname + endpoint.search;
  const pendingPrefix = key + ':event:';
  const lifetime = 180 * 86400000;
  const inMemory = new Map();
  const running = new Set();
  const started = new WeakSet();
  let waitingForScript = false;
  let refreshing = false;
  let flushing = false;
  let retryTimer;
  let retryDelay = 2000;
  let updateUI = function () {};
  let openPanel = function () { openRequested = true; };
  let openRequested = false;
  const handled = ['accepted', 'rejected', 'custom', 'withdrawn'];
  const categories = ['functional', 'analytics', 'performance', 'marketing'];
  function freshId() {
    if (crypto.randomUUID) return crypto.randomUUID();
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 15) | 64;
    bytes[8] = (bytes[8] & 63) | 128;
    const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
    return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join('-');
  }
  function read(name) {
    if (preview) return inMemory.get(name) ?? null;
    if (inMemory.has(name)) return inMemory.get(name);
    try {
      const temporary = sessionStorage.getItem(name);
      if (temporary !== null) return JSON.parse(temporary);
    } catch (_) {}
    try {
      const raw = localStorage.getItem(name);
      if (raw !== null) return JSON.parse(raw);
    } catch (_) { /* Storage can be unavailable or cleared. */ }
    return null;
  }
  function write(name, value) {
    if (preview) {
      inMemory.set(name, value);
      return true;
    }
    try {
      localStorage.setItem(name, JSON.stringify(value));
      inMemory.delete(name);
      try { sessionStorage.removeItem(name); } catch (_) {}
      return true;
    } catch (_) {
      // Never reactivate an older grant when saving a newer refusal hits a quota.
      try { localStorage.removeItem(name); } catch (_) {}
      try { sessionStorage.setItem(name, JSON.stringify(value)); } catch (_) {}
      inMemory.set(name, value);
      return false;
    }
  }
  function remove(name) {
    inMemory.delete(name);
    if (preview) return;
    try { localStorage.removeItem(name); } catch (_) {}
    try { sessionStorage.removeItem(name); } catch (_) {}
  }
  function validChoice(event) {
    if (!event || typeof event.eventId !== 'string' || typeof event.receiptId !== 'string'
        || !uuidPattern.test(event.eventId) || !uuidPattern.test(event.receiptId)
        || !handled.includes(event.action) || event.policyVersion !== policy) return false;
    // Previously saved and queued receipts contain only analytics and marketing.
    // Retain their original payload on retry and grant only explicitly recorded purposes.
    const legacy = event.functional === undefined && event.performance === undefined;
    const recorded = legacy ? ['analytics', 'marketing'] : categories;
    if (!recorded.every(purpose => typeof event[purpose] === 'boolean')) return false;
    if (event.action === 'accepted') return recorded.every(purpose => event[purpose]);
    return event.action === 'custom' || !recorded.some(purpose => event[purpose]);
  }
  function current() {
    const record = read(key);
    if (record && validChoice(record.event) && Number.isSafeInteger(record.expires)
        && record.expires > Date.now() && ['saved', 'pending', 'failed'].includes(record.delivery)) return record;
    return null;
  }
  function supported(tag) {
    if (typeof tag !== 'string') return '';
    const code = tag.toLowerCase().split(/[-_]/)[0];
    return Object.prototype.hasOwnProperty.call(languageNames, code) ? code : '';
  }
  function selectedLanguage() {
    const choice = read(key + ':language');
    const root = document.documentElement;
    const siteEdition = root.hasAttribute('data-engellektuel-site') && supported(root.lang);
    return choice === 'auto' ? 'auto' : supported(choice) || supported(config.language) || siteEdition || 'auto';
  }
  function language() {
    const choice = selectedLanguage();
    if (choice !== 'auto') return choice;
    const candidates = [...(navigator.languages || []), navigator.language, document.documentElement.lang];
    return candidates.map(supported).find(Boolean) || 'en';
  }
  function pending() {
    const names = new Set(inMemory.keys());
    for (const storageName of ['localStorage', 'sessionStorage']) {
      try {
        const storage = window[storageName];
        for (let index = 0; index < storage.length; index++) {
          const name = storage.key(index);
          if (name && name.startsWith(pendingPrefix)) names.add(name);
        }
      } catch (_) {}
    }
    const entries = [];
    for (const name of names) {
      if (!name.startsWith(pendingPrefix)) continue;
      const item = read(name);
      if (!item || !validChoice(item.event) || !Number.isSafeInteger(item.time)
          || item.time + lifetime <= Date.now()) remove(name);
      else entries.push(item);
    }
    return entries.sort((a, b) => a.time - b.time);
  }
  function runScripts(record) {
    if (preview || waitingForScript || refreshing || !record || record.delivery !== 'saved') return;
    const selector = 'script[type="text/plain"][data-eng-consent]';
    for (const inert of document.querySelectorAll(selector)) {
      const purpose = inert.dataset.engConsent;
      if (!categories.includes(purpose) || record.event[purpose] !== true || started.has(inert)) continue;
      started.add(inert);
      const active = document.createElement('script');
      for (const attr of inert.attributes) {
        if (!['type', 'src', 'data-src', 'data-eng-consent', 'id'].includes(attr.name)) {
          active.setAttribute(attr.name, attr.value);
        }
      }
      const address = inert.getAttribute('data-src') || inert.getAttribute('src');
      if (address) {
        const url = webUrl(address);
        if (!url) continue;
        active.async = inert.hasAttribute('async');
        active.src = url.href;
        // A following inline tag may use the library installed by this script.
        if (!active.async) {
          waitingForScript = true;
          const next = () => { waitingForScript = false; runScripts(current()); };
          active.addEventListener('load', next, {once:true});
          active.addEventListener('error', next, {once:true});
        }
      } else {
        active.textContent = inert.textContent;
      }
      if (inert.nonce) active.nonce = inert.nonce;
      running.add(purpose);
      inert.after(active);
      if (waitingForScript) return;
    }
  }
  function reloadIfRevoked(record) {
    if (!refreshing && Array.from(running).some(purpose => !record || !record.event[purpose])) {
      refreshing = true;
      return true;
    }
    return false;
  }
  function synchronize() {
    const record = current();
    if (reloadIfRevoked(record)) { location.reload(); return; }
    runScripts(record);
    updateUI();
  }
  function send(event) {
    return fetch(endpoint.href, {
      method: 'POST', mode: central ? 'cors' : 'same-origin', credentials: 'omit', referrerPolicy: 'origin',
      redirect: 'error', cache: 'no-store', keepalive: true,
      headers: {'Content-Type': 'application/json'}, body: JSON.stringify(event),
    });
  }
  function acknowledged(response) {
    // Sites can return their HTML homepage or maintenance screen for a missing endpoint.
    return response?.ok && (response.status === 204 ||
      /^application\/json(?:\s*;|$)/i.test(response.headers.get('content-type') || ''));
  }
  function retryLater() {
    if (retryTimer || navigator.onLine === false) return;
    retryTimer = setTimeout(() => { retryTimer = null; flush(); }, retryDelay);
    retryDelay = Math.min(retryDelay * 2, 60000);
  }
  function finishDelivery(event, saved) {
    const record = current();
    if (record && record.event.eventId === event.eventId) {
      record.delivery = saved ? 'saved' : 'failed';
      write(key, record);
    }
    remove(pendingPrefix + event.eventId);
    if (saved) retryDelay = 2000;
    synchronize();
  }
  const relayTimeout = 3000;
  async function deliverFresh(item) {
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    let timer;
    let saved = false;
    try {
      const request = fetch(memberRelay.href, {
        method:'POST', mode:'same-origin', credentials:'same-origin', redirect:'error',
        cache:'no-store', referrerPolicy:'same-origin', keepalive:true, signal: controller?.signal,
        headers:{'Content-Type':'application/json'}, body:JSON.stringify(item.event),
      });
      const timeout = new Promise(resolve => {
        timer = setTimeout(() => { controller?.abort(); resolve(null); }, relayTimeout);
      });
      const response = await Promise.race([request, timeout]);
      saved = acknowledged(response);
    } catch (_) {
      // Retry anonymously, including after a network error or rejected redirect.
    } finally {
      clearTimeout(timer);
    }
    if (saved) { finishDelivery(item.event, true); return; }
    const itemKey = pendingPrefix + item.event.eventId;
    if (!read(itemKey)) return;
    write(itemKey, {event:item.event, time:item.time});
    await flush();
  }
  async function drain() {
    for (const item of pending()) {
      const event = item.event;
      const itemKey = pendingPrefix + event.eventId;
      const queued = read(itemKey);
      if (!queued) continue;
      // Another tab may be sending the fresh decision. A closed tab's queue
      // becomes eligible for anonymous delivery after its short grace period.
      if (Math.min(queued.relayUntil || 0, queued.time + relayTimeout + 1000) > Date.now()) continue;
      let response;
      try { response = await send(event); } catch (_) { retryLater(); return; }
      if (!response.ok && ![400, 403, 404, 409, 410, 415, 422].includes(response.status)) {
        retryLater();
        return;
      }
      finishDelivery(event, acknowledged(response));
    }
  }
  async function flush() {
    if (preview || flushing) return;
    flushing = true;
    try {
      if (navigator.locks && navigator.locks.request) await navigator.locks.request(key, drain);
      else await drain();
    } finally {
      flushing = false;
      if (pending().length) retryLater();
    }
  }
  function save(choices, requested) {
    const previous = current();
    const withdrawing = previous && categories.some(purpose => previous.event[purpose] === true)
      && !categories.some(purpose => choices[purpose]);
    const event = {
      eventId: freshId(), receiptId: previous ? previous.event.receiptId : freshId(),
      action: withdrawing ? 'withdrawn' : requested,
      functional: choices.functional, analytics: choices.analytics,
      performance: choices.performance, marketing: choices.marketing, policyVersion: policy,
    };
    const time = Date.now();
    if (preview) {
      write(key, {event, expires: time + lifetime, delivery: 'saved'});
      updateUI();
      source.dispatchEvent(new CustomEvent('engellektuel:preview-choice', {
        bubbles: true, detail: {action: event.action, ...choices},
      }));
      return;
    }
    const item = {event, time};
    if (memberRelay && navigator.onLine !== false) item.relayUntil = time + relayTimeout + 1000;
    write(pendingPrefix + event.eventId, item);
    const record = {event, expires: time + lifetime, delivery: 'pending'};
    write(key, record);
    // Session-based identity belongs only to this click. Queued items always
    // go to the public endpoint with credentials omitted, even after login.
    const delivery = item.relayUntil ? deliverFresh(item) : flush();
    if (reloadIfRevoked(record)) {
      try { sessionStorage.setItem(key + ':returnFocus', '1'); } catch (_) {}
      // Give a pending withdrawal a chance to reach the collector even in private browsing.
      const reload = () => location.reload();
      const timer = setTimeout(reload, 800);
      delivery.finally(() => { clearTimeout(timer); reload(); });
    }
    updateUI();
  }
  window.EngellektuelConsent = Object.freeze({open: () => openPanel()});
  if (central) source.dataset.engConsentReady = 'true';
  window.addEventListener('online', flush);
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) synchronize();
    if (event.key === key + ':language') updateUI();
    if (event.key && event.key.startsWith(pendingPrefix) && event.newValue) flush();
  });
  window.addEventListener('languagechange', () => updateUI());
  window.addEventListener('pageshow', () => { synchronize(); flush(); });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) { synchronize(); flush(); }
  });
  document.addEventListener('click', event => {
    const target = event.target.closest && event.target.closest('[data-eng-consent-open]');
    if (target) { event.preventDefault(); openPanel(); }
  });

  function mount() {
    const host = document.createElement('div');
    host.setAttribute('data-eng-consent-ui', '');
    if (preview) host.setAttribute('data-eng-preview','');
    const root = host.attachShadow({mode:'open'});
    const style = document.createElement('style');
    if (source.nonce) style.nonce = source.nonce;
    style.textContent = `
      :host { all:initial; color-scheme:light; }
      *,*::before,*::after { box-sizing:border-box; }
      [hidden] { display:none !important; }
      .dock,.modal { --iris:#4b41bd; --ink:#18243a; --muted:#4d5b70; --line:#d9e0e9; --tint:#edf1ff; color:var(--ink); color-scheme:light; font:400 16px/1.45 Inter,system-ui,"Segoe UI",Arial,sans-serif; letter-spacing:normal; text-align:start; }
      h2,p { margin:0; }
      h2 { font-size:1.38em; line-height:1.18; letter-spacing:-.035em; font-weight:730; }
      button,select,input,summary { font:inherit; }
      button,summary,a,label { touch-action:manipulation; }
      [dir=rtl] h2 { letter-spacing:normal; }
      button { color:inherit; cursor:pointer; }
      a { color:#263ac2; text-underline-offset:2px; }
      button:focus-visible,a:focus-visible,summary:focus-visible,select:focus-visible,input:focus-visible { outline:3px solid #3449dc; outline-offset:3px; }
      .dock { --stack:0px; position:fixed; left:max(20px,env(safe-area-inset-left)); bottom:calc(max(20px,env(safe-area-inset-bottom)) + var(--stack)); z-index:2147483638; display:flex; flex-direction:column; align-items:flex-start; gap:8px; width:max-content; max-width:calc(100% - 40px); pointer-events:none; }
      .dock[data-shared-left] { --stack:72px; }
      .dock[dir=rtl] { align-items:flex-end; }
      .dock > * { pointer-events:auto; }
      .card,.modal { background:#fff; border:1px solid #dbe1e9; border-radius:18px; box-shadow:0 12px 42px #101b3129,0 3px 12px #15294314; }
      .card { width:470px; max-width:100%; max-height:calc(100vh - 112px - var(--stack)); max-height:calc(100dvh - 112px - var(--stack)); padding:19px 22px 13px; overflow:auto; overscroll-behavior:contain; }
      .header,.header-tools { display:flex; gap:10px; align-items:center; justify-content:space-between; }
      .header h2 { min-width:0; overflow-wrap:anywhere; }
      .header-tools { flex:none; gap:4px; }
      .intro,.instruction { margin-block:9px 10px; }
      .notice { display:inline-flex; align-items:center; min-height:44px; margin:0 0 5px; }
      .close { display:grid; place-items:center; width:44px; height:44px; font-size:25px; font-weight:400; line-height:1; color:var(--ink); background:white; border:1px solid var(--line); border-radius:10px; }
      .close:hover { background:#f2f5f9; }
      .actions { display:grid; gap:8px; grid-template-columns:repeat(3,minmax(0,1fr)); margin-block:12px 0; }
      .action,.retry { display:grid; place-items:center; min-height:44px; padding:7px 9px; line-height:1.25; font-weight:650; font-size:.91em; overflow-wrap:anywhere; background:#fff; color:var(--iris); border:1px solid var(--iris); border-radius:10px; }
      .action:hover,.retry:hover { background:var(--tint); }
      .brand { text-align:center; margin-block:10px 0; font-size:.84em; color:#505563; }
      .brand a { display:inline-flex; align-items:center; gap:6px; min-height:44px; max-width:100%; padding:2px 4px; border-radius:4px; color:inherit; text-decoration:none; }
      .brand img { width:22px; height:22px; flex:none; }
      .brand b { font-weight:700; color:#263ac2; text-decoration:underline; text-underline-offset:2px; overflow-wrap:anywhere; }
      .brand a:hover,.brand a:focus-visible { color:#182785; }
      .toggle { position:relative; display:grid; place-items:center; width:58px; height:58px; padding:10px; border:3px solid white; border-radius:50%; color:white; background:var(--iris); box-shadow:0 4px 16px #18132f42; }
      .toggle svg { width:30px; height:30px; }
      .toggle[aria-expanded=true] { border:5px double #69f1d3; }
      .toggle[aria-expanded=true]::after { content:""; position:absolute; inset:-6px; border:1px solid #164e46; border-radius:inherit; pointer-events:none; }
      .toggle:focus-visible { outline:3px solid white; outline-offset:2px; box-shadow:0 0 0 6px #18234e; }
      .sr-only { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap; }
      .category-icon,.switch-thumb { display:grid; place-items:center; }
      .category-icon svg { width:20px; height:20px; }
      .modal { position:fixed; inset:0; margin:auto; padding:0; width:min(620px,calc(100% - 36px)); max-width:100%; max-height:calc(100vh - 40px); max-height:min(86dvh,820px); overflow:hidden; }
      .modal:not([open]) { display:none; }
      .modal[open] { display:flex; flex-direction:column; }
      .modal::backdrop,.veil { background:#15213391; }
      .veil { position:fixed; inset:0; z-index:2147483645; }
      .modal.fallback[open] { z-index:2147483646; height:fit-content; }
      .modal-head,.modal-foot { flex:none; background:#fff; padding:16px 24px; }
      .modal-head { border-bottom:1px solid #e0e5ed; }
      .modal-body { min-height:0; overflow:auto; overscroll-behavior:contain; padding:4px 24px 8px; scrollbar-gutter:stable; }
      .modal-foot { border-top:1px solid #dce2eb; padding-block:14px 12px; }
      .modal-foot .actions { margin:0; }
      .modal-foot .save-selection { color:white; background:var(--iris); }
      .modal-foot .save-selection:hover { background:#36308e; }
      .modal-foot .brand { margin-top:8px; }
      .rows { display:grid; gap:8px; margin-block:10px; }
      .row { border:1px solid var(--line); border-radius:14px; background:white; }
      .row:has(.switch input:checked) { border-color:#978ed4; background:#f6f8ff; }
      .category-head { display:grid; align-items:center; grid-template-columns:auto minmax(0,1fr) auto; gap:10px; padding:10px 12px 5px; min-height:56px; }
      label.category-head { cursor:pointer; }
      .category-icon { align-self:start; width:36px; height:36px; border-radius:11px; color:#394964; background:#f2f5f9; }
      .row:has(input:checked) .category-icon { color:var(--iris); background:var(--tint); }
      .category-copy { min-width:0; }
      .category-title,.category-help { display:block; overflow-wrap:anywhere; }
      .category-title { font-size:1em; font-weight:665; line-height:1.3; }
      .category-help { margin-block-start:3px; color:var(--muted); font-size:.875em; line-height:1.4; }
      .examples { margin-inline:58px 12px; }
      .examples summary { display:list-item; width:fit-content; min-height:44px; padding-block:12px 9px; color:var(--iris); cursor:pointer; font-size:.84em; line-height:1.4; }
      .examples summary:focus-visible { border-radius:4px; }
      .examples p { margin-block:0 12px; color:var(--muted); font-size:.875em; }
      .always { max-width:8em; text-align:end; overflow-wrap:anywhere; font-size:.8em; font-weight:650; color:var(--muted); }
      .switch { display:grid; position:relative; justify-items:center; gap:3px; min-width:54px; min-height:44px; align-content:center; }
      .switch input { position:absolute; inset:0; margin:0; width:100%; height:100%; opacity:0; cursor:pointer; }
      .track { pointer-events:none; position:relative; width:54px; height:30px; border:1px solid #738197; border-radius:999px; color:#46556b; background:#edf0f4; }
      .switch-thumb { position:absolute; inset-block-start:2px; inset-inline-start:2px; width:24px; height:24px; border:1px solid #78859a; border-radius:50%; background:white; }
      .switch-thumb svg { width:15px; height:15px; stroke-width:2.2; }
      .track::after { content:""; position:absolute; inset-block-start:50%; inset-inline-end:8px; width:8px; height:8px; border:1.5px solid currentColor; border-radius:50%; transform:translateY(-50%); }
      .switch input:checked + .track { color:white; background:var(--iris); border-color:var(--iris); }
      .switch input:checked + .track .switch-thumb { inset-inline-start:auto; inset-inline-end:2px; color:var(--iris); border-color:white; }
      .switch input:checked + .track::after { inset-inline-end:auto; inset-inline-start:12px; width:2px; height:9px; border:0; border-radius:1px; background:currentColor; }
      .switch input:focus-visible + .track { outline:3px solid #3449dc; outline-offset:3px; }
      .switch-state { pointer-events:none; color:var(--muted); font-size:.75em; line-height:1.2; font-weight:620; }
      .state-on,.switch input:checked ~ .switch-state .state-off { display:none; }
      .switch input:checked ~ .switch-state .state-on { display:inline; color:var(--iris); }
      .message,.status { font-size:.87em; }
      .message { max-width:min(420px,80vw); padding:6px 10px; margin-bottom:5px; border:1px solid #c8d0dc; background:white; border-radius:6px; text-align:center; }
      .message:empty,.status:empty { display:none; }
      .status { margin-block:8px; }
      .retry { display:inline-block; min-height:44px; margin-block:4px 10px; }
      @media(max-width:570px) {
        .dock { left:max(12px,env(safe-area-inset-left)); bottom:calc(max(12px,env(safe-area-inset-bottom)) + var(--stack)); max-width:calc(100% - 24px); }
        .card { padding:13px 14px 11px; }
        .modal { width:calc(100% - 12px); max-height:calc(100vh - 16px); max-height:calc(100dvh - 16px); }
        .modal-head,.modal-foot { padding:10px 13px; }
        .modal-body { padding:3px 13px; }
        .actions { gap:5px; }
        .action { padding:7px 4px; font-size:.84em; }
        .category-head { gap:8px; padding-inline:9px; }
        .category-icon { width:30px; height:30px; border-radius:8px; }
        .examples { margin-inline:47px 9px; }
        .always { max-width:5.5em; }
      }
      @media(max-width:480px) and (min-height:480px) {
        .actions { grid-template-columns:1fr; }
        .action { font-size:.92em; }
      }
      @media(max-height:420px) {
        .modal { max-height:calc(100vh - 8px); max-height:calc(100dvh - 8px); }
        .modal-head,.modal-foot { padding-block:5px; }
        .modal-foot .brand { margin-top:2px; }
      }
      @media(forced-colors:active) {
        .action,.toggle,.card,.modal,.row { border:1px solid ButtonText; }
        .toggle[aria-expanded=true] { border:5px double Highlight; }
        .toggle[aria-expanded=true]::after { border-color:ButtonText; }
        .track,.switch-thumb { forced-color-adjust:none; color:ButtonText; border-color:ButtonText; background:Canvas; }
        .switch input:checked + .track { color:HighlightText; border-color:Highlight; background:Highlight; }
        .switch input:checked + .track .switch-thumb { color:CanvasText; border-color:Canvas; background:Canvas; }
        .switch input:focus-visible + .track { outline-color:Highlight; }
      }
      .dock .eng-flag-option,.modal .eng-flag-option { min-height:44px; }
      /* @flagPickerCss */
    `;
    root.append(style);
    function el(tag, parent, cls) {
      const node = document.createElement(tag);
      if (cls) node.className = cls;
      parent.append(node);
      return node;
    }
    const icons = {
      cookie:'<path d="M20.8 12.2a9 9 0 1 1-9-9.1 5 5 0 0 0 5.3 5.4 4 4 0 0 0 3.7 3.7Z"/><circle cx="8" cy="10" r="1"/><circle cx="11" cy="16" r="1"/><circle cx="15" cy="12" r=".7"/>',
      power:'<path d="M12 2.5v9m5-6.5a8.5 8.5 0 1 1-10 0"/>',
      essential:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
      functional:'<path d="M4 7h6m4 0h6M4 17h9m4 0h3"/><circle cx="12" cy="7" r="2"/><circle cx="15" cy="17" r="2"/>',
      analytics:'<path d="M4 4v16h17M8 15v-3m5 3V8m5 7v-5"/>',
      performance:'<path d="M4 18a9 9 0 1 1 16 0H4Zm8-5 4-4"/><circle cx="12" cy="14" r="1"/>',
      marketing:'<path d="m3 10 14-5v14L3 14v-4Zm4 5 2 5h3l-2-4m10-6 2-1m-2 5 2 1"/>',
    };
    function putIcon(node, name) {
      node.insertAdjacentHTML('beforeend','<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + icons[name] + '</svg>');
    }
    const copy = [];
    function localize(node, word) {
      copy.push([node,word]);
      return node;
    }
    function button(parent, cls, word) {
      const node = el('button', parent, cls);
      node.type = 'button';
      return word ? localize(node, word) : node;
    }
    function heading(parent, word, id) {
      const text = localize(el('h2', parent), word);
      text.id = id;
      text.tabIndex = -1;
      return text;
    }
    function closeButton(parent) {
      const close = button(parent, 'close');
      close.textContent = '×';
      return close;
    }
    function notice(parent) {
      if (memberRelay) localize(el('p', parent, 'instruction'), 'memberDisclosure');
      if (privacy) localize(el('a', parent, 'notice'), 'privacy').href = privacy.href;
    }
    const brands = [];
    function brand(parent) {
      const line = el('p', parent, 'brand');
      const link = el('a',line);
      link.href = 'https://www.engellektuel.com';
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      const mark = el('img',link);
      mark.alt = '';
      mark.src = /* @brandicon */;
      const label = el('span',link);
      const before = el('span',label);
      const domain = el('b',label);
      domain.dir = 'ltr';
      domain.textContent = 'Engellektuel.com';
      const after = el('span',label);
      brands.push([before,after]);
    }
    const dock = el('div', root, 'dock');
    const card = el('section', dock, 'card');
    card.id = 'consent-panel';
    card.setAttribute('aria-labelledby','consent-title');
    const cardHead = el('div',card,'header');
    const cardTitle = heading(cardHead,'bannerTitle','consent-title');
    const cardTools = el('div',cardHead,'header-tools');
    const cardLang = el('div',cardTools);
    const cardClose = closeButton(cardTools);
    localize(el('p',card,'intro'),'intro');
    notice(card);
    const cardActions = el('div',card,'actions');
    const customize = button(cardActions,'action','choose');
    customize.setAttribute('aria-haspopup','dialog');
    customize.setAttribute('aria-controls','consent-dialog');
    const cardReject = button(cardActions,'action','reject');
    const cardAccept = button(cardActions,'action','accept');
    brand(card);
    const message = el('p',dock,'message');
    message.setAttribute('role','status');
    const launcher = button(dock,'toggle');
    putIcon(launcher,'cookie');
    localize(el('span',launcher,'sr-only'),'title');

    const veil = el('div',root,'veil');
    veil.hidden = true;
    const modal = el('dialog',root,'modal');
    modal.id = 'consent-dialog';
    modal.setAttribute('aria-labelledby','consent-dialog-title');
    modal.setAttribute('aria-modal','true');
    const modalHead = el('div',modal,'header modal-head');
    const modalTitle = heading(modalHead,'preferenceTitle','consent-dialog-title');
    const modalTools = el('div',modalHead,'header-tools');
    const modalLang = el('div',modalTools);
    const modalClose = closeButton(modalTools);
    const body = el('div',modal,'modal-body');
    const instructions = localize(el('p',body,'instruction'),'necessary');
    instructions.id = 'consent-choice-help';
    notice(body);
    const rows = el('div',body,'rows');
    const switches = {};
    const examples = [];
    for (const purpose of ['essential', ...categories]) {
      const row = el('div',rows,'row');
      const required = purpose === 'essential';
      const head = el(required ? 'div' : 'label',row,'category-head');
      putIcon(el('span',head,'category-icon'),purpose);
      const description = el('span',head,'category-copy');
      const title = localize(el('strong',description,'category-title'),purpose);
      title.id = 'consent-title-' + purpose;
      const help = localize(el('span',description,'category-help'),purpose + 'Help');
      help.id = 'consent-help-' + purpose;
      if (required) {
        localize(el('span',head,'always'),'alwaysActive');
      } else {
        const control = el('span',head,'switch');
        const input = el('input',control);
        input.type = 'checkbox';
        input.setAttribute('role','switch');
        input.setAttribute('aria-labelledby',title.id);
        input.setAttribute('aria-describedby',help.id);
        const track = el('span',control,'track');
        track.setAttribute('aria-hidden','true');
        putIcon(el('span',track,'switch-thumb'),'power');
        const state = el('span',control,'switch-state');
        state.setAttribute('aria-hidden','true');
        localize(el('span',state,'state-off'),'off');
        localize(el('span',state,'state-on'),'on');
        switches[purpose] = input;
      }
      const details = el('details',row,'examples');
      const summary = el('summary',details);
      const summaryLabel = localize(el('span',summary),'example');
      summaryLabel.id = 'consent-example-' + purpose;
      summary.setAttribute('aria-labelledby',title.id + ' ' + summaryLabel.id);
      localize(el('p',details),purpose + 'Detail');
      examples.push(details);
    }
    const status = el('p',body,'status');
    status.setAttribute('role','status');
    const retry = button(body,'retry','retry');
    const foot = el('div',modal,'modal-foot');
    const modalActions = el('div',foot,'actions');
    const modalReject = button(modalActions,'action','reject');
    const confirm = button(modalActions,'action save-selection','save');
    const modalAccept = button(modalActions,'action','accept');
    brand(foot);

    const langControl = el('div',cardLang);
    const selector = el('select',langControl);
    const automatic = localize(el('option',selector),'auto');
    automatic.value = 'auto';
    for (const [code, label] of Object.entries(languageNames)) {
      const option = el('option',selector);
      option.value = code;
      option.lang = code;
      option.dir = 'auto';
      option.textContent = label;
    }
    let syncLanguageFlag;
    selector.addEventListener('change',() => {
      write(key + ':language', selector.value);
      updateUI();
    });

    const externalOpener = preview && config.inlineDemo === 'true';
    let showCard = !externalOpener && !current();
    let editing = false;
    let invoker;
    function openPreferences() {
      if (editing) return;
      invoker = root.activeElement || document.activeElement;
      const saved = current()?.event;
      for (const purpose of categories) switches[purpose].checked = saved?.[purpose] === true;
      for (const details of examples) details.open = false;
      modalLang.append(langControl);
      editing = true;
      if (typeof modal.showModal === 'function') modal.showModal();
      else {
        modal.className = 'modal fallback';
        modal.setAttribute('open','');
        veil.hidden = false;
      }
      body.scrollTop = 0;
      updateUI();
      modalTitle.focus();
    }
    function finish(keepCard) {
      const wasEditing = editing;
      editing = false;
      showCard = keepCard;
      if (wasEditing) {
        if (typeof modal.close === 'function') modal.close();
        else modal.removeAttribute('open');
        veil.hidden = true;
        cardLang.append(langControl);
      }
      updateUI();
      const outside = invoker && invoker !== document.body && invoker.isConnected && !host.contains(invoker) && !root.contains(invoker);
      (outside ? invoker : showCard ? customize : launcher).focus();
      invoker = null;
    }
    function dismiss() { finish(showCard); }
    function decide(action) {
      const choices = {};
      for (const purpose of categories) {
        choices[purpose] = action === 'custom' ? switches[purpose].checked : action === 'accepted';
      }
      save(choices, action);
      finish(false);
    }
    cardReject.onclick = modalReject.onclick = () => decide('rejected');
    cardAccept.onclick = modalAccept.onclick = () => decide('accepted');
    confirm.onclick = () => decide('custom');
    customize.onclick = openPreferences;
    launcher.onclick = () => {
      if (editing || showCard) finish(false);
      else openPreferences();
    };
    cardClose.onclick = () => finish(false);
    modalClose.onclick = dismiss;
    card.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !event.defaultPrevented) { event.preventDefault(); finish(false); }
    });
    modal.addEventListener('cancel', event => { event.preventDefault(); dismiss(); });
    modal.addEventListener('keydown', event => {
      if (typeof modal.showModal === 'function' || event.defaultPrevented) return;
      if (event.key === 'Escape') { event.preventDefault(); dismiss(); return; }
      if (event.key !== 'Tab') return;
      const items = Array.from(modal.querySelectorAll('button,input,select,summary,a[href]')).filter(item => !item.disabled && item.getClientRects().length);
      const first = items[0], last = items[items.length - 1];
      if ((event.shiftKey && [first,modalTitle].includes(root.activeElement)) || (!event.shiftKey && root.activeElement === last)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }
    });
    retry.onclick = () => {
      const record = current();
      if (!record) return;
      if (record.delivery === 'failed') {
        record.delivery = 'pending';
        write(pendingPrefix + record.event.eventId, {time:Date.now(), event:record.event});
        write(key, record);
      }
      clearTimeout(retryTimer); retryTimer = null;
      flush(); updateUI();
    };
    updateUI = function () {
      const lang = language();
      const words = translations[lang];
      dock.lang = modal.lang = lang;
      dock.dir = modal.dir = ['ar','fa'].includes(lang) ? 'rtl' : 'ltr';
      for (const [node,word] of copy) node.textContent = words[word];
      for (const [before,after] of brands) {
        const [prefix,suffix] = words.poweredBy.split('{brand}');
        before.textContent = prefix;
        after.textContent = suffix;
      }
      cardClose.setAttribute('aria-label',words.close);
      modalClose.setAttribute('aria-label',words.close);
      selector.value = selectedLanguage();
      selector.setAttribute('aria-label', words.language);
      if (syncLanguageFlag) syncLanguageFlag();
      const delivery = current()?.delivery;
      status.textContent = delivery && words[delivery] || '';
      retry.hidden = !['failed','pending'].includes(delivery);
      message.textContent = !editing && !showCard && !retry.hidden ? words[delivery] : '';
      dock.hidden = externalOpener;
      launcher.title = words.title;
      launcher.setAttribute('aria-expanded',String(showCard || editing));
      if (showCard && !editing) launcher.removeAttribute('aria-haspopup');
      else launcher.setAttribute('aria-haspopup','dialog');
      launcher.setAttribute('aria-controls',showCard && !editing ? card.id : modal.id);
      card.hidden = !showCard || editing;
    };
    function placeLauncher() {
      const widget = document.querySelector('[data-ed-root]');
      const bottomLeft = widget?.dataset.edPosition ? widget.dataset.edPosition === 'left'
        : Boolean(widget?.shadowRoot?.querySelector('.launcher.left'));
      dock.toggleAttribute('data-shared-left', bottomLeft);
    }
    openPanel = openPreferences;
    document.body.append(host);
    placeLauncher();
    updateUI();
    if (typeof attachEngFlagPicker === 'function') {
      syncLanguageFlag = attachEngFlagPicker(selector, {getLanguage: language, getLabel: () => translations[language()].language});
    }
    if (openRequested) openPreferences();
    try {
      if (!preview && sessionStorage.getItem(key + ':returnFocus')) {
        sessionStorage.removeItem(key + ':returnFocus');
        (editing ? modalTitle : showCard ? cardTitle : launcher).focus();
      }
    } catch (_) {}
    const observer = new MutationObserver(changes => {
      if (changes.some(change => change.attributeName === 'data-ed-position' ||
        [...change.addedNodes,...change.removedNodes].some(node =>
          node.nodeType === 1 && node.hasAttribute('data-ed-root')))) placeLauncher();
      if (changes.some(change => change.addedNodes && Array.from(change.addedNodes).some(
        node => node.nodeType === 1 && (node.tagName === 'SCRIPT' || node.querySelector('script[data-eng-consent]'))
      ))) runScripts(current());
    });
    observer.observe(document.documentElement, {childList:true, subtree:true, attributes:true, attributeFilter:['data-ed-position']});
    const languageObserver = new MutationObserver(() => updateUI());
    languageObserver.observe(document.documentElement, {attributes:true, attributeFilter:['lang']});
    synchronize(); flush();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, {once:true});
  else mount();
})();
