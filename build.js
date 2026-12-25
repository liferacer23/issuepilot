import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

cpSync('public','dist',{recursive:true});
cpSync('src','dist/src',{recursive:true});
mkdirSync('dist/runtime',{recursive:true});

// Only ship the browser bundles. Native inference dependencies are unnecessary.
const runtime = [
  ['@huggingface/transformers@4.3.2','V3+dqf3iWlRYJ9I9GreM3zGQd0lAXnnoPeddmkOQYWAEE4l/+Fi6p7tx/qVUJlKQgLXGim2W76rTOzz+eC0i7g==',
    ['transformers.min.js']],
  ['onnxruntime-web@1.31.0-dev.20260914-8d85527a0','Iy7rtadoBgxS/LLvDr3QW38DB1PNXRnr0GJMcL0TAt7c9qjgVQl83UlGCVyeAnK2InpmW8Uc3PL8XIuqtDeF6g==',
    ['ort-wasm-simd-threaded.asyncify.mjs','ort-wasm-simd-threaded.asyncify.wasm']]
];
const temp=mkdtempSync(join(tmpdir(),'browser-runtime-'));
try{
  for(const [name,integrity,files] of runtime){
    const filename=execFileSync('npm',['pack',name,'--ignore-scripts','--silent','--pack-destination',temp],{encoding:'utf8'}).trim();
    const archive=join(temp,filename);
    const hash=createHash('sha512').update(readFileSync(archive)).digest('base64');
    if(hash!==integrity)throw new Error('Unexpected package checksum for '+name);
    execFileSync('tar',['-xf',archive,'-C','dist/runtime','--strip-components=2',...files.map(file=>'package/dist/'+file)]);
  }
} finally {
  rmSync(temp,{recursive:true,force:true});
}
