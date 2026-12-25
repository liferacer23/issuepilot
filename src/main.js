import {embed} from './model.js';
import {sample,prepare,analyze,render} from './project.js';

const form=document.querySelector('form');
const status=document.querySelector('[role=status]');
const result=document.querySelector('#result');
const submit=form.querySelector('button[type=submit]');
const reset=form.querySelector('button[type=reset]');
const fields=[...form.querySelectorAll('textarea,input')];
const exportButton=document.querySelector('#export');
let output;
function clearResults(){
  result.replaceChildren();
  exportButton.hidden=true;
  output=undefined;
}
document.querySelector('#file').addEventListener('change',async event=>{
  const file=event.target.files[0];
  if(!file)return;
  event.target.value='';
  if(file.size>64000){setStatus('Choose a text file under 64 KB.');return;}
  try{
    document.querySelector('#tickets').value=await file.text();
    clearResults();
    setStatus('File loaded. Review the text before analyzing.');
  }catch{setStatus('Unable to read this file.');}
});
exportButton.onclick=()=>{
  const data=JSON.stringify(output.map((item,i)=>({ticket:item.ticket,team:result.querySelectorAll('select')[i].value,match:item.best.score,example:item.best.text})),null,2);
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));
  link.download='issuepilot-results.json';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),1000);
};
form.addEventListener('input',event=>{
  if(event.target.type!=='file'){clearResults();setStatus('Ready to analyze');}
});
const setStatus=message=>status.textContent=message;
function populate(){
  for(const [id,value] of Object.entries(sample))document.getElementById(id).value=value;
  clearResults();
  setStatus('Ready to analyze');
}
form.addEventListener('reset',event=>{
  event.preventDefault();
  populate();
});
form.addEventListener('submit',async event=>{
  event.preventDefault();
  clearResults();
  let work;
  try{work=prepare();}
  catch(error){setStatus(error.message);return;}
  submit.disabled=reset.disabled=true;
  fields.forEach(field=>field.disabled=true);
  setStatus('Preparing the model…');
  try{
    const vectors=await embed(work.texts,setStatus);
    output=analyze(work,vectors);
    render(result,output);
    exportButton.hidden=false;
    setStatus('Analysis complete');
    if(innerWidth<800)result.scrollIntoView({behavior:'smooth',block:'start'});
  }catch(error){setStatus(error.message);}
  finally{
    submit.disabled=reset.disabled=false;
    fields.forEach(field=>field.disabled=false);
  }
});
populate();
