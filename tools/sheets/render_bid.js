// node render_bid.js DIR OUT.pdf -> prints DIR/bid-print.html to Letter PDF and DIR/BID-0n.png
const {chromium}=require('playwright');
(async()=>{const [dir,pdf]=process.argv.slice(2);const px=process.env.HTTPS_PROXY;const b=await chromium.launch(px?{proxy:{server:px}}:{});
const p=await b.newPage({viewport:{width:816,height:1056}});
await p.goto('file://'+dir+'/bid-print.html');await p.waitForTimeout(1200);
await p.pdf({path:pdf,width:'8.5in',height:'11in',printBackground:true,margin:{top:0,bottom:0,left:0,right:0}});
for(let i=1;i<=3;i++){await p.goto('file://'+dir+'/BID-0'+i+'.dc.html');await p.waitForTimeout(800);await p.screenshot({path:dir+'/BID-0'+i+'.png'});}
await b.close();})();
