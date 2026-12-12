import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {test} from 'node:test';
import {runInNewContext} from 'node:vm';

const clientSource = await readFile(new URL('../site/structural-audit.js', import.meta.url), 'utf8');
const frameSource = await readFile(new URL('../site/structural-frame.js', import.meta.url), 'utf8');

function snapshotResponse() {
  return Response.json({status:'ok', html:'<html lang="en"></html>', origin:'https://example.org'});
}

function frameTransport() {
  const loaded = Promise.withResolvers();
  const inspected = Promise.withResolvers();
  const frame = Object.assign(new EventTarget(), {
    style:{}, removed:false, setAttribute() {}, remove() { this.removed = true; },
    contentWindow: {postMessage(_message, _origin, [port]) { inspected.resolve(port); }},
  });
  const document = {
    documentElement:{lang:'en'},
    createElement(tag) { assert.equal(tag, 'iframe'); return frame; },
    body:{append() { loaded.resolve(); }},
  };
  const network = Promise.withResolvers();
  const window = {};
  runInNewContext(clientSource, {
    window, document, fetch:() => network.promise, MessageChannel,
    setTimeout, clearTimeout, AbortController, DOMException, Date,
  });
  return {audit:window.EngStructuralAudit, network, loaded:loaded.promise, inspected:inspected.promise, frame};
}

test('phase notifications follow the snapshot and audit response', async () => {
  const {audit, network, loaded, inspected, frame} = frameTransport();
  const stages = [];
  const result = audit.run('https://example.org', {onStage:phase => stages.push(phase)});
  assert.deepEqual(stages, []);
  network.resolve(snapshotResponse());
  await loaded;
  assert.deepEqual(stages, ['inspect']);
  frame.dispatchEvent(new Event('load'));
  const port = await inspected;
  const checks = [{id:'link-name', impact:'serious'}];
  port.postMessage({status:'ok', checks});
  const report = await result;
  assert.deepEqual(stages, ['inspect', 'report']);
  assert.equal(report.checks[0].impact, 'serious');
  assert.equal(frame.removed, true);
});

test('abort while inspecting removes the frame without announcing a report', async () => {
  const {audit, network, loaded, frame} = frameTransport();
  const controller = new AbortController();
  const stages = [];
  const result = audit.run('https://example.org', {signal:controller.signal, onStage:phase => stages.push(phase)});
  network.resolve(snapshotResponse());
  await loaded;
  controller.abort();
  await assert.rejects(result, {name:'AbortError'});
  assert.deepEqual(stages, ['inspect']);
  assert.equal(frame.removed, true);
});

test('network failure does not mark inspection or report as completed', async () => {
  const {audit, network} = frameTransport();
  const stages = [];
  const result = audit.run('https://example.org', {onStage:phase => stages.push(phase)});
  network.resolve(new Response(null, {status:429}));
  assert.equal((await result).status, 'limited');
  assert.deepEqual(stages, []);
});

test('an upstream HTTP response reaches the scanner without running the audit', async () => {
  const {audit, network} = frameTransport();
  const result = audit.run('https://example.org');
  network.resolve(Response.json({status:'unreachable', reason:'http', httpStatus:403}));
  const response = await result;
  assert.equal(response.status, 'unreachable');
  assert.equal(response.reason, 'http');
  assert.equal(response.httpStatus, 403);
});

test('frame sends one result per rule and preserves severity from axe', async () => {
  const element = localName => ({localName, attributes:[], childNodes:[], hasAttribute:() => false});
  const page = {documentElement:element('html'), body:element('body'), title:''};
  const parent = {}, reply = Promise.withResolvers();
  let receive;
  const nodes = n => Array.from({length:n}, () => ({element:{localName:'button'}}));
  const raw = {
    violations:[
      {id:'control', impact:'serious', nodes:nodes(3)},
      {id:'unknown', impact:null, nodes:nodes(1)},
    ],
    incomplete:[{id:'review', impact:'critical', nodes:nodes(1)}],
    passes:[{id:'control', nodes:nodes(1)}, {id:'pass', nodes:nodes(1)}],
    inapplicable:[],
  };
  const messages = Object.fromEntries(['control','unknown','review','pass'].map(id => [id,[id, id]]));
  runInNewContext(frameSource, {
    parent, document:page,
    addEventListener(_name, listener) { receive = listener; },
    removeEventListener() {},
    DOMParser:class { parseFromString() { return page; } },
    ENG_RULE_TEXT:{en:messages},
    axe:{run:async () => raw},
  });
  receive({source:parent, data:{type:'eng-structural', html:'<html></html>', lang:'en'},
    ports:[{postMessage:reply.resolve, close() {}}]});
  const report = await reply.promise;
  assert.equal(report.status, 'ok');
  assert.equal(report.checks.length, 4);
  assert.equal(report.counts.issue, 2);
  const byId = Object.fromEntries(report.checks.map(check => [check.id, check]));
  assert.equal(byId.control.impact, 'serious');
  assert.equal(byId.control.count, 3);
  assert.equal(byId.review.status, 'review');
  assert.ok(!['minor','moderate','serious','critical'].includes(byId.unknown.impact));
});
