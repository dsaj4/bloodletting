// Produce a portable, offline HTML from the authoritative sources.
const fs=require('node:fs');
const path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
const html=read('index.html')
 .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('style.css')+'</style>')
 .replace(/<script src="([a-z]+\.js)"><\/script>/g,(_,name)=>'<script>\n'+read(name)+'\n</script>');
if(/<(script|link)[^>]+(src|href)=/.test(html))throw Error('Unbundled input');
fs.writeFileSync(path.join(__dirname,'Bloodletting-V2.html'),html);
