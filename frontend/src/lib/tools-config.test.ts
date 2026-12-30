import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  allTools,
  getCategory,
  getRelatedTools,
  getTool,
  popularTools,
  toolGroups,
} from './tools-config.ts';

test('has all 10 existing tools', () => {
  const hrefs = allTools.map((t) => t.href).sort();
  assert.deepEqual(hrefs, [
    '/analyze',
    '/broken-links',
    '/dns',
    '/headers',
    '/image/compress',
    '/image/convert',
    '/image/resize',
    '/ip',
    '/ssl',
    '/uptime',
  ]);
});

test('hrefs are unique', () => {
  const hrefs = allTools.map((t) => t.href);
  assert.equal(new Set(hrefs).size, hrefs.length);
});

test('every tool has copy, 2-3 FAQs and exactly 3 valid related tools', () => {
  for (const tool of allTools) {
    assert.ok(tool.tagline.length > 0, `${tool.href} tagline`);
    assert.ok(tool.about.length > 40, `${tool.href} about`);
    assert.ok(tool.faqs.length >= 2 && tool.faqs.length <= 3, `${tool.href} faqs`);
    for (const faq of tool.faqs) {
      assert.ok(faq.question.endsWith('?'), `${tool.href} question mark`);
      assert.ok(faq.answer.length > 20, `${tool.href} answer`);
    }
    assert.equal(tool.related.length, 3, `${tool.href} related count`);
    for (const href of tool.related) {
      assert.notEqual(href, tool.href, `${tool.href} relates to itself`);
      assert.ok(getTool(href), `${tool.href} related ${href} missing`);
    }
  }
});

test('toolGroups hides empty categories and keeps order', () => {
  assert.deepEqual(
    toolGroups.map((g) => g.id),
    ['website', 'image'],
  );
  assert.equal(toolGroups[0].tools.length, 7);
  assert.equal(toolGroups[1].tools.length, 3);
});

test('helpers', () => {
  assert.equal(getTool('/dns')?.title, 'DNS Lookup');
  assert.equal(getTool('/nope'), undefined);
  assert.equal(getCategory('image').title, 'Image Tools');
  assert.deepEqual(
    getRelatedTools('/dns').map((t) => t.href),
    getTool('/dns')!.related,
  );
  assert.ok(popularTools.length >= 3 && popularTools.length <= 6);
});
