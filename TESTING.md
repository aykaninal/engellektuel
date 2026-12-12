# Testler

## Yerel

```sh
npm ci
node scripts/prepare-local.mjs
npm run build
node --test tests/*.test.mjs central/tests/*.test.mjs
```

Çalışma ortamı Node 24 ve Python 3.12 kullanır. İsteğe bağlı dev sunucusu npm run dev ile 4173 portunda açılır.

## GitHub Actions
Her push ve Pull Request'te .github/workflows/ci.yml derleme ve Node testlerini çalıştırır. İş akışı salt okunur izin kullanır, dağıtım yapmaz ve gizli değişken istemez.

PHP testleri yalnızca izole WordPress kurulumunda, posta gönderimi engellenmişken çalıştırılmalıdır. Tarayıcı davranışı consent-controls.browser.html ile elle kontrol edilir. CI'daki Node testleri bu dış servisleri doğrulamaz.