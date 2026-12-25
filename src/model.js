let worker;
export function embed(texts, onStatus) {
  return new Promise((resolve,reject)=>{
    worker ??= new Worker(new URL('./worker.js',import.meta.url),{type:'module'});
    const stop = () => {
      worker.terminate();
      worker = undefined;
      reject(new Error('The model could not load. Check your connection and retry.'));
    };
    const timer=setTimeout(stop,120000);
    worker.onerror=event=>{console.error(event.message);stop();};
    worker.onmessage=({data})=>{
      if(data.error){console.error(data.error);return stop();}
      if(data.vectors){
        clearTimeout(timer);
        resolve(data.vectors);
      }else if(data.processed){
        onStatus('Analyzing '+data.processed+' of '+data.total+' texts…');
      }else{
        onStatus('Downloading model · '+data.progress+'%');
      }
    };
    worker.postMessage(texts);
  });
}
export function similarity(a,b){
  return a.reduce((score,value,index)=>score+value*b[index],0);
}
