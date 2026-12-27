// The page can toggle the panel, but it never receives SQL, results or database handles.
(() => {
  const url = chrome.runtime.getURL('lab.html')
  const origin = new URL(url).origin
  const tab = document.createElement('button')
  tab.id = 'sqlwars-practice'
  tab.type = 'button'
  tab.title = 'Практикум PostgreSQL'
  tab.setAttribute('aria-label','Практикум')
  tab.setAttribute('aria-expanded','false')
  tab.innerHTML = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3h6m-5 0v7L4 20q-.5 1 1 1h14q1.5 0 1-1l-6-10V3M7 15h10"/></svg><span>Практикум</span>'
  const style = document.createElement('style')
  style.textContent = `
    #sqlwars-practice{display:inline-flex;align-items:center;justify-content:center;gap:7px;flex-shrink:0;font:14px var(--font-mono,monospace);letter-spacing:.03em;padding:8px 11px;min-height:40px;border:2px solid transparent;border-radius:4px;color:#00fff7da;background:#000;cursor:pointer}
    #sqlwars-practice:hover{border-color:#f0f;color:#f0f;background:#1a001a;box-shadow:0 0 12px #f0f6}
    #sqlwars-practice[aria-expanded=true]{border-color:#00ff41;color:#00ff41;background:#001a07;box-shadow:0 0 12px #00ff416e}
    #sqlwars-practice[data-floating]{position:fixed;right:14px;bottom:14px;z-index:2147483645;border-color:#00fff7;background:#020608}
    header nav:has(>#sqlwars-practice)>a{padding-inline:clamp(5px,calc(4vw - 37px),12px)}
    header nav:has(>#sqlwars-practice[aria-expanded=true])>a[aria-current=page]{color:#00fff7cc;border-color:transparent;background:none;box-shadow:none}
    html:has(#sqlwars-practice-panel){overflow:hidden!important}
    @media(max-width:1150px){header nav:has(>#sqlwars-practice)>a>svg{display:none}}
    @media(max-width:1023px){header #sqlwars-practice{border-color:#00fff766;padding:7px}}
    @media(max-width:620px){header #sqlwars-practice span{display:none}}
    @media(max-width:420px){header a[href="/"]:has(+ #sqlwars-practice) span{display:none}}
  `
  document.head.append(style)
  let frame, route
  const header = () => document.querySelector('header:has(nav a[href^="/problems"]),header:has([aria-controls="mobile-nav"])')
  function place() {
    const head = header()
    const nav = head?.querySelector('nav:not(#mobile-nav)')
    const actions = head?.querySelector('[aria-controls="mobile-nav"]')?.parentElement
    const inNav = !!nav?.getClientRects().length
    const host = inNav ? nav : actions?.parentElement || document.body
    tab.toggleAttribute('data-floating',host===document.body)
    if (host && tab.parentElement !== host) host.insertBefore(tab, !inNav && actions ? actions : null)
    if (frame) {
      const top = Math.max(0, head?.getBoundingClientRect().bottom || 0)
      frame.style.top = top+'px'
      frame.style.height = 'calc(100dvh - '+top+'px)'
      if (route!==location.href) close()
    }
  }
  function close() {
    frame?.remove()
    frame = null
    tab.setAttribute('aria-expanded','false')
  }
  tab.onclick = () => {
    if (frame) return close()
    document.querySelector('header [aria-controls="mobile-nav"][aria-expanded="true"]')?.click()
    route = location.href
    frame = document.createElement('iframe')
    frame.id = 'sqlwars-practice-panel'
    frame.title = 'SQL-практикум'
    frame.src = url
    frame.style.cssText = 'position:fixed;left:0;width:100%;border:0;display:block;z-index:2147483646;background:#020507;color-scheme:dark'
    document.body.append(frame)
    tab.setAttribute('aria-expanded','true')
    place()
    frame.focus()
  }
  document.addEventListener('click',e=>{
    if (frame && e.target.closest('header a,header button') && !tab.contains(e.target)) close()
  },true)
  window.addEventListener('message',e=>{
    if (!frame || e.source!==frame.contentWindow || e.origin!==origin) return
    if (e.data==='sqlwars-lab-close') close()
    // Only read rendered query results when the user requests a preview.
    if (e.data==='sqlwars-lab-tables' && e.ports[0]) {
      const results=[]
      let size=0
      for (const table of document.querySelectorAll('main .query-result-scroll-body table')) {
        if (!table.getClientRects().length || results.length>=10) continue
        const fields=Array.from(table.querySelectorAll('thead th'),th=>th.textContent)
        if (!fields.length || fields.length>100) continue
        const rows=[]
        const body=table.tBodies[0]
        if (!body) continue
        for (const row of body.rows) {
          if (row.cells.length!==fields.length || row.querySelector('[colspan]')) continue
          const values=Array.from(row.cells,td=>td.textContent)
          size+=values.reduce((sum,value)=>sum+value.length,0)
          if (size>1000000 || rows.length===5000) break
          rows.push(values)
        }
        if (rows.length) results.push({fields,rows,truncated:rows.length<body.rows.length})
      }
      e.ports[0].postMessage(results)
      e.ports[0].close()
    }
  })
  window.addEventListener('resize',place)
  window.addEventListener('popstate',close)
  let scheduled = false
  new MutationObserver(()=>{
    if (scheduled) return
    scheduled=true
    requestAnimationFrame(()=>{ scheduled=false; place() })
  }).observe(document.body,{childList:true,subtree:true})
  place()
})()
