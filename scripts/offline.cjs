const esbuild = require("esbuild"), fs=require("fs"),path=require("path");
const base=path.resolve('src/app/celtics');
const assets={};
function file(filePath,mime){
 return 'data:'+mime+';base64,' + fs.readFileSync(filePath).toString('base64')
}
for (const f of fs.readdirSync('public/celtics',{recursive:true})){
 if(!/webp$|svg$|ttf$/.test(f)) continue;
 assets['/celtics/'+f.replaceAll('\\','/')]=file('public/celtics/'+f,f.endsWith('svg')?'image/svg+xml':f.endsWith('ttf')?'font/ttf':'image/webp');
}
const reset='@font-face{font-family:"Inter Variable";font-style:normal;font-weight:100 900;font-display:swap;src:url('+file('node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2','font/woff2')+')}'+fs.readFileSync("src/app/globals.css","utf8");
const styles=reset+['parquet.css','features.css','office/office.css','heritage/heritage.css','courtside/courtside.css','desk.css'].map(f=>fs.readFileSync(base+'/'+f,'utf8')).join('\n').replace(/url\("([^"]+)"\)/g,(_,name)=>'url("'+assets[name]+'")');
const entry=`
import {createRoot} from "react-dom/client";
import Layout from "./layout";
import Home from "./page";
import Section, {generateMetadata as sectionMeta} from "./[section]/page";
import Article, {generateMetadata as articleMeta} from "./story/[slug]/page";
const root=createRoot(document.getElementById('root'));
const title=document.title;
async function render(){
 const path=location.hash.slice(1).split(/[?#]/)[0].split('/');
 const params={searchParams:Promise.resolve(Object.fromEntries(new URLSearchParams(location.hash.split('?')[1]))),params:Promise.resolve({section:path[2],slug:path[3]})};
 const view=path[2]==="story"?Article:path[2]?Section:Home;
 const child=await view(params);
 const heading=view===Article?await articleMeta(params):view===Section?await sectionMeta(params):null;
 document.title=heading?heading.title+" | Parquet":title;
 root.render(await Layout({children:<div key={location.hash}>{child}</div>}));
 window.scrollTo(0,0)
}
window.addEventListener('hashchange',render);
render();`;
esbuild.build({stdin:{contents:entry,resolveDir:base,loader:'tsx'},write:false,bundle:true,minify:true,jsx:'automatic',define:{'process.env.NODE_ENV':'"production"'},target:'es2022',plugins:[{name:'offline',setup(build){
 build.onResolve({filter:/^next\//},a=>({path:a.path,namespace:'adapter'}));
 build.onResolve({filter:/\.css$/},a=>({path:'css',namespace:'adapter'}));
 build.onResolve({filter:/\/schedule$/},a=>({path:'schedule',namespace:'adapter'}));
 const files={
 'css':'',
 'next/navigation':"export function usePathname(){return location.hash.slice(1).split(/[?#]/)[0]||'/celtics'};export function notFound(){location.hash='/celtics';throw Error('Unknown route')}",
 'next/link':'export default function Link({href,...props}){return <a href={"#"+href} {...props} />}',
 'next/image':'export default function Image({unoptimized,priority,fill,src,...props}){return <img src={window.images[src]} style={fill?{position:"absolute",inset:0,height:"100%",width:"100%"}:undefined} {...props}/>}',
 'schedule':"import schedule from './schedule.json';export async function getSeason(){return {...schedule,offline:true}}"
 };
 build.onLoad({filter:/.*/,namespace:'adapter'},a=>({contents:files[a.path],loader:'jsx',resolveDir:base}))
}}]}).then(r=>{
const doc='<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Parquet — Boston Celtics news, rumors & analysis</title><link rel="icon" href="'+assets['/celtics/shamrock.svg']+'"><style>'+styles+'</style><div id="root"></div><script>window.images='+JSON.stringify(assets)+';'+r.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')+'</script></html>';
fs.mkdirSync('out',{recursive:true});
fs.writeFileSync('out/Parquet.html',doc); console.log('Wrote out/Parquet.html ('+doc.length+' characters)')
});
