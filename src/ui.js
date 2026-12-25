export function element(tag, text, className){
  const node=document.createElement(tag);
  node.textContent=text;
  if(className)node.className=className;
  return node;
}
export function row(container, title, value, body){
  const item=element('article');
  const header=element('div',undefined,'item-title');
  header.append(element('strong',title),element('span',value,'score'));
  item.append(header,element('p',body));
  container.append(item);
  return item;
}
export function lines(id, max){
  const values=document.getElementById(id).value.split(/\n+/).map(line=>line.trim()).filter(Boolean);
  if(!values.length || values.length>max || values.some(v=>v.length>700)){
    throw new Error('Enter 1–'+max+' lines, up to 700 characters each.');
  }
  return values;
}
