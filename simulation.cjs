// Run the actual movement and collision code without a GPU, using only direction inputs.
const T=require('three'),assert=require('node:assert/strict')
const elements={},events=[]
const window={PokiSDK:{init(){},gameLoadingFinished(){},gameplayStart(){events.push('start')},gameplayStop(){events.push('stop')},commercialBreak(){events.push('break')}}}
const document={getElementById:id=>elements[id]??={style:{},insertAdjacentHTML(){}},body:{append(){}}}
const code=require('fs').readFileSync('game.js','utf8')
 .split('ready.then(()=>')[0]
 .replace("import * as T from 'three'",'')
 .replace('new T.WebGLRenderer({antialias:true})','{domElement:{},setPixelRatio(){},setSize(){},render(){}}')
module.exports=async function simulate(test){
const run=new Function('T','window','document','matchMedia','innerWidth','innerHeight','devicePixelRatio','requestAnimationFrame','assert','events','return (async()=>{'+code+'\n'+test+'})()')
return run(T,window,document,()=>({matches:false}),400,800,1,()=>{},assert,events)


}

