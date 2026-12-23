// The real year of the owner, saved on 23 December 2026, and two other years to test with.
import { readFileSync } from 'node:fs';
import { readAnswer } from '../src/year.mjs';

export const readJson = () => JSON.parse(readFileSync(new URL('./fixtures/year.json', import.meta.url)));
export const story = { ...readAnswer(readJson(), 'Ofear'), starCount: 0 };
export const { days } = story.year;
export const quietYear = days.map((day) => ({ ...day, count: 0, level: 0 }));
export const busyYear = days.map((day, i) => ({ ...day, count: 1 + (i % 9), level: 1 + (i % 4) }));
export const withYear = (otherDays) => ({ ...story, year: { ...story.year, days: otherDays } });
export const SHAPES = ['wide', 'phone', 'narrow'];
