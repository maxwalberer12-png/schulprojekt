import fs from 'node:fs'
import path from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
const root=process.cwd(),service=path.join(root,'.local-image-service')
const python=process.env.COMFYUI_PYTHON_PATH||path.resolve(root,'../3Dmodellierung/.venv/Scripts/python.exe')
const main=path.join(service,'ComfyUI/main.py')
if(!fs.existsSync(python)||!fs.existsSync(main))throw new Error('ComfyUI oder Python fehlt. Installationspfad über COMFYUI_PYTHON_PATH angeben.')
try{
 const response=await fetch('http://127.0.0.1:8188/object_info',{signal:AbortSignal.timeout(2000)})
 if(response.ok){const nodes=await response.json();if(nodes.MOSSImageLayoutPrompt){console.log('MOSS ComfyUI läuft bereits: http://127.0.0.1:8188');process.exit(0)}throw new Error('Port 8188 wird von einer ComfyUI-Version ohne MOSS-Unterstützung verwendet.')}
}catch(error){if(error.message.includes('ohne MOSS'))throw error}
for(const folder of ['user','output','input','temp','models'])fs.mkdirSync(path.join(service,folder),{recursive:true})
const args=['-u',main,'--listen','127.0.0.1','--port','8188','--disable-auto-launch','--disable-all-custom-nodes',
 '--user-directory',path.join(service,'user'),'--models-directory',path.join(service,'models'),
 '--output-directory',path.join(service,'output'),'--input-directory',path.join(service,'input'),
 '--temp-directory',path.join(service,'temp'),'--database-url','sqlite:///:memory:']
const stdout=fs.openSync(path.join(service,'server.stdout.log'),'w'),stderr=fs.openSync(path.join(service,'server.stderr.log'),'w')
const child=spawn(python,args,{cwd:path.dirname(main),windowsHide:true,detached:true,stdio:['ignore',stdout,stderr],env:{...process.env,PYTHONPATH:path.join(service,'python-packages')+(process.env.PYTHONPATH?path.delimiter+process.env.PYTHONPATH:''),HF_HUB_DISABLE_TELEMETRY:'1',DO_NOT_TRACK:'1'}})
await once(child,'spawn')
fs.closeSync(stdout);fs.closeSync(stderr)
fs.writeFileSync(path.join(service,'server.pid'),String(child.pid))
child.unref()
console.log(`MOSS ComfyUI startet: PID ${child.pid}, http://127.0.0.1:8188`)
