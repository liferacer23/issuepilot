import {similarity} from './model.js';
import {lines,row,element} from './ui.js';

export const sample={
  examples:`Billing | I was charged twice for the same subscription.
Billing | Please refund my latest invoice.
Account | My password reset link expired.
Account | I lost access to my account after changing phones.
Delivery | The parcel has not arrived yet.
Delivery | Can you update my shipping address?`,
  tickets:`Why did you take two payments this month?
I can't sign in after replacing my phone.
My package is overdue and the tracking link stopped updating.
Could you explain your partnership program?`
};
export function prepare(){
  const examples=lines('examples',32).map(line=>{
    const sep=line.indexOf('|');
    const label=line.slice(0,sep).trim();
    const text=line.slice(sep+1).trim();
    if(sep<1||!label||!text||label.length>32)throw new Error('Use Team | Example for each example.');
    return {label,text};
  });
  const labels=[...new Set(examples.map(e=>e.label))];
  if(labels.length<2)throw new Error('Add examples for at least two teams.');
  const tickets=lines('tickets',24);
  return {examples,labels,tickets,texts:[...examples.map(e=>e.text),...tickets]};
}
export function analyze({examples,labels,tickets},vectors){
  return tickets.map((ticket,index)=>{
    const ranked=new Map();
    examples.forEach((example,i)=>{
      const score=similarity(vectors[i],vectors[examples.length+index]);
      if(!ranked.has(example.label)||ranked.get(example.label).score<score){
        ranked.set(example.label,{...example,score});
      }
    });
    const [best,next]=[...ranked.values()].sort((a,b)=>b.score-a.score);
    const review=best.score<.35||best.score-next.score<.07;
    return {ticket,best,review,labels};
  });
}
export function render(container,results){
  for(const result of results){
    const {ticket,best,review,labels}=result;
    const item=row(container,review?'Review needed':best.label,best.score.toFixed(2)+' match',ticket);
    item.append(element('small','Closest example · '+best.label+' — '+best.text));
    const select=element('select');
    select.setAttribute('aria-label','Assign ticket: '+ticket);
    for(const label of ['Unassigned',...labels])select.append(element('option',label));
    select.selectedIndex=review?0:labels.indexOf(best.label)+1;
    item.querySelector('strong').replaceWith(select);
    if(review)item.append(element('small','Review required before assignment.'));
  }
}
