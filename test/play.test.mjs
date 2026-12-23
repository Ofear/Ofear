import assert from 'node:assert/strict';
import { test } from 'node:test';
import { drawPlay } from '../src/pictures/draw-play.mjs';
import { story } from './story.mjs';

const svg = drawPlay(story);
const fields = [...svg.matchAll(/<rect id="f(\d+)-(\d+)" class="field" x="([-\d.]+)" y="([-\d.]+)" width="([\d.]+)" height="([\d.]+)"/g)]
  .map(([, row, column, x, y, width, height]) => ({ row: +row, column: +column, left: +x, top: +y, right: +x + +width, bottom: +y + +height }));
const poses = Object.fromEntries([...svg.matchAll(/#f(\d+-\d+):hover~#me\{--yaw:([-\d.]+)deg;--tip:([-\d.]+)deg/g)]
  .map(([, name, yaw, tip]) => [name, { yaw: +yaw, tip: +tip }]));

test('the mouse is always over a field: there is no gap between two fields', () => {
  assert.equal(fields.length, 14 * 14);
  for (const field of fields) {
    const next = fields.find(({ row, column }) => row === field.row && column === field.column + 1);
    const under = fields.find(({ row, column }) => row === field.row + 1 && column === field.column);
    if (next) assert.ok(next.left < field.right, `a gap after column ${field.column}`);
    if (under) assert.ok(under.top < field.bottom, `a gap under row ${field.row}`);
  }
  assert.ok(Math.min(...fields.map(({ left }) => left)) < -5000 && Math.max(...fields.map(({ right }) => right)) > 6000);
});

test('the head turns to the mouse', () => {
  const pose = (row, column) => poses[`${row}-${column}`];
  assert.ok(pose(6, 0).yaw < -30 && pose(6, 13).yaw > 30, 'left and right');
  assert.ok(pose(0, 6).tip < -15 && pose(13, 6).tip > 15, 'up and down');
  for (let column = 1; column < 14; column++) assert.ok(pose(6, column).yaw > pose(6, column - 1).yaw);
});

test('a press changes the face and the words, and needs no JavaScript', () => {
  assert.match(svg, /:root:active #me\{[^}]*--smile:1/);
  assert.match(svg, /:root:active \.pressed\{opacity:1\}:root:active \.calm\{opacity:0\}/);
  assert.match(svg, /^<svg [^>]*tabindex="-1"/, 'without this an iPhone does not send the tap');
});
