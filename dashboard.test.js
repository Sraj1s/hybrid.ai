const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const { buildPlan } = require('./engine');

test('workout tab renders its exercise navigation with a fresh workout', () => {
  const source = fs.readFileSync('Dashboard.js', 'utf8');
  const code = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.React, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const output = {};
  const labels = [];
  let firstState = true;
  const react = {
    __esModule: true,
    default: { createElement: (type, props, ...children) => {
      if (type === 'Text') labels.push(...children);
      if (type === 'View' || type === 'ScrollView' || type === 'Pressable') {
        assert.equal(children.flat(Infinity).some(child => typeof child === 'string' || typeof child === 'number'), false,
          'Raw text must be wrapped in a Text component');
      }
      return { type, props, children };
    } },
    useState: value => {
      const state = firstState ? 'Workout' : value;
      firstState = false;
      return [state, () => {}];
    },
    useEffect: () => {},
    useRef: current => ({ current }),
  };
  vm.runInNewContext(code, {
    exports: output,
    require: name => {
      if (name === 'react') return react;
      if (name === 'react-native') return { Text: 'Text', View: 'View', ScrollView: 'ScrollView', Pressable: 'Pressable', Animated: { Value: class {} } };
      if (name === './workoutSets' || name === './progression') return require(name);
      if (name === './AthleteCheckIns') return { useHydration: () => ({ ml: 0 }) };
      if (name === './theme') return { useTheme: () => ({ colors: {} }) };
      return {};
    },
  });
  const profile = { restriction: 'No', days: 2, goals: ['Muscle', 'Power', 'Endurance'], equipment: 'None', experience: 'Beginner', minutes: 30 };
  const plan = buildPlan(profile);
  output.default({ session: { user: { id: 'fixture' } }, profile, plan, styles: {} });
  assert.ok(labels.includes(plan.days[0].details[0].name));
  assert.ok(labels.includes(1));
});
