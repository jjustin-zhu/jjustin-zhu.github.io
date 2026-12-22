import {writeFileSync,readFileSync,mkdirSync} from 'node:fs'
import {games} from '../assets/catalog.mjs'
import {preview} from '../assets/art.mjs'
const repo='https://github.com/jjustin-zhu'
const check=process.argv.includes('--check')
function page(file,label,content){
  const base=file.includes('/')?'../':''
  const nav=[['Home','index.html'],['Projects','projects.html'],['Games','games/']].map(([title,path])=>
    `<a href="${base+path}" ${title===label?'aria-current="page"':''}>${title}</a>`).join('')
  const html=`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${label} · Justin Zhu</title><link rel="stylesheet" href="${base}assets/site.css"></head>
<body><header><a class="logo" aria-label="Justin Zhu home" href="${base}index.html">JZ<em>.</em></a>
<nav>${nav}<a href="${repo}">GitHub ↗</a></nav></header>
<main>${content}</main>
<footer>© Justin Zhu <a href="${repo}/jjustin-zhu.github.io">Website source ↗</a></footer></body></html>\n`
  if(check){if(readFileSync(file,'utf8')!==html)throw Error('Run node scripts/build.mjs and commit '+file)}
  else writeFileSync(file,html)
}
function cards(list,base=''){
  return '<div class="grid">'+list.map(g=>`<article class="card" data-genre="${g.genre}">
  ${preview(g.id)}<small>${g.genre} · ${g.solo?'1–2 players':g.players===1?'1 player':'2 players'}</small>
  <h3>${g.title}</h3><p>${g.description}</p><a href="${base+g.id}.html" aria-label="Play ${g.title}">Play <span lang="zh">${g.name}</span> →</a></article>`).join('\n')+'</div>'
}
page('index.html','Home',`<section class="hero"><div><p class="intro">Hi, I’m</p>
<h1>Justin<br>Zhu<em>.</em></h1><p>I make games and interactive landscapes for the web.</p>
<div class="actions"><a class="pill" href="projects.html">Explore projects →</a><a href="${repo}">View GitHub ↗</a></div></div>
<figure><canvas width="1100" height="1050" aria-label="A sunset over layered mountain ridges"></canvas>
<figcaption><output></output><button id="shuffle">↻ New landscape</button></figcaption></figure></section>
<div class="row"><h2>Featured projects</h2><a href="games/">All games →</a></div>${cards(games.slice(0,3))}
<script src="assets/ridge.js"></script>`)
page('projects.html','Projects',`<div class="page"><small>JUSTIN ZHU / PORTFOLIO</small><h1>Projects<em>.</em></h1>
<p>Play a game or explore the code behind a changing landscape.</p></div>
<section><div class="row"><h2>Games</h2><a class="pill" href="games/">Open game room →</a></div>
${cards(games)}</section><section style="margin-top:48px"><div class="row"><h2>Creative coding</h2><a href="index.html#shuffle">Try the landscape →</a></div>
<p>Sunset Ridges draws seven layers of mountains with sine waves and a canvas. Select “New landscape” to change the skyline.</p></section>`)
mkdirSync('games',{recursive:true})
page('games/index.html','Games',`<div class="page"><small>JUSTIN ZHU / GAMES</small><h1>Game room<em>.</em></h1>
<p>Play solo or share a screen. The games use Chinese controls.</p></div>
<div class="filters" role="group" aria-label="Filter games">${['All',...new Set(games.map(g=>g.genre))].map(t=>`<button aria-pressed="${t==='All'}">${t}</button>`).join('')}</div>
${cards(games,'../')}<script src="../assets/filter.js"></script>`)
