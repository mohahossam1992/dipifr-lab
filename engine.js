/* Pure scoring and progress functions. No natural-language auto-marking. */
const Engine = (() => {
  function number(value) {
    if (typeof value !== 'string' && typeof value !== 'number') return null;
    let s=String(value).trim().replace(/[٠-٩]/g,c=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(c))).replace(/٫/g,'.');
    if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(s)) return null;
    const n=Number(s); return Number.isFinite(n)?n:null;
  }
  function mark(value, field) { const n=number(value); return n!==null && Math.abs(n-field.expected)<=field.tolerance+1e-9 ? field.marks:0; }
  function score(question, answer={}, self=[], writtenAnswer="") {
    const fields=question.kind==='numeric'?[{...question,key:'value'}]:(question.fields||[]);
    const automatic=question.kind==='mcq' ? (Number.isInteger(answer.choice) && answer.choice===question.correctIndex ? question.marks : 0) : fields.reduce((sum,f)=>sum+mark(answer[f.key],f),0);
    const written=String(writtenAnswer).trim() ? (question.rubric||[]).reduce((sum,r,i)=>sum+Math.max(0,Math.min(r.marks,number(self[i])||0)),0) : 0;
    return {automatic,written,total:automatic+written,max:question.marks};
  }
  function progress(questions, history) {
    const last=new Map();
    for (const h of history) if (h.type==='practice') last.set(h.questionId,h);
    const rows=questions.map(q=>({q,h:last.get(q.id)}));
    const attempted=rows.filter(x=>x.h).length;
    const mastered=rows.filter(x=>x.h && x.h.max>0 && x.h.total/x.h.max>=.7).length;
    return {attempted,mastered,count:questions.length,completion:questions.length?attempted/questions.length*100:0,mastery:questions.length?mastered/questions.length*100:0};
  }
  function validateBank(b) {
    if (!b || typeof b.version!=='string' || !Array.isArray(b.questions) || !Array.isArray(b.mocks) || !Array.isArray(b.topics)) throw Error('Invalid bank');
    const ids=new Set();
    for(const q of [...b.questions,...b.mocks,...(b.mockPapers||[]).flatMap(p=>p.questions||[])]) {
      if (!q || typeof q.id!=='string' || !/^[A-Za-z0-9_-]+$/.test(q.id) || ids.has(q.id)) throw Error('Invalid or duplicate question ID'); ids.add(q.id);
      if (typeof q.prompt!=='string' || typeof q.title!=='string' || typeof q.standard!=='string' || !Number.isFinite(q.marks) || q.marks<=0) throw Error('Invalid question');
      if (q.kind && !['written','numeric','mcq'].includes(q.kind)) throw Error('Invalid question kind');
      const fields=q.kind==='numeric'?[q]:(q.fields||[]);
      for(const f of fields) if(!Number.isFinite(f.expected)||!Number.isFinite(f.marks)||f.marks<0||!Number.isFinite(f.tolerance)||f.tolerance<0) throw Error('Invalid marking field');
      for(const r of (q.rubric||[])) if(typeof r.text!=='string'||!Number.isFinite(r.marks)||r.marks<0) throw Error('Invalid rubric');
      if(q.kind==='mcq' && (!Array.isArray(q.choices)||q.choices.length!==4||q.choices.some(x=>typeof x!=='string')||!Number.isInteger(q.correctIndex)||q.correctIndex<0||q.correctIndex>3||!Array.isArray(q.explanations)||q.explanations.length!==4||q.explanations.some(x=>typeof x!=='string')))throw Error('Invalid multiple-choice key');
      const total=q.kind==='mcq' ? q.marks : fields.reduce((s,f)=>s+f.marks,0)+(q.rubric||[]).reduce((s,r)=>s+r.marks,0);
      if(total!==q.marks) throw Error('Marks do not add up: '+q.id);
    }
    if(b.mocks.length!==4 || b.mocks.some(q=>q.marks!==25)) throw Error('Mock must have 4 questions of 25 marks');
    for(const paper of (b.mockPapers||[])) if(!['B','C'].includes(paper.id)||!Array.isArray(paper.questions)||paper.questions.length!==4||paper.questions.some(q=>q.marks!==25))throw Error('Invalid additional mock paper');
    if(b.lessons && (!Array.isArray(b.lessons)||b.lessons.some(l=>typeof l.id!=='string'||!b.topics.some(t=>t.id===l.id)||!Array.isArray(l.sections)||!l.example||!Array.isArray(l.example.steps)||!Array.isArray(l.flow))))throw Error('Invalid lessons');
    return b;
  }
  function remaining(exam, now=Date.now()) {return Math.max(0,Math.ceil((exam.deadline-now)/1000));}
  function calculate(input) {
    const raw=String(input).replace(/\s/g,''); if(raw.length>200)throw Error('Too long');
    const tokens=raw.match(/\d*\.?\d+|[()+*/-]/g)||[];
    if(tokens.join('')!==raw || !tokens.length)throw Error('Use numbers and + − * / ( )');
    let i=0;
    function atom(){let t=tokens[i++];if(t==='-')return -atom();if(t==='+')return atom();if(t==='('){let v=expr();if(tokens[i++]!==')')throw Error('Missing )');return v;}let v=number(t);if(v===null)throw Error('Invalid number');return v;}
    function term(){let v=atom();while(['*','/'].includes(tokens[i])){let op=tokens[i++],n=atom();v=op==='*'?v*n:v/n;}return v;}
    function expr(){let v=term();while(['+','-'].includes(tokens[i])){let op=tokens[i++],n=term();v=op==='+'?v+n:v-n;}return v;}
    const result=expr();if(i!==tokens.length||!Number.isFinite(result))throw Error('Invalid calculation');return result;
  }
  return {number,mark,score,progress,validateBank,remaining,calculate};
})();
if(typeof module!=='undefined')module.exports=Engine;
