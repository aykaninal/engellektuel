(function () {
  'use strict';

  const pluginRoot = 'erisim-dugmesi/';
  const manifestName = pluginRoot + 'engellektuel-site.json';
  const templateSizeLimit = 16 * 1024 * 1024;
  const uuidV4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

  function manifestData(siteKey, origin) {
    if (typeof siteKey !== 'string' || !uuidV4.test(siteKey) || typeof origin !== 'string') {
      throw new Error('invalid_site');
    }
    const site = new URL(origin);
    if (!['https:', 'http:'].includes(site.protocol) || site.username || site.password ||
        site.pathname !== '/' || site.href !== site.origin + '/' || site.origin.length > 1024) {
      throw new Error('invalid_site');
    }
    return new TextEncoder().encode(JSON.stringify({siteKey: siteKey.toLowerCase(), origin: site.origin}) + '\n');
  }

  function requireZip(condition) {
    if (!condition) throw new Error('invalid_wordpress_zip');
  }

  // The release is a classic single-disk ZIP. Existing compressed files can be carried over byte-for-byte.
  function directory(bytes) {
    requireZip(bytes.length >= 22 && bytes.length <= templateSizeLimit);
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const word = offset => view.getUint16(offset, true);
    const dword = offset => view.getUint32(offset, true);
    let end = bytes.length - 22;
    const earliest = Math.max(0, end - 65535);
    while (end >= earliest) {
      if (dword(end) === 0x06054b50 && end + 22 + word(end + 20) === bytes.length) break;
      end--;
    }
    requireZip(end >= earliest);
    const count = word(end + 10);
    const size = dword(end + 12);
    const start = dword(end + 16);
    requireZip(word(end + 4) === 0 && word(end + 6) === 0 && word(end + 8) === count &&
      count > 0 && count < 65534 && start + size === end);
    let offset = start;
    let pluginHeader = false;
    const decoder = new TextDecoder('utf-8', {fatal:true});
    for (let i = 0; i < count; i++) {
      requireZip(offset + 46 <= end && dword(offset) === 0x02014b50);
      const nameSize = word(offset + 28);
      const next = offset + 46 + nameSize + word(offset + 30) + word(offset + 32);
      const local = dword(offset + 42);
      requireZip(next <= end && word(offset + 34) === 0 && local + 30 <= start && dword(local) === 0x04034b50);
      const name = decoder.decode(bytes.subarray(offset + 46, offset + 46 + nameSize));
      requireZip(name.startsWith(pluginRoot) && !name.includes('\\') && !name.split('/').includes('..') &&
        name !== manifestName && !(word(offset + 8) & 1));
      if (name === pluginRoot + 'erisim-dugmesi.php') pluginHeader = true;
      offset = next;
    }
    requireZip(offset === end && pluginHeader);
    return {start, end, count, size};
  }

  function crc32(data) {
    let crc = 0xffffffff;
    for (const byte of data) {
      crc ^= byte;
      for (let bit = 0; bit < 8; bit++) {
        crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
      }
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  function manifestRecord(central, filename, dataSize, checksum, localOffset) {
    const headerSize = central ? 46 : 30;
    const record = new Uint8Array(headerSize + filename.length);
    const view = new DataView(record.buffer);
    view.setUint32(0, central ? 0x02014b50 : 0x04034b50, true);
    if (central) {
      view.setUint16(4, 20, true);
      view.setUint32(42, localOffset, true);
    }
    // Both headers use the same fields starting at the "version needed" position.
    const version = central ? 6 : 4;
    view.setUint16(version, 20, true);
    view.setUint16(version + 2, 0x0800, true); // UTF-8; stored with no compression.
    view.setUint16(version + 8, 0x0021, true); // Valid, reproducible DOS date (1980-01-01).
    view.setUint32(version + 10, checksum, true);
    view.setUint32(version + 14, dataSize, true);
    view.setUint32(version + 18, dataSize, true);
    view.setUint16(version + 22, filename.length, true);
    record.set(filename, headerSize);
    return record;
  }

  function buildPackage(template, data) {
    const bytes = new Uint8Array(template);
    const {start, end, count, size} = directory(bytes);
    const filename = new TextEncoder().encode(manifestName);
    const checksum = crc32(data);
    const local = manifestRecord(false, filename, data.length, checksum, start);
    const central = manifestRecord(true, filename, data.length, checksum, start);
    const footer = bytes.slice(end);
    const view = new DataView(footer.buffer);
    view.setUint16(8, count + 1, true);
    view.setUint16(10, count + 1, true);
    view.setUint32(12, size + central.length, true);
    view.setUint32(16, start + local.length + data.length, true);
    return new Blob([
      bytes.subarray(0, start), local, data, bytes.subarray(start, end), central, footer,
    ], {type:'application/zip'});
  }

  async function download({siteKey, origin, templateUrl, isCurrent = () => true}) {
    if (!isCurrent()) return false;
    const data = manifestData(siteKey, origin);
    if (typeof templateUrl !== 'string' || !templateUrl.trim()) throw new Error('invalid_template_url');
    const url = new URL(templateUrl, location.href);
    if (url.origin !== location.origin || !['https:', 'http:'].includes(url.protocol) || url.username || url.password) {
      throw new Error('invalid_template_url');
    }
    const response = await fetch(url.href, {mode:'same-origin', credentials:'same-origin', redirect:'error'});
    if (!response.ok || Number(response.headers.get('content-length')) > templateSizeLimit) {
      throw new Error('wordpress_zip_unavailable');
    }
    if (!isCurrent()) return false;
    const template = await response.arrayBuffer();
    if (!isCurrent()) return false;
    const file = buildPackage(template, data);
    const href = URL.createObjectURL(file);
    const link = document.createElement('a');
    try {
      link.href = href;
      link.download = 'engellektuel-wordpress.zip';
      document.body.append(link);
      link.click();
    } finally {
      link.remove();
      setTimeout(() => URL.revokeObjectURL(href), 30000);
    }
    return true;
  }

  window.EngellektuelWordPress = {download};
}());
