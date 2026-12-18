const fs=require('fs')
const js=require('esbuild').buildSync({entryPoints:['game.js'],bundle:true,minify:true,write:false,target:'es2020'}).outputFiles[0].text
const page=fs.readFileSync('template.html','utf8').replace('/*game*/',()=>js).replace('<!--license-->',()=> '<!--'+fs.readFileSync('node_modules/three/LICENSE','utf8')+'-->')
fs.mkdirSync('dist',{recursive:true})
fs.writeFileSync('dist/index.html',page.replace('<!--sdk-->','<script src="https://game-cdn.poki.com/scripts/v2/poki-sdk.js"></script>'))
fs.writeFileSync('CityEater.html',page)
fs.mkdirSync('docs',{recursive:true})
fs.writeFileSync('docs/index.html',page)
