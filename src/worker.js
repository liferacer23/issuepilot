import { env, pipeline } from '../runtime/transformers.min.js';

env.allowLocalModels = false;
env.backends.onnx.wasm.numThreads = 1;
env.backends.onnx.wasm.wasmPaths = new URL('../runtime/',import.meta.url).href;
let model;
self.onmessage = async ({data}) => {
  try {
    model ??= await pipeline('feature-extraction','Xenova/all-MiniLM-L6-v2',{
      dtype:'q8',device:'wasm',
      progress_callback(event){
        if(event.status==='progress' && event.file.endsWith('.onnx')){
          self.postMessage({progress:Math.round(event.progress)});
        }
      }
    });
    const vectors=[];
    for(let i=0;i<data.length;i+=8){
      const result=await model(data.slice(i,i+8),{pooling:'mean',normalize:true});
      vectors.push(...result.tolist());
      self.postMessage({processed:Math.min(data.length,i+8),total:data.length});
    }
    self.postMessage({vectors});
  }catch(error){
    self.postMessage({error:error.message});
  }
};
