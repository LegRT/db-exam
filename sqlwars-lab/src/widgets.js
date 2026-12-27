import { icons } from 'course'

export const $=id=>document.getElementById(id)
export const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
export const rich=str=>esc(str).replace(/`([^`]+)`/g,'<code>$1</code>')
export const pad=n=>String(n).padStart(2,'0')
export const icon=(name,size=16)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`
export const btn=(action,body,cls='',title='',disabled=false)=>
  `<button data-action="${esc(action)}" class="${cls}" ${title?'title="'+esc(title)+'" aria-label="'+esc(title)+'"':''} ${disabled?'disabled':''}>${body}</button>`
export const tool=(action,name,title,disabled=false)=>btn(action,icon(name,17),'icon',title,disabled)
export const quote=name=>'"'+name.replaceAll('"','""')+'"'
export const count=n=>n+' '+(n%100>=11 && n%100<=14?'строк':n%10===1?'строка':[2,3,4].includes(n%10)?'строки':'строк')
export const numberLabel=(n,total)=>pad(n)+' / '+pad(total)
const display=v=>v instanceof Date?v.toISOString().replace(/T00:00:00\.000Z$/,''):typeof v==='object'?JSON.stringify(v,(_,val)=>typeof val==='bigint'?String(val):val):String(v)
export function grid(fields,rows,num=false) {
  return `<table><thead><tr>${num?'<th class="idx">#</th>':''}${fields.map(f=>'<th>'+esc(f)+'</th>').join('')}</tr></thead><tbody>${rows.map((row,i)=>
    '<tr>'+(num?'<td class="idx">'+(i+1)+'</td>':'')+row.map(v=>'<td>'+(v==null?'<em>NULL</em>':esc(display(v)))+'</td>').join('')+'</tr>').join('')}</tbody></table>`
}
