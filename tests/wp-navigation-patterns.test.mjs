import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {fileURLToPath} from 'node:url';

const zip = process.env.ENG_TEST_WP_CONTENT_ZIP || fileURLToPath(new URL('../dist/indir/engellektuel-wordpress-icerik.zip', import.meta.url));
const file = name => execFileSync('unzip', ['-p', zip, 'engellektuel-icerik/' + name], {encoding:'utf8'});
const labels = JSON.parse(readFileSync(new URL('../site/nav-locales.json', import.meta.url)));

test('WordPress patterns offer the same six named destinations and contact actions in each imported language', () => {
  const keys = ['home', 'accessibility', 'cookies', 'standards', 'demo', 'contact'];
  const channels = ['linkedin', 'instagram', 'youtube', 'x'];
  for (const [lang, words] of Object.entries(labels)) {
    const {navigationPattern, onboardingUpdates} = JSON.parse(file('content/' + lang + '.json')).home;
    assert.equal(navigationPattern.footerNav, words.footerNav, lang);
    assert.notEqual(navigationPattern.label, navigationPattern.footerNav, lang + ' navigation landmarks');
    const {stepSiteText, stepInstallText} = JSON.parse(readFileSync(new URL('../site-locales/' + lang + '.json', import.meta.url)));
    assert.deepEqual(onboardingUpdates.map(pair => pair[1]), [stepSiteText, stepInstallText], lang + ' onboarding migration');
    assert.ok(stepSiteText.includes('http://'), lang + ' registration accepts plain HTTP');
    const {items, channels:[whatsapp, social]} = navigationPattern;
    assert.ok(navigationPattern.skip.trim(), lang + ' skip link');
    assert.ok(navigationPattern.articleContents.trim(), lang + ' article navigation title');
    const flag = 'flags/' + lang + '.png';
    const packagedFlag = execFileSync('unzip', ['-p', zip, 'engellektuel-icerik/' + flag]);
    assert.deepEqual(packagedFlag, readFileSync(new URL('../src/' + flag, import.meta.url)));
    assert.deepEqual(items.map(([key]) => key), keys);
    assert.deepEqual(items.map(([, , label]) => label), keys.map(key => words['nav' + key[0].toUpperCase() + key.slice(1)]));
    assert.equal(items[3][1], '/' + lang + '.html#standartlar');
    assert.equal(items[4][1], '/hizmetleri-dene.html?lang=' + lang);
    assert.equal(whatsapp[1], 'WhatsApp');
    assert.equal(whatsapp[2], 'https://wa.me/905336803285');
    assert.deepEqual(social[1].map(([name]) => name), channels);
    const glyphLinks = [...navigationPattern.publicFooterChannels.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)];
    assert.deepEqual(glyphLinks.map(([, attrs]) => attrs.match(/data-footer-social="([^"]+)"/)?.[1]), ['whatsapp', ...channels], lang);
    for (const [, attrs, body] of glyphLinks) {
      assert.match(attrs, /aria-label="[^"]+"/);
      assert.match(body, /<svg\b[^>]*aria-hidden="true"[^>]*>[\s\S]+<\/svg>/);
      assert.match(body, /(?:path|circle|rect)\b/);
    }
  }
});

test('the packaged member portal includes its rendered menus and both local stylesheets', () => {
  const html = file('account/panel.html');
  assert.doesNotMatch(html, /\{\{(?:primaryLinks|navigationCopy|footerSocial|menuLabel)\}\}/);
  const menus = [...html.matchAll(/<nav\b[^>]*\bdata-site-nav="primary"[^>]*>([\s\S]*?)<\/nav>/g)];
  assert.equal(menus.length, 2);
  assert.equal(menus[0][1], menus[1][1]);
  assert.equal((menus[0][1].match(/\bdata-nav-page=/g) || []).length, 6);
  for (const asset of ['site-navigation.css', 'footer-social.css']) {
    assert.ok(html.includes('href="/' + asset + '"'));
    assert.equal(file('account/' + asset), readFileSync(new URL('../site/' + asset, import.meta.url), 'utf8'));
  }
});

test('WordPress block-theme header and footer can use editable template parts', () => {
  const layout = file('public-layout.php');
  const page = file('public-page.php');
  const patterns = file('navigation-patterns.php');
  assert.match(layout, /function public_block_template_part_content\(\$slug\)/);
  assert.match(layout, /wp_is_block_theme\(\)/);
  assert.ok(layout.includes("get_block_template(get_stylesheet() . '//' . $slug, 'wp_template_part')"));
  assert.match(page, /public_block_template_part_content\('header'\)/);
  assert.match(page, /public_block_template_part_content\('footer'\)/);
  assert.match(patterns, /block\('shortcode', '\[engellektuel_language_switcher\]'\)/);
});

test('the automatic language choice comes first and RTL languages are grouped at the end', () => {
  const expected = ['tr', 'en', 'de', 'fr', 'ru', 'az', 'tk', 'el', 'zh', 'ar', 'fa'];
  assert.deepEqual(Object.keys(JSON.parse(file('languages.json'))), expected);
  const languagePicker = file('home-language.php');
  assert.match(languagePicker, /class="eng-public-auto-language" data-engellektuel-language="auto"/);
  assert.match(languagePicker, /eng-public-auto-icon/);
});

test('WordPress offers email and password sign-in and registration while the hosted portal retains its platform login', () => {
  const wp = file('account/panel.html');
  for (const id of ['login-email', 'login-password', 'open-register', 'member-logout']) {
    assert.ok(wp.includes('id="' + id + '"'), id);
  }
  assert.doesNotMatch(wp, /id="sign-in"|id="sign-out"|data-word="legacyLogin"|signin-with-chatgpt/);
  const hosted = readFileSync(new URL('../dist/.panel/panel.html', import.meta.url), 'utf8');
  assert.match(hosted, /id="sign-in"/);
  assert.match(hosted, /id="sign-out"/);
});
