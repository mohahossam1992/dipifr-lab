const assert=require('node:assert/strict');const fs=require('node:fs');const E=require('../engine.js');const bank=JSON.parse(fs.readFileSync(require('node:path').join(__dirname,'../bank.json'),'utf8'));
E.validateBank(bank);
assert.equal(bank.questions.length,1652);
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

// Supplemental MCQs are keyed, blank answers cannot score, and all 3 papers total 100.
for(const q of bank.questions.filter(q=>q.kind==='mcq')){
 assert.equal(E.score(q,{choice:q.correctIndex}).total,2);
 assert.equal(E.score(q,{choice:(q.correctIndex+1)%4}).total,0);
 assert.equal(E.score(q,{}).total,0);
}
assert.equal(bank.lessons.length,38);
assert.equal(new Set(bank.lessons.map(l=>l.id)).size,38);
for(const paper of bank.mockPapers){assert.equal(paper.questions.reduce((s,q)=>s+q.marks,0),100);for(const q of paper.questions){const answers=Object.fromEntries(q.fields.map(f=>[f.key,String(f.expected)]));assert.equal(E.score(q,answers,q.rubric.map(r=>r.marks),'Written attempt').total,25);}}
// Independent workings for additional mock papers.
const B=bank.mockPapers.find(p=>p.id==='B').questions;
assert.equal(B[0].fields.find(f=>f.key==='profit').expected,2800-1625-430-60-150);
assert.equal(B[0].fields.find(f=>f.key==='nci').expected,(1000-600-150-20-50)*.2);
const C=bank.mockPapers.find(p=>p.id==='C').questions;
assert.equal(C[0].fields.find(f=>f.key==='assets').expected,1500+872.5+187.5+1000);
assert.ok(Math.abs(C[2].fields.find(f=>f.key==='ppe').expected+C[2].fields.find(f=>f.key==='intangible').expected-520)<.01);
console.log('Additional checks passed: 38 keyed MCQs, 38 unique lessons, 2 extra papers and independent workings.');

assert.equal(new Set(bank.questions.map(q=>q.prompt.replace(/\s+/g,' ').trim().toLowerCase())).size,bank.questions.length);
assert.equal(bank.lessons.reduce((n,l)=>n+l.examples.length,0),76);
