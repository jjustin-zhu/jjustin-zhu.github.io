import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {createRequire} from 'node:module'
import {execFileSync} from 'node:child_process'
import {games} from '../assets/catalog.mjs'
const {chromium}=createRequire(import.meta.url)('playwright-core')
execFileSync(process.execPath,['scripts/build.mjs','--check'],{stdio:'inherit'})
execFileSync(process.execPath,['scripts/station-test.mjs'],{stdio:'inherit'})
const ids=new Set(games.map(g=>g.id))
assert.equal(ids.size,games.length)
for(const id of ['bloom','color-war','duel'])assert(ids.has(id))
const server=createServer((req,res)=>{
  let path=new URL(req.url,'http://localhost').pathname
  if(path.endsWith('/'))path+='index.html'
  try{
    const file=resolve('.'+path)
    if(!file.startsWith(process.cwd()+sep))throw Error()
    const bytes=readFileSync(file)
    res.setHeader('Content-Type',path.endsWith('.js')?'application/javascript':path.endsWith('.css')?'text/css':'text/html; charset=utf-8')
    res.end(bytes)
  }catch{res.writeHead(404);res.end()}
})
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader'],...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})})
try{
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
 const url='http://127.0.0.1:'+server.address().port
 const errors=[]
 for(const width of [1280,390]){
  const page=await browser.newPage({viewport:{width,height:860}})
  page.setDefaultTimeout(10000)
  page.on('pageerror',err=>errors.push(String(err)))
  page.on('response',res=>{if(res.status()>=400)errors.push(res.url())})
  async function audit(){
   await page.waitForLoadState('load')
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Overflow '+page.url()+' '+width)
   for(const href of await page.locator('a').evaluateAll(list=>list.map(a=>a.href))){
    const link=new URL(href)
    if(link.origin!==url){assert.equal(link.protocol,'https:');continue}
    const response=await page.request.get(href)
    assert(response.ok(),href)
    if(link.hash)assert((await response.text()).includes('id="'+link.hash.slice(1)+'"'))
   }
  }
  await page.goto(url);await audit()
  const old=await page.locator('output').textContent()
  await page.click('#shuffle');assert.notEqual(old,await page.locator('output').textContent())
  await page.click('.actions .pill');await audit()
  await page.click('.row .pill');await audit()
  for(const g of games){
   await page.getByRole('button',{name:g.genre,exact:true}).click()
   assert.equal(await page.locator('.card:visible').count(),games.filter(x=>x.genre===g.genre).length)
   await page.getByLabel('Play '+g.title).click();await page.waitForURL(url+'/'+g.id+'.html')
   await audit()
   if(g.id==='station'){await page.click('#hint');await page.click('.hint');await page.waitForSelector('#undo:enabled',{timeout:16000});await page.click('#undo');assert.equal(await page.locator('[data-car]').count(),14)}
   if(g.id==='bloom'){await page.click('#basic');await page.click('#play');await page.keyboard.press('Space');assert(+await page.innerText('#points')>0)}
   if(g.id==='color-war')assert.equal(await page.locator('.token').count(),16)
   if(g.id==='duel'){await page.click('#go');assert.equal(await page.innerText('#go'),'重新比赛')}
   await page.getByText('← 游戏大厅',{exact:true}).click();await page.waitForURL(url+'/games/')
   await page.goto(url+'/'+g.id+'.html');await page.getByText('个人主页',{exact:true}).click();await page.waitForURL(url+'/index.html')
   await page.click('nav a[href="games/"]')
  }
  await page.close()
  console.log(width+'px checked')
 }
 assert.deepEqual(errors,[])
}finally{server.close();await browser.close()}
