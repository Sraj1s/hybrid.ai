const {test}=require('node:test');const assert=require('node:assert/strict');const {buildPlan}=require('./engine');
test('restrictions block draft',()=>assert.equal(buildPlan({restriction:'Yes'}).status,'review'));
test('missing goals block draft',()=>assert.equal(buildPlan({restriction:'No',days:3,goals:[]}).status,'incomplete'));
test('matches available days',()=>assert.equal(buildPlan({restriction:'No',days:4,goals:['Muscle','Strength','Mobility'],minutes:45}).days.length,4));
test('rejects two goals',()=>assert.equal(buildPlan({restriction:'No',days:3,goals:['Muscle','Speed']}).status,'incomplete'));
test('home draft excludes cable row',()=>assert.ok(buildPlan({restriction:'No',days:3,goals:['Muscle','Strength','Mobility'],equipment:'Home',minutes:90}).days.every(d=>!d.movements.includes('Light cable row'))));
