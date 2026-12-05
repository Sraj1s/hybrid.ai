const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');

const edgeSource = fs.readFileSync('supabase/functions/fitness-coach/index.ts', 'utf8');
const edgeCode = ts.transpileModule(edgeSource, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;

async function ask({ personalize = false, signedIn = true, restriction = 'No' } = {}) {
  let handler;
  const queries = [];
  const upstream = [];
  const profile = { restriction, goals: ['Strength', 'private note'], experience: 'Beginner', days: 4, minutes: 45 };
  const client = {
    auth: { getUser: async () => ({ data: { user: signedIn ? { id: 'athlete-test' } : null } }) },
    from(table) {
      const query = {
        select() { return this; },
        eq(column, id) { queries.push({ table, column, id }); return this; },
        maybeSingle() { return Promise.resolve({ data: { profile } }); },
        in() { return this; },
        gte() { return this; },
        order() { return this; },
        limit() { return Promise.resolve({ data: [{ kind: 'workout', day: '2026-12-04', payload: { completed: 'Yes', effort: 'Comfortable', pain: 'No' } }] }); },
      };
      return query;
    },
  };
  vm.runInNewContext(edgeCode, {
    exports: {},
    require: () => ({ createClient: () => client }),
    Deno: { env: { get: () => 'fixture' }, serve: fn => { handler = fn; } },
    Response,
    fetch: async (_, request) => {
      upstream.push(JSON.parse(request.body));
      return Response.json({ candidates: [{ content: { parts: [{ text: 'Fixture coach reply' }] } }] });
    },
  });
  const response = await handler(new Request('https://example.test/coach', {
    method: 'POST',
    body: JSON.stringify({ question: 'How does progressive overload work?', personalize }),
  }));
  return { status: response.status, body: await response.json(), queries, upstream };
}

test('coach uses only allowlisted context for the signed-in athlete after opt-in', async () => {
  const result = await ask({ personalize: true });
  assert.equal(result.status, 200);
  assert.equal(result.body.personalized, true);
  assert.deepEqual(result.queries.map(q => [q.table, q.column, q.id]), [
    ['hybrid_profiles', 'user_id', 'athlete-test'],
    ['hybrid_logs', 'user_id', 'athlete-test'],
  ]);
  const { athleteSummary } = JSON.parse(result.upstream[0].contents[0].parts[0].text);
  assert.deepEqual(athleteSummary.goals, ['Strength']);
  assert.equal(athleteSummary.workouts[0].completed, true);
  assert.equal(JSON.stringify(athleteSummary).includes('athlete-test'), false);
});

test('general coach mode avoids athlete queries', async () => {
  const result = await ask();
  assert.equal(result.body.personalized, false);
  assert.equal(result.queries.length, 0);
  assert.equal(result.upstream[0].contents[0].parts[0].text, 'How does progressive overload work?');
});

test('coach rejects unauthenticated requests and blocks restricted personalized guidance', async () => {
  const unauthorized = await ask({ signedIn: false, personalize: true });
  assert.equal(unauthorized.status, 401);
  assert.equal(unauthorized.upstream.length, 0);
  const restricted = await ask({ restriction: 'Yes', personalize: true });
  assert.match(restricted.body.answer, /safety review/);
  assert.equal(restricted.upstream.length, 0);
});
