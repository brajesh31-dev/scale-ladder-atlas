const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),http=require("node:http");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"../site"),prefix="/scale-ladder-atlas/";
const known=new Set(fs.readdirSync(root,{recursive:true})
  .filter(f=>fs.statSync(path.join(root,f)).isFile()));
const mime={".html":"text/html",".mjs":"text/javascript",".css":"text/css",
  ".svg":"image/svg+xml",".xml":"application/xml",".txt":"text/plain"};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://localhost");
  let file=u.pathname===prefix?"index.html":
    u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):"";
  const ok=known.has(file);
  if(!ok)file="404.html";
  res.writeHead(ok?200:404,{"Content-Type":mime[path.extname(file)]||"text/plain"});
  res.end(fs.readFileSync(path.join(root,file)));
});

async function run(browser,url,width,motion){
  const c=await browser.newContext({viewport:{width,height:900},
    hasTouch:width<=390,reducedMotion:motion});
  const p=await c.newPage(),errors=[];
  p.on("pageerror",e=>errors.push(e.message));
  assert.equal((await p.goto(url)).status(),200);
  const read=id=>p.locator("#"+id).textContent();
  const value=id=>p.locator("#"+id).inputValue();
  const click=async id=>{
    if(width<=390)await p.locator("#"+id).tap();
    else await p.locator("#"+id).click();
  };
  await p.waitForFunction(()=>document.getElementById("rows").children.length===25);
  assert.equal(await read("result"),"1250000 mm");
  assert.equal(await value("amount"),"1.25");
  assert.equal(await value("from"),"k");
  assert.equal(await value("to"),"m");
  assert.equal(await p.locator("#from-mark").getAttribute("x1"),"360");
  assert.equal(await p.locator("#to-mark").getAttribute("x1"),"300");
  await click("preset-1");
  assert.equal(await read("draft-result"),"4000 μm");
  assert.equal(await read("result"),"1250000 mm");
  assert.equal(await p.locator("#from-mark").getAttribute("x1"),"330");
  assert.equal(await p.locator("#to-mark").getAttribute("x1"),"270");
  await click("apply");
  assert.equal(await read("result"),"4000 μm");
  assert.equal(await read("history"),"1");
  await click("undo");
  assert.equal(await read("result"),"1250000 mm");
  assert.equal(await read("history"),"0");
  await p.locator("#amount").focus();await p.keyboard.press("ControlOrMeta+a");
  await p.keyboard.type("0");
  assert.equal(await read("draft-result"),"0 mm");
  await click("apply");assert.equal(await read("result"),"0 mm");
  await p.locator("#amount").fill("1e9");
  assert.equal(await read("draft-result"),"Invalid decimal");
  assert.ok(await p.locator("#apply").isDisabled());
  await click("preset-3");
  assert.equal(await value("from"),"q");
  assert.equal(await value("to"),"Q");
  assert.equal(await p.locator("#from-mark").getAttribute("x1"),"30");
  assert.equal(await p.locator("#to-mark").getAttribute("x1"),"630");
  await click("reset");
  assert.equal(await read("result"),"1250000 mm");
  assert.equal(await read("history"),"0");
  const layout=await p.evaluate(()=>({viewport:innerWidth,
    width:document.documentElement.scrollWidth,table:document.querySelector(".tablewrap").clientWidth,
    tableScroll:document.querySelector(".tablewrap").scrollWidth}));
  assert.ok(layout.width<=layout.viewport,JSON.stringify({width,motion,layout}));
  if(width===320)assert.ok(layout.tableScroll>layout.table);
  assert.equal((await p.goto(url+"absent")).status(),404);
  assert.deepEqual(errors,[]);
  await c.close();
}
(async()=>{
  assert.ok(process.env.CHROMIUM_PATH);
  await new Promise(r=>server.listen(0,"127.0.0.1",r));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    headless:true,args:["--no-sandbox"]});
  try{
    for(const width of [1280,768,390,320]){
      for(const motion of ["reduce","no-preference"]){
        await run(browser,"http://127.0.0.1:"+server.address().port+prefix,width,motion);
      }
    }
  }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
