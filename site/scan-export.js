(() => {
  'use strict';
  const translations = {
    tr: ['Özet görseli indir', 'Raporu indir (HTML)', 'Yazdır / PDF', 'E-posta ile paylaş', 'Rapor dosyası oluşturulamadı. Tekrar deneyin.'],
    en: ['Download summary image', 'Download report (HTML)', 'Print / PDF', 'Share by email', 'The file could not be created. Please try again.'],
    de: ['Übersichtsbild speichern', 'Bericht laden (HTML)', 'Drucken / PDF', 'Per E-Mail teilen', 'Die Datei konnte nicht erstellt werden. Bitte erneut versuchen.'],
    fr: ['Télécharger le visuel', 'Télécharger le rapport (HTML)', 'Imprimer / PDF', 'Partager par e-mail', 'Impossible de créer le fichier. Réessayez.'],
    ru: ['Скачать изображение', 'Скачать отчёт (HTML)', 'Печать / PDF', 'Отправить по почте', 'Не удалось создать файл. Попробуйте ещё раз.'],
    az: ['Xülasə şəklini endir', 'Hesabatı endir (HTML)', 'Çap / PDF', 'E-poçtla paylaş', 'Fayl yaradıla bilmədi. Yenidən cəhd edin.'],
    tk: ['Jemleýji suraty ýükläň', 'Hasabaty ýükläň (HTML)', 'Çap / PDF', 'E-poçta arkaly paýlaşyň', 'Faýl döredilmedi. Täzeden synanyşyň.'],
    el: ['Λήψη εικόνας σύνοψης', 'Λήψη αναφοράς (HTML)', 'Εκτύπωση / PDF', 'Κοινοποίηση με email', 'Η δημιουργία του αρχείου απέτυχε. Δοκιμάστε ξανά.'],
    ar: ['تنزيل صورة الملخص', 'تنزيل التقرير (HTML)', 'طباعة / PDF', 'مشاركة بالبريد الإلكتروني', 'تعذّر إنشاء الملف. حاول مجددًا.'],
    fa: ['دریافت تصویر خلاصه', 'دریافت گزارش (HTML)', 'چاپ / PDF', 'اشتراک با ایمیل', 'ساخت فایل ممکن نشد. دوباره تلاش کنید.'],
    zh: ['下载摘要图片', '下载报告（HTML）', '打印 / PDF', '通过电子邮件分享', '无法生成文件，请重试。'],
  };
  const locale = document.documentElement.lang || 'tr';
  const words = translations[locale.split('-')[0]] || translations.en;
  const rtl = document.documentElement.dir === 'rtl';
  const direction = rtl ? 'rtl' : 'ltr';
  const licenseURL = 'https://creativecommons.org/licenses/by/4.0/';
  const sheet = `
    :root{color-scheme:light}*{box-sizing:border-box}body{font:17px/1.55 system-ui,sans-serif;color:#101b31;background:#fff;margin:0 auto;padding:48px 5%;max-width:1040px;overflow-wrap:anywhere}
    header{border-top:4px solid #3449dc;background:#e8efff;padding:clamp(1rem,3vw,2rem);border-radius:0 0 .8rem .8rem}header strong{color:#2840ae}h1{font-size:2.35rem;line-height:1.13;margin:.5em 0 .2em}p{margin:.45rem 0}
    dl{display:flex;flex-wrap:wrap;gap:12px;margin:24px 0}dl div{min-width:150px;flex:1;background:#e8efff;padding:14px;border-radius:9px}dt{font-size:.92em}dd{font-weight:750;font-size:1.7em;margin:0}
    section{border-top:1px solid #cbd6eb;margin-top:1.5em}h2{font-size:1.35rem;line-height:1.25}li{margin-block:.45em;white-space:pre-line}footer{margin-block-start:2rem;color:#465775}a{color:#263dad}@page{margin:17mm}@media print{body{padding:0;max-width:none}h2{break-after:avoid}li,dl div{break-inside:avoid}}
  `;
  const auditSheet = `
    .audit-header,.audit-fact{background:#19213d;color:white;border:0;border-radius:16px;padding:clamp(1.2rem,4vw,2.25rem)}
    .audit-header strong{color:#c5d0ff}.audit-header h1{margin:.35em 0;overflow-wrap:anywhere}
    .audit-overview{display:grid;grid-template-columns:minmax(0, .92fr) minmax(0, 1.08fr);gap:1rem;margin:1.2rem 0}
    .audit-overview section{margin:0}.audit-overview h2{margin:0 0 .65rem}
    .audit-fact strong{display:block;font-size:clamp(2.8rem,7vw,4.6rem);line-height:1.1}
    .audit-priorities{border:1px solid #bdc6d9;border-radius:16px;padding:clamp(1.2rem,4vw,2.25rem)}
    .audit-priorities dl{gap:.8rem;margin:1rem 0 0}.audit-priorities dl div{min-width:5.8rem;background:transparent;padding:0}
    .audit-priorities dd{font-size:2.15rem}.audit-priorities dt{font-weight:650}.audit-high{color:#a82040}
    @media(max-width:42rem){.audit-overview{grid-template-columns:1fr}}
    @media print{.audit-header,.audit-fact{border:1px solid #667083;background:white;color:#121a32}.audit-header strong{color:#34415d}.audit-overview{break-inside:avoid}}
  `;
  function safeLink(raw) {
    try { const u = new URL(raw); return u.protocol === 'https:' && !u.username && !u.password ? u.href : ''; }
    catch { return ''; }
  }
  function dateLabel(report) {
    const d = new Date(report.checkedAt);
    return Number.isFinite(d.getTime()) ? new Intl.DateTimeFormat(locale, {dateStyle:'medium', timeStyle:'short'}).format(d) : '';
  }
  function reportDocument(report) {
    const doc = document.implementation.createHTMLDocument(report.title);
    doc.documentElement.lang = locale;
    doc.documentElement.dir = direction;
    function add(parent, tag, text) {
      const el = doc.createElement(tag);
      if (text != null) el.textContent = text;
      parent.append(el);
      return el;
    }
    const charset = doc.createElement('meta');
    charset.setAttribute('charset','utf-8');
    doc.head.prepend(charset);
    const viewport = add(doc.head,'meta');
    viewport.name = 'viewport'; viewport.content = 'width=device-width,initial-scale=1';
    const audit = report.accessibility;
    add(doc.head,'style',audit ? sheet + auditSheet : sheet);
    const header = add(doc.body,'header');
    if (audit) header.className = 'audit-header';
    add(header,'strong','Engellektuel');
    if (audit) {
      add(header,'p',report.title);
      add(add(header,'h1'),'bdi',new URL(report.origin).hostname);
    } else {
      add(header,'h1',report.title);
      add(header,'bdi',report.origin);
    }
    add(header,'p',dateLabel(report));
    const main = add(doc.body,'main');
    if (audit) {
      const cards = add(main,'div');
      cards.className = 'audit-overview';
      const fact = add(cards,'section');
      fact.className = 'audit-fact';
      add(fact,'h2',audit.evaluated.label);
      add(fact,'strong',audit.evaluated.value);
      add(fact,'p',audit.evaluated.help);
      const summary = add(cards,'section');
      summary.className = 'audit-priorities';
      add(summary,'h2',audit.priorityTitle);
      const levels = add(summary,'dl');
      for (const item of audit.priorities) {
        const group = add(levels,'div');
        if (item.level === 'high') group.className = 'audit-high';
        add(group,'dt',item.label);
        add(group,'dd',item.value);
      }
      if (!audit.findings.length) add(summary,'p',audit.emptyText);
    }
    const summary = add(main,'dl');
    for (const item of report.metrics || []) {
      const group = add(summary,'div');
      add(group,'dt',item.label); add(group,'dd',item.value);
    }
    if (report.note) add(main,'p',report.note);
    for (const group of report.sections || []) {
      const section = add(main,'section');
      const findings = audit && group.state === 'issue' ? audit.findings : [];
      add(section,'h2',findings.length ? audit.findingsTitle : group.title);
      const ul = add(section,'ul');
      for (const [index, line] of (group.lines || []).entries()) {
        const item = add(ul,'li');
        if (findings[index]) {
          const priority = add(item,'strong',findings[index].label);
          priority.style.display = 'block';
        }
        add(item,'span',line);
      }
    }
    if (report.recommendation) {
      const {title, description, label, href} = report.recommendation;
      const section = add(main, 'section');
      add(section, 'h2', title);
      add(section, 'p', description);
      add(section, 'a', label).href = href;
    }
    if (report.source) {
      const footer = add(doc.body,'footer');
      const url = safeLink(report.source.url);
      if (url) add(footer,'a',report.source.name).href = url;
      else add(footer,'span',report.source.name);
      if (report.source.license === 'CC BY 4.0') {
        footer.append(' · '); add(footer,'a','CC BY 4.0').href = licenseURL;
      }
    }
    return '<!doctype html>\n' + doc.documentElement.outerHTML;
  }
  function download(blob, name) {
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.href = url; link.download = name;
    document.body.append(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
  function wrap(ctx, value, width) {
    const lines = [];
    let line = '';
    for (const word of String(value || '').trim().split(/\s+/u)) {
      const joined = line ? line + ' ' + word : word;
      if (ctx.measureText(joined).width <= width) { line = joined; continue; }
      if (line) lines.push(line);
      line = '';
      for (const ch of word) {
        if (line && ctx.measureText(line + ch).width > width) { lines.push(line); line = ''; }
        line += ch;
      }
    }
    if (line) lines.push(line);
    return lines;
  }
  function summaryImage(report) {
    const canvas = document.createElement('canvas');
    const width = 1200, pad = 64, gap = 16, inner = width - 2 * pad;
    canvas.width = width;
    const ctx = canvas.getContext('2d');
    if (!ctx) return Promise.reject(new Error('canvas'));
    function style(weight,size,dir=direction) {
      ctx.font = weight+' '+size+'px system-ui, sans-serif'; ctx.direction = dir;
      ctx.textAlign = dir === 'rtl' ? 'right' : 'left'; ctx.textBaseline = 'top';
    }
    const audit = report.accessibility;
    style(700,54); const title = wrap(ctx,audit ? new URL(report.origin).hostname : report.title,inner);
    style(500,27); const host = wrap(ctx,audit ? report.title : report.origin,inner);
    const metrics = audit ? [audit.evaluated, ...audit.priorities] : (report.metrics || []);
    const cols = metrics.length === 4 ? 2 : Math.min(3,Math.max(1,metrics.length));
    const cell = (inner - (cols-1)*gap)/cols;
    style(550,24);
    const captions = metrics.map(m=>wrap(ctx,m.label,cell-44));
    const rowHeights = [];
    for (let i=0;i<metrics.length;i+=cols) rowHeights.push(100+Math.max(1,...captions.slice(i,i+cols).map(a=>a.length))*34);
    style(400,23); const note = wrap(ctx,report.note,inner);
    style(500,21); const source = report.source ? wrap(ctx,[report.source.name,report.source.license,safeLink(report.source.url)].filter(Boolean).join(' · '),inner) : [];
    const top = 116+title.length*68+host.length*36+76;
    canvas.height = top + rowHeights.reduce((a,b)=>a+b+gap,0)+ note.length*34+source.length*30+105;
    ctx.fillStyle = '#f7f9ff'; ctx.fillRect(0,0,width,canvas.height);
    ctx.fillStyle = '#101b31'; ctx.fillRect(0,0,width,top-24);
    ctx.fillStyle = '#ff856d'; ctx.fillRect(0, top-29, width, 5);
    const edge = rtl ? width-pad : pad;
    function lines(rows,x,y,height,color,weight,size) {
      style(weight,size); ctx.fillStyle=color;
      for (const row of rows) { ctx.fillText(row,x,y); y+=height; }
      return y;
    }
    lines(['Engellektuel'],edge,42,40,'#c8d8ff',700,30);
    let y = lines(title,edge,107,68,'#ffffff',700,54);
    y = lines(host,edge,y+5,36,'#e8efff',500,27);
    lines([dateLabel(report)],edge,y+10,32,'#c8d8ff',400,22);
    let rowY=top;
    metrics.forEach((item,index)=>{
      const col = index%cols, row = Math.floor(index/cols);
      const left = pad + (rtl?cols-1-col:col)*(cell+gap);
      const fact = audit && item === audit.evaluated;
      const high = audit && item.level === 'high';
      ctx.fillStyle = fact ? '#19213d' : high ? '#ffe8eb' : '#e8efff';
      ctx.fillRect(left,rowY,cell,rowHeights[row]);
      const x = rtl?left+cell-22:left+22;
      style(750,46);
      ctx.fillStyle = fact ? '#ffffff' : high ? '#9c193e' : '#20378c';
      ctx.fillText(String(item.value??''),x,rowY+14,cell-44);
      lines(captions[index],x,rowY+82,34,fact ? '#e3eaff' : '#34496c',550,24);
      if (col===cols-1 || index===metrics.length-1) rowY+=rowHeights[row]+gap;
    });
    const bottom = lines(note,edge,rowY+12,34,'#344762',400,23);
    ctx.fillStyle='#9baac5';ctx.fillRect(pad,bottom+18,inner,2);
    lines(source,edge,bottom+36,30,'#415575',500,21);
    return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('png')),'image/png'));
  }
  function printReport(html) {
    const frame = document.createElement('iframe');
    frame.hidden = false; frame.title = words[2]; frame.setAttribute('aria-hidden','true'); frame.tabIndex=-1;
    frame.style.cssText='position:fixed;left:-10000px;top:0;width:900px;height:600px;border:0;pointer-events:none';
    frame.onload=()=>{
      const win=frame.contentWindow;
      win.addEventListener('afterprint',()=>setTimeout(()=>frame.remove(),200),{once:true});
      win.focus(); win.print();
    };
    frame.srcdoc=html; document.body.append(frame);
    setTimeout(()=>frame.remove(),300000);
  }
  function mount(container,report) {
    container.replaceChildren();
    container.classList.add('scan-exports');
    const offer = container.closest('main')?.querySelector('.report-install:not([hidden])');
    const link = offer?.querySelector('a[href]');
    const href = safeLink(link?.href);
    if (href) {
      report = {...report, recommendation:{
        title:offer.querySelector('h2').textContent, description:offer.querySelector('p').textContent,
        label:link.textContent, href,
      }};
    }
    let domain='site'; try { domain=new URL(report.origin).hostname; } catch {}
    const time=new Date(report.checkedAt);
    const stamp=Number.isFinite(time.getTime()) ? time.toISOString().slice(0,10) : '';
    const filename=['engellektuel',report.accessibility?'accessibility':'cookies',domain,stamp].filter(Boolean).join('-');
    const status = document.createElement('span'); status.setAttribute('role','status');
    function button(text,action) {
      const b=document.createElement('button'); b.type='button'; b.className='studio-secondary'; b.textContent=text;
      b.addEventListener('click',async()=>{
        b.disabled=true; status.textContent='';
        try { await action(); } catch { status.textContent=words[4]; } finally { b.disabled=false; }
      });
      container.append(b);
    }
    button(words[0],async()=>download(await summaryImage(report),filename+'.png'));
    button(words[1],()=>download(new Blob([reportDocument(report)],{type:'text/html;charset=utf-8'}),filename+'.html'));
    button(words[2],()=>printReport(reportDocument(report)));
    const share = document.createElement('a'); share.className='studio-secondary'; share.textContent=words[3];
    const audit = report.accessibility;
    const summary = audit ? [audit.evaluated, ...audit.priorities] : (report.metrics || []);
    const body=[report.title,report.origin,dateLabel(report),...summary.map(m=>m.label+' · '+m.value),report.note,report.source?.name,safeLink(report.source?.url),report.source?.license,report.recommendation?.description,report.recommendation?.href].filter(Boolean).join('\n');
    share.href='mailto:?subject='+encodeURIComponent('Engellektuel · '+report.title)+'&body='+encodeURIComponent(body);
    container.append(share,status);
  }
  window.EngScanExport={mount};
})();
