const { test } = require('node:test');
const assert = require('node:assert/strict');
const { parseCoachAnswer, coachTextRuns } = require('./coachFormatting');

test('formats model headings, bullets and numbered steps without raw prefixes', () => {
  assert.deepEqual(parseCoachAnswer('### Observations\r\n* Start here.\n\n#### Next steps ####\n1. Check your form.'), [
    { type: 'heading', text: 'Observations' },
    { type: 'bullet', marker: '•', text: 'Start here.' },
    { type: 'heading', text: 'Next steps' },
    { type: 'bullet', marker: '1.', text: 'Check your form.' },
  ]);
});

test('renders bold emphasis while preserving ordinary exercise text', () => {
  assert.deepEqual(coachTextRuns('Use **controlled reps** at 2–3 RIR.'), [
    { bold: false, text: 'Use ' },
    { bold: true, text: 'controlled reps' },
    { bold: false, text: ' at 2–3 RIR.' },
  ]);
});
