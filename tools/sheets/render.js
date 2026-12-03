// node render.js DIR NAME... -> DIR/NAME.png (1800x1200). Add --pdf OUT.pdf to also print all to one ARCH D PDF.
const {chromium}=require('playwright');
(async()=>{
  const a=process.argv.slice(2); const dir=a.shift(); const pi=a.indexOf('--pdf'); let pdf=null; if(pi>=0){pdf=a[pi+1];a.splice(pi,2);}
  const px=process.env.HTTPS_PROXY; const b=await chromium.launch(px?{proxy:{server:px}}:{});
  const p=await b.newPage({viewport:{width:1800,height:1200},deviceScaleFactor:Number(process.env.DSF||1)});
  for(const f of a){await p.goto('file://'+dir+'/'+f+'.dc.html');await p.waitForTimeout(900);await p.screenshot({path:dir+'/'+f+'.png'});}
  if(pdf){
    const html=a.map(f=>`<div style="width:1800px;height:1200px;page-break-after:always;overflow:hidden"><img src="file://${dir}/${f}.png" style="width:1800px;height:1200px"></div>`).join('');
    await p.setContent(`<html><body style="margin:0">${html}</body></html>`); await p.waitForTimeout(500);
    await p.pdf({path:pdf,width:'36in',height:'24in',scale:1.92,printBackground:true,margin:{top:0,bottom:0,left:0,right:0}});
  }
  await b.close();
})();
