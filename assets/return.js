// Keep game CSS, keyboard handlers and canvas selectors isolated.
const host = document.createElement('div')
host.style.cssText = 'display:block;width:100%;grid-column:1/-1;align-self:start'
const root = host.attachShadow({mode:'open'})
root.innerHTML = `<style>
nav{display:flex;align-items:center;gap:22px;background:#111923;color:#f9f3df;padding:0 4%;font:14px system-ui;border-bottom:1px solid #ffffff24}
a{color:inherit;text-decoration:none;padding:11px 0}a:hover{text-decoration:underline}
strong{margin-left:auto;font: bold 19px Georgia;color:#ffb079}
</style><nav aria-label="网站导航"><a href="games/">← 游戏大厅</a><a href="index.html">个人主页</a><strong>JZ.</strong></nav>`
document.body.prepend(host)
document.body.style.gridTemplateRows='auto 1fr'
