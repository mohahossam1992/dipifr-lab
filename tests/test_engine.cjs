const assert=require('node:assert/strict');const fs=require('node:fs');const E=require('../engine.js');const bank=JSON.parse(fs.readFileSync(require('node:path').join(__dirname,'../bank.json'),'utf8'));
E.validateBank(bank);
assert.equal(bank.questions.length,1614);
assert.equal(bank.mocks.reduce((s,q)=>s+q.marks,0),100);
assert.equal(E.number(''),null);assert.equal(E.number('   '),null);assert.equal(E.number('0'),0);assert.equal(E.number('NaN'),null);assert.equal(E.number('1,000'),null);assert.equal(E.number('١٢٫٥'),12.5);
assert.equal(E.mark('',{expected:0,marks:5,tolerance:.01}),0);assert.equal(E.mark('0',{expected:0,marks:5,tolerance:.01}),5);
assert.equal(E.calculate('(150000-10000)/7'),20000);assert.equal(E.calculate('-5 + 2*3'),1);assert.throws(()=>E.calculate('alert(1)'));assert.throws(()=>E.calculate('1/0'));assert.throws(()=>E.calculate('1+'));
for(const q of bank.questions){if(q.kind==='numeric')assert.equal(E.score(q,{value:String(q.expected)}).total,q.marks);}
for(const q of bank.mocks){const answer=Object.fromEntries(q.fields.map(f=>[f.key,String(f.expected)]));assert.equal(E.score(q,answer,q.rubric.map(r=>r.marks),'Written attempt').total,25);}
const p=E.progress(bank.questions,[{type:'practice',questionId:'C01',total:6,max:6},{type:'practice',questionId:'C01',total:2,max:6}]);assert.equal(p.attempted,1);assert.equal(p.mastered,0);
assert.equal(E.remaining({deadline:2000},2500),0);assert.equal(E.remaining({deadline:2000},1000),1);
const b=structuredClone(bank);b.mocks[0].marks=24;assert.throws(()=>E.validateBank(b));
// Independent consolidation balance cross-check.
const q=bank.mocks[0],f=Object.fromEntries(q.fields.map(f=>[f.key,f.expected]));assert.equal(f.total,1800+f.gre+f.nci+(900+500-40));
console.log('Engine checks passed: 1500 numeric answers, 4 mock mark totals, validation, ambiguity-free input parsing, timer, latest-attempt progress, calculator and consolidation balance.');

assert.equal(E.score(bank.mocks[3],{},[5,5,5,5,5],'').total,0);

// Independent expected-value warranty check for the mock portfolio.
assert.equal(bank.mocks[1].fields[1].expected,100*(0.2*1000+0.1*3000));
assert.equal(bank.questions.filter(q=>q.kind==='written').length,114);
assert.equal(bank.questions.filter(q=>q.kind==='numeric').length,1500);
