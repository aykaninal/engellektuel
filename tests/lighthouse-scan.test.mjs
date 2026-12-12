import assert from 'node:assert/strict';
import {test} from 'node:test';
import {scanLighthouseSite} from '../central/lighthouse-scan.mjs';

const site = 'https://store.company.com';
const options = {deploymentHost:'widget.provider.net', fetchPage:() => new Response('<html lang="en"></html>',
  {headers:{'Content-Type':'text/html'}})};
const reportWith = (extra = {}) => ({
  finalUrl:site + '/home',
  categories:{accessibility:{score:.87, auditRefs:['document-title','image-alt','focusable-controls','valid-lang']
    .map(id => ({id}))}},
  audits:{
    'image-alt':{id:'image-alt',title:'Resimlerde alternatif metin yok',score:0,scoreDisplayMode:'binary',
      description:'Bilgi taşıyan her görseli açıklayın. [Yardım](https://dequeuniversity.com/rules/axe/4.10/image-alt)',
      details:{items:[{node:{snippet:'<img src="private-value.jpg">',selector:'[data-token="private-value"]'}},
        {node:{snippet:'<img alt="">',nodeLabel:'PRIVATE'}}]}},
    'document-title':{title:'Sayfanın başlığı var',description:'',score:1,scoreDisplayMode:'binary'},
    'focusable-controls':{title:'Controls',description:'',score:null,scoreDisplayMode:'manual'},
    'valid-lang':{title:'Lang',description:'',score:null,scoreDisplayMode:'notApplicable'},
    'not-in-accessibility':{title:'Unrelated',score:0,scoreDisplayMode:'binary'},
  }, ...extra,
});
const reply = result => Response.json({lighthouseResult:result});

test('requests only the public homepage in the selected locale from the fixed provider', async () => {
  let requests = 0;
  const result = await scanLighthouseSite(' store.company.com ', {...options, locale:'tr', apiKey:'private-test-token',
    fetchProvider:(input,init) => {
      requests++;
      assert.equal(input.origin,'https://pagespeedonline.googleapis.com');
      assert.equal(input.pathname,'/pagespeedonline/v5/runPagespeed');
      assert.equal(input.searchParams.get('url'),site + '/');
      assert.equal(input.searchParams.get('category'),'ACCESSIBILITY');
      assert.equal(input.searchParams.get('locale'),'tr');
      assert.equal(input.searchParams.get('strategy'),'MOBILE');
      assert.equal(init.headers.get('X-Goog-Api-Key'),'private-test-token');
      assert.equal(init.credentials,'omit');
      assert.equal(init.redirect,'manual');
      assert.ok(!String(input).includes('private-test-token'));
      return reply(reportWith());
    }});
  assert.equal(requests,1);
  assert.equal(result.status,'ok');
  assert.equal(result.score,87);
  assert.equal(result.origin,site);
  assert.equal(result.locale,'tr');
  assert.deepEqual(result.counts,{issue:1,error:0,pass:1,review:1,na:1});
  assert.deepEqual(result.checks.map(rule => rule.status),['issue','review','pass','na']);
  assert.equal(result.checks[0].count,2);
  assert.deepEqual(result.checks[0].elements,['img']);
  assert.ok(result.checks[0].description.includes('açıklayın'));
  assert.ok(result.checks[0].helpUrl.startsWith('https://dequeuniversity.com/'));
  assert.doesNotMatch(JSON.stringify(result),/private-|PRIVATE|<img|selector|not-in-accessibility/);
});

test('invalid or blocked addresses never reach the provider', async () => {
  for (const input of [site + '/account',site + '?email=private', 'localhost','http://store.company.com','127.0.0.1']) {
    assert.equal((await scanLighthouseSite(input,{fetchProvider:assert.fail,fetchPage:assert.fail})).status,'invalid');
  }
  const result = await scanLighthouseSite(site,{...options,fetchPage:() => new Response(null,{status:403}),fetchProvider:assert.fail});
  assert.equal(result.status,'unreachable');
});

test('unavailable or exhausted providers never produce scores, a fallback language is disclosed', async () => {
  const cases = [[() => new Response(null,{status:429}),'quota'],
    [() => Response.json({error:{errors:[{reason:'dailyLimitExceeded'}]}},{status:403}),'quota'],
    [() => new Response(null,{status:503}),'unavailable'], [() => Response.redirect('https://other.example.com'),'unavailable'],
    [() => new Response('{broken'),'unavailable'], [() => { throw new Error('private-provider-data'); },'unavailable'],
    [() => reply(reportWith({runtimeError:{code:'NO_FCP'}})),'unavailable'],
    [() => reply(reportWith({finalUrl:'https://other.company.com/private'})),'unavailable'],
    [() => reply(reportWith({categories:{accessibility:{score:1,auditRefs:[]}}})),'unavailable']];
  for (const [fetchProvider,expected] of cases) {
    const result = await scanLighthouseSite(site,{...options,locale:'tk',fetchProvider});
    assert.equal(result.score,null);
    assert.deepEqual(result.checks,[]);
    assert.equal(result.locale,'en');
    assert.equal(result.status,expected);
  }
});

test('zero remains a real score, incomplete rule results never become full credit', async () => {
  const data = reportWith();
  data.categories.accessibility.score = 0;
  let result = await scanLighthouseSite(site,{...options,fetchProvider:() => reply(data)});
  assert.equal(result.score,0);
  data.audits['image-alt'].scoreDisplayMode = 'error';
  data.categories.accessibility.score = 1;
  result = await scanLighthouseSite(site,{...options,fetchProvider:() => reply(data)});
  assert.equal(result.score,null);
  assert.equal(result.counts.error,1);
  delete data.audits['image-alt'];
  result = await scanLighthouseSite(site,{...options,fetchProvider:() => reply(data)});
  assert.equal(result.status,'unavailable');
  assert.equal(result.score,null);
});
