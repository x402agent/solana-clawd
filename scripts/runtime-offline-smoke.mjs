// Copy this fixture into the package root after a clean build.
// Only presentational components and an in-memory SQLite database are loaded.
import assert from 'node:assert/strict';
import { PassThrough, Writable } from 'node:stream';
import { setTimeout as delay } from 'node:timers/promises';
import test from 'node:test';
import React from 'react';
import { render } from 'ink';
import Database from 'better-sqlite3';
import { ChatInput } from './dist/ui/components/chat-input.js';
import { CommandSuggestions, filterCommandSuggestions } from './dist/ui/components/command-suggestions.js';

async function assertRender(element, expected, forbidden = []) {
  let output = '';
  const stdout = new Writable({
    write(chunk, encoding, callback) {
      output += chunk.toString();
      callback();
    },
  });
  stdout.columns = 100;
  stdout.rows = 30;
  stdout.isTTY = false;
  const stderr = new PassThrough();
  const stdin = new PassThrough();
  stdin.isTTY = false;
  let app;
  try {
    app = render(element, { stdout, stderr, stdin, debug: true, exitOnCtrlC: false, patchConsole: false });
    for (let n = 0; n < 100 && !expected.every(s => output.includes(s)); n++) await delay(25);
    for (const s of expected) assert.ok(output.includes(s), 'missing terminal fixture text: ' + s);
    for (const s of forbidden) assert.ok(!output.includes(s), 'unexpected terminal fixture text: ' + s);
  } finally {
    app?.unmount();
    stdin.destroy();
    stderr.destroy();
    stdout.end();
  }
}

test('empty input renders placeholder', { timeout: 10000 }, async () => {
  await assertRender(React.createElement(ChatInput, {
    input: '', cursorPosition: 0, isProcessing: false, isStreaming: false,
  }), ['Ask Clawd anything...']);
});

test('processing input preserves fixture text', { timeout: 10000 }, async () => {
  await assertRender(React.createElement(ChatInput, {
    input: 'synthetic fixture', cursorPosition: 4, isProcessing: true, isStreaming: false,
  }), ['synthetic fixture']);
});

test('multiline input retains both lines', { timeout: 10000 }, async () => {
  await assertRender(React.createElement(ChatInput, {
    input: 'fixture alpha\nfixture beta', cursorPosition: 0, isProcessing: true, isStreaming: false,
  }), ['fixture alpha', 'fixture beta']);
});

test('suggestion filtering and visible rendering use synthetic commands only', { timeout: 10000 }, async () => {
  const suggestions = [
    { command: '/fixture-a', description: 'alpha fixture' },
    { command: '/fixture-b', description: 'beta fixture' },
    { command: '/other', description: 'other fixture' },
  ];
  assert.deepEqual(filterCommandSuggestions(suggestions, '/FIXTURE').map(s => s.command), ['/fixture-a', '/fixture-b']);
  await assertRender(React.createElement(CommandSuggestions, {
    suggestions, input: '/fixture', selectedIndex: 0, isVisible: true,
  }), ['/fixture-a', '/fixture-b'], ['/other']);
});

test('native SQLite opens in memory and rolls back synthetic writes', () => {
  const db = new Database(':memory:');
  try {
    db.exec('CREATE TABLE fixture (id INTEGER PRIMARY KEY, value TEXT)');
    const insert = db.prepare('INSERT INTO fixture VALUES (?, ?)');
    insert.run(1, 'synthetic');
    const rollback = db.transaction(() => {
      insert.run(2, 'rollback');
      throw new Error('fixture rollback');
    });
    assert.throws(rollback, /fixture rollback/);
    assert.deepEqual(db.prepare('SELECT * FROM fixture ORDER BY id').all(), [{ id: 1, value: 'synthetic' }]);
  } finally {
    db.close();
  }
});
