import {cpSync, mkdirSync, readdirSync, rmSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
rmSync('dist',{force:true,recursive:true});
mkdirSync('dist');
for(const name of readdirSync('.')){
  if((/\.(html|css|js)$/.test(name) && name!=='report.html') ||
    ['assets','do-guong-quay','_redirects','robots.txt','sitemap.xml','data'].includes(name)){
    cpSync(name,'dist/'+name,{recursive:true});
  }
}
