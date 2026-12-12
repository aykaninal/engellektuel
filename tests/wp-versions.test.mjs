import {test} from 'node:test';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';

test('WordPress delivery versions match the tracking table and bundled download', () => {
  execFileSync('python3', ['scripts/wp-track.py']);
  const versions = JSON.parse(readFileSync('wordpress-tracking/versions.json','utf8'));
  const lines = readFileSync('wordpress-tracking/README.md','utf8').split('\n');
  for (const {version,files} of Object.values(versions)) {
    assert.ok(lines.some(line => {
      const fields = line.split('|').map(item => item.trim());
      return fields[2] === version && Object.hasOwn(files, fields[3]);
    }), version);
  }
});
