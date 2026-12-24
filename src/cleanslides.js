// Crisp 1:1 HTML/CSS recreations of original lecture slides (16:9, container-scaled with cqi).
// Keys use "<lectureNumber>:<slideNumber>", matching A.slides[n-1][page-1].
const btreeSvg=(hi=false)=>{
 const o='#F97316',w='#FFFFFF',s='#222222'
 const pill=(x,y,t,bg=w,tw=46,col=s)=>`<rect x="${x}" y="${y}" width="${tw}" height="32" rx="7" fill="${bg}" stroke="${s}" stroke-width="1.5"/><text x="${x+tw/2}" y="${y+21}" font-size="13" text-anchor="middle" fill="${bg===w?col:'#FFFFFF'}" font-weight="${bg===w?500:700}">${t}</text>`
 const lbox=(x,y,items,hiSet=[])=>`<rect x="${x}" y="${y}" width="58" height="${items.length*38+14}" fill="#fff" stroke="${s}" stroke-width="1.3"/>`+items.map((t,i)=>pill(x+6,y+8+i*38,t,hiSet.includes(t)?o:w,46)).join('')
 return `<svg viewBox="0 0 820 360" class="cs-l6-svg" aria-label="B-tree airports">
  <defs><marker id="ba${hi?1:0}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,1 L7,4 L0,7" fill="none" stroke="${s}" stroke-width="1.3"/></marker>
  <marker id="bo${hi?1:0}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L7,4 L0,7" fill="none" stroke="${o}" stroke-width="1.6"/></marker></defs>
  <rect x="352" y="16" width="114" height="48" fill="#fff" stroke="${s}" stroke-width="1.4"/>
  ${pill(359,24,hi?'':'AER',hi?o:w,46)}${pill(413,24,'OVB',w,46)}
  <rect x="134" y="114" width="166" height="48" fill="#fff" stroke="${s}" stroke-width="1.4"/>
  ${pill(141,122,hi?'':'AER',w,46)}${pill(194,122,'DME',w,46)}${pill(247,122,'KZN',hi?o:w,46)}
  <rect x="520" y="114" width="166" height="48" fill="#fff" stroke="${s}" stroke-width="1.4"/>
  ${pill(527,122,hi?'':'OVB',w,46)}${pill(580,122,'ROV',w,46)}${pill(633,122,'SVO',w,46)}
  <path d="M382,56 C382,92 217,76 217,114" fill="none" stroke="${hi?o:s}" stroke-width="${hi?2.6:1.3}" marker-end="url(#${hi?'bo1':'ba0'})"/>
  <path d="M436,56 C436,92 603,76 603,114" fill="none" stroke="${s}" stroke-width="1.3" marker-end="url(#ba0)"/>
  ${lbox(52,208,['AER','BZK'])}
  ${lbox(188,208,['DME','HMA','KJA'])}
  ${lbox(324,208,['KZN','LED','NUX'],hi?['LED','NUX']:[])}
  ${lbox(460,208,['OVB','OVS','PEE'],hi?['OVB','OVS','PEE']:[])}
  ${lbox(596,208,['ROV','SGC'],hi?['ROV']:[])}
  ${lbox(732,208,['SVO','SVX','VKO'])}
  <path d="M164,154 C164,185 81,175 81,208" fill="none" stroke="${s}" stroke-width="1.3" marker-end="url(#ba0)"/>
  <path d="M217,154 L217,208" fill="none" stroke="${s}" stroke-width="1.3" marker-end="url(#ba0)"/>
  <path d="M270,154 C270,185 353,175 353,208" fill="none" stroke="${hi?o:s}" stroke-width="${hi?2.6:1.3}" marker-end="url(#${hi?'bo1':'ba0'})"/>
  <path d="M550,154 C550,185 489,175 489,208" fill="none" stroke="${s}" stroke-width="1.3" marker-end="url(#ba0)"/>
  <path d="M603,154 L625,208" fill="none" stroke="${s}" stroke-width="1.3" marker-end="url(#ba0)"/>
  <path d="M656,154 C656,185 761,175 761,208" fill="none" stroke="${s}" stroke-width="1.3" marker-end="url(#ba0)"/>
  <line x1="110" y1="270" x2="188" y2="270" stroke="${s}" stroke-width="1.2" marker-start="url(#ba0)" marker-end="url(#ba0)"/>
  <line x1="246" y1="270" x2="324" y2="270" stroke="${s}" stroke-width="1.2" marker-start="url(#ba0)" marker-end="url(#ba0)"/>
  <line x1="382" y1="270" x2="460" y2="270" stroke="${hi?o:s}" stroke-width="${hi?2.4:1.2}" marker-end="url(#${hi?'bo1':'ba0'})"/>
  <line x1="518" y1="270" x2="596" y2="270" stroke="${hi?o:s}" stroke-width="${hi?2.4:1.2}" marker-end="url(#${hi?'bo1':'ba0'})"/>
  <line x1="654" y1="270" x2="732" y2="270" stroke="${s}" stroke-width="1.2" marker-start="url(#ba0)" marker-end="url(#ba0)"/>
 </svg>`
}
const rtreeNode=(x,y,items,hi=[])=>`<rect x="${x}" y="${y}" width="${items.reduce((a,b)=>a+b.w+6,10)}" height="46" fill="#fff" stroke="#222" stroke-width="1.3"/>`+items.map((it,i)=>{const ox=x+6+items.slice(0,i).reduce((a,b)=>a+b.w+6,0);const bg=hi[i]||'#fff';return `<rect x="${ox}" y="${y+7}" width="${it.w}" height="32" rx="7" fill="${bg}" stroke="#222" stroke-width="1.4"/><text x="${ox+it.w/2}" y="${y+28}" font-size="13" text-anchor="middle" fill="${bg==='#fff'?'#222':'#fff'}" font-weight="${bg==='#fff'?500:700}">${it.t}</text>`}).join('')
const knnSvg=(shaded=false)=>{
 const o='#F97316',r='#DC2626'
 const pts=[[0,0],[1,2],[3,1],[0,4],[3,3],[5,3],[8,5],[6,6],[8,9],[9,7]]
 const gx=v=>42+v*24,gy=v=>238-v*24
 return `<svg viewBox="0 0 880 310" class="cs-l6-svg" aria-label="k-NN R-tree">
  <defs><marker id="ka${shaded?1:0}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L7,4 L0,7" fill="none" stroke="#222" stroke-width="1.3"/></marker>
  <marker id="ko${shaded?1:0}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L7,4 L0,7" fill="none" stroke="${o}" stroke-width="1.6"/></marker></defs>
  <g stroke="#B8D4C8" stroke-dasharray="2,2" stroke-width="0.9">${Array.from({length:10},(_,i)=>`<line x1="${gx(i)}" y1="${gy(0)}" x2="${gx(i)}" y2="${gy(9)}"/><line x1="${gx(0)}" y1="${gy(i)}" x2="${gx(9)}" y2="${gy(i)}"/>`).join('')}</g>
  <g font-size="11" fill="#333" text-anchor="middle">${Array.from({length:10},(_,i)=>`<text x="${gx(i)}" y="260">${i}</text><text x="26" y="${gy(i)+4}">${i}</text>`).join('')}</g>
  <rect x="${gx(0)}" y="${gy(4)}" width="${3*24}" height="${4*24}" fill="${shaded?'rgba(100,100,100,.12)':'none'}" stroke="#555" stroke-width="1.2"/>
  <rect x="${gx(0)}" y="${gy(2)}" width="${3*24}" height="${2*24}" fill="${shaded?'rgba(100,100,100,.16)':'none'}" stroke="#666" stroke-width="1"/>
  <rect x="${gx(0)}" y="${gy(4)}" width="${3*24}" height="${1*24}" fill="${shaded?'rgba(100,100,100,.2)':'none'}" stroke="#666" stroke-width="1"/>
  <rect x="${gx(5)}" y="${gy(9)}" width="${4*24}" height="${6*24}" fill="${shaded?'rgba(100,100,100,.12)':'none'}" stroke="#555" stroke-width="1.2"/>
  <rect x="${gx(5)}" y="${gy(5)}" width="${3*24}" height="${2*24}" fill="${shaded?'rgba(100,100,100,.16)':'none'}" stroke="#666" stroke-width="1"/>
  <rect x="${gx(6)}" y="${gy(9)}" width="${3*24}" height="${3*24}" fill="${shaded?'rgba(100,100,100,.2)':'none'}" stroke="#666" stroke-width="1"/>
  ${pts.map(([x,y],i)=>`<circle cx="${gx(x)}" cy="${gy(y)}" r="4.5" fill="${i===0?r:i>=5?o:'#EA580C'}" stroke="#222" stroke-width="1"/>`).join('')}
  <circle cx="${gx(6)}" cy="${gy(8)}" r="5" fill="#fff" stroke="#222" stroke-width="1.6"/>
  ${rtreeNode(490,26,[{t:'0,0–3,4',w:72},{t:'5,3–9,9',w:72}],['#fff',o])}
  <text x="466" y="54" font-size="13" fill="#222">5,0</text><text x="668" y="54" font-size="13" fill="#222">0,0</text>
  ${rtreeNode(345,126,[{t:'0,0–3,2',w:72},{t:'0,3–3,4',w:72}])}
  ${rtreeNode(640,126,[{t:'5,3–8,5',w:72},{t:'6,6–9,9',w:72}],[o,o])}
  <text x="615" y="154" font-size="13" fill="#222">3,0</text><text x="815" y="154" font-size="13" fill="#222">0,0</text>
  ${rtreeNode(305,222,[{t:'0,0',w:34},{t:'1,2',w:34},{t:'3,1',w:34}])}
  ${rtreeNode(465,222,[{t:'0,4',w:34},{t:'3,3',w:34}])}
  ${rtreeNode(595,222,[{t:'5,3',w:34},{t:'8,5',w:34}])}
  ${rtreeNode(718,222,[{t:'6,6',w:34},{t:'8,9',w:34},{t:'9,7',w:34}],[r,r,r])}
  <text x="616" y="290" font-size="12.5" text-anchor="middle" fill="#222">5,1</text><text x="656" y="290" font-size="12.5" text-anchor="middle" fill="#222">3,6</text>
  <text x="740" y="290" font-size="12.5" text-anchor="middle" fill="#222">2,0</text><text x="780" y="290" font-size="12.5" text-anchor="middle" fill="#222">2,2</text><text x="820" y="290" font-size="12.5" text-anchor="middle" fill="#222">3,2</text>
  <path d="M530,65 C530,98 424,90 424,126" fill="none" stroke="#222" stroke-width="1.2" marker-end="url(#ka${shaded?1:0})"/>
  <path d="M608,65 C608,98 720,90 720,126" fill="none" stroke="${o}" stroke-width="2.4" marker-end="url(#ko${shaded?1:0})"/>
  <path d="M385,165 C385,195 365,192 365,222" fill="none" stroke="#222" stroke-width="1.2" marker-end="url(#ka${shaded?1:0})"/>
  <path d="M465,165 C465,195 505,192 505,222" fill="none" stroke="#222" stroke-width="1.2" marker-end="url(#ka${shaded?1:0})"/>
  <path d="M680,165 C680,195 640,192 640,222" fill="none" stroke="${o}" stroke-width="2.2" marker-end="url(#ko${shaded?1:0})"/>
  <path d="M760,165 C760,195 780,192 780,222" fill="none" stroke="${o}" stroke-width="2.2" marker-end="url(#ko${shaded?1:0})"/>
 </svg>`
}
const rtreeSearchSvg=()=>{
 const o='#F97316',r='#C2410C'
 return `<svg viewBox="0 0 760 310" class="cs-l6-svg" aria-label="R-tree search">
  <defs><marker id="ra0" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L7,4 L0,7" fill="none" stroke="#222" stroke-width="1.3"/></marker>
  <marker id="ro0" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L7,4 L0,7" fill="none" stroke="${o}" stroke-width="1.6"/></marker></defs>
  ${rtreeNode(296,26,[{t:'0,0–3,4',w:76},{t:'5,3–9,9',w:76}],[o,'#fff'])}
  ${rtreeNode(130,126,[{t:'0,0–3,2',w:76},{t:'0,3–3,4',w:76}],[o,o])}
  ${rtreeNode(468,126,[{t:'5,3–8,5',w:76},{t:'6,6–9,9',w:76}])}
  ${rtreeNode(50,226,[{t:'0,0',w:38},{t:'1,2',w:38},{t:'3,1',w:38}],['#fff',r,'#fff'])}
  ${rtreeNode(248,226,[{t:'0,4',w:38},{t:'3,3',w:38}],['#fff',o])}
  ${rtreeNode(420,226,[{t:'5,3',w:38},{t:'8,5',w:38}])}
  ${rtreeNode(560,226,[{t:'6,6',w:38},{t:'8,9',w:38},{t:'9,7',w:38}])}
  <path d="M340,65 C340,98 214,90 214,126" fill="none" stroke="${o}" stroke-width="2.6" marker-end="url(#ro0)"/>
  <path d="M418,65 C418,98 552,90 552,126" fill="none" stroke="#222" stroke-width="1.3" marker-end="url(#ra0)"/>
  <path d="M174,165 C174,195 114,192 114,226" fill="none" stroke="${r}" stroke-width="2.4" marker-end="url(#ro0)"/>
  <path d="M254,165 C254,195 294,192 294,226" fill="none" stroke="${o}" stroke-width="2.4" marker-end="url(#ro0)"/>
  <path d="M510,165 C510,195 466,192 466,226" fill="none" stroke="#222" stroke-width="1.3" marker-end="url(#ra0)"/>
  <path d="M590,165 C590,195 628,192 628,226" fill="none" stroke="#222" stroke-width="1.3" marker-end="url(#ra0)"/>
 </svg>`
}
const sigTreeSvg=()=>`<svg viewBox="0 0 780 310" class="cs-l6-svg" aria-label="Signature tree">
 <defs><marker id="sa0" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L7,4 L0,7" fill="none" stroke="#222" stroke-width="1.3"/></marker></defs>
 ${rtreeNode(296,20,[{t:'0011110',w:84},{t:'1111011',w:84}])}
 ${rtreeNode(136,112,[{t:'0011110',w:84},{t:'0011100',w:84}])}
 ${rtreeNode(456,112,[{t:'1001011',w:84},{t:'0110010',w:84}])}
 <rect x="74" y="204" width="96" height="86" fill="#fff" stroke="#222" stroke-width="1.3"/>
 ${`<rect x="80" y="211" width="84" height="32" rx="7" fill="#fff" stroke="#222" stroke-width="1.3"/><text x="122" y="232" font-size="13" text-anchor="middle">0011010</text>
 <rect x="80" y="250" width="84" height="32" rx="7" fill="#fff" stroke="#222" stroke-width="1.3"/><text x="122" y="271" font-size="13" text-anchor="middle">0010110</text>`}
 <rect x="234" y="204" width="96" height="86" fill="#fff" stroke="#222" stroke-width="1.3"/>
 ${`<rect x="240" y="211" width="84" height="32" rx="7" fill="#fff" stroke="#222" stroke-width="1.3"/><text x="282" y="232" font-size="13" text-anchor="middle">0011100</text>
 <rect x="240" y="250" width="84" height="32" rx="7" fill="#fff" stroke="#222" stroke-width="1.3"/><text x="282" y="271" font-size="13" text-anchor="middle">0010100</text>`}
 <rect x="394" y="204" width="96" height="86" fill="#fff" stroke="#222" stroke-width="1.3"/>
 ${`<rect x="400" y="211" width="84" height="32" rx="7" fill="#fff" stroke="#222" stroke-width="1.3"/><text x="442" y="232" font-size="13" text-anchor="middle">0000011</text>
 <rect x="400" y="250" width="84" height="32" rx="7" fill="#fff" stroke="#222" stroke-width="1.3"/><text x="442" y="271" font-size="13" text-anchor="middle">1001010</text>`}
 <rect x="554" y="204" width="186" height="86" fill="#fff" stroke="#222" stroke-width="1.3"/>
 ${`<rect x="605" y="211" width="84" height="32" rx="7" fill="#fff" stroke="#222" stroke-width="1.3"/><text x="647" y="232" font-size="13" text-anchor="middle">0110000</text>
 <rect x="560" y="250" width="84" height="32" rx="7" fill="#fff" stroke="#222" stroke-width="1.3"/><text x="602" y="271" font-size="13" text-anchor="middle">0110000</text>
 <rect x="650" y="250" width="84" height="32" rx="7" fill="#fff" stroke="#222" stroke-width="1.3"/><text x="692" y="271" font-size="13" text-anchor="middle">0100010</text>`}
 <path d="M344,59 C344,88 228,82 228,112" fill="none" stroke="#222" stroke-width="1.3" marker-end="url(#sa0)"/>
 <path d="M432,59 C432,88 548,82 548,112" fill="none" stroke="#222" stroke-width="1.3" marker-end="url(#sa0)"/>
 <path d="M184,151 C184,178 122,174 122,204" fill="none" stroke="#222" stroke-width="1.3" marker-end="url(#sa0)"/>
 <path d="M272,151 C272,178 282,174 282,204" fill="none" stroke="#222" stroke-width="1.3" marker-end="url(#sa0)"/>
 <path d="M504,151 C504,178 442,174 442,204" fill="none" stroke="#222" stroke-width="1.3" marker-end="url(#sa0)"/>
 <path d="M592,151 C592,178 647,174 647,204" fill="none" stroke="#222" stroke-width="1.3" marker-end="url(#sa0)"/>
</svg>`
const ginSvg=()=>`<svg viewBox="0 0 820 330" class="cs-l6-svg" aria-label="GIN index architecture">
 <defs><marker id="ga" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L7,4 L0,7" fill="#222"/></marker></defs>
 <rect x="520" y="14" width="110" height="28" fill="#fff" stroke="#222" stroke-width="1.3"/><text x="575" y="33" font-size="11" text-anchor="middle">метастраница</text>
 <rect x="140" y="54" width="510" height="150" fill="none" stroke="#222" stroke-width="1.3"/>
 <text x="395" y="70" font-size="11" text-anchor="middle">дерево записей</text>
 <rect x="350" y="76" width="90" height="26" fill="#fff" stroke="#222" stroke-width="1.2"/>
 <rect x="240" y="120" width="84" height="24" fill="#fff" stroke="#222" stroke-width="1.2"/>
 <rect x="353" y="120" width="84" height="24" fill="#fff" stroke="#222" stroke-width="1.2"/>
 <rect x="466" y="120" width="84" height="24" fill="#fff" stroke="#222" stroke-width="1.2"/>
 <line x1="324" y1="132" x2="353" y2="132" stroke="#222" stroke-width="1.1" marker-end="url(#ga)"/>
 <line x1="437" y1="132" x2="466" y2="132" stroke="#222" stroke-width="1.1" marker-end="url(#ga)"/>
 <rect x="150" y="164" width="92" height="28" fill="#39FF14" stroke="#222" stroke-width="1.2"/>
 <rect x="260" y="164" width="92" height="28" fill="#39FF14" stroke="#222" stroke-width="1.2"/><text x="306" y="176" font-size="9" text-anchor="middle">список</text><text x="306" y="187" font-size="9" text-anchor="middle">идентификаторов</text>
 <rect x="366" y="164" width="92" height="28" fill="#39FF14" stroke="#222" stroke-width="1.2"/>
 <rect x="472" y="164" width="82" height="28" fill="#39FF14" stroke="#222" stroke-width="1.2"/><text x="513" y="176" font-size="9" text-anchor="middle">список</text><text x="513" y="187" font-size="9" text-anchor="middle">идентификаторов</text>
 <rect x="564" y="164" width="78" height="28" fill="#39FF14" stroke="#222" stroke-width="1.2"/><text x="603" y="176" font-size="8.5" text-anchor="middle">список</text><text x="603" y="187" font-size="8.5" text-anchor="middle">идентификаторов</text>
 <line x1="540" y1="42" x2="440" y2="86" stroke="#222" stroke-width="1.2" marker-end="url(#ga)"/>
 <line x1="610" y1="42" x2="686" y2="86" stroke="#222" stroke-width="1.2" marker-end="url(#ga)"/>
 <line x1="395" y1="102" x2="290" y2="120" stroke="#222" stroke-width="1.1" marker-end="url(#ga)"/>
 <line x1="395" y1="102" x2="395" y2="120" stroke="#222" stroke-width="1.1" marker-end="url(#ga)"/>
 <line x1="395" y1="102" x2="500" y2="120" stroke="#222" stroke-width="1.1" marker-end="url(#ga)"/>
 <line x1="270" y1="144" x2="205" y2="164" stroke="#222" stroke-width="1.1" marker-end="url(#ga)"/>
 <line x1="290" y1="144" x2="306" y2="164" stroke="#222" stroke-width="1.1" marker-end="url(#ga)"/>
 <line x1="395" y1="144" x2="412" y2="164" stroke="#222" stroke-width="1.1" marker-end="url(#ga)"/>
 <line x1="490" y1="144" x2="510" y2="164" stroke="#222" stroke-width="1.1" marker-end="url(#ga)"/>
 <line x1="526" y1="144" x2="594" y2="164" stroke="#222" stroke-width="1.1" marker-end="url(#ga)"/>
 <rect x="668" y="54" width="110" height="206" fill="none" stroke="#222" stroke-width="1.3"/>
 <text x="723" y="68" font-size="9.5" text-anchor="middle">временный</text><text x="723" y="79" font-size="9.5" text-anchor="middle">список</text>
 ${[86,128,170,212].map((y,i)=>`<rect x="684" y="${y}" width="78" height="24" fill="#FF1E1E" stroke="#222" stroke-width="1.1"/>${i<3?`<line x1="723" y1="${y+24}" x2="723" y2="${y+42}" stroke="#222" stroke-width="1.2" marker-end="url(#ga)"/>`:''}`).join('')}
 <rect x="68" y="220" width="212" height="96" fill="none" stroke="#222" stroke-width="1.3"/><text x="174" y="236" font-size="9.5" text-anchor="middle">дерево идентификаторов</text>
 <rect x="130" y="242" width="84" height="22" fill="#fff" stroke="#222" stroke-width="1.1"/>
 <rect x="78" y="280" width="88" height="24" fill="#39FF14" stroke="#222" stroke-width="1.1"/><text x="122" y="291" font-size="8.5" text-anchor="middle">указатель</text><text x="122" y="300" font-size="8.5" text-anchor="middle">на данные</text>
 <rect x="182" y="280" width="88" height="24" fill="#39FF14" stroke="#222" stroke-width="1.1"/><text x="226" y="291" font-size="8.5" text-anchor="middle">указатель</text><text x="226" y="300" font-size="8.5" text-anchor="middle">на данные</text>
 <line x1="196" y1="192" x2="174" y2="242" stroke="#222" stroke-width="1.1" marker-end="url(#ga)"/>
 <line x1="170" y1="264" x2="132" y2="280" stroke="#222" stroke-width="1.1" marker-end="url(#ga)"/>
 <line x1="178" y1="264" x2="216" y2="280" stroke="#222" stroke-width="1.1" marker-end="url(#ga)"/>
 <rect x="296" y="220" width="110" height="58" fill="none" stroke="#222" stroke-width="1.3"/><text x="351" y="236" font-size="9.5" text-anchor="middle">дерево идентификаторов</text>
 <rect x="308" y="244" width="86" height="24" fill="#39FF14" stroke="#222" stroke-width="1.1"/><text x="351" y="255" font-size="8.5" text-anchor="middle">указатель</text><text x="351" y="264" font-size="8.5" text-anchor="middle">на данные</text>
 <line x1="406" y1="192" x2="360" y2="244" stroke="#222" stroke-width="1.1" marker-end="url(#ga)"/>
 <rect x="424" y="220" width="212" height="96" fill="none" stroke="#222" stroke-width="1.3"/><text x="530" y="236" font-size="9.5" text-anchor="middle">дерево идентификаторов</text>
 <rect x="486" y="242" width="84" height="22" fill="#fff" stroke="#222" stroke-width="1.1"/>
 <rect x="434" y="280" width="88" height="24" fill="#39FF14" stroke="#222" stroke-width="1.1"/><text x="478" y="291" font-size="8.5" text-anchor="middle">указатель</text><text x="478" y="300" font-size="8.5" text-anchor="middle">на данные</text>
 <rect x="538" y="280" width="88" height="24" fill="#39FF14" stroke="#222" stroke-width="1.1"/><text x="582" y="291" font-size="8.5" text-anchor="middle">указатель</text><text x="582" y="300" font-size="8.5" text-anchor="middle">на данные</text>
 <line x1="418" y1="192" x2="498" y2="242" stroke="#222" stroke-width="1.1" marker-end="url(#ga)"/>
 <line x1="524" y1="264" x2="486" y2="280" stroke="#222" stroke-width="1.1" marker-end="url(#ga)"/>
 <line x1="534" y1="264" x2="572" y2="280" stroke="#222" stroke-width="1.1" marker-end="url(#ga)"/>
</svg>`
const histSvg=`<svg viewBox="0 0 360 190" class="cs-l9-hist" aria-label="Гистограмма pg_stats">
 <defs><pattern id="h9" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="#7A7A7A" stroke-width="1"/></pattern></defs>
 <line x1="36" y1="158" x2="340" y2="158" stroke="#333" stroke-width="1.3"/>
 <line x1="36" y1="158" x2="36" y2="16" stroke="#333" stroke-width="1.3"/>
 <rect x="36" y="106" width="90" height="52" fill="url(#h9)" stroke="#666" stroke-width="0.9"/>
 <rect x="126" y="80" width="12" height="78" fill="#E5E7EB" stroke="#444" stroke-width="0.9"/>
 <rect x="138" y="62" width="12" height="96" fill="#E5E7EB" stroke="#444" stroke-width="0.9"/>
 <rect x="150" y="74" width="12" height="84" fill="#E5E7EB" stroke="#444" stroke-width="0.9"/>
 <rect x="162" y="42" width="12" height="116" fill="#E5E7EB" stroke="#444" stroke-width="0.9"/>
 <rect x="174" y="34" width="12" height="124" fill="#E5E7EB" stroke="#444" stroke-width="0.9"/>
 <rect x="186" y="48" width="12" height="110" fill="#E5E7EB" stroke="#444" stroke-width="0.9"/>
 <rect x="198" y="68" width="12" height="90" fill="#E5E7EB" stroke="#444" stroke-width="0.9"/>
 <rect x="210" y="86" width="12" height="72" fill="#E5E7EB" stroke="#444" stroke-width="0.9"/>
 <rect x="222" y="104" width="76" height="54" fill="url(#h9)" stroke="#666" stroke-width="0.9"/>
 <line x1="36" y1="138" x2="298" y2="138" stroke="#222" stroke-width="0.9" stroke-dasharray="3,2"/>
 <text x="32" y="141" font-size="9" text-anchor="end" fill="#222">null_frac</text>
 <text x="28" y="24" font-size="9" text-anchor="end" fill="#222">частота</text>
 <text x="336" y="170" font-size="9" text-anchor="end" fill="#222">значения</text>
 <text x="174" y="24" font-size="9" text-anchor="middle" fill="#222">[most_common_vals]</text>
 <text x="168" y="174" font-size="9" text-anchor="middle" fill="#222">[histogram_bounds]</text>
</svg>`
const parseTreeSvg=`<svg viewBox="0 0 360 220" class="cs-l9-mini" aria-label="Дерево разбора">
 <text x="180" y="16" font-size="10" text-anchor="middle" fill="#444">SELECT</text>
 <rect x="148" y="22" width="64" height="26" fill="#F3F4F6" stroke="#444" stroke-width="1.2"/><text x="180" y="39" font-size="10.5" text-anchor="middle">QUERY</text>
 <rect x="22" y="84" width="102" height="26" fill="#F3F4F6" stroke="#444" stroke-width="1.2"/><text x="73" y="101" font-size="10" text-anchor="middle">TARGETENTRY</text>
 <text x="73" y="124" font-size="8.5" text-anchor="middle" fill="#444">schemaname, tablename</text>
 <rect x="140" y="84" width="80" height="26" fill="#F3F4F6" stroke="#444" stroke-width="1.2"/><text x="180" y="101" font-size="10" text-anchor="middle">FROMEXPR</text>
 <text x="180" y="124" font-size="8.5" text-anchor="middle" fill="#444">FROM</text>
 <rect x="236" y="84" width="112" height="26" fill="#F3F4F6" stroke="#444" stroke-width="1.2"/><text x="292" y="101" font-size="9.5" text-anchor="middle">SORTGROUPCLAUSE</text>
 <text x="292" y="124" font-size="8.5" text-anchor="middle" fill="#444">ORDER BY tablename</text>
 <rect x="92" y="156" width="70" height="36" fill="#F3F4F6" stroke="#444" stroke-width="1.2"/><text x="127" y="171" font-size="10" text-anchor="middle">RTE</text><text x="127" y="185" font-size="8.5" text-anchor="middle">pg_tables</text>
 <rect x="188" y="156" width="128" height="36" fill="#F3F4F6" stroke="#444" stroke-width="1.2"/><text x="252" y="171" font-size="10" text-anchor="middle">OPEXPR</text><text x="252" y="185" font-size="8.2" text-anchor="middle">tableowner = 'postgres'</text>
 <text x="127" y="206" font-size="8.5" text-anchor="middle" fill="#444">pg_table</text>
 <text x="252" y="206" font-size="8.5" text-anchor="middle" fill="#444">WHERE tableowner = 'postgres'</text>
 <g stroke="#555" stroke-width="1.1"><line x1="164" y1="48" x2="73" y2="84"/><line x1="180" y1="48" x2="180" y2="84"/><line x1="196" y1="48" x2="292" y2="84"/><line x1="166" y1="110" x2="127" y2="156"/><line x1="194" y1="110" x2="252" y2="156"/></g>
</svg>`
const accessCmpSvg=`<svg viewBox="0 0 460 225" class="cs-l6-svg" aria-label="Сравнение методов доступа">
 <defs>
  <pattern id="ac9a" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><line x1="0" y1="0" x2="0" y2="6" stroke="#6B7280" stroke-width="0.9"/></pattern>
  <pattern id="ac9b" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="#6B7280" stroke-width="0.9"/></pattern>
 </defs>
 <path d="M56,184 C62,62 150,48 402,22 L402,88 C220,96 72,118 56,184 Z" fill="url(#ac9a)" stroke="#4B5563" stroke-width="1"/>
 <path d="M56,184 C70,96 170,92 402,88 C260,118 118,150 56,184 Z" fill="#E5E7EB" stroke="#4B5563" stroke-width="1"/>
 <path d="M56,184 L402,88 L402,162 L56,184 Z" fill="url(#ac9b)" stroke="#4B5563" stroke-width="1"/>
 <line x1="56" y1="126" x2="402" y2="146" stroke="#1F2937" stroke-width="1.5"/>
 <line x1="56" y1="184" x2="428" y2="184" stroke="#1F2937" stroke-width="1.4"/>
 <line x1="56" y1="184" x2="56" y2="14" stroke="#1F2937" stroke-width="1.4"/>
 <text x="195" y="72" font-size="11" font-weight="600" fill="#111" transform="rotate(-11 195 72)" style="paint-order:stroke;stroke:#fff;stroke-width:3px">index scan</text>
 <text x="190" y="114" font-size="10.5" font-weight="600" fill="#111" transform="rotate(-14 190 114)" style="paint-order:stroke;stroke:#E5E7EB;stroke-width:3px">bitmap index scan</text>
 <text x="180" y="156" font-size="10.5" font-weight="600" fill="#111" transform="rotate(-13 180 156)" style="paint-order:stroke;stroke:#fff;stroke-width:3px">index only scan</text>
 <text x="396" y="139" font-size="10.5" font-weight="600" text-anchor="end" fill="#111" style="paint-order:stroke;stroke:#fff;stroke-width:3px">seq scan</text>
 <text x="64" y="24" font-size="10.5" fill="#111">стоимость</text>
 <text x="56" y="198" font-size="10" text-anchor="middle">0</text><text x="402" y="198" font-size="10" text-anchor="middle">1</text>
 <text x="424" y="198" font-size="10" text-anchor="end">селективность</text>
</svg>`
const joinCmpSvg=`<svg viewBox="0 0 460 225" class="cs-l6-svg" aria-label="Сравнение соединений">
 <line x1="56" y1="184" x2="428" y2="184" stroke="#1F2937" stroke-width="1.4"/>
 <line x1="56" y1="184" x2="56" y2="14" stroke="#1F2937" stroke-width="1.4"/>
 <path d="M56,184 Q60,128 74,116 L402,38" fill="none" stroke="#1F2937" stroke-width="1.4"/>
 <path d="M56,82 L188,88 L188,74 L402,68" fill="none" stroke="#1F2937" stroke-width="1.4"/>
 <path d="M56,148 L168,156 L168,136 L402,150" fill="none" stroke="#1F2937" stroke-width="1.4"/>
 <line x1="56" y1="132" x2="402" y2="162" stroke="#1F2937" stroke-width="1.4"/>
 <line x1="168" y1="156" x2="168" y2="184" stroke="#6B7280" stroke-dasharray="3,3" stroke-width="1.1"/>
 <line x1="188" y1="88" x2="188" y2="184" stroke="#6B7280" stroke-dasharray="3,3" stroke-width="1.1"/>
 <text x="118" y="99" font-size="10.5" fill="#111" transform="rotate(-13 118 99)">nested loop</text>
 <text x="398" y="82" font-size="10.5" text-anchor="end" fill="#111">merge join + sort</text>
 <text x="275" y="136" font-size="10.5" fill="#111">hash join</text>
 <text x="398" y="174" font-size="10.5" text-anchor="end" fill="#111">merge join + index</text>
 <text x="64" y="24" font-size="10.5" fill="#111">cost</text>
 <text x="56" y="198" font-size="10" text-anchor="middle">0</text><text x="402" y="198" font-size="10" text-anchor="middle">1</text>
 <text x="424" y="198" font-size="10" text-anchor="end">selectivity</text>
</svg>`
const seqPagesSvg=`<svg viewBox="0 0 280 86" class="cs-l9-pages" aria-label="Страницы таблицы">
 ${[12,72,132,192].map((x,k)=>`<g><path d="M${x},18 Q${x+12},4 ${x+24},18 Q${x+36},4 ${x+48},18" fill="none" stroke="#555" stroke-width="1"/>
 <rect x="${x}" y="18" width="48" height="36" fill="#F3F4F6" stroke="#444" stroke-width="1"/>
 ${[10,20,30,40].map(dx=>`<line x1="${x+dx}" y1="18" x2="${x+dx}" y2="54" stroke="#888" stroke-width="0.7"/>`).join('')}
 ${k===2?`<rect x="${x+20}" y="18" width="10" height="36" fill="#D1D5DB" stroke="#444" stroke-width="0.7"/>`:''}
 </g>`).join('')}
 <text x="36" y="70" font-size="8" text-anchor="middle" fill="#333">табличная</text><text x="36" y="80" font-size="8" text-anchor="middle" fill="#333">страница</text>
 <text x="217" y="70" font-size="7.5" text-anchor="middle" fill="#333">версия строки, не</text><text x="217" y="80" font-size="7.5" text-anchor="middle" fill="#333">удовлетворяющая условиям</text>
</svg>`
const carbon=(code,nums=false)=>{
 const lines=code.split('\n').map((l,i)=>nums?`<span class="ln">${i+1}</span>${l}`:l).join('\n')
 return `<div class="cs-carbon-bg"><div class="cs-carbon"><div class="cs-dots"><i></i><i></i><i></i></div><pre>${lines}</pre></div></div>`
}
const macSvg=`<svg viewBox="0 0 600 280" class="cs-l6-svg" aria-label="Мандатный доступ (Bell-LaPadula)">
 <defs><marker id="ma10" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L7,4 L0,7" fill="none" stroke="#333" stroke-width="1.3"/></marker></defs>
 <rect x="52" y="28" width="166" height="62" fill="#FFFFFF" stroke="#3B82F6" stroke-width="2.2"/>
 <text x="135" y="54" font-size="13" text-anchor="middle" fill="#111">Субъект с высоким</text>
 <text x="135" y="72" font-size="13" text-anchor="middle" fill="#111">уровнем доступа</text>
 <rect x="382" y="28" width="166" height="62" fill="#FFFFFF" stroke="#D97706" stroke-width="2.2"/>
 <text x="465" y="54" font-size="13" text-anchor="middle" fill="#111">Объект с высоким</text>
 <text x="465" y="72" font-size="13" text-anchor="middle" fill="#111">уровнем секретности</text>
 <rect x="52" y="190" width="166" height="62" fill="#FFFFFF" stroke="#D97706" stroke-width="2.2"/>
 <text x="135" y="216" font-size="13" text-anchor="middle" fill="#111">Объект с низким</text>
 <text x="135" y="234" font-size="13" text-anchor="middle" fill="#111">уровнем секретности</text>
 <rect x="382" y="190" width="166" height="62" fill="#FFFFFF" stroke="#3B82F6" stroke-width="2.2"/>
 <text x="465" y="216" font-size="13" text-anchor="middle" fill="#111">Субъект с низким</text>
 <text x="465" y="234" font-size="13" text-anchor="middle" fill="#111">уровнем доступа</text>
 <line x1="218" y1="48" x2="382" y2="48" stroke="#333" stroke-width="1.3" marker-end="url(#ma10)"/>
 <text x="300" y="42" font-size="12" text-anchor="middle" fill="#111">запись</text>
 <line x1="382" y1="70" x2="218" y2="70" stroke="#333" stroke-width="1.3" marker-end="url(#ma10)"/>
 <text x="300" y="86" font-size="12" text-anchor="middle" fill="#111">чтение</text>
 <line x1="218" y1="210" x2="382" y2="210" stroke="#333" stroke-width="1.3" marker-end="url(#ma10)"/>
 <text x="300" y="204" font-size="12" text-anchor="middle" fill="#111">запись</text>
 <line x1="382" y1="232" x2="218" y2="232" stroke="#333" stroke-width="1.3" marker-end="url(#ma10)"/>
 <text x="300" y="248" font-size="12" text-anchor="middle" fill="#111">чтение</text>
 <line x1="100" y1="90" x2="100" y2="190" stroke="#333" stroke-width="1.3" marker-end="url(#ma10)"/>
 <text x="90" y="140" font-size="12" text-anchor="middle" fill="#111" transform="rotate(-90 90 140)">запись</text>
 <path d="M92,162 L108,178 M108,162 L92,178" stroke="#111" stroke-width="2.2"/>
 <line x1="168" y1="190" x2="168" y2="90" stroke="#333" stroke-width="1.3" marker-end="url(#ma10)"/>
 <text x="180" y="140" font-size="12" text-anchor="middle" fill="#111" transform="rotate(-90 180 140)">чтение</text>
 <line x1="430" y1="190" x2="430" y2="90" stroke="#333" stroke-width="1.3" marker-end="url(#ma10)"/>
 <text x="418" y="140" font-size="12" text-anchor="middle" fill="#111" transform="rotate(-90 418 140)">запись</text>
 <line x1="498" y1="90" x2="498" y2="190" stroke="#333" stroke-width="1.3" marker-end="url(#ma10)"/>
 <text x="510" y="140" font-size="12" text-anchor="middle" fill="#111" transform="rotate(-90 510 140)">чтение</text>
 <path d="M490,162 L506,178 M506,162 L490,178" stroke="#111" stroke-width="2.2"/>
</svg>`
const lec1=(t,items)=>({cls:'cs-lec1',title:t,body:'<ul>'+items.map(x=>'<li>'+x+'</li>').join('')+'</ul>'})
const lec2=(t,sub,items)=>({cls:'cs-lec2',title:t,sub,body:'<ul>'+items.map(x=>'<li>'+x+'</li>').join('')+'</ul>'})
const tbl=(head,rows,cls='',cap='')=>(cap?'<div class="cs-tcap">'+cap+'</div>':'')+'<table class="cs-tbl '+cls+'"><thead><tr>'+head.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>{const rc=r._c?' class="'+r._c+'"':'';const cells=r._c?r.cells:r;return '<tr'+rc+'>'+cells.map(c=>typeof c==='object'?'<td class="'+c.c+'">'+c.t+'</td>':'<td>'+c+'</td>').join('')+'</tr>'}).join('')+'</tbody></table>'
function vennSvg(mode,x,y){
 // mode: 'left','inner','right','leftOnly','rightOnly','full','fullOuter'
 const cxA=x+42,cxB=x+88,cy=y+42,r=36
 const id='v'+mode
 const green='#8CC13F',stroke='#4A4A4A'
 const fillA=(mode==='left'||mode==='leftOnly'||mode==='full'||mode==='fullOuter')?green:'none'
 const fillB=(mode==='right'||mode==='rightOnly'||mode==='full'||mode==='fullOuter')?green:'none'
 const fillI=(mode==='inner'||mode==='left'||mode==='right'||mode==='full')?green:'#FFFFFF'
 return `<defs>
  <clipPath id="${id}A"><circle cx="${cxA}" cy="${cy}" r="${r}"/></clipPath>
  <clipPath id="${id}B"><circle cx="${cxB}" cy="${cy}" r="${r}"/></clipPath>
 </defs>
 <circle cx="${cxA}" cy="${cy}" r="${r}" fill="${fillA}"/>
 <circle cx="${cxB}" cy="${cy}" r="${r}" fill="${fillB}"/>
 <circle cx="${cxB}" cy="${cy}" r="${r}" fill="${fillI}" clip-path="url(#${id}A)"/>
 <circle cx="${cxA}" cy="${cy}" r="${r}" fill="none" stroke="${stroke}" stroke-width="2.6"/>
 <circle cx="${cxB}" cy="${cy}" r="${r}" fill="none" stroke="${stroke}" stroke-width="2.6"/>
 <text x="${cxA-14}" y="${cy+7}" font-size="21" font-weight="700" text-anchor="middle" fill="${fillA===green?'#FFFFFF':stroke}">A</text>
 <text x="${cxB+14}" y="${cy+7}" font-size="21" font-weight="700" text-anchor="middle" fill="${fillB===green?'#FFFFFF':stroke}">B</text>`
}
const LEC3_JOIN_SVG=`<svg viewBox="0 0 960 410" xmlns="http://www.w3.org/2000/svg" class="cs-join-svg" aria-label="SQL JOIN diagram">
 <text x="480" y="34" font-size="24" font-weight="800" text-anchor="middle" fill="#1F1F1F" font-family="inherit">SQL JOIN</text>
 <g transform="translate(88,16)">${vennSvg('left',0,0)}</g>
 <text x="98" y="122" font-size="10.2" fill="#222" font-family="ui-monospace,monospace">SELECT * FROM TableA A</text>
 <text x="98" y="135" font-size="10.2" fill="#222" font-family="ui-monospace,monospace">LEFT JOIN TableB B</text>
 <text x="98" y="148" font-size="10.2" fill="#222" font-family="ui-monospace,monospace">ON A.key = B.key;</text>

 <g transform="translate(415,82)">${vennSvg('inner',0,0)}</g>
 <text x="480" y="188" font-size="10.2" text-anchor="middle" fill="#222" font-family="ui-monospace,monospace">SELECT * FROM TableA A INNER JOIN TableB B ON A.key = B.key;</text>

 <g transform="translate(742,16)">${vennSvg('right',0,0)}</g>
 <text x="752" y="122" font-size="10.2" fill="#222" font-family="ui-monospace,monospace">SELECT * FROM TableA A</text>
 <text x="752" y="135" font-size="10.2" fill="#222" font-family="ui-monospace,monospace">RIGHT JOIN TableB B</text>
 <text x="752" y="148" font-size="10.2" fill="#222" font-family="ui-monospace,monospace">ON A.key = B.key;</text>

 <g transform="translate(88,176)">${vennSvg('leftOnly',0,0)}</g>
 <text x="98" y="282" font-size="10.2" fill="#222" font-family="ui-monospace,monospace">SELECT * FROM TableA A</text>
 <text x="98" y="295" font-size="10.2" fill="#222" font-family="ui-monospace,monospace">LEFT JOIN TableB B</text>
 <text x="98" y="308" font-size="10.2" fill="#222" font-family="ui-monospace,monospace">ON A.key = B.key</text>
 <text x="98" y="321" font-size="10.2" fill="#222" font-family="ui-monospace,monospace">WHERE B.key IS NULL;</text>

 <g transform="translate(742,176)">${vennSvg('rightOnly',0,0)}</g>
 <text x="752" y="282" font-size="10.2" fill="#222" font-family="ui-monospace,monospace">SELECT * FROM TableA A</text>
 <text x="752" y="295" font-size="10.2" fill="#222" font-family="ui-monospace,monospace">RIGHT JOIN TableB B</text>
 <text x="752" y="308" font-size="10.2" fill="#222" font-family="ui-monospace,monospace">ON A.key = B.key</text>
 <text x="752" y="321" font-size="10.2" fill="#222" font-family="ui-monospace,monospace">WHERE A.key IS NULL;</text>

 <g transform="translate(260,248)">${vennSvg('full',0,0)}</g>
 <text x="325" y="354" font-size="10" text-anchor="middle" fill="#222" font-family="ui-monospace,monospace">SELECT * FROM TableA A LEFT JOIN TableB B</text>
 <text x="325" y="367" font-size="10" text-anchor="middle" fill="#222" font-family="ui-monospace,monospace">UNION</text>
 <text x="325" y="380" font-size="10" text-anchor="middle" fill="#222" font-family="ui-monospace,monospace">SELECT * FROM TableA A RIGHT JOIN TableB B</text>

 <g transform="translate(570,248)">${vennSvg('fullOuter',0,0)}</g>
 <text x="635" y="354" font-size="10" text-anchor="middle" fill="#222" font-family="ui-monospace,monospace">SELECT * FROM TableA A LEFT JOIN TableB B</text>
 <text x="635" y="367" font-size="10" text-anchor="middle" fill="#222" font-family="ui-monospace,monospace">UNION</text>
 <text x="635" y="380" font-size="10" text-anchor="middle" fill="#222" font-family="ui-monospace,monospace">SELECT * FROM TableA A RIGHT JOIN TableB B</text>
 <text x="635" y="393" font-size="10" text-anchor="middle" fill="#222" font-family="ui-monospace,monospace">WHERE A.key IS NULL OR B.key IS NULL</text>
</svg>`
const CLEAN_SLIDES={
 '1:1':lec1('Логический уровень',[
  'Для реляционной модели: «Сущность Пользователь превращается в таблицу users с полями: id (число), email (текст), password_hash (текст)».',
  'Проектируется структура, но ещё без привязки к производительности и конкретной СУБД.'
 ]),
 '1:2':lec1('Физический уровень',[
  'На какие диски будут положены данные?',
  'Какие индексы создать для ускорения поиска?',
  'Как партиционировать данные?'
 ]),
 '2:1':lec2('Модели данных','Выбор',[
  'Это решение определяет, насколько система будет производительной, масштабируемой, гибкой и в конечном итоге — успешной.',
  'Неверный выбор модели данных подобен выбору неправильного фундамента для здания'
 ]),
 '2:2':lec2('Реляционная','Особенности',[
  'Организует данные в виде двухмерных таблиц.',
  'Используют структурированный язык запросов (SQL) для запросов.',
  'ACID - свойства'
 ]),
 '2:3':lec2('Реляционная','Преимущества',[
  'Благодаря механизму ключей, ограничений и транзакций обеспечивается целостность и непротиворечивость данных.',
  'Использование SQL как стандарта облегчает разработку и поддержку приложений, а также миграцию данных между системами.',
  'Процесс нормализации позволяет устранить избыточность данных и аномалии'
 ]),
 '2:4':lec2('Реляционная','Недостатки',[
  'Изменение структуры таблиц на работающей системе может быть сложной и дорогой операцией.',
  'Горизонтальное масштабирование реляционных баз данных зачастую сложнее реализовать по сравнению с некоторыми NoSQL решениями',
  'Сложные JOIN-запросы на огромных таблицах могут выполняться медленно.',
  'Неэффективна для хранения иерархических (древовидных) или графовых данных.'
 ]),
 '2:5':lec2('Реляционная','Применение',[
  'OLTP-системы',
  'Системы с высокими требованиями к целостности',
  'Данные четко структурированы'
 ]),
 '2:6':lec2('Реляционная','Реализации',[
  'Postgres',
  'MySQL',
  'SQLite',
  'MariaDB',
  'Microsoft SQL Server',
  'Oracle DB',
  'YDB (Распределенная СУБД)'
 ]),
 '2:7':lec2('Колоночная','Особенности',[
  'Вместо того чтобы хранить каждую запись целиком, данные организуются по столбцам.',
  'Относятся к семейству NoSQL'
 ]),
 '2:8':lec2('Колоночная','Преимущества',[
  'Высокая производительность аналитических запросов',
  'Эффективное сжатие данных',
  'Улучшенная производительность ввода-вывода',
  'При горизонтальном масштабировании почти линейное увеличение производительности'
 ]),
 '2:9':lec2('Колоночная','Недостатки',[
  'Операции, характерные для OLTP-систем, работают менее эффективно',
  'При частых изменениях данных могут возникать дополнительные сложности в синхронизации и обеспечении целостности данных между столбцами.'
 ]),
 '2:10':lec2('Колоночная','Реализации',[
  'Cassandra',
  'ScyllaDB',
  'Google BigQuery',
  'ClickHouse (колоночная реляционная СУБД)'
 ]),
 '2:11':lec2('Документоориентированная','Преимущества',[
  'Возможность изменения структуры документов без необходимости модифицировать общую схему базы данных',
  'Документы в формате JSON или BSON естественным образом отображаются на объекты в ЯП',
  'Простота горизонтальной масштабируемости'
 ]),
 '2:12':lec2('Документоориентированная','Недостатки',[
  'Ограничения целостности данных',
  'Сложность запросов',
  'Потенциальная избыточность'
 ]),
 '2:13':lec2('Документоориентированная','Применение',[
  'Хранения логов',
  'OLTP-системы',
  'Разработка MVP',
  'Данные неструктурированы',
  'Обработка больших объемов данных'
 ]),
 '2:14':lec2('Графовая','Особенности',[
  'Вместо традиционных таблиц, как в реляционных базах данных, здесь основными объектами являются: узлы, ребра, свойства',
  'Относятся к семейству NoSQL'
 ]),
 '2:15':lec2('Графовая','Преимущества',[
  'Запросы, направленные на поиск путей, обход графа или анализ связей, выполняются очень быстро.',
  'Нет жестко фиксированной схемы',
  'Легко добавлять новые типы связей и узлов без необходимости пересмотра всей структуры данных'
 ]),
 '2:16':lec2('Ключ-значение','Особенности',[
  'Данные организованы в виде пар «ключ–значение»',
  'Значение может быть произвольного типа'
 ]),
 '2:17':lec2('Ключ-значение','Преимущества',[
  'Операции получения, вставки и удаления данных осуществляются за (O(1))',
  'Быстрые и требуют мало ресурсов'
 ]),
 '2:18':lec2('Ключ-значение','Недостатки',[
  'Не подходят для сложных запросов, агрегаций или выборок по значениям внутри хранимых данных',
  'Не поддерживается сложное моделирование связей между данными'
 ]),
 '2:19':lec2('Ключ-значение','Применение',[
  'Кэширование данных',
  'Хранение сессионных данных',
  'Реализация очередей',
  'Хранение конфигурационных данных'
 ]),
 '2:20':lec2('Ключ-значение','Реализации',[
  'Redis',
  'Memcached',
  'Etcd',
  'Kafka (Брокер сообщений)'
 ]),
 '2:21':lec2('Временные ряды','Преимущества',[
  'Оптимизация на высокую скорость записи',
  'Позволяет легко делать агрегации и интерполяции',
  'Хранение больших объемов данных',
  'Быстрый доступ к данным за определённые временные интервалы'
 ]),
 '2:22':lec2('Временные ряды','Применение',[
  'Мониторинг и логирование',
  'Финансовые рынки',
  'Интернет вещей'
 ]),
 '2:23':lec2('Векторная','Особенности',[
  'Данные сохраняются в виде векторов вещественных чисел'
 ]),
 '2:24':lec2('Векторная','Преимущества',[
  'Позволяют быстро выполнять запросы поиска похожих векторов благодаря специальным индексам и алгоритмам (напр. Hierarchical Navigable Small World)'
 ]),
 '2:25':lec2('Векторная','Применение',[
  'Рекомендательные системы',
  'Поиск по смыслу',
  'Кластеризация'
 ]),
 '2:26':lec2('Векторная','Реализации',[
  'Pinecone',
  'Milvus'
 ]),
 '2:27':lec2('Хранилище данных','Особенности',[
  'предназначены для работы с файлами, такими как документы, изображения, видео, аудиофайлы.',
  'располагаются в каталогах и подкаталогах',
  'Хранит помимо файла - метаданные',
  'Доступ к файлам осуществляется по их именам и путям в файловой системе'
 ]),
 '2:28':lec2('Хранилище данных','Преимущества',[
  'Интеграция с операционными системами и стандартными программами для работы с файлами',
  'Позволяет выстраивать сложные модели доступа',
  'Позволяет разворачивать CDN (Content Delivery Network)'
 ]),
 '2:29':lec2('Хранилище данных','Недостатки',[
  'Поиск данных осуществляется по именам файлов и метаданным, а не по содержимому'
 ]),
 '2:30':lec2('Хранилище данных','Применение',[
  'Хранение слабоструктурированной информации (картинки, видео, документы, чертежи, аудио)'
 ]),
 '2:31':lec2('Хранилище данных','Реализации',[
  'Amazon S3',
  'MinIO'
 ]),
 '3:1':lec2('Реляционная модель','Атрибут',[
  'У каждого атрибута должно быть уникальное имя в пределах своей таблицы',
  'В каждом кортеже содержится значение атрибута, которое принадлежит домену атрибута.'
 ]),
 '3:2':lec2('Реляционная модель','Виды атрибутов',[
  'Простой',
  'Составной',
  'Однозначный',
  'Многозначный',
  'Производный'
 ]),
 '3:3':lec2('Реляционная модель','Типы данных',[
  'Целочисленные типы (smallint, int, bigint)',
  'С плавающей точкой (real, double)',
  'Строки (varchar, char, text)',
  'Дата и время (date, time, timestamp, interval)',
  'Логический (bool)',
  'Геометрические типы (point, path, line)',
  'json'
 ]),
 '3:4':lec2('Реляционная модель','Null',[
  'SELECT 1 = NULL вернет NULL',
  '1 &lt;&gt; NULL вернет NULL',
  'SELECT 1 IS NULL вернет 0',
  'NULL is NULL вернет 1'
 ]),
 '3:5':lec2('Реляционная модель','Числовые типы',[
  'Фиксированные(SMALLINT, INT, BIGINT)',
  'DECIMAL(M, D)',
  'Плавающая точка (REAL, DOUBLE)',
  'Денежный',
  'Автоинкрементные(SMALLSERIAL, SERIAL, BIGSERIAL)'
 ]),
 '3:6':lec2('DML','',[
  'SELECT - выборка данных',
  'INSERT - вставка новых данных',
  'UPDATE - обновление данных',
  'DELETE - удаление данных',
  'MERGE - слияние данных'
 ]),
 '3:7':lec2('DDL','',[
  'CREATE TABLE',
  'ALTER TABLE',
  'DROP',
  'TRUNCATE'
 ]),
 '3:8':{
  cls:'cs-lec2 cs-lec3-code',
  title:'SELECT',
  sub:'Кусочек документации PostgreSQL 16',
  body:`<pre class="cs-pre">[ WITH [ RECURSIVE ] <i>with_query</i> [, ...] ]
SELECT [ ALL | DISTINCT [ ON ( <i>expression</i> [, ...] ) ] ]
    [ * | <i>expression</i> [ [ AS ] <i>output_name</i> ] [, ...] ]
    [ FROM <i>from_item</i> [, ...] ]
    [ WHERE <i>condition</i> ]
    [ GROUP BY [ ALL | DISTINCT ] <i>grouping_element</i> [, ...] ]
    [ HAVING <i>condition</i> ]
    [ WINDOW <i>window_name</i> AS ( <i>window_definition</i> ) [, ...] ]
    [ { UNION | INTERSECT | EXCEPT } [ ALL | DISTINCT ] <i>select</i> ]
    [ ORDER BY <i>expression</i> [ ASC | DESC | USING <i>operator</i> ] [ NULLS { FIRST | LAST } ] [, ...] ]
    [ LIMIT { <i>count</i> | ALL } ]
    [ OFFSET <i>start</i> [ ROW | ROWS ] ]
    [ FETCH { FIRST | NEXT } [ <i>count</i> ] { ROW | ROWS } { ONLY | WITH TIES } ]
    [ FOR { UPDATE | NO KEY UPDATE | SHARE | KEY SHARE }
      [ OF <i>table_name</i> [, ...] ] [ NOWAIT | SKIP LOCKED ] [...] ]</pre>`
 },
 '3:9':{
  cls:'cs-lec2 cs-lec3-from',
  title:'FROM',
  sub:'Выбор таблицы',
  body:`<div class="cs-sql">SELECT *
FROM SCHEMA.TABLE</div>
<div class="cs-sql">SELECT {a1, a2}
FROM SCHEMA.TABLE</div>
<div class="cs-sql">SELECT * FROM (SELECT id, name FROM employees) AS emp_sub;</div>`
 },
 '3:10':{
  cls:'cs-lec2 cs-lec3-join',
  title:'JOIN',
  sub:'Объединение',
  body:LEC3_JOIN_SVG
 },
 '4:1':{
  cls:'cs-lec2 cs-l4-diag',
  title:'Реляционная алгебра',
  sub:'Выборка',
  body:`<ul><li>Выборка (унарная операция). Применяется к одному отношению и определяет результирующее отношение, которое содержит только те кортежи из исходного отношения, которые удовлетворяют заданному условию (предикату). σ<sub>предикат</sub>(R)</li></ul>
  <div class="cs-l4-row">
   <span class="cs-l4-math">σ<sub>Возраст≥34</sub>(Персоны)</span>
   <svg viewBox="0 0 280 120" class="cs-l4-svg" aria-label="Схема выборки">
    <rect x="4" y="4" width="272" height="112" fill="#ECECEC" stroke="#7A7A7A" stroke-width="3"/>
    <rect x="44" y="6" width="38" height="108" fill="#929CE2"/>
    <rect x="122" y="6" width="76" height="108" fill="#929CE2"/>
    <g stroke="#7A7A7A" stroke-width="1.5"><line x1="44" y1="6" x2="44" y2="114"/><line x1="82" y1="6" x2="82" y2="114"/><line x1="122" y1="6" x2="122" y2="114"/><line x1="198" y1="6" x2="198" y2="114"/></g>
    <g font-size="14" font-weight="600" text-anchor="middle" fill="#222">
     <text x="24" y="26">A1</text><text x="63" y="26" fill="#fff">A2</text><text x="102" y="26">A3</text>
     <text x="141" y="26" fill="#fff">A4</text><text x="179" y="26" fill="#fff">A5</text><text x="218" y="26">A6</text><text x="255" y="26">A7</text>
    </g>
   </svg>
   <span></span>
  </div>
  <div class="cs-l4-sql-center">SELECT * FROM "Персоны" WHERE "Возраст" &gt;= 34</div>`
 },
 '4:2':{
  cls:'cs-lec2 cs-l4-diag',
  title:'Реляционная алгебра',
  sub:'Проекция',
  body:`<ul><li>Проекция (унарная операция). Применяется к одному отношению и определяет новое отношение, содержащее вертикальное подмножество исходного отношения, создаваемое посредством извлечения значений указанных атрибутов и исключения из результата строк-дубликатов. Π<sub>a1,...,an</sub>(R)</li></ul>
  <div class="cs-l4-row">
   <span class="cs-l4-math">Π<sub>Возраст,Вес</sub>(Персоны)</span>
   <svg viewBox="0 0 180 140" class="cs-l4-svg cs-l4-sq" aria-label="Схема проекции">
    <defs><pattern id="l4h" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="10" stroke="#7A7A7A" stroke-width="2"/></pattern></defs>
    <rect x="18" y="6" width="144" height="128" fill="#F2F2F2" stroke="#7A7A7A" stroke-width="4"/>
    <rect x="44" y="8" width="28" height="124" fill="url(#l4h)" stroke="#7A7A7A" stroke-width="2"/>
    <rect x="108" y="8" width="28" height="124" fill="url(#l4h)" stroke="#7A7A7A" stroke-width="2"/>
   </svg>
   <span></span>
  </div>
  <div class="cs-l4-sql-center">SELECT "Возраст", "Вес" FROM "Персоны"</div>`
 },
 '4:3':{
  cls:'cs-lec2 cs-l4-diag cs-l4-compact',
  title:'Реляционная алгебра',
  sub:'Объединение',
  body:`<div class="cs-l4-top-sql">SELECT * FROM "Персоны" UNION SELECT * FROM "Персонажи"</div>
  <ul><li>Объединение. Объединение двух отношений R и S определяет новое отношение, которое включает все кортежи, содержащиеся только в R, все кортежи, содержащиеся только в S и кортежи, содержащиеся одновременно в R и в S с исключением дубликатов. R и S должны быть совместимы по объединению, то есть состоять из одинакового количества атрибутов и каждая пара соответствующих атрибутов должна иметь одинаковый домен. Для совместимости можно предварительно применить проекцию. Имена атрибутов могут не совпадать – главное, чтобы совпадали домены. R ∪ S</li></ul>
  <div class="cs-l4-row cs-l4-row-wide">
   <span class="cs-l4-math">Персоны∪Персонажи</span>
   <svg viewBox="0 0 140 130" class="cs-l4-svg cs-l4-sq" aria-label="Схема объединения">
    <defs><pattern id="l4u" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><line x1="0" y1="0" x2="0" y2="8" stroke="#7A7A7A" stroke-width="1.6"/></pattern></defs>
    <text x="70" y="14" font-size="11" font-weight="700" text-anchor="middle" fill="#444">Объединение</text>
    <rect x="26" y="22" width="62" height="58" fill="url(#l4u)" stroke="#7A7A7A" stroke-width="2.2"/>
    <rect x="44" y="54" width="62" height="62" fill="url(#l4u)" stroke="#7A7A7A" stroke-width="2.2"/>
   </svg>
   <svg viewBox="0 0 170 92" class="cs-l4-venn" aria-label="Диаграмма объединения">
    <circle cx="38" cy="30" r="24" fill="#9BCB58" stroke="#5E7342" stroke-width="1.5"/>
    <circle cx="38" cy="60" r="24" fill="#E39B9B" stroke="#8C5959" stroke-width="1.5" fill-opacity=".9"/>
    <text x="78" y="51" font-size="22" fill="#555" text-anchor="middle">→</text>
    <circle cx="122" cy="30" r="24" fill="#9BCB58"/>
    <circle cx="122" cy="60" r="24" fill="#9BCB58"/>
    <path d="M98.5,35 A24,24 0 1,1 145.5,35 A24,24 0 1,1 98.5,35" fill="none" stroke="#5E7342" stroke-width="1.2" opacity=".4"/>
   </svg>
  </div>`
 },
 '4:4':{
  cls:'cs-lec2 cs-l4-diag',
  title:'Реляционная алгебра',
  sub:'Пересечение',
  body:`<ul><li>Пересечение. Операция пересечения определяет отношение, которое содержит кортежи, присутствующие как в отношении R, так и в отношении S. Отношения R и S должны быть совместимы по объединению. R∩S</li></ul>
  <div class="cs-l4-row cs-l4-row-wide">
   <span class="cs-l4-math">Персоны∩Персонажи</span>
   <svg viewBox="0 0 160 155" class="cs-l4-svg cs-l4-sq" aria-label="Схема пересечения">
    <defs><pattern id="l4x" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0,0 L8,8 M8,0 L0,8" stroke="#7A7A7A" stroke-width="1.4"/></pattern></defs>
    <text x="80" y="16" font-size="13" font-weight="700" text-anchor="middle" fill="#444">Пересечение</text>
    <rect x="26" y="28" width="76" height="72" fill="#F6F6F6" stroke="#7A7A7A" stroke-width="3"/>
    <rect x="52" y="72" width="76" height="72" fill="#F6F6F6" stroke="#7A7A7A" stroke-width="3"/>
    <rect x="52" y="72" width="50" height="28" fill="url(#l4x)" stroke="#7A7A7A" stroke-width="2"/>
   </svg>
   <pre class="cs-l4-sql">SELECT * FROM "Персоны"
NATURAL JOIN "Персонажи"</pre>
  </div>`
 },
 '4:5':{
  cls:'cs-lec2 cs-l4-diag',
  title:'Реляционная алгебра',
  sub:'Разность',
  body:`<ul><li>Разность двух отношений R и S состоит из кортежей, которые имеются в отношении R, но отсутствуют в отношении S. Отношения R и S должны быть совместимы по объединению. R−S</li></ul>
  <div class="cs-l4-row cs-l4-row-wide">
   <div class="cs-l4-stack">
    <span class="cs-l4-math">Персоны\Персонажи</span>
    <svg viewBox="0 0 160 88" class="cs-l4-venn" aria-label="Диаграмма разности">
     <circle cx="34" cy="28" r="22" fill="#9BCB58" stroke="#5E7342" stroke-width="1.3"/>
     <circle cx="34" cy="56" r="22" fill="#E39B9B" stroke="#8C5959" stroke-width="1.3" fill-opacity=".9"/>
     <text x="72" y="48" font-size="20" fill="#555" text-anchor="middle">→</text>
     <defs><mask id="l4diffM"><rect width="160" height="88" fill="#fff"/><circle cx="116" cy="56" r="22" fill="#000"/></mask></defs>
     <circle cx="116" cy="28" r="22" fill="#9BCB58" stroke="#5E7342" stroke-width="1.3" mask="url(#l4diffM)"/>
    </svg>
   </div>
   <svg viewBox="0 0 150 150" class="cs-l4-svg cs-l4-sq" aria-label="Схема разности">
    <defs><pattern id="l4d" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><line x1="0" y1="0" x2="0" y2="8" stroke="#7A7A7A" stroke-width="1.6"/></pattern></defs>
    <text x="75" y="16" font-size="13" font-weight="700" text-anchor="middle" fill="#444">Разность</text>
    <rect x="24" y="28" width="76" height="72" fill="url(#l4d)" stroke="#7A7A7A" stroke-width="3"/>
    <rect x="48" y="70" width="76" height="70" fill="#F6F6F6" stroke="#7A7A7A" stroke-width="3"/>
   </svg>
   <pre class="cs-l4-sql">SELECT * FROM "Персоны"
NATURAL LEFT JOIN "Персонажи"
WHERE "Персонажи" IS NULL</pre>
  </div>`
 },
 '4:6':{
  cls:'cs-lec2 cs-l4-diag',
  title:'Реляционная алгебра',
  sub:'Произведение',
  body:`<ul><li>Декартово произведение. Операция декартова произведения определяет новое отношение, которое является результатом конкатенации (сцепления) каждого кортежа из отношения R с каждым кортежем из отношения S. R×S. В чистом виде применяется редко, но служит основой для построения соединений.</li></ul>
  <div class="cs-l4-row cs-l4-row-wide">
   <span class="cs-l4-math">Мультфильмы×Каналы</span>
   <svg viewBox="0 0 210 148" class="cs-l4-svg" aria-label="Декартово произведение">
    <text x="105" y="15" font-size="12" font-weight="700" text-anchor="middle" fill="#444">Декартово произведение</text>
    <path d="M36,42 L36,28 L104,28 L104,42 M70,28 L170,28 L170,42" fill="none" stroke="#7A7A7A" stroke-width="1.5"/>
    <rect x="20" y="42" width="32" height="58" fill="#F6F6F6" stroke="#7A7A7A" stroke-width="2"/>
    <text x="36" y="59" font-size="12" text-anchor="middle" fill="#222">a</text><text x="36" y="75" font-size="12" text-anchor="middle" fill="#222">b</text><text x="36" y="91" font-size="12" text-anchor="middle" fill="#222">c</text>
    <rect x="88" y="42" width="32" height="42" fill="#F6F6F6" stroke="#7A7A7A" stroke-width="2"/>
    <text x="104" y="60" font-size="12" text-anchor="middle" fill="#222">x</text><text x="104" y="76" font-size="12" text-anchor="middle" fill="#222">y</text>
    <rect x="148" y="42" width="44" height="98" fill="#F6F6F6" stroke="#7A7A7A" stroke-width="2"/>
    <g font-size="11.5" text-anchor="middle" fill="#222">
     <text x="170" y="57">a  x</text><text x="170" y="72">a  y</text><text x="170" y="87">b  x</text>
     <text x="170" y="102">b  y</text><text x="170" y="117">c  x</text><text x="170" y="132">c  y</text>
    </g>
   </svg>
   <pre class="cs-l4-sql">SELECT * FROM "Персоны", "Персонажи"</pre>
  </div>`
 },
 '4:7':{
  cls:'cs-lec2 cs-l4-diag',
  title:'Реляционная алгебра',
  sub:'Деление',
  body:`<ul><li>Определяет отношение, состоящее из множества кортежей отношения R, которые определены на атрибуте C, соответствующем комбинации всех кортежей отношения S, где C – множество атрибутов, имеющихся в отношении R, но отсутствующих в отношении S.</li></ul>
  <div class="cs-l4-div-grid">
   <div class="cs-l4-div-note">
    <b>Реляционное деление</b>
    <div class="cs-l4-div-lead">Рассмотрим следующую задачу.</div>
    <div class="cs-l4-div-quote">Определить производителей, которые выпускают модели всех типов (схема "Компьютерная фирма").</div>
    <p>Ключевым словом здесь является "всех", т.е. производитель в таблице Product должен иметь модели каждого типа, т.е. и PC, и Laptop, и Printer.</p>
    <p>Как раз для решения подобных задач в реляционную алгебру Коддом была введена специальная операция реляционного деления (DIVIDE BY).</p>
    <p>С помощью этой операции наша задача решается очень просто [1]:</p>
    <code>1.  Product[maker, type] DIVIDE BY Product[type]</code>
   </div>
   <svg viewBox="0 0 210 144" class="cs-l4-svg" aria-label="Схема деления">
    <rect x="10" y="8" width="26" height="106" fill="#F6F6F6" stroke="#7A7A7A" stroke-width="1.6"/>
    <rect x="36" y="8" width="26" height="106" fill="#F6F6F6" stroke="#7A7A7A" stroke-width="1.6"/>
    <g font-size="11.5" text-anchor="middle" fill="#222">
     <text x="23" y="25">А</text><text x="23" y="42">А</text><text x="23" y="59">А</text><text x="23" y="76">Б</text><text x="23" y="93">В</text><text x="23" y="108">В</text>
     <text x="49" y="25">Г</text><text x="49" y="42">Д</text><text x="49" y="59">Е</text><text x="49" y="76">Д</text><text x="49" y="93">Е</text><text x="49" y="108">Д</text>
    </g>
    <rect x="88" y="30" width="26" height="58" fill="#F6F6F6" stroke="#7A7A7A" stroke-width="1.6"/>
    <text x="101" y="54" font-size="11.5" text-anchor="middle" fill="#222">Г</text><text x="101" y="72" font-size="11.5" text-anchor="middle" fill="#222">Д</text>
    <path d="M49,114 L49,130 L101,130 L101,88" fill="none" stroke="#7A7A7A" stroke-width="1.4"/>
    <polygon points="124,53 146,53 146,45 162,59 146,73 146,65 124,65" fill="#9FA8C7" stroke="#5E688A" stroke-width="1"/>
    <rect x="170" y="43" width="26" height="32" fill="#F6F6F6" stroke="#7A7A7A" stroke-width="1.6"/>
    <text x="183" y="64" font-size="12" font-weight="700" text-anchor="middle" fill="#222">А</text>
   </svg>
   <div class="cs-l4-stack">
    <span class="cs-l4-math">Мультфильмы÷Каналы</span>
    <pre class="cs-l4-sql cs-l4-sql-sm">SELECT "Код_Мульта", "Название_Мульта"
FROM "Мультфильмы"
JOIN "Каналы" USING ("Название_Канала")
GROUP BY "Код_Мульта", "Название_Мульта"
HAVING COUNT(DISTINCT "Название_Канала") = (
  SELECT COUNT(DISTINCT "Название_Канала") FROM "Каналы"
)</pre>
   </div>
  </div>`
 },
 '4:8':{
  cls:'cs-lec2 cs-l4-diag cs-l4-compact',
  title:'Реляционная алгебра',
  sub:'Соединение',
  body:`<div class="cs-l4-join-head">
   <span class="cs-l4-math">Мультфильмы⋈Каналы</span>
   <svg viewBox="0 0 260 88" class="cs-l4-svg cs-l4-join-mini" aria-label="Схема соединения">
    <text x="130" y="13" font-size="11" font-weight="700" text-anchor="middle" fill="#444">Соединение</text>
    <path d="M40,26 L40,20 L124,20 L124,26 M82,20 L214,20 L214,26" fill="none" stroke="#7A7A7A" stroke-width="1.3"/>
    <rect x="16" y="26" width="48" height="52" fill="#F6F6F6" stroke="#7A7A7A" stroke-width="1.6"/>
    <rect x="100" y="26" width="48" height="52" fill="#F6F6F6" stroke="#7A7A7A" stroke-width="1.6"/>
    <rect x="184" y="26" width="60" height="52" fill="#F6F6F6" stroke="#7A7A7A" stroke-width="1.6"/>
    <g font-size="9.5" text-anchor="middle" fill="#222">
     <text x="40" y="42">a1  b1</text><text x="40" y="56">a2  b2</text><text x="40" y="70">a3  b3</text>
     <text x="124" y="42">b1  c1</text><text x="124" y="56">b2  c2</text><text x="124" y="70">b4  c3</text>
     <text x="214" y="42">a1  b1  c1</text><text x="214" y="56">a2  b2  c2</text>
    </g>
   </svg>
  </div>
  <ul>
   <li>Тета-соединение. Определяет отношение, которое содержит кортежи из декартова произведения отношений R и S, удовлетворяющие предикату F. Где предикат F имеет вид R.ai Θ S.bi, где вместо тета может быть указана одна из операций сравнения (&lt;, &lt;= и т.д.). R ⋈<sub>F</sub> S</li>
   <li>Если используются только сравнения по равенству, то такое соединение называется соединением по эквивалентности.</li>
   <li>Естественное соединение – соединение по эквивалентности двух отношений, выполненное по всем общим атрибутам, из результатов которого исключается по одному экземпляру каждого общего атрибута. R ⋈ S</li>
  </ul>
  <pre class="cs-l4-sql cs-l4-sql-br">SELECT *
FROM "Мультфильмы"
JOIN "Каналы" ON ("Название_Канала" = "Код_Канала")</pre>`
 },
 '4:9':lec2('Критика Дейта','Избыточность',[
  'Достаточно всего лишь пяти',
  'Пересечение, Соединение, Деление выводятся',
  'Соединение(A, B) = Проекция(Выборка(Декартово_Произведение(A, B), условие))'
 ]),
 '4:10':lec2('Критика Дейта','Недостаточность',[
  'Переименование атрибутов',
  'Вычисление новых атрибутов',
  'Агрегирующие функции (SUM, AVG)',
  'Присваивание результатов временным отношениям'
 ]),
 '4:11':lec2('Реляционное исчисление','Задача',[
  'Задача: Получить номера и города поставщиков, поставляющих деталь P2.',
  'S (Поставщики): П# (номер), Город_П (город), ...',
  'SP (Поставки): П# (номер поставщика), Д# (номер детали), ...'
 ]),
 '4:12':lec2('SELECT','Синтаксический порядок',[
  'SELECT DISTINCT',
  'FROM table1',
  'JOIN table2 ON table1.id = table2.id',
  'WHERE condition1',
  'GROUP BY column1',
  'HAVING aggregate_function(column2) &gt; value',
  'ORDER BY column1',
  'LIMIT 10'
 ]),
 '4:13':lec2('Выбор типа','TIMESTAMP',[
  'Повторяющиеся события в рамках одного часового пояса',
  'Даты из прошлого, где часовой пояс или неважен'
 ]),
 '5:1':{
  cls:'cs-lec2 cs-l5',
  title:'Нормализация',
  sub:'Аномалия добавления',
  body:'<ul><li>Невозможно добавить данные об одном объекте, не добавив данные о другом.</li></ul>'+
   '<div class="cs-l5-center">'+tbl(['Имя','Фамилия','Курс','Предмет','Оценка','Дата Экзамена'],[
    ['Илон','Маск','2','Базы данных','5','22.06.2023'],
    ['Илон','Маск','2','Программирование','4','22.06.2023'],
    ['Линус','Торвальд','2','Базы данных','4','25.06.2023'],
    ['Линус','Торвальд','2','Программирование','5','25.06.2023'],
    {_c:'row-green',cells:['?','?','?','Математика','?','30.06.2023']}
   ])+'</div>'
 },
 '5:2':{
  cls:'cs-lec2 cs-l5',
  title:'Нормализация',
  sub:'Аномалия удаления',
  body:'<ul><li>При удалении одних данных мы невольно теряем другие.</li></ul>'+
   '<div class="cs-l5-center">'+tbl(['Имя','Фамилия','Курс','Предмет','Оценка','Дата Экзамена'],[
    ['Илон','Маск','2','Базы данных','5','22.06.2023'],
    ['Илон','Маск','2','Программирование','4','22.06.2023'],
    ['Линус','Торвальд','2','Базы данных','4','25.06.2023'],
    ['Линус','Торвальд','2','Программирование','5','25.06.2023'],
    {_c:'row-red',cells:['Линус','Торвальд','2','Математика','5','30.06.2023']}
   ])+'</div>'
 },
 '5:3':{
  cls:'cs-lec2 cs-l5',
  title:'Нормализация',
  sub:'Аномалия обновления',
  body:'<ul><li>Чтобы изменить какое-то значение, нам приходится обновлять его в нескольких местах.</li></ul>'+
   '<div class="cs-l5-center">'+tbl(['Имя','Фамилия','Курс','Предмет','Оценка','Дата Экзамена'],[
    [{t:'Илона',c:'cell-blue'},'Маск','2','Базы данных','5','22.06.2023'],
    ['Илон','Маск','2','Программирование','4','22.06.2023'],
    ['Линус','Торвальд','2','Базы данных','4','25.06.2023'],
    ['Линус','Торвальд','2','Программирование','5','25.06.2023']
   ])+'</div>'
 },
 '5:4':lec2('Нормализация','Функциональная зависимость',[
  'Функциональная зависимость A -&gt; B означает, что каждому значению атрибута A соответствует ровно одно значение атрибута B. Говоря проще, зная A, мы однозначно определяем B.',
  'НомерПаспорта -&gt; ФИО (Зная номер паспорта, мы найдем только одного человека).',
  'НомерЗаказа -&gt; ДатаЗаказа, Сумма (Зная номер заказа, мы узнаем его дату и сумму).'
 ]),
 '5:5':{
  cls:'cs-lec2 cs-l5 cs-l5-tight',
  title:'Нормализация',
  sub:'Первая нормальная форма',
  body:'<ul><li>Переменная отношения находится в первой нормальной форме тогда и только тогда, когда в любом допустимом значении отношения каждый его кортеж содержит только одно значение каждого из атрибутов.</li></ul>'+
   '<div class="cs-l5-3">'+
    '<div><div class="cs-badge bad">Повторяющиеся группы</div>'+tbl(['ИСУ','Фамилия','Номер 1','Номер 2'],[
     ['1234','Маск','111-11-11',''],
     ['2452','Торвальд','222-22-22','444-44-44'],
     ['2132','Гейтс','','333-33-33']
    ],'xs')+'</div>'+
    '<div><div class="cs-badge bad">Неатомарные атрибуты</div>'+tbl(['ИСУ','Фамилия','Номер 1'],[
     ['1234','Маск','111-11-11'],
     ['2452','Торвальд','222-22-22,444-44-44'],
     ['2132','Гейтс','']
    ],'xs')+'</div>'+
    '<div><div class="cs-badge ok">1-ая нормальная форма</div>'+tbl(['ИСУ','Фамилия','Номер'],[
     ['1234','Маск','111-11-11'],
     ['2452','Торвальд','222-22-22'],
     ['2452','Торвальд','444-44-44'],
     ['2132','Гейтс','333-33-33']
    ],'xs')+'</div>'+
   '</div>'+
   '<div class="cs-l5-foot">Отношение находится в первой нормальной форме (1НФ) тогда и только тогда, когда<ul><li>в отношении нет повторяющихся групп (атрибутов с одинаковым смыслом)</li><li>все атрибуты атомарны</li><li>у отношения есть ключ</li></ul></div>'
 },
 '5:6':{
  cls:'cs-lec2 cs-l5 cs-l5-tight',
  title:'Нормализация',
  sub:'Вторая нормальная форма',
  body:'<ul><li>Переменная отношения находится во второй нормальной форме тогда и только тогда, когда она находится в первой нормальной форме и каждый неключевой атрибут неприводимо зависит от каждого её потенциального ключа.</li></ul>'+
   '<div class="cs-l5-2">'+
    '<div>'+tbl(['ИСУ','Имя','Фамилия','Курс','Предмет','Оценка'],[
     ['1234','Илон','Маск','2','Базы данных','4'],
     ['1234','Илон','Маск','2','Программирование','5'],
     ['2452','Линус','Торвальд','2','Базы данных','5'],
     ['2452','Линус','Торвальд','2','Программирование','5']
    ],'sm','Потенциальный ключ — {ИСУ, Предмет}')+'</div>'+
    '<div class="cs-l5-stack">'+
     tbl(['ИСУ','Имя','Фамилия','Курс'],[['1234','Илон','Маск','2'],['2452','Линус','Торвальд','2']],'sm')+
     tbl(['ИСУ','Предмет','Оценка'],[['1234','Базы данных','5'],['1234','Программирование','4'],['2452','Базы данных','5'],['2452','Программирование','5']],'sm')+
    '</div>'+
   '</div>'
 },
 '5:7':{
  cls:'cs-lec2 cs-l5 cs-l5-tight',
  title:'Нормализация',
  sub:'Третья нормальная форма',
  body:'<ul><li>Переменная отношения находится в третьей нормальной форме, когда она находится во второй нормальной форме, и отсутствуют транзитивные функциональные зависимости неключевых атрибутов от ключевых.</li></ul>'+
   '<div class="cs-l5-2">'+
    '<div>'+tbl(['Преподаватель','Кафедра','Номер'],[
     ['Иванов','ИС','111-11-11'],
     ['Петров','ИС','111-11-11'],
     ['Сидоров','ИКТ','222-22-22']
    ],'sm')+'</div>'+
    '<div class="cs-l5-stack">'+
     tbl(['Преподаватель','Кафедра'],[['Иванов','ИС'],['Петров','ИС'],['Сидоров','ИКТ']],'sm')+
     tbl(['Кафедра','Номер'],[['ИС','111-11-11'],['ИКТ','222-22-22']],'sm')+
    '</div>'+
   '</div>'
 },
 '5:8':{
  cls:'cs-lec2 cs-l5 cs-l5-tight',
  title:'Нормализация',
  sub:'Нормальная форма Бойса-Кодда',
  body:'<ul><li>Переменная отношения находится в НФБК, когда она находится в третьей нормальной форме и ключевые атрибуты составного ключа не зависят от неключевых атрибутов</li><li>Таблицы с простым первичным ключом, находящиеся в 3НФ, автоматически соответствуют НФБК</li></ul>'+
   '<div class="cs-l5-center">'+tbl(['Номер слота','Время начала','Время окончания','Лаба'],[
    ['1','09:30','10:30','1'],
    ['1','11:00','12:00','1'],
    ['1','14:00','15:30','1'],
    ['2','10:00','11:30','1']
   ],'sm','Потенциальные ключи: {Номер слота, Время начала}, {Номер слота, Время окончания}, {Лаба, Время начала}, {Лаба, Время окончания}')+'</div>'+
   '<div class="cs-l5-warn"><b>Проблема:</b> существует функциональная зависимость Тариф → Номер корта. Детерминант (Тариф) не является потенциальным ключом</div>'
 },
 '5:9':lec2('Нормализация','Высшие нормальные формы',[
  'Четвертая нормальная форма (4НФ): Борется с многозначными зависимостями. Это когда один атрибут определяет множество независимых значений других атрибутов.',
  'Пятая нормальная форма (5НФ): Борется с зависимостями соединения без потерь, когда отношение можно без искажений восстановить только из трех и более проекций.'
 ]),
 '5:10':lec2('Нормализация','Многозначные зависимости',[
  'X многозначно определяет Y тогда и только тогда, когда для каждого значения X существует набор значений Y, и этот набор не зависит от значений других атрибутов Z.',
  'Если мы зафиксируем значение X, то получим независимые друг от друга множества соответствующих значений Y и Z.',
  'Многозначная зависимость возникает, когда у одной сущности есть две или более независимых характеристики “многие-ко-многим”.'
 ]),
 '5:11':{
  cls:'cs-lec2 cs-l5 cs-l5-side',
  title:'Нормализация',
  sub:'Пример 4НФ',
  body:'<div class="cs-l5-top-tbl">'+tbl(['Преподаватель','Студент','Предмет'],[
   ['Иванов','Петров','Математика'],
   ['Иванов','Петров','Физика'],
   ['Иванов','Сидоров','Математика'],
   ['Иванов','Сидоров','Физика'],
   ['Петров','Иванов','История']
  ],'xs')+'</div>'+
  '<ul>'+
   '<li>Преподаватель Иванов ведет два предмета (Математика и Физика) и у него два студента (Петров и Сидоров). Чтобы отразить все возможные парные комбинации, нам пришлось создать 4 строки.</li>'+
   '<li>Аномалия Вставки: Чтобы добавить преподавателю Иванову третьего студента, нам нужно будет вставить две новых строки: одну для Математики, другую для Физики.</li>'+
   '<li>Удаление: Если студент Сидоров перестал изучать Физику у Иванова, мы должны удалить только одну строку? Но какую? Удаление одной строки нарушит целостность данных о том, что Иванов ведет и Физику, и что Сидоров у него учится.</li>'+
  '</ul>'
 },
 '5:12':lec2('Нормализация','Пятая нормальная форма',[
  'Отношение находится в 5НФ, если каждая нетривиальная зависимость соединения в нем следует из его потенциальных ключей.',
  'Отношение в 5НФ не может быть без потерь декомпозировано на несколько меньших отношений (на две, три и более), а потом корректно восстановлено. Любая такая попытка приведет либо к потере данных, либо к появлению “фантомных” данных.'
 ]),
 '5:13':{
  cls:'cs-lec2 cs-l5 cs-l5-side',
  title:'Нормализация',
  sub:'Пример 5НФ',
  body:'<div class="cs-l5-top-tbl">'+tbl(['Поставщик','Деталь','Проект'],[
   ['Smith','Болт','A'],
   ['Smith','Гайка','B'],
   ['Jones','Болт','A']
  ],'xs')+'</div>'+
  '<ul>'+
   '<li>Бизнес-правило: “Если поставщик S поставляет деталь P, и деталь P используется в проекте J, и поставщик S работает над проектом J, то поставщик S поставляет деталь P для проекта J”.</li>'+
   '<li>Это правило является циклическим ограничением. Оно означает, что наша таблица должна быть закрыта относительно этого правила. Если существуют три пары (S,P), (P,J) и (S,J), то должна существовать и тройка (S,P,J).</li>'+
   '<li>Аномалия: Если мы попробуем декомпозировать эту таблицу на любые две проекции (например, (Поставщик, Деталь) и (Деталь, Проект)), а потом обратно их соединить, мы получим фиктивные (ложные) строки, которых не было в исходном отношении.</li>'+
  '</ul>'
 },
 '5:14':{
  cls:'cs-lec2 cs-l5 cs-l5-tight',
  title:'Нормализация',
  sub:'Пример staff_property_inspection',
  body:'<ul><li>Отчет о осмотрах объектов недвижимости сотрудниками.</li><li>Проблема: Повторяющиеся группы данных, адрес объекта и имя сотрудника дублируются для каждого осмотра.</li></ul>'+
   '<div class="cs-l5-center">'+tbl(['property_no','property_address','inspection_date','inspection_time','comments','staff_no','staff_name','car_registration'],[
    ['PG4','6 Lawrence St...','18-Oct-00','10.00','Need to replace','SG37','Ann Beech','M231JGR'],
    ['PG4','6 Lawrence St...','22-Apr-01','09.00','In good order','SG14','David Ford','M533HDR'],
    ['PG4','6 Lawrence St...','1-Oct-01','12.00','Damp rot in bathroom','SG14','David Ford','N721HFR']
   ],'xs')+'</div>'
 },
 '5:15':{
  cls:'cs-lec2 cs-l5 cs-l5-tight',
  title:'Нормализация',
  sub:'1 НФ',
  body:'<ul><li>Устранены повторяющиеся группы. Первичный ключ: (property_no, inspection_date).</li><li>Атрибут property_address частично зависит только от property_no, что нарушает 2НФ.</li></ul>'+
   '<div class="cs-l5-center">'+tbl(['property_no','inspection_date','inspection_time','property_address','comments','staff_no','staff_name','car_registration'],[
    ['PG4','18-Oct-00','10.00','6 Lawrence St...','Need to replace','SG37','Ann Beech','M231JGR'],
    ['PG4','22-Apr-01','09.00','6 Lawrence St...','In good order','SG14','David Ford','M533HDR'],
    ['PG4','1-Oct-01','12.00','6 Lawrence St...','Damp rot in bathroom','SG14','David Ford','N721HFR']
   ],'xs','staff_property_inspection')+'</div>'
 },
 '5:16':{
  cls:'cs-lec2 cs-l5 cs-l5-tight',
  title:'Нормализация',
  sub:'2 НФ',
  body:'<ul><li>Устранена частичная зависимость. Неключевые атрибуты зависят от всего первичного ключа.</li><li>Атрибут staff_name транзитивно зависит от первичного ключа через staff_no, что нарушает 3НФ.</li></ul>'+
   '<div class="cs-l5-center">'+tbl(['property_no','inspection_date','inspection_time','comments','staff_no','staff_name','car_registration'],[
    ['PG4','18-Oct-00','10.00','Need to replace','SG37','Ann Beech','M231JGR'],
    ['PG4','22-Apr-01','09.00','In good order','SG14','David Ford','M533HDR'],
    ['PG4','1-Oct-01','12.00','Damp rot in bathroom','SG14','David Ford','N721HFR']
   ],'xs','property_inspection')+
   '<div class="cs-l5-subtbl">'+tbl(['property_no','property_address'],[['PG4','6 Lawrence St...'],['PG16','5 Novar Dr...']],'xs','property')+'</div></div>'
 },
 '5:17':{
  cls:'cs-lec2 cs-l5',
  title:'Нормализация',
  sub:'НФБК',
  body:'<div class="cs-l5-2 cs-l5-pair">'+
   '<div>'+tbl(['property_no','inspection_date','inspection_time','comments','staff_no'],[
    ['PG4','18-Oct-00','10.00','Need to','SG37'],
    ['PG4','22-Apr-01','09.00','In good','SG14'],
    ['PG4','1-Oct-01','12.00','Damp rot in','SG14']
   ],'xs','inspection')+'</div>'+
   '<div>'+tbl(['staff_no','inspection_date','car_registration'],[
    ['SG37','18-Oct-00','M231JGR'],
    ['SG14','22-Apr-01','M533HDR'],
    ['SG14','1-Oct-01','N721HFR']
   ],'xs','staff_car')+'</div>'+
  '</div>'
 },
 '5:18':{
  cls:'cs-lec2 cs-l5-del',
  title:'SQL',
  sub:'DELETE',
  body:`<pre class="cs-del-box">[ WITH [ RECURSIVE ] <i>with_query</i> [, ...] ]
DELETE FROM [ ONLY ] <i>table_name</i> [ * ] [ [ AS ] <i>alias</i> ]
    [ USING <i>from_item</i> [, ...] ]
    [ WHERE <i>condition</i> | WHERE CURRENT OF <i>cursor_name</i> ]
    [ RETURNING [ WITH ( { OLD | NEW } AS <i>output_alias</i> [, ...] ) ]
                { * | <i>output_expression</i> [ [ AS ] <i>output_name</i> ] } [, ...] ]</pre>`
 },
 '5:19':lec2('SQL','ON DELETE',[
  'RESTRICT',
  'NO ACTION',
  'SET NULL',
  'SET DEFAULT'
 ]),
 '6:1':lec2('Индекс','Определение',[
  'Объекты базы данных, предназначенные для ускорения поиска и выборки строк из таблицы, минимизируя количество данных, которые нужно просматривать.',
  'Также индексы служат для поддержания некоторых ограничений целостности'
 ]),
 '6:2':lec2('Индекс','Как работает?',[
  'Устанавливает соответствие между ключом (например, значением проиндексированного столбца) и строками таблицы, в которых этот ключ встречается. Строки идентифицируются с помощью TID (tuple id), который состоит из номера блока файла и позиции строки внутри блока.'
 ]),
 '6:3':lec2('Индекс','Увеличение затрат на запись',[
  'При любой операции над проиндексированными данными — будь то вставка, удаление или обновление строк таблицы, — индексы, созданные для этой таблицы, должны быть перестроены, причем в рамках той же транзакции.'
 ]),
 '6:4':lec2('Индекс','Типы',[
  'B-tree',
  'Hash',
  'GIN',
  'GiST',
  'BRIN'
 ]),
 '6:5':lec2('Индекс','Hash',[
  'Единственная операция, которую поддерживает хеш-индекс, — поиск по условию равенства.',
  'По мере увеличения количества индексируемых строк одна из корзин расщепляется на две.',
  'Элементы корзин упорядочены по хеш-кодам ключей, подходящие идентификаторы эффективно находятся двоичным поиском.',
  'До версии PostgreSQL 10 хеш-индексы не журналировались.'
 ]),
 '6:6':lec2('Индекс','Hash',[
  'Кластеризация таблицы по хеш-индексу не предусмотрена',
  'Поскольку хеш-функция не сохраняет отношение порядка, к хеш-индексу неприменимы свойства, касающиеся упорядоченности.',
  'Хеш-индекс не может участвовать в сканировании только индекса, поскольку не сохраняет ключ индексации и требует перепроверки по таблице.',
  'Хеш-индекс не работает с неопределенными значениями: операция «равно» не имеет смысла для NULL.',
  'Поиск значений из массива нереализован.'
 ]),
 '6:7':{cls:'cs-lec2 cs-l6-diag',title:'Индекс',sub:'B-tree',body:btreeSvg(false)},
 '6:8':lec2('Индекс','B-tree',[
  'Они сбалансированы, то есть все листья находятся на одной глубине. Поэтому поиск любого значения занимает одинаковое время.',
  'Они сильно ветвисты, то есть каждый узел содержит много элементов, часто сотни. За счет этого глубина B-деревьев получается небольшой даже для очень больших таблиц.',
  'Данные в индексе упорядочены по возрастанию как между узлами, так и внутри каждого узла. Узлы одного уровня связаны между собой двунаправленным списком.'
 ]),
 '6:9':lec2('Индекс','B-tree',[
  'Поиск по равенству',
  'Поиск по неравенству',
  'Поиск по диапазону',
  'Поиск по префиксу',
  'Оптимизация сортировки',
  'Уникальность'
 ]),
 '6:10':lec2('Индекс','B-tree',[
  'Дубликаты «схлопываются» в одну индексную запись, содержащую ключ и список табличных идентификаторов.',
  'Уникальные индексы могут содержать дубликаты ключей из-за многоверсионности, поскольку индекс хранит ссылки на все версии табличных строк.'
 ]),
 '6:11':{cls:'cs-lec2 cs-l6-diag',title:'Индекс',sub:'B-tree',body:btreeSvg(true)},
 '6:12':lec2('Индекс','GiST (Generalized Search Tree)',[
  'Не конкретный тип индекса, а фреймворк, который позволяет создавать пользовательские реализации для различных видов данных.'
 ]),
 '6:13':lec2('Индекс','R-дерево',[
  'Идея R-дерева состоит в том, что плоскость разбивается на прямоугольники, которые в сумме покрывают все индексируемые точки.',
  'Индексная запись хранит ограничивающий прямоугольник, а предикат можно сформулировать так: точка лежит внутри данного ограничивающего прямоугольника.'
 ]),
 '6:14':lec2('Индекс','R-дерево',[
  'Типичный запрос, ускоряемый индексом, получает все точки, входящие в заданную область.'
 ]),
 '6:15':{cls:'cs-lec2 cs-l6-diag',title:'Индекс',sub:'k-NN',body:knnSvg(false)},
 '6:16':{cls:'cs-lec2 cs-l6-diag',title:'Индекс',sub:'R-дерево',body:rtreeSearchSvg()},
 '6:17':{cls:'cs-lec2 cs-l6-diag',title:'Индекс',sub:'k-NN',body:knnSvg(true)},
 '6:18':lec2('Индекс','RD-дерево для полнотекстового поиска',[
  'выбрать из набора документов те, которые соответствуют поисковому запросу.',
  'Для целей поиска документ приводится к специальному типу tsvector, который содержит лексемы и их позиции в документе.'
 ]),
 '6:19':lec2('Индекс','Полнотекстовый поиск',[
  'Чтобы полнотекстовый поиск работал быстро, его нужно поддержать индексом. Поскольку индексируются не сами документы, а значения типа tsvector, есть два варианта: построить индекс по выражению, с приведением типа, или создать отдельный столбец типа tsvector и индексировать его.'
 ]),
 '6:20':lec2('Индекс','RD-дерево',[
  'R-дерево как таковое не годится для индексации документов, поскольку к ним неприменимо понятие ограничивающего прямоугольника. Используется модификация этого подхода — RD-дерево (Russian Doll, матрешка).',
  'Вместо ограничивающего прямоугольника это дерево использует ограничивающее множество, то есть множество, содержащее все элементы дочерних множеств.'
 ]),
 '6:21':lec2('Индекс','Сигнатурное дерево',[
  'В ней используется фильтр Блума. Каждую лексему можно представить своей сигнатурой: битовой строкой определенной длины, в которой все биты равны нулю (сброшены), кроме одного, который равен единице (установлен). Номер установленного бита определяется значением хеш-функции от лексемы.'
 ]),
 '6:22':{cls:'cs-lec2 cs-l6-diag',title:'Индекс',sub:'Сигнатурное дерево',body:sigTreeSvg()},
 '6:23':lec2('Индекс','GIN (Generalized Inverted Index)',[
  'Тип индексной структуры, который предназначен для работы с коллекциями данных и для быстрого поиска по составным структурам. Он особенно эффективен для ситуаций, когда одно поле содержит множество значений.'
 ]),
 '6:24':lec2('Индекс','Аналогия',[
  'предметный указатель в конце книги. В указателе собраны все важные термины, и для каждого приведен список страниц, на которых этот термин упоминается. Чтобы указателем было удобно пользоваться, он составляется по алфавиту, иначе в нем невозможно было бы быстро ориентироваться. Так и GIN полагается на то, что элементы составных значений можно упорядочить, и в качестве основной структуры использует b-tree'
 ]),
 '6:25':{cls:'cs-lec2 cs-l6-diag',title:'Индекс',sub:'GIN',body:ginSvg()},
 '7:1':lec2('Транзакции','ACID',[
  'Транзакция — это последовательность операций с базой данных, которая выполняется как единое целое. Транзакция либо завершается успешно (COMMIT), либо полностью отменяется (ROLLBACK), чтобы гарантировать целостность данных.'
 ]),
 '7:2':lec2('Транзакции','ACID',[
  'Atomicity — Атомарность',
  'Consistency — Согласованность',
  'Isolation — Изолированность',
  'Durability — Надёжность'
 ]),
 '7:3':lec2('Транзакции','ACID',[
  'Consistency (Согласованность) — После завершения транзакции база данных остается в согласованном состоянии, то есть не возникает нарушений ограничений целостности.'
 ]),
 '7:4':lec2('Транзакции','Ограничение целостности',[
  'NOT NULL — запрет NULL значений',
  'UNIQUE — уникальность значений',
  'PRIMARY KEY — первичный ключ (NOT NULL + UNIQUE)',
  'FOREIGN KEY — внешний ключ (связь между таблицами)',
  'CHECK — проверка условий',
  'EXCLUSION CONSTRAINTS — расширенные ограничения'
 ]),
 '7:5':lec2('Транзакции','ACID',[
  'Isolation (Изоляция) — Параллельные транзакции выполняются так, как если бы они были последовательными, предотвращая конфликты данных.'
 ]),
 '7:6':lec2('Транзакции','Изоляция транзакций',[
  'READ UNCOMMITTED — Позволяет читать даже незавершённые изменения других транзакций (не используется в PostgreSQL).',
  'READ COMMITTED (по умолчанию) — Транзакция видит только зафиксированные (COMMIT) изменения других транзакций.',
  'REPEATABLE READ — Транзакция видит данные в том виде, в каком они были на момент её начала, даже если другие транзакции вносят изменения.',
  'SERIALIZABLE — Максимальный уровень изоляции. Гарантирует, что параллельные транзакции выполняются так, как если бы они шли последовательно.'
 ]),
 '7:7':{
  cls:'cs-lec2 cs-l7-iso',
  title:'Транзакции',
  sub:'Изоляция транзакций',
  body:`<table class="cs-iso-tbl">
   <thead><tr><th>Isolation Level</th><th>Dirty Read</th><th>Nonrepeatable Read</th><th>Phantom Read</th><th>Serialization Anomaly</th></tr></thead>
   <tbody>
    <tr><td>Read uncommitted</td><td>Allowed, but not in PG</td><td>Possible</td><td>Possible</td><td>Possible</td></tr>
    <tr><td>Read committed</td><td>Not possible</td><td>Possible</td><td>Possible</td><td>Possible</td></tr>
    <tr><td>Repeatable read</td><td>Not possible</td><td>Not possible</td><td>Allowed, but not in PG</td><td>Possible</td></tr>
    <tr><td>Serializable</td><td>Not possible</td><td>Not possible</td><td>Not possible</td><td>Not possible</td></tr>
   </tbody>
  </table>`
 },
 '7:8':lec2('Транзакции','Никогда не увидим',[
  'Потерянное обновления - такая аномалия возникает, когда две транзакции читают одну и ту же строку таблицы, затем одна транзакция обновляет эту строку, а после этого вторая транзакция тоже обновляет ту же строку, не учитывая изменений, сделанных первой транзакцией.',
  'Грязное чтение - такая аномалия возникает, когда транзакция читает еще не зафиксированные изменения, сделанные другой транзакцией.'
 ]),
 '7:9':lec2('Транзакции','Изоляция транзакций',[
  'READ UNCOMMITTED — Позволяет читать даже незавершённые изменения других транзакций (не используется в PostgreSQL).',
  'READ COMMITTED (по умолчанию) — Транзакция видит только зафиксированные (COMMIT) изменения других транзакций.',
  'REPEATABLE READ — Транзакция видит данные в том виде, в каком они были на момент её начала, даже если другие транзакции вносят изменения.',
  'SERIALIZABLE — Максимальный уровень изоляции. Гарантирует, что параллельные транзакции выполняются так, как если бы они шли последовательно.'
 ]),
 '7:10':lec2('Транзакции','Фантомное чтение',[
  'Фантомное чтение возникает, когда транзакция два раза читает набор строк по одному и тому же условию, и в промежутке между чтениями вторая транзакция добавляет строки, удовлетворяющие этому условию (и фиксирует изменения). Тогда первая транзакция получит разные наборы строк.'
 ]),
 '7:11':lec2('Транзакции','Serializable',[
  'Уровень Serializable должен предотвращать вообще все аномалии. Это означает, что на таком уровне разработчику приложения не надо думать об одновременном выполнении. Если транзакции выполняют корректные последовательности операторов, работая в одиночку, данные будут согласованы и при одновременной работе этих транзакций.'
 ]),
 '7:12':{
  cls:'cs-lec2 cs-l5-tight',
  title:'Транзакции',
  sub:'Почему именно такие уровни в стандарте?',
  body:`<ul>
   <li>Разница между уровнями изоляции стандарта объясняется как раз количеством необходимых блокировок.</li>
   <li>Если транзакция блокирует изменяемые строки от изменения, но не от чтения, получаем уровень Read Uncommitted:</li>
   <li>Если транзакция блокирует изменяемые строки и от чтения, и от изменения, получаем уровень Read Committed</li>
   <li>Если транзакция блокирует и читаемые, и изменяемые строки и от чтения, и от изменения, получаем уровень Repeatable Read.</li>
   <li>Но с Serializable проблема: невозможно заблокировать строку, которой еще нет. Из-за этого остается возможность фантомного чтения. Поэтому для реализации уровня Serializable обычных блокировок не хватает — нужно блокировать не строки, а условия (предикаты). Такие блокировки и были названы предикатными.</li>
  </ul>`
 },
 '7:13':lec2('Write-Ahead Logging','',[
  'стратегия, при которой все изменения данных сначала записываются в журнал, и только потом применяются к основным файлам базы данных.'
 ]),
 '7:14':lec2('Структура WAL','',[
  'Header (24 байта)',
  'Page ID (8 байт)',
  'Old Data (Размер страницы)',
  'New Data (Размер страницы)',
  'Checksum (8 байт)'
 ]),
 '7:15':lec2('','',[
  'fsync = on',
  'synchronous_commit = on',
  'wal_buffers = 64MB'
 ]),
 '7:16':lec2('synchronous_commit','',[
  'On',
  'Off',
  'Local',
  'Remote_write',
  'Remote_apply'
 ]),
 '7:17':lec2('Checkpoint','',[
  'это процесс, при котором все измененные данные из буферного кэша сбрасываются на диск, создавая согласованное состояние базы данных.'
 ]),
 '7:18':{
  cls:'cs-lec2 cs-l7-board',
  title:'MVCC (пример с доски)',
  sub:'xmin / xmax и txid',
  body:`<div class="cs-l7-board-grid">
   ${tbl(['xmin','xmax','name'],[
    ['60','null','Vasya'],
    ['100','106','Ivan'],
    ['102','104','Mark'],
    ['106','null','Ivanyshka']
   ],'')}
   <div class="cs-l7-tx">
    <div class="cs-l7-txid">txid</div>
    <div><b>95</b> Select</div>
    <div><b>100</b> Insert</div>
    <div><b>101</b> Select</div>
    <div><b>102</b> Insert</div>
    <div><b>103</b> Select</div>
    <div><b>104</b> Delete</div>
    <div><b>105</b> Select</div>
    <div><b>106</b> UPDATE</div>
    <div><b>107</b> SELECT</div>
   </div>
  </div>`
 },
 '8:1':lec2('Хеш-таблица','',[
  'Данные хранятся в файле, который можно только дополнять (append-only log).',
  'В оперативной памяти хранится хеш-таблица (словарь).',
  'Ключ → Смещение (offset) в файле данных.'
 ]),
 '8:2':lec2('Хеш-таблица','',[
  'Запись: Добавляем пару "ключ-значение" в конец файла и обновляем хеш-таблицу.',
  'Чтение: По ключу находим смещение в хеш-таблице, переходим по нему в файле и читаем значение.'
 ]),
 '8:3':lec2('Хеш-таблица','Сегменты',[
  'Разбить журнал на сегменты фиксированного размера.',
  'При заполнении сегмента — закрыть его и начать новый.',
  'Запустить фоновый процесс уплотнения (compaction) и слияния (merging) сегментов.'
 ]),
 '8:4':lec2('Хеш-таблица','Слияние',[
  'Объединение нескольких небольших сегментов в один новый.',
  'Позволяет уменьшить общее количество сегментов.'
 ]),
 '8:5':lec2('Хеш-таблица','Алгоритм чтения:',[
  'Поиск начинается в хеш-таблице самого свежего сегмента.',
  'Если ключ не найден — проверяется следующий по старшинству сегмент.',
  'И так далее, пока ключ не будет найден или не будут проверены все сегменты.'
 ]),
 '8:6':{
  cls:'cs-lec2 cs-l6-diag',
  title:'Хеш-таблица',
  sub:'',
  body:`<svg viewBox="0 0 680 280" class="cs-l6-svg" aria-label="Слияние сегментов">
   <defs><marker id="m8" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L7,4 L0,7" fill="none" stroke="#222" stroke-width="1.3"/></marker></defs>
   <text x="64" y="28" font-size="13" fill="#222">Сегмент 1 файла данных</text>
   <rect x="64" y="36" width="540" height="58" fill="#fff" stroke="#444" stroke-width="1.4"/>
   ${['mew: 1078','purr: 2103','purr: 2104','mew: 1079','mew: 1080','mew: 1081'].map((t,i)=>`<rect x="${72+i*88}" y="44" width="84" height="19" fill="#F8F8F8" stroke="#888" stroke-width="0.9"/><text x="${114+i*88}" y="57" font-size="10.5" text-anchor="middle">${t}</text>`).join('')}
   ${['purr: 2105','purr: 2106','purr: 2107','yawn: 511','purr: 2108','mew: 1082'].map((t,i)=>`<rect x="${72+i*88}" y="68" width="84" height="19" fill="#F8F8F8" stroke="#888" stroke-width="0.9"/><text x="${114+i*88}" y="81" font-size="10.5" text-anchor="middle">${t}</text>`).join('')}
   <text x="64" y="114" font-size="13" fill="#222">Сегмент 2 файла данных</text>
   <rect x="64" y="122" width="540" height="58" fill="#fff" stroke="#444" stroke-width="1.4"/>
   ${['purr: 2109','purr: 2110','mew: 1083','scratch: 252','mew: 1084','mew: 1085'].map((t,i)=>`<rect x="${72+i*88}" y="130" width="84" height="19" fill="#F8F8F8" stroke="#888" stroke-width="0.9"/><text x="${114+i*88}" y="143" font-size="10.5" text-anchor="middle">${t}</text>`).join('')}
   ${['purr: 2111','mew: 1086','purr: 2112','purr: 2113','mew: 1087','purr: 2114'].map((t,i)=>`<rect x="${72+i*88}" y="154" width="84" height="19" fill="#F8F8F8" stroke="#888" stroke-width="0.9"/><text x="${114+i*88}" y="167" font-size="10.5" text-anchor="middle">${t}</text>`).join('')}
   <path d="M64,65 L40,65 L40,188 M64,151 L40,151" fill="none" stroke="#333" stroke-width="1.3"/>
   <circle cx="40" cy="198" r="13" fill="#fff" stroke="#333" stroke-width="1.3"/>
   <text x="40" y="203" font-size="16" text-anchor="middle">+</text>
   <text x="64" y="203" font-size="12.5" fill="#222">Процесс уплотнения и слияния</text>
   <path d="M40,211 L40,248 L62,248" fill="none" stroke="#333" stroke-width="1.3" marker-end="url(#m8)"/>
   <text x="64" y="226" font-size="13" fill="#222">Объединенные сегменты 1 и 2</text>
   <rect x="64" y="234" width="386" height="32" fill="#fff" stroke="#444" stroke-width="1.4"/>
   ${['yawn: 511','scratch: 252','mew: 1087','purr: 2114'].map((t,i)=>`<rect x="${72+i*94}" y="241" width="88" height="19" fill="#F8F8F8" stroke="#888" stroke-width="0.9"/><text x="${116+i*94}" y="254" font-size="10.5" text-anchor="middle">${t}</text>`).join('')}
  </svg>`
 },
 '8:7':lec2('Хеш-таблица','Ограничение',[
  'Ключи должны помещаться в ОЗУ. Хеш-таблица на диске медленная из-за случайных чтений, дорогого расширения и сложности разрешения коллизий.',
  'Неэффективные запросы по диапазону. Невозможно быстро найти все ключи от 00000 до 99999. Необходимо обращаться к хеш-таблице для каждого ключа в диапазоне отдельно.'
 ]),
 '8:8':lec2('SS-table','Особенности',[
  'Данные отсортированы по ключу',
  'Каждый ключ встречается только один раз (обеспечивается уплотнением)',
  'Порядок записи значений не важен - приоритет у более новых значений'
 ]),
 '8:9':lec2('Слияние','',[
  'Алгоритм, аналогичный сортировке слиянием',
  'Работает даже когда данные не помещаются в оперативной памяти',
  'При конфликте ключей берется значение из самого нового сегмента'
 ]),
 '8:10':lec2('Разряженный индекс','',[
  'Не нужно хранить все ключи - только некоторые ориентиры',
  'Пример: известны смещения для "handbag" и "handsome" → "handiwork" между ними',
  'Можно быстро просканировать небольшой диапазон'
 ]),
 '8:11':lec2('MemTable','',[
  'Сбалансированное дерево в оперативной памяти (красно-черное, AVL)',
  'Данные сохраняются отсортированными по ключу',
  'Быстрая вставка в любом порядке'
 ]),
 '8:12':lec2('Надежность','',[
  'Все операции немедленно записываются в журнал',
  'Журнал неупорядочен - используется только для восстановления',
  'После записи MemTable в SS-таблицу журнал удаляется'
 ]),
 '8:13':lec2('Алгоритм работы','',[
  'Запись: Добавляется в MemTable и параллельно пишется в журнал для надежности',
  'Чтение: Поиск в MemTable → последнем сегменте → предыдущем и т.д.',
  'Фоновые процессы: При превышении лимита MemTable записывается в SS-таблицу, Регулярное слияние и уплотнение сегментов'
 ]),
 '8:14':lec2('LSM-дерево','Фильтр Блума',[
  'Эффективная проверка отсутствия ключа',
  'Избегание ненужных чтений с диска',
  '"Возможно есть" / "Точно нет"'
 ]),
 '8:15':lec2('Алгоритм работы','',[
  'Запись: Добавляется в MemTable и параллельно пишется в журнал для надежности',
  'Чтение: Поиск в MemTable → последнем сегменте → предыдущем и т.д.',
  'Фоновые процессы: При превышении лимита MemTable записывается в SS-таблицу, Регулярное слияние и уплотнение сегментов'
 ]),
 '8:16':lec2('Уплотнение','',[
  'Size-tiered: Объединение маленьких SS-таблиц в большие',
  'Leveled: Разбиение по уровням с постепенным перемещением',
  'Разные компромиссы между скоростью и использованием диска'
 ]),
 '8:17':lec2('B-Деревья','Опасность операций с множеством страниц',[
  'Разбиение страницы при переполнении',
  'Запись двух новых страниц',
  'Обновление родительской страницы'
 ]),
 '8:18':lec2('Write-Ahead Log','',[
  'Файл только для добавления (append-only)',
  'Быстрая последовательная запись',
  'Используется для восстановления после сбоев'
 ]),
 '8:19':lec2('Защелки (latches)','',[
  'Облегченные версии блокировок',
  'Защита структур данных при одновременном доступе',
  'Высокая производительность'
 ]),
 '8:20':lec2('Улучшение: Копирование при записи','',[
  'Принцип: Измененные страницы записываются в новое место',
  'Отказ от WAL',
  'Упрощение управления конкурентным доступом',
  'Поддержка изоляции снимков состояния'
 ]),
 '8:21':lec2('','',[
  'LSM-деревья: Обычно быстрее при записи',
  'B-деревья: Обычно быстрее при чтении'
 ]),
 '8:22':lec2('Модель доступа','Дискреционная модель доступа',[
  'Модель управления доступом, при которой владельцы объектов (например, таблиц, схем, представлений) в базе данных самостоятельно определяют, кто и какие действия может выполнять с этими объектами.'
 ]),
 '9:1':{
  cls:'cs-lec2 cs-l5-side',
  title:'Этапы выполнения запроса',
  sub:'Лексический разбор',
  body:'<ul><li>На этом этапе сервер принимает SQL-текст запроса и анализирует его на наличие синтаксических ошибок. Результатом является дерево разбора (parse tree), представляющее структуру запроса.</li></ul><div class="cs-l9-pt">'+parseTreeSvg+'</div>'
 },
 '9:2':lec2('Этапы выполнения запроса','Семантический разбор',[
  'Заменяет представления на их определения или обрабатывает правила, определённые для таблиц.',
  'Проверка прав у пользователя к этим объектам.',
  'Вся необходимая для семантического анализа информация хранится в системном каталоге.',
  'Семантический анализатор получает от синтаксического анализатора дерево разбора и перестраивает его, дополняя ссылками на конкретные объекты базы данных, указанием типов данных и другой информацией.'
 ]),
 '9:3':lec2('Этапы выполнения запроса','Планирование',[
  'Любой запрос можно выполнить разными способами.',
  'План выполнения также представляется в виде дерева, но его узлы содержат не логические, а физические операции над данными.',
  'Текстовое представление плана выводит команда EXPLAIN'
 ]),
 '9:4':lec2('Этапы выполнения запроса','Планирование',[
  'Планировщик (planner) принимает переписанное дерево запроса и генерирует один или несколько вариантов выполнения запроса.',
  'Оптимизатор оценивает стоимость каждого варианта плана, используя статистические данные о таблицах, и выбирает наиболее выгодный план.'
 ]),
 '9:5':lec2('Этапы выполнения запроса','Планы',[
  'Количество возможных планов экспоненциально зависит от количества соединяемых таблиц.',
  'Для сокращения пространства перебора традиционно используется алгоритм динамического программирования в сочетании с некоторыми эвристиками.',
  'Точное решение задачи оптимизации не гарантирует, что найденный план действительно будет лучшим.'
 ]),
 '9:6':{
  cls:'cs-lec2 cs-l9-plans',
  title:'Этапы выполнения запроса',
  sub:'Общие и частные планы',
  body:`<div class="cs-l9-2col">
   <pre class="cs-l4-sql cs-l9-exp">=&gt; EXECUTE plane('763');
=&gt; EXECUTE plane('773');
=&gt; EXPLAIN EXECUTE plane('319');
                   QUERY PLAN
-------------------------------------------------------
 Seq Scan on aircrafts_data ml  (cost=0.00..1.39 rows=1 width=52)
   Filter: ((aircraft_code)::text = <mark>'319'</mark>::text)
(2 rows)</pre>
   <pre class="cs-l4-sql cs-l9-exp">=&gt; EXECUTE plane('320');
=&gt; EXPLAIN EXECUTE plane('321');
                   QUERY PLAN
-------------------------------------------------------
 Seq Scan on aircrafts_data ml  (cost=0.00..1.39 rows=1 width=52)
   Filter: ((aircraft_code)::text = <mark>$1</mark>)
(2 rows)</pre>
  </div>`
 },
 '9:7':lec2('Выбор лучшего плана','Общие и частные планы',[
  'При выполнении подготовленных запросов план выполнения может быть сохранён и повторно использован.',
  'Общий план, который строится один раз без учёта конкретных значений параметров, предоставленных во время исполнения.',
  'Частный План, который создаётся при каждом выполнении подготовленного запроса и учитывает конкретные значения параметров.'
 ]),
 '9:8':lec2('Выбор лучшего плана','Общие и частные планы',[
  'При первом выполнении подготовленного запроса PostgreSQL планирует его с учётом переданных параметров частный план. Однако, если запрос будет выполнен многократно, система переходит к общему плану.',
  'Если общее выполнение оказывается более выгодным по суммарным затратам, то PostgreSQL будет использовать общий план для последующих вызовов.'
 ]),
 '9:9':lec2('Этапы выполнения запроса','Выполнение',[
  'После выбора оптимального плана исполнитель запускает последовательность операций, предусмотренных планом. Он последовательно проходит по узлам плана.',
  'При выполнении запросов осуществляется доступ к данным через буферный менеджер, который минимизирует количество операций ввода-вывода на диск.',
  'Если запрос рассчитан на параллельное выполнение, результат собирается из нескольких рабочих процессов и объединяется в итоговый набор данных.'
 ]),
 '9:10':lec2('Статистика','Определение',[
  'это набор данных, который собирается системой для оценки распределения значений в таблицах и столбцах, что затем используется планировщиком запросов для выбора наиболее эффективного плана выполнения.'
 ]),
 '9:11':lec2('Статистика','Хранение',[
  'PostgreSQL хранит собранную статистику в системной таблице pg_statistic',
  'Прямой доступ к pg_statistic обычно не требуется, и для просмотра статистики чаще используют представление pg_stats',
  'Это публичное представление, которое предоставляет информацию из pg_statistic в удобном для чтения виде, без избыточных деталей, доступных только суперпользователям.',
  'Базовая статистика уровня отношения хранится в таблице pg_class'
 ]),
 '9:12':lec2('Статистика','Данные',[
  'reltuples: число кортежей в отношении.',
  'n_distinct: оценка количества уникальных значений.',
  'most_common_vals и most_common_freqs: список наиболее часто встречающихся значений и их частоты.',
  'histogram_bounds: границы гистограммы распределения значений, которые используются для оценки селективности диапазонных запросов.',
  'correlation: оценка корреляции между порядком значений в столбце и порядком их хранения.',
  'null_frac: Доля неопределенных значений'
 ]),
 '9:13':lec2('Статистика','Сбор статистики',[
  'Статистика собирается при анализе, ручном или автоматическом. Однако ввиду особой важности базовая статистика рассчитывается также при выполнении некоторых операций (VACUUM FULL и CLUSTER, CREATE INDEX и REINDEX) и уточняется при очистке.',
  'Для анализа случайно выбираются 300 × default_statistics_target строк. Поскольку размер выборки, достаточной для построения статистики заданной точности, слабо зависит от объема анализируемых данных, размер таблицы не учитывается.'
 ]),
 '9:14':{
  cls:'cs-lec2 cs-l9-split',
  title:'Статистика',
  sub:'pg_stats',
  body:'<div class="cs-l9-2col-hist"><ul><li>Для уточнения оценки при неравномерном распределении собирается статистика по наиболее часто встречающимся значениям и частоте их появления. Представление pg_stats показывает два этих массива в столбцах most_common_vals и most_common_freqs.</li><li>Список частых значений используется и для оценки селективности условий с неравенствами. Например, для условия вида «столбец &lt; значение» надо найти в most_common_vals все значения, меньшие искомого, и просуммировать частоты из most_common_freqs.</li></ul>'+histSvg+'</div>'
 },
 '9:15':{
  cls:'cs-lec2 cs-l5-tight',
  title:'Статистика',
  sub:'pg_stats',
  body:'<ul><li>Когда число различных значений слишком велико, чтобы записать их в массив, на помощь приходит гистограмма. Гистограмма состоит из нескольких корзин, в которых хранится диапазон. Количество корзин ограничено все тем же параметром default_statistics_target.</li><li>Ширина корзин выбирается так, чтобы в каждую попало примерно одинаковое количество значений</li></ul><div class="cs-l9-bot-fit">'+histSvg+'</div>'
 },
 '9:16':lec2('Статистика','pg_stats',[
  'Поле correlation представления pg_stats показывает корреляцию между физическим расположением данных и логическим порядком в смысле операций сравнения. Если значения хранятся строго по возрастанию, корреляция будет близка к единице; если по убыванию — к минус единице. Чем более хаотично расположены данные на диске, тем ближе значение к нулю.',
  'Корреляция используется для оценки стоимости индексного сканирования.'
 ]),
 '9:17':{
  cls:'cs-lec2 cs-l5-tight cs-l9-seq',
  title:'Табличные методы доступа',
  sub:'Последовательное сканирование',
  body:`<div class="cs-l9-pages-wrap">${seqPagesSvg}</div><ul>
   <li>полностью читается файл основного слоя таблицы. На каждой прочитанной странице проверяется видимость каждой версии строки</li>
   <li>Чтение происходит через буферный кеш; чтобы большие таблицы не вытесняли полезные данные. При этом другие процессы, одновременно сканирующие ту же таблицу, присоединяются к кольцу и тем самым экономят операции дисковых чтений. Поэтому в общем случае сканирование может стартовать не с начала файла.</li>
   <li>Последовательное сканирование — самый эффективный способ прочитать всю таблицу или значительную ее часть. Иными словами, последовательное сканирование хорошо работает при низкой селективности.</li>
  </ul>`
 },
 '9:18':{
  cls:'cs-lec2 cs-l5-tight',
  title:'Табличные методы доступа',
  sub:'Последовательное сканирование',
  body:`<ul>
   <li>В оценке стоимости оптимизатор учитывает две составляющие: дисковый ввод-вывод и ресурсы процессора</li>
   <li>Стоимость ввода-вывода рассчитывается как произведение числа страниц в таблице на стоимость чтения одной страницы, при условии что страницы читаются последовательно.</li>
   <li>Соотношение по умолчанию подходит для HDD-дисков; для накопителей SSD имеет смысл существенно уменьшить значение параметра random_page_cost (значение seq_page_cost, как правило, не трогают, оставляя единицу в качестве опорного значения).</li>
   <li>Оценка ресурсов процессора учитывает стоимость обработки каждой версии строки (которая определяется для планировщика значением параметра cpu_tuple_cost):</li>
   <li>Если на сканируемую таблицу наложены условия, они отображаются в плане запроса под узлом Seq Scan в секции Filter. Оценка числа строк будет учитывать селективность этих условий, а оценка стоимости — затраты на их вычисления.</li>
  </ul>`
 },
 '9:19':{
  cls:'cs-lec2 cs-l5',
  title:'Табличные методы доступа',
  sub:'Parallel Seq Scan — «параллельное последовательное сканирование».',
  body:`<ul><li>чтение выполняется несколькими параллельно работающими процессами. Процессы синхронизируются между собой с помощью специально отведенного участка общей памяти, чтобы не прочитать одну и ту же страницу дважды.</li></ul>
  <svg viewBox="0 0 540 160" class="cs-l9-bot-diag" aria-label="Parallel Seq Scan">
   <defs><pattern id="ps9" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><line x1="0" y1="0" x2="0" y2="6" stroke="#999" stroke-width="1"/></pattern></defs>
   <rect x="40" y="10" width="128" height="120" fill="url(#ps9)" stroke="#444" stroke-width="1.2"/>
   <rect x="58" y="82" width="92" height="34" rx="8" fill="#fff" stroke="#444" stroke-width="1.1"/><text x="104" y="96" font-size="9.5" text-anchor="middle">параллельная</text><text x="104" y="108" font-size="9.5" text-anchor="middle">часть плана</text>
   <text x="104" y="148" font-size="10" text-anchor="middle">рабочий процесс</text>
   <rect x="206" y="10" width="128" height="120" fill="none" stroke="#444" stroke-width="1.2"/>
   <rect x="224" y="18" width="92" height="30" rx="8" fill="#F3F4F6" stroke="#444" stroke-width="1.1"/><text x="270" y="31" font-size="9" text-anchor="middle">последовательная</text><text x="270" y="42" font-size="9" text-anchor="middle">часть плана</text>
   <rect x="234" y="56" width="72" height="20" rx="6" fill="#fff" stroke="#444" stroke-width="1.1"/><text x="270" y="69" font-size="10" text-anchor="middle" font-weight="700">Gather</text>
   <rect x="224" y="84" width="92" height="34" rx="8" fill="#fff" stroke="#444" stroke-width="1.1" stroke-dasharray="3,2"/><text x="270" y="98" font-size="9.5" text-anchor="middle">параллельная</text><text x="270" y="110" font-size="9.5" text-anchor="middle">часть плана</text>
   <text x="270" y="148" font-size="10" text-anchor="middle">ведущий процесс</text>
   <rect x="372" y="10" width="128" height="120" fill="url(#ps9)" stroke="#444" stroke-width="1.2"/>
   <rect x="390" y="82" width="92" height="34" rx="8" fill="#fff" stroke="#444" stroke-width="1.1"/><text x="436" y="96" font-size="9.5" text-anchor="middle">параллельная</text><text x="436" y="108" font-size="9.5" text-anchor="middle">часть плана</text>
   <text x="436" y="148" font-size="10" text-anchor="middle">рабочий процесс</text>
   <path d="M150,96 C190,96 200,66 234,66" fill="none" stroke="#333" stroke-width="1.2"/>
   <path d="M390,96 C350,96 340,66 306,66" fill="none" stroke="#333" stroke-width="1.2"/>
   <line x1="270" y1="84" x2="270" y2="76" stroke="#333" stroke-width="1.2"/>
   <line x1="270" y1="56" x2="270" y2="48" stroke="#333" stroke-width="1.2"/>
  </svg>`
 },
 '9:20':lec2('Gather','',[
  'собирает результаты от параллельных рабочих процессов.',
  'Gather Merge: В этом случае параллельные рабочие процессы выполняют сортировку локально, а Gather Merge объединяет отсортированные потоки, гарантируя, что итоговый результат также будет отсортирован без выполнения дополнительной сортировки на этапе объединения.'
 ]),
 '9:21':lec2('Табличные методы доступа','Сканирование только индекса',[
  'Операция представляется в плане запроса узлом Index Only Scan',
  'На оценку сканирования только индекса влияет доля табличных страниц, отмеченных в карте видимости.'
 ]),
 '9:22':lec2('Табличные методы доступа','Сканирование по битовой карте',[
  'Ограничение индексного сканирования связано с тем, что при уменьшении корреляции увеличивается количество обращений к страницам, а характер чтения меняется с последовательного на случайный.'
 ]),
 '9:23':lec2('Bitmap Index Scan','',[
  'PostgreSQL использует обычные индексы для получения списка идентификаторов строк (TIDs), удовлетворяющих условию запроса. Вместо того, чтобы сразу возвращать строки, создает битовую карту.',
  'Когда запрос использует несколько условий, можно создать битовые карты для каждого условия, а затем объединить их.'
 ]),
 '9:24':lec2('Bitmap Heap Scan','',[
  'После формирования битовой карты, осуществляет выборку строк из таблицы, не просматривая всю таблицу последовательно, а точно зная, какие строки нужно извлечь.',
  'Такой подход позволяет значительно сократить число операций ввода-вывода, особенно когда итоговый набор строк невелик.'
 ]),
 '9:25':{
  cls:'cs-lec2 cs-l5',
  title:'Табличные методы доступа',
  sub:'Сравнение методов доступа',
  body:'<ul><li>Зависимость стоимости различных методов доступа от селективности условий можно представить следующим образом</li><li>Стоимость индексного сканирования сильно зависит от корреляции. При идеальной корреляции индексное сканирование эффективно даже при довольно большой доле выбираемых строк.</li></ul><div class="cs-l9-bot-diag">'+accessCmpSvg+'</div>'
 },
 '9:26':{
  cls:'cs-lec2 cs-l5-tight',
  title:'Виды и способы соединений',
  sub:'Соединение вложенным циклом',
  body:`<ul>
   <li>эффективность соединения вложенным циклом влияет нескольких условий: кардинальность внешнего набора строк, наличие метода доступа ко внутреннему набору, позволяющего эффективно получить нужные строки, повторные обращения к одним и тем же строкам внутреннего набора.</li>
   <li>В общем случае полная стоимость соединения складывается: из стоимости получения всех строк внешнего набора, однократной стоимости первоначального получения всех строк внутреннего набора (в ходе которого выполняется материализация), (N−1) кратной стоимости повторного получения строк внутреннего набора, стоимости обработки каждой строки результата.</li>
  </ul>`
 },
 '9:27':{
  cls:'cs-lec2 cs-l5',
  title:'Nested Loop (пример с доски)',
  sub:'ON a.id = b.id',
  body:`<pre class="cs-l4-sql cs-l9-exp" style="font-size:1.9cqi;line-height:1.55">a = [ ]
b = [ ]
for i = 0 ... n
    for j = 0 ... m
        if a[i].id = b[j].id
            return a[i] + b[j]</pre>`
 },
 '9:28':{
  cls:'cs-lec2 cs-l5',
  title:'Виды и способы соединений',
  sub:'Соединение хешированием',
  body:`<ul><li>Реализация использует динамически расширяемую хеш-таблицу с разрешением коллизий с помощью цепочек, как для буферного кеша.</li></ul>
  <svg viewBox="0 0 540 155" class="cs-l9-bot-diag" aria-label="Hash Join">
   <rect x="210" y="10" width="106" height="58" fill="none" stroke="#666" stroke-dasharray="4,3"/>
   <rect x="234" y="24" width="58" height="30" rx="8" fill="#F3F4F6" stroke="#333" stroke-width="1.2"/>
   ${[246,258,270,282].map(x=>`<line x1="${x}" y1="24" x2="${x}" y2="54" stroke="#555" stroke-width="0.9"/>`).join('')}
   <text x="328" y="42" font-size="10.5" fill="#222">work_mem × hash_mem_multiplier</text>
   <text x="116" y="84" font-size="10.5" text-anchor="end">внутренний</text><text x="116" y="96" font-size="10.5" text-anchor="end">набор</text>
   <rect x="128" y="74" width="60" height="28" fill="#fff" stroke="#333" stroke-width="1.2"/>
   ${[140,152,164,176].map(x=>`<line x1="${x}" y1="74" x2="${x}" y2="102" stroke="#666" stroke-width="0.9"/>`).join('')}
   <path d="M158,74 C158,38 200,38 234,38" fill="none" stroke="#333" stroke-width="1.2"/>
   <text x="116" y="128" font-size="10.5" text-anchor="end">внешний</text><text x="116" y="140" font-size="10.5" text-anchor="end">набор</text>
   <rect x="128" y="118" width="260" height="28" fill="#fff" stroke="#333" stroke-width="1.2"/>
   ${Array.from({length:20},(_,i)=>`<line x1="${140+i*12}" y1="118" x2="${140+i*12}" y2="146" stroke="#888" stroke-width="0.8"/>`).join('')}
  </svg>`
 },
 '9:29':{
  cls:'cs-lec2 cs-l5-tight',
  title:'Виды и способы соединений',
  sub:'Соединение хешированием в параллельных планах',
  body:`<ul><li>Соединение хешированием очень эффективно для больших наборов данных. При наличии достаточного объема оперативной памяти оно требует однократного просмотра двух наборов данных, то есть имеет линейную сложность.</li></ul>
  <svg viewBox="0 0 640 155" class="cs-l9-bot-diag" style="width:94%;max-height:22cqi" aria-label="Parallel Hash Join">
   <defs><marker id="ph9" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,1 L7,4 L0,7" fill="none" stroke="#333" stroke-width="1.3"/></marker></defs>
   <rect x="82" y="10" width="136" height="40" fill="none" stroke="#666" stroke-dasharray="4,3"/>
   <rect x="92" y="18" width="116" height="24" rx="7" fill="#F3F4F6" stroke="#333" stroke-width="1.2"/>
   ${Array.from({length:10},(_,i)=>`<line x1="${103+i*10.5}" y1="18" x2="${103+i*10.5}" y2="42" stroke="#666" stroke-width="0.8"/>`).join('')}
   <text x="228" y="27" font-size="9.2" fill="#222">work_mem × hash_mem_multiplier ×</text><text x="228" y="40" font-size="9.2" fill="#222">× число процессов</text>
   <text x="72" y="84" font-size="9.2" text-anchor="end">внутренний</text><text x="72" y="95" font-size="9.2" text-anchor="end">набор</text>
   ${[82,138,194].map((x,i)=>`<rect x="${x}" y="74" width="44" height="22" fill="#fff" stroke="#333" stroke-width="1"/>${[11,22,33].map(d=>`<line x1="${x+d}" y1="74" x2="${x+d}" y2="96" stroke="#888" stroke-width="0.7"/>`).join('')}<path d="M${x+22},74 C${x+22},55 ${144+i*6},58 ${144+i*6},43" fill="none" stroke="#333" stroke-width="1.1" marker-end="url(#ph9)"/>`).join('')}
   <text x="72" y="124" font-size="9.2" text-anchor="end">внешний</text><text x="72" y="135" font-size="9.2" text-anchor="end">набор</text>
   <rect x="82" y="114" width="212" height="24" fill="#fff" stroke="#333" stroke-width="1.1"/>
   ${Array.from({length:17},(_,i)=>`<line x1="${94+i*12}" y1="114" x2="${94+i*12}" y2="138" stroke="#888" stroke-width="0.8"/>`).join('')}
   <rect x="448" y="34" width="128" height="36" fill="none" stroke="#666" stroke-dasharray="4,3"/>
   <rect x="458" y="41" width="108" height="22" rx="6" fill="#F3F4F6" stroke="#333" stroke-width="1.2"/>
   ${Array.from({length:9},(_,i)=>`<line x1="${469+i*10.5}" y1="41" x2="${469+i*10.5}" y2="63" stroke="#666" stroke-width="0.8"/>`).join('')}
   <text x="416" y="114" font-size="9.2" text-anchor="end">внешний</text><text x="416" y="125" font-size="9.2" text-anchor="end">набор</text>
   ${[424,484,544].map((x,i)=>`<rect x="${x}" y="106" width="52" height="22" fill="#fff" stroke="#333" stroke-width="1"/>${[13,26,39].map(d=>`<line x1="${x+d}" y1="106" x2="${x+d}" y2="128" stroke="#888" stroke-width="0.7"/>`).join('')}<path d="M${x+26},106 C${x+26},84 ${504+i*7},88 ${504+i*7},64" fill="none" stroke="#333" stroke-width="2.6"/><path d="M${x+26},106 C${x+26},84 ${504+i*7},88 ${504+i*7},64" fill="none" stroke="#fff" stroke-width="1.1" marker-end="url(#ph9)"/>`).join('')}
  </svg>`
 },
 '9:30':lec2('Виды и способы соединений','Соединение хешированием в параллельных планах',[
  'Соединение слиянием работает для наборов данных, отсортированных по ключу соединения, и возвращает отсортированный же результат. Входной набор может оказаться уже отсортированным в результате индексного сканирования, или он может быть отсортирован явно.',
  'Используется Быстрая сортировка, Частичная пирамидальная сортировка, внешняя сортировка слиянием.'
 ]),
 '9:31':{
  cls:'cs-lec2 cs-l6-diag',
  title:'Виды и способы соединений',
  sub:'Сравнение',
  body:joinCmpSvg
 },
 '9:32':lec2('Сортировки','',[
  'PostgreSQL использует quicksort, чтобы выполнить операцию в оперативной памяти. Размер выделенной памяти для сортировки контролируется параметром work_mem.',
  'Если объем данных превышает значение work_mem, PostgreSQL может производить сортировку с временным сохранением промежуточных результатов на диске.',
  'В новых версиях PostgreSQL поддерживается параллельное выполнение операций сортировки.'
 ]),
 '9:33':lec2('Агрегация','',[
  'Hash Aggregation',
  'GroupAggregate'
 ]),
 '9:34':lec2('CTE','',[
  'Идея была в том, что если какой-то вложенный подзапрос используется в запросе несколько раз, то его можно определить как общее табличное выражение и ссылаться на него столько раз, сколько потребуется. В этом случае PostgreSQL вычислит результаты только один раз и повторно использует их при повторных обращениях.'
 ]),
 '9:35':lec2('Shared buffers','',[
  'Представляют собой оперативную память, где PostgreSQL хранит копии страниц таблиц и индексов. Когда запрос требует доступ к данным, сервер сначала ищет их в этом кэше. Если страница найдена (hit), запрос выполняется быстрее, чем в случае обращения к диску.'
 ]),
 '9:36':lec2('Explain','',[
  'Тип операций (узлов) плана',
  'Оценки стоимости (cost). cost=START_COST..END_COST',
  'Оценка количества строк',
  'Размер данных (width)',
  'Параллельное выполнение',
  'Фактическое время выполнения. Время, затраченное на выполнение каждой операции.',
  'Фактическое количество строк. Сколько строк реально обработано на каждом этапе.',
  'Число циклов/итераций'
 ]),
 '10:1':{
  cls:'cs-lec2 cs-l10-hero',
  title:'Что такое безопасная система?',
  sub:'Безопасная система — это система, которая защищена от несанкционированного доступа, использования, раскрытия, нарушения, модификации или уничтожения, тем самым обеспечивая конфиденциальность, целостность и доступность данных и функций.',
  body:''
 },
 '10:2':lec2('CIA Triad','',[
  'Конфиденциальность (Confidentiality)',
  'Целостность (Integrity)',
  'Доступность (Availability)'
 ]),
 '10:3':lec2('Определение пользователя','',[
  'Идентификация – процесс, когда информационная система определяет, существует конкретный пользователь или нет. Делает она это с помощью идентификатора. Идентификатором может быть логин, электронная почта, номер телефона или другой признак, который есть только у одного пользователя.',
  'Аутентификация – процесс, когда пользователь вводит ключ, например пароль или пин-код, подтверждая своё право на доступ к той или иной учётной записи и хранящейся в ней информации',
  'Авторизация – процесс определения того, какие действия позволено совершать аутентифицированному пользователю.'
 ]),
 '10:4':lec2('Идентификация','',[
  'То, что субъект знает',
  'То, что субъекту принадлежит',
  'То, что является неотъемлемой характеристикой субъекта'
 ]),
 '10:5':lec2('Многофакторная идентификация','',[
  'Если для входа требуются пароль и, например, ответ на секретный вопрос (который тоже является "знанием"), то это не многофакторная аутентификация, а всего лишь двухэтапная проверка в рамках одного фактора.'
 ]),
 '10:6':{
  cls:'cs-lec2 cs-l10-acl',
  title:'Авторизация',
  sub:'',
  body:'<div class="cs-l10-right">'+tbl(['','User 1','User 2','User 3'],[
   ['<b>Object 1</b>','READ','',''],
   ['<b>Object 2</b>','','READ, ADD',''],
   ['<b>Object 3</b>','','UPDATE,<br>READ',''],
   ['<b>Object 4</b>','READ','','']
  ],'cs-acl-tbl')+'</div>'
 },
 '10:7':lec2('Дискретный уровень доступа','',[
  'Каждый объект имеет владельца',
  'Владелец полностью контролирует доступ к своему объекту',
  'Права доступа определяются на основе списков контроля доступа (ACL)'
 ]),
 '10:8':{
  cls:'cs-lec2 cs-l5',
  title:'',
  sub:'',
  body:`<ul><li>SELECT *</li><li>FROM pg_class</li></ul>
  <pre class="cs-del-box" style="width:32%;margin:2cqi auto 0;font-size:1.1cqi;padding:1cqi">[null]
[null]
robin155=arwdDxt/robin155
robin155=arwdDxt/robin155,=r/robin155
[null]
[null]</pre>`
 },
 '10:9':lec2('','',[
  'SYSTEM PRIVILEGES',
  'DATABASE PRIVILEGES',
  'SCHEMA PRIVILEGES',
  'TABLE PRIVILEGES',
  'COLUMN PRIVILEGES',
  'ROW-LEVEL PRIVILEGES'
 ]),
 '10:10':lec2('Модель доступа','Владелец объекта',[
  'В PostgreSQL каждый объект базы данных имеет владельца, который создаёт этот объект. Этот владелец обладает полным контролем над объектом.',
  'По умолчанию владелец объекта может передавать свои права другим ролям, позволяя им выполнять определённые действия с объектом.'
 ]),
 '10:11':lec2('Модель доступа','Пользователи и группы',[
  'Реализована через концепцию ролей, которая служит для управления доступом и правами пользователей к объектам базы данных. В этой системе каждая роль может выступать как в роли пользователя, так и в роли группы пользователей.'
 ]),
 '10:12':lec2('Модель доступа','Роли',[
  'В PostgreSQL понятие “пользователь” является частным случаем роли. Каждая роль может иметь или не иметь возможность входа в систему (login privilege). Если у роли установлено свойство LOGIN, она может использоваться как учетная запись пользователя.',
  'Роли могут быть членами других ролей. Это позволяет организовать группы пользователей — например, создать роль developers, которой будут принадлежать все разработчики, и назначить этой роли общие привилегии.'
 ]),
 '10:13':lec2('Модель доступа','Роли',[
  'Создание CREATE ROLE {Name} {attr1, attr2, ...}',
  "Изменение ALTER ROLE developer WITH PASSWORD 'newsecret';",
  'LOGIN',
  'SUPERUSER',
  'CREATEDB',
  'CREATEROLE',
  "PASSWORD 'secret'"
 ]),
 '10:14':lec2('Модель доступа','Наследование привилегий',[
  'роль, являющаяся членом другой роли, по умолчанию автоматически наследует все привилегии (права доступа) этой родительской роли.',
  'GRANT role1 to role2',
  'REVOKE role1 FROM role2'
 ]),
 '10:15':lec2('Модель доступа','Смена владельца',[
  'ALTER {obj} OWNER TO {role1}',
  'Владеет роли и роли включающиеся в нее'
 ]),
 '10:16':lec2('Модель доступа','Привилегии таблиц',[
  'SELECT','INSERT','UPDATE','REFERENCES','DELETE','TRUNCATE','TRIGGER'
 ]),
 '10:17':lec2('Оффтоп','Truncate',[
  'TRUNCATE не проверяет каждую строку для удаления, а просто освобождает данные, удаляя содержимое таблицы целиком.',
  'Вместо того, чтобы логировать каждое удаление строки, TRUNCATE записывает в журнал меньший объем информации.',
  'При использовании TRUNCATE не вызываются триггеры, определенные для операций удаления.',
  'Если TRUNCATE выполняется в транзакционном блоке, то операция может быть отменена командой ROLLBACK до фиксации транзакции.'
 ]),
 '10:18':lec2('Модель доступа','Привилегии БД',[
  'CREATE','CONNECT','TEMPORARY'
 ]),
 '10:19':lec2('Модель доступа','Привилегии схем',[
  'CREATE',
  'USAGE',
  'Права доступа к схеме влияют на возможность создания новых объектов, но сами по себе не контролируют доступ к уже существующим объектам. Для этого необходимо назначать соответствующие привилегии непосредственно на уровне объектов.'
 ]),
 '10:20':lec2('Оффтоп','Схема public',[
  'Создаётся по умолчанию при создании новой базы данных.',
  'Объекты, в ней, доступны всем пользователям, если не настроены отдельные ограничения.',
  'При создании объектов не указана какая-либо другая схема, они автоматически создаются в public.'
 ]),
 '10:21':lec2('Оффтоп','Стандартные БД',[
  'Когда создаётся новая база данных без явного указания шаблона, используется база данных template1.',
  'Template0 — это «чистая» база данных, которая не изменялась после установки PostgreSQL. Она содержит минимальное количество объектов и служит эталоном.'
 ]),
 '10:22':{cls:'cs-lec2 cs-l6-diag',title:'Мандатный доступ',sub:'',body:macSvg},
 '10:23':lec2('','',[
  'Мандатный уровень доступа (Mandatory Access Control - MAC) используется в системах, где требуется высший уровень безопасности и централизованный контроль. В отличие от дискреционной модели, где владелец решает, кому предоставить доступ, в MAC доступ определяется системными политиками.'
 ]),
 '10:24':lec2('','',[
  '"Нет права давать права"',
  'Протоколирование ВСЕХ действий',
  'Защита от копирования'
 ]),
 '10:25':lec2('Шифрование БД','',[
  'Прозрачное шифрование',
  'На уровне столбцов',
  'На уровне приложения'
 ]),
 '10:26':lec2('УГРОЗА ДЕЙСТВИЙ ПРИВИЛЕГИРОВАННЫХ ПОЛЬЗОВАТЕЛЕЙ','',[
  'Принцип разделения обязанностей',
  'Принцип наименьших привилегий'
 ]),
 '10:27':lec2('Плюсы','',[
  'Инкапсулирование функциональности',
  'Изоляция пользователей от таблиц.',
  'В некоторых случаях ускорение выполнения (Предкомпиляция)'
 ]),
 '10:28':{
  cls:'cs-lec2 cs-l5',
  title:'В чем отличие?',
  sub:'',
  body:`<div class="cs-l10-2col">
   <ul>
    <li>Функция имеет возвращаемый тип и возвращает значение</li>
    <li>Использование DML запросов внутри функции невозможно. В функциях разрешены только SELECT-запросы</li>
    <li>Вызов хранимой процедуры из функции невозможно</li>
    <li>Вызов функции внутри SELECT запросов возможен</li>
   </ul>
   <ul>
    <li>Может не возвращать значение или возвращать через OUTPUT параметры</li>
    <li>Использование DML-запросов возможно в хранимой процедуре.</li>
    <li>Использование или же управление транзакциями возможно в хранимой процедуре</li>
    <li>Вызов хранимой процедуры из SELECT запросов невозможно</li>
   </ul>
  </div>`
 },
 '10:29':{cls:'cs-lec2 cs-l10-code',title:'Создание функции',body:carbon(`CREATE OR REPLACE FUNCTION get_table_count()
RETURNS BIGINT
AS $$
    SELECT COUNT(*) FROM your_table_name;
$$ LANGUAGE SQL;`,true)},
 '10:30':{cls:'cs-lec2 cs-l10-code',title:'Создание функции',body:carbon(`CREATE OR REPLACE FUNCTION get_student_id(_group_id integer)
RETURNS TABLE(student_id integer)
AS $$
BEGIN
    RETURN QUERY
    SELECT id FROM student
    WHERE group_id = _group_id;
END;
$$ LANGUAGE plpgsql;

-- Вызов функции
SELECT * FROM get_student_id(2);`,true)},
 '10:31':lec2('Функции','',[
  'Функции могут состоять из нескольких операторов SQL.',
  'Возвращается значение из RETURN',
  'Нельзя использовать операторы управления транзакции (BEGIN, COMMIT, ROLLBACK)',
  'Нельзя использовать служебные команды (CREATE INDEX)'
 ]),
 '10:32':{cls:'cs-lec2 cs-l10-code',title:'Создание функции',body:carbon(`CREATE FUNCTION add(int, int, int) RETURNS int AS $$
BEGIN
    RETURN $1 + $2 + $3;
END;
$$ LANGUAGE plpgsql;`,true)},
 '10:33':lec2('Типы переменных','',[
  'IN','OUT','INOUT','RETURN'
 ]),
 '10:34':lec2('Привелегии доступа','',[
  'Definer — Создателя',
  'Invoker — Вызывающего'
 ]),
 '10:35':{cls:'cs-lec2 cs-l10-code',title:'Перегрузка операторов',body:carbon(`CREATE FUNCTION add(IN a int, IN b int, IN c int DEFAULT 0) RETURNS int AS $$
    SELECT a + b + c;
$$ LANGUAGE sql;

CREATE FUNCTION add(IN a float, IN b int) RETURNS float AS $$
    SELECT a + b;
$$ LANGUAGE sql;

CREATE FUNCTION add(IN a float, IN b float) RETURNS float AS $$
    SELECT a + b;
$$ LANGUAGE sql;`,true)},
 '10:36':{cls:'cs-lec2 cs-l10-code',title:'Полиморфизм',body:carbon(`CREATE FUNCTION add(IN a anyelement, IN b anyelement, IN c anyelement) RETURNS anyelement
as $$
SELECT a + b + c;
$$ LANGUAGE sql;`)},
 '10:37':lec2('Категории изменчивости','',[
  'Volatile — возвращаемое значение может быть произвольно менять на одних и тех же входных.',
  'Stable — Значение не меняется в рамках одного оператора, функция не может менять таблицы (Оптимизатор может <b>кэшировать</b> результаты в пределах команды)',
  'Immutable — значение не меняется, функция детерминирована, функция не может менять таблицы (Можно вызывать на этапе <b>планирования запроса</b>)'
 ]),
 '10:38':{cls:'cs-lec2 cs-l10-code',title:'Создание процедуры с возвращаемым значением',body:carbon(`CREATE PROCEDURE pay_in() RETURN int
AS $$
    UPDATE student SET grant = grant + 200;
    SELECT max(grant) FROM student
$$ LANGUAGE sql;

CALL pay_in();`)},
 '10:39':lec2('PL/pgSQL','это загружаемый процедурный язык для системы управления базами данных.',[
  'может быть использован для создания функций, процедур и триггеров',
  'добавляет структуры управления к языку SQL',
  'наследует все пользовательские типы, функции, процедуры и операторы',
  'прост в использовании'
 ]),
 '10:40':{cls:'cs-lec2 cs-l10-code',title:'Форма блока',body:carbon(`-- Метка
DECLARE
    -- Описание переменных
BEGIN
    -- Тело
EXCEPTION
    -- Обработка ошибок
END`)},
 '10:41':{cls:'cs-lec2 cs-l10-code',title:'STRICT',body:carbon(`BEGIN
    SELECT * INTO STRICT var FROM student WHERE student_name = my_name;
EXCEPTION
    WHEN NO_DATA_FOUND THEN
        RAISE EXCEPTION 'Студент % не найден', my_name;
    WHEN TOO_MANY_ROWS THEN
        RAISE EXCEPTION 'Студентов больше одного';
END;`)},
 '10:42':{cls:'cs-lec2 cs-l10-code',title:'DIAGNOSTICS',body:carbon(`DECLARE
    r record;
    count int;
BEGIN
    SELECT id, code INTO r FROM table;

    GET DIAGNOSTICS count = row_count;
    RAISE NOTICE 'rowcount = %', count;
END`)},
 '10:43':{cls:'cs-lec2 cs-l10-code',title:'',body:carbon(`&lt;&lt;outer_block&gt;&gt;
DECLARE
    a := 10;
BEGIN
    &lt;&lt;inner_block&gt;&gt;
    DECLARE
        a := 2
        RAISE NOTICE '%', outer_block.a + inner_block.a;
    END inner_block;
END outer_block`)},
 '10:44':{cls:'cs-lec2 cs-l10-code',title:'Подпрограммы PL/pgSQL',body:carbon(`CREATE FUNCTION add(IN a int, IN b int) RETURNS int
AS $$
BEGIN
    RETURN a + b;
END;
$$ LANGUAGE plsql IMMUTABLE;`)},
 '10:45':{cls:'cs-lec2 cs-l10-code',title:'FOR',body:carbon(`FOR i IN 1..10 LOOP
    -- операции
END LOOP;

FOR i REVERSE 10..1 LOOP
    -- операции
END LOOP;`)},
 '10:46':{cls:'cs-lec2 cs-l10-code',title:'Триггеры',sub:'Используется, когда мы хотим действия в момент изменения данных.',body:carbon(`CREATE [ OR REPLACE ] [ CONSTRAINT ] TRIGGER имя { BEFORE | AFTER | INSTEAD OF } { событие [ OR ... ] }
    ON имя_таблицы
    [ FROM ссылающаяся_таблица ]
    [ NOT DEFERRABLE | DEFERRABLE ] [ INITIALLY IMMEDIATE | INITIALLY DEFERRED ]
    [ REFERENCING { { OLD | NEW } TABLE [ AS ] имя_переходного_отношения } [ ... ] ]
    [ FOR [ EACH ] { ROW | STATEMENT } ]
    [ WHEN ( условие ) ]
    EXECUTE { FUNCTION | PROCEDURE } имя_функции ( аргументы )`)},
 '10:47':lec2('Триггер','',[
  'BEFORE/AFTER - Выполняется перед действием или после. Если используем перед, то мы можем менять данные.',
  'FROM - на какую то таблицу',
  'FOR ROW/STATEMENT - На весь запрос целиком или на каждую строчку. У стейтмент триггера нет информации об измененных данных',
  'WHEN - содержит условие, определяющее будет ли вызываться функция или нет.'
 ]),
 '10:48':lec2('Переменные триггера','',[
  'NEW - Содержит новую строку',
  'OLD - Содержит старую строку',
  'TG_NAME - Содержит название триггера',
  'TG_OP - Содержит название операции',
  'TG_TABLE_NAME - Содержит название таблицы'
 ]),
 '10:49':{cls:'cs-lec2 cs-l10-code',title:'Пример триггера',body:carbon(`CREATE TRIGGER check_update
    BEFORE UPDATE ON accounts
    FOR EACH ROW
    WHEN (OLD.balance IS DISTINCT FROM NEW.balance)
    EXECUTE FUNCTION check_account_update();`)},
 '11:1':{cls:'cs-l11-title',html:'<div class="cs-l11-h1">Базы данных</div><div class="cs-l11-h2">Лекция 11</div><div class="cs-l11-author">Мацнев Никита</div>'},
 '11:2':lec2('Распределенная БД','Определение',[
  'Распределенная база данных — это набор логически взаимосвязанных данных, которые физически распределены между несколькими узлами в некоторой компьютерной сети.'
 ]),
 '11:3':lec2('Распределенная БД','Мотивация',[
  'Масштабируемость',
  'Высокая доступность и отказоустойчивость',
  'Производительность'
 ]),
 '11:4':lec2('Распределенная БД','Модели распределения данных',[
  'Репликация',
  'Шардинг',
  'Replication + Sharding'
 ]),
 '11:5':lec2('Распределенная БД','РБД?',[
  'Партиционирование — это вертикальное разделение таблицы по строкам внутри одной базы данных'
 ]),
 '11:6':lec2('Распределенная БД','Репликация',[
  'Синхронная',
  'Асинхронная'
 ]),
 '11:7':lec2('Архитектуры реплицирования','',[
  'Master-Slave',
  'Multi-Master',
  'Peer-to-Peer'
 ]),
 '11:8':lec2('Стратегии шардирования','',[
  'Шардирование по диапазону',
  'Шардирование по хэшу',
  'Шардирование по справочнику',
  'Геошардинг'
 ]),
 '11:9':lec2('Проблемы шардирования','',[
  'Сложность запросов (JOINs)',
  'Транзакции (требует дорогих Two-Phase Commit)',
  'Решардинг',
  'Роутинг запросов (нужен координатор)',
  'Неподходящие ключи шардирования',
  'Кайфанешь от SELECT COUNT(*)'
 ]),
 '11:10':lec2('Типы распределенных СУБД','',[
  'Однородные (Homogeneous)',
  'Неоднородные (Heterogeneous)'
 ]),
 '11:11':lec2('Two-Phase Commit','',[
  'Фаза подготовки',
  'Фаза решения'
 ]),
 '11:12':lec2('недостатки 2PC','',[
  'Протокол требует двух раундов сетевого взаимодействия',
  'Каждая транзакция ждет ответов от всех участников',
  'Координатор - единая точка отказа'
 ]),
 '11:13':lec2('BASE','',[
  'BASE — это свойство, которая жертвует немедленной строгой согласованностью в обмен на высокую доступность и производительность.'
 ]),
 '11:14':lec2('BASE','',[
  'Basically Available - Система отвечает на любой запрос, но этот ответ может быть содержать ошибку или несогласованные данные.',
  'Soft-state - Состояние системы может меняться со временем из-за изменений конечной согласованности.',
  'Eventual consistency - Система, в конечном итоге, станет согласованной. Она будет продолжать принимать данные и не будет проверять каждую транзакцию на согласованность.'
 ]),
 '11:15':lec2('CAP теорема','',[
  'CAP теорема (теорема Брюера) — утверждает, что в любой распределенной системе, обеспечивающей хранение данных, невозможно одновременно гарантировать более двух из трех свойств.'
 ]),
 '11:16':lec2('','',[
  'Consistency — информация на разных узлах согласована',
  'Availability — система отвечает на запросы в любой момент времени',
  'Partition tolerance — связи между узлами могут обрываться'
 ]),
 '11:17':lec2('CP','',[
  'При разрыве связи между узлами система блокирует запись на часть узлов, чтобы гарантировать, что данные останутся согласованными.',
  'Примеры: MongoDB, Redis, ZooKeeper'
 ]),
 '11:18':lec2('AP','',[
  'При разрыве связи все узлы остаются доступными для чтения и записи. Это может привести к тому, что разные узлы будут иметь разные версии данных',
  'Примеры: Cassandra, Scylla.'
 ]),
 '11:19':lec2('CA','',[
  'Такая система может существовать только при отсутствии сетевых сбоев.'
 ]),
 '11:20':{
  cls:'cs-lec2 cs-l11-nested',
  title:'Идея нового сервиса — «Позвони, напомню!»',
  sub:'',
  body:'<ul><li>Система хранения фактов с разрешенными действиями:<ul><li>Запрос на запись факта</li><li>Запрос на изменение факта</li><li>Запрос на чтение факта</li></ul></li></ul>'
 },
 '11:21':{
  cls:'cs-lec2 cs-l11-story no-title',
  title:'',
  body:`<div class="cs-l11-card compact">
   <ul>
    <li>Клиент: — Привет, не могли бы вы запомнить День Рождения моего соседа?</li>
    <li>Вы: — Конечно, какое число?</li>
    <li>Клиент: — Второго января.</li>
    <li>Вы: — <i>(Записываете дату в записную книжку)</i> Всё, записали. Звоните нам в любой момент, когда вам что-то понадобится.</li>
    <li>Клиент: — Кстати, мне тут пришла идея, что ему стоило бы подарить радиоуправляемый вертолёт, он обожает такие штуки!</li>
    <li>Вы: — Отличная идея для подарка, мы обязательно вам её напомним.</li>
    <li>Клиент: — Спасибо!</li>
    <li>Вы: — Всегда пожалуйста, с вашего счёта снято 3 рубля.</li>
   </ul>
   <p class="cs-l11-note">Прошло несколько месяцев...</p>
   <ul>
    <li>Клиент: — Привет, кажется я что-то забыл...</li>
    <li>Вы: — Добрый день, конечно, пару секунд... <i>(Ищем страничку клиента в записной книжке)</i></li>
    <li>Вы: — Спасибо, что подождали. Через неделю день рождения вашего соседа, не забудьте его поздравить и подарить радиоуправляемую модель вертолёта.</li>
    <li>Клиент: — Точно, спасибо огромное! И подарок супер, как вы догадались?</li>
    <li>Вы: Всегда рады помочь, с вашего счёта снято 3 рубля.</li>
   </ul>
  </div>`
 },
 '11:22':{
  cls:'cs-lec2 cs-l11-story',
  title:'Увеличиваем нагрузки',
  body:`<div class="cs-l11-card compact">
   <p>Ура, дело пошло! Ваша идея настолько проста, насколько эффективна. Сервис выстреливает, вы получаете сотни заказов каждый день.</p>
   <p>Всё бы хорошо, но появилась проблема: всё больше и больше клиентов ждёт своей очереди поговорить с вами. Некоторые не выдерживают ожидания и просто бросают трубку. Более того: когда вы заболели и не могли работать, пропал целый день бизнеса и вся выручка. И это ещё не говоря о неудовлетворённых клиентах, потерявших возможность получить информацию.</p>
   <p>Решено — пора расширяться! Возьмём супругу в помощь.</p>
   <p>Итак, план простой:</p>
   <ul>
    <li>Вручаем вам и жене по дополнительному телефону.</li>
    <li>Клиенты продолжают звонить по тому же номеру: нет необходимости запоминать несколько номеров.</li>
    <li>АТС перенаправляет звонки клиентов тому, кто в данный момент свободен.</li>
   </ul>
   <p>Вы очень взволнованы этой идеей, ведь:</p>
   <ol>
    <li>Можно обслуживать в два раза больше клиентов.</li>
    <li>Если даже кто-то заболеет и не сможет работать, сервис не останавливается и продолжает функционировать.</li>
   </ol>
  </div>`
 },
 '11:23':{
  cls:'cs-lec2 cs-l11-story no-title',
  title:'',
  body:`<div class="cs-l11-card">
   <p>Через два дня после внедрения новой системы вы получаете звонок от вашего постоянного клиента, Ивана Андреевича:</p>
   <ul>
    <li>Иван: — Добрый день.</li>
    <li>Вы: — Здравствуйте, «Позвони, напомню!», чем мы можем вам помочь?</li>
    <li>Иван: — Напомните, пожалуйста, я ничего там не забыл?</li>
    <li>Вы: — Секунду... <i>(смотрите в записную книжку, но на страничке Ивана Андреевича нет ничего того, о чём стоило бы напомнить)</i></li>
    <li>Вы: — Нет, всё отлично, вы ни о чём не забыли, Иван Андреевич!</li>
    <li>Иван: — Замечательно, спасибо большое.</li>
   </ul>
   <p class="cs-l11-note">Через день Иван Андреевич снова звонит вам:</p>
   <ul>
    <li>Иван: — Вы меня сильно подвели, у вас ужасный сервис. У меня была запланирована командировка в Нью-Йорк по важным делам, а я пропустил самолёт. И главное, я просил вас напомнить, но нет, вы наврали. Я очень зол. <i>(гудки)</i></li>
    <li>Вы: — Но как...</li>
   </ul>
  </div>`
 },
 '11:24':{
  cls:'cs-lec2 cs-l11-story',
  title:'Часть 4: Решаем проблему согласованности',
  body:`<div class="cs-l11-2card">
   <div class="cs-l11-card tight">
    <p class="cs-l11-cap">Часть 4: Решаем проблему согласованности</p>
    <p>Ваши конкуренты могли бы спокойно игнорировать плохое обслуживание, но вы, конечно, заботитесь о своих клиентах и репутации. Пока ваша жена спала, вам не давала покоя проблема, вы всю ночь думали и пытались найти выход из ситуации. Бинго! Когда жена проснулась, вы в тот же момент ей говорите о новых планах:</p>
    <ul>
     <li>Когда кому-либо из вас звонит клиент и хочет что-нибудь запомнить, до того, как сказать «Спасибо, мы всё записали» вы звоните другому человеку и сообщаете о изменениях.</li>
     <li>Таким образом, у вас обоих записаны все последние обновления.</li>
     <li>Когда клиент звонит для того, чтобы напомнить себе что-нибудь, вам не надо звонить супруге — у вас всегда при себе вся правильная и актуальная информация.</li>
    </ul>
    <p>Вы замечаете единственную проблему — вы не можете работать параллельно. Каждый раз, когда вам звонит коллега для синхронизации, вы не можете отвечать на звонки клиентов — вы будете заняты. Но это не так уж и страшно, ведь большинство звонков поступает с просьбами что-то напомнить (поиск), а не что-то запомнить (обновление).</p>
    <p>Главное — ответить клиенту правильно любой ценой.</p>
    <p>«Отлично», говорит вам супруга, «Однако есть ещё одна брешь, о которой ты не подумал. Что, если в один прекрасный день кто-то не сможет выйти на работу? Тогда у нас не получится принять ни единой просьбы запомнить, ведь другой человек не сможет записать изменения в свою записную книжку. Это, братец, у нас получается проблема доступности, так как, к примеру, если запрос на обновление придёт ко мне, я не смогу завершить звонок клиента: даже если я записала изменения в свою записную книжку, у меня не выйдет записать их в твою. Таким образом, я не смогу попрощаться с клиентом!»</p>
   </div>
   <div class="cs-l11-card side">
    <p>Вы замечаете единственную проблему — вы не можете работать параллельно. Каждый раз, когда вам звонит коллега для синхронизации, вы не можете отвечать на звонки клиентов — вы будете заняты. Но это не так уж и страшно, ведь большинство звонков поступает с просьбами что-то напомнить (поиск), а не что-то запомнить (обновление).</p>
    <p>Главное — ответить клиенту правильно любой ценой.</p>
    <p>«Отлично», говорит вам супруга, «Однако есть ещё одна брешь, о которой ты не подумал. Что, если в один прекрасный день кто-то не сможет выйти на работу? Тогда у нас не получится принять ни единой просьбы запомнить, ведь другой человек не сможет записать изменения в свою записную книжку. Это, братец, у нас получается проблема доступности, так как, к примеру, если запрос на обновление придёт ко мне, я не смогу завершить звонок клиента: даже если я записала изменения в свою записную книжку, у меня не выйдет записать их в твою. Таким образом, я не смогу попрощаться с клиентом!»</p>
   </div>
  </div>`
 },
 '11:25':{
  cls:'cs-lec2 cs-l11-story',
  title:'Решаем проблему согласованности',
  body:`<div class="cs-l11-card">
   <p>Вы уже осознали, почему распределённые системы не такие простые, как вы думали. Сложно ли придумать решение, которое было бы одновременно «доступно и согласовано»? Кто-нибудь может и сдался, но не вы! Ваши конкуренты и не мечтали о том, что вы придумали. И вновь вы нетерпеливо будите свою жену...</p>
   <p>«Смотри, это то, что нам нужно для доступности и согласованности.» План почти такой же, как в прошлый раз, но с важными изменениями:</p>
   <ul>
    <li>Когда кому-либо из вас звонит клиент и хочет что-нибудь запомнить, до того, как сказать «Спасибо, мы всё записали» вы проверяете, доступен ли коллега и, если доступен, звоните другому человеку и сообщаете о изменениях.</li>
    <li>Если коллега не доступен, то вы пишете письмо на электронную почту с информацией об новых обновлениях.</li>
    <li>Первым делом после отсутствия на работе вы или супруга проверяете почту и записываете изменения перед тем, как принимать звонки.</li>
   </ul>
   <p>Гениально! Вы не можете найти ни одного недостатка в получившемся решении. Теперь «Позвони, напомню» одновременно доступный и согласованный сервис.</p>
  </div>`
 },
 '11:26':{
  cls:'cs-lec2 cs-l11-story',
  title:'Решаем проблему согласованности',
  body:`<div class="cs-l11-card">
   <p class="cs-l11-cap">Часть 6: Супруги иногда ссорятся</p>
   <p>Кажется, всё отлично уже который день. Ваша система согласована. Всё работает, даже если кто-то из вас не может выйти на работу. Но что выйдет, если вы оба вышли на работу, но один из вас не может обновить информацию другого? Помните, как вы будили свою жену с очередным Гениальнейшим Бредом? Что, если ваша жена решится принимать звонки, но будет слишком обижена на вас и решит не разговаривать с вами весь день? Весь ваш бизнес опять превратится в тыкву! Ваша идея до сих пор хороша за её согласованность и доступность, но очень чувствительна к разделению коммуникаций! Вы конечно, можете не принимать ни одного звонка, пока вы в ссоре, но тогда ваша система будет недоступна всё это время...</p>
  </div>`
 },
 '11:27':{
  cls:'cs-lec2 cs-l11-story no-title',
  title:'',
  body:`<div class="cs-l11-card">
   <p class="cs-l11-cap">Часть 7: Выводы</p>
   <p>Итак, давайте теперь взглянем на CAP-теорему. Утверждается, что при разработке распределённой системы вы не можете достичь одновременно трёх свойств: доступность, согласованность и терпимость к разделению сети. Вы можете выбрать только два из:</p>
   <ul>
    <li>Согласованность (Consistency) — Ваши клиенты единожды обновив информацию всегда могут получить самые актуальные данные при их последующем запросе. И не важно, насколько быстро они вам перезвонят.</li>
    <li>Доступность (Availability) — «Позвони, напомню» всегда доступна для звонков в тот момент, когда хотя бы один из сотрудников вышел на работу.</li>
    <li>Терпимость к разделению сети. (Partition Tolerance) «Позвони, напомню» всегда работает корректно, даже если вы потеряли связь с вашей женой.</li>
   </ul>
  </div>`
 },
 '11:28':lec2('PACELC','',[
  'PACELC — расширяет CAP, описывая поведение системы не только во время сетевых сбоев, но и в нормальных условиях работы.'
 ]),
 '11:29':lec2('PACELC','',[
  'Если произошел P, то выбираем между A и C',
  '(E)lse выбираем между: L и C'
 ])
}
function getCleanSlide(n,page){
 return CLEAN_SLIDES[n+':'+page]||null
}
function renderCleanSlide(s,n,page,styled){
 const inner=s.html
  ?s.html
  :(s.title?'<div class="cs-title">'+s.title+'</div>':'')+(s.sub?'<div class="cs-sub">'+s.sub+'</div>':'')+(s.body?'<div class="cs-body">'+s.body+'</div>':'')
 const extra=styled?' cs-styled':''
 return '<div class="clean-slide '+(s.cls||'')+extra+'" aria-label="'+(styled?'Слайд в стиле сайта ':'Чистый слайд ')+n+'.'+page+'"><div class="cs-inner">'+inner+'</div></div>'
}
