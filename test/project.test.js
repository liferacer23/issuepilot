import test from 'node:test';
import assert from 'node:assert/strict';
import { analyze } from '../src/project.js';

test('selects the strongest labeled example and flags ambiguous matches',()=>{
  const examples=[{label:'Billing',text:'Refund'},{label:'Support',text:'Login'}];
  const results=analyze({examples,labels:['Billing','Support'],tickets:['Payment','Question']},[[1,0],[0,1],[1,0],[.7,.7]]);
  assert.equal(results[0].best.label,'Billing');
  assert.equal(results[0].review,false);
  assert.equal(results[1].review,true);
});
