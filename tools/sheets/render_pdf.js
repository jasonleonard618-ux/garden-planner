// node render_pdf.js DIR OUT.pdf NAME... -> vector PDF, one 36x24 in (ARCH D) page per sheet
const {chromium}=require('playwright');const {execFileSync}=require('child_process');
(async()=>{const [dir,out,...names]=process.argv.slice(2);const px=process.env.HTTPS_PROXY;const b=await chromium.launch(px?{proxy:{server:px}}:{});
const p=await b.newPage({viewport:{width:1800,height:1200}});const parts=[];
for(const f of names){await p.goto('file://'+dir+'/'+f+'.dc.html');await p.waitForTimeout(900);
 await p.addStyleTag({content:'@page{size:36in 24in;margin:0} body{margin:0}'});
 const o=dir+'/'+f+'.pdf';await p.pdf({path:o,width:'36in',height:'24in',scale:1.92,printBackground:true,pageRanges:'1'});parts.push(o);}
await b.close();
execFileSync('python3',['-c','import sys,pypdf\nw=pypdf.PdfWriter()\nfor f in sys.argv[2:]: w.append(f)\nw.write(sys.argv[1])',out,...parts]);})();
