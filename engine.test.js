const {test}=require('node:test');const assert=require('node:assert/strict');const {buildPlan}=require('./engine');
test('restrictions block draft',()=>assert.equal(buildPlan({restriction:'Yes'}).status,'review'));
test('missing goals block draft',()=>assert.equal(buildPlan({restriction:'No',days:3,goals:[]}).status,'incomplete'));
test('matches available days',()=>assert.equal(buildPlan({restriction:'No',days:4,goals:['Muscle'],minutes:45}).days.length,4));