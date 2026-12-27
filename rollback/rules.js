'use strict'
// Minimum protection in the SQL teaching model. The fourth enemy represents snapshot isolation's write skew.
const guns=[
 {name:'Read Committed',short:'RC',color:'#60ffbe',wait:.19,start:Infinity,max:Infinity},
 {name:'Repeatable Read',short:'RR',color:'#ffad37',wait:.36,start:3,max:6},
 {name:'Serializable',short:'SER',color:'#d89aff',wait:.6,start:2,max:4}
]
const demons=[
 {name:'Dirty read',ru:'Грязное чтение',level:0,color:'#78fa53',speed:.79,hp:2,ability:'После гибели оставляет лужу на 7 секунд. В грязи скорость падает на 55%.'},
 {name:'Non-repeatable read',ru:'Неповторяемое чтение',level:1,color:'#ff8435',speed:.88,hp:2,ability:'При гибели распадается на двух быстрых мелких демонов. Обоим нужен RR или выше.'},
 {name:'Phantom read',ru:'Фантомное чтение',level:2,color:'#ba7aff',speed:.7,hp:2,ability:'На две секунды становится прозрачным и неуязвимым. Лови момент, когда вернётся цвет.'},
 {name:'Write skew',ru:'Перекос записи',level:2,color:'#ff395e',speed:.98,hp:4,ability:'После первого попадания бросается вперёд. Нужно два попадания SER.'}
]
const waves=[
 [0,0,1,0,1],
 [1,0,2,0,1,2],
 [0,3,1,0,1,2,0],
 [2,0,1,3,1,2,1,0],
 [0,1,3,2,0,1,3,2,3,0]
]
const plan=[
 '#################',
 '#...............#',
 '#..##.......##..#',
 '#..##.......##..#',
 '#...............#',
 '#...............#',
 '#....#.....#....#',
 '#....#.....#....#',
 '#...............#',
 '#...............#',
 '#..##.......##..#',
 '#..##..###..##..#',
 '#...............#',
 '#.....#...#.....#',
 '#...............#',
 '#...............#',
 '#################'
]
const N=plan.length,wall=(x,y)=>plan[Math.floor(y)]?.[Math.floor(x)]!=='.'
const damage=(gun,kind)=>gun<demons[kind].level?0:[1,2,2][gun]
const pickups=[[4.5,5.5,1],[12.5,5.5,2],[8.5,9.5,2],[2.5,9.5,1],[14.5,12.5,2],[6.5,14.5,1],[8.5,2.5,2]]
const portals=[[8.5,9.5],[5.5,4.5],[11.5,4.5],[2.5,9.5],[14.5,9.5],[8.5,14.5],[2.5,14.5],[14.5,2.5],[2.5,2.5],[10.5,10.5],[6.5,10.5]]
// Breadth-first distances from the player let all demons share one route map.
function distances(x,y){
 const d=new Int16Array(N*N).fill(-1),q=[Math.floor(x)+N*Math.floor(y)]
 d[q[0]]=0
 for(let i=0;i<q.length;i++){
  const k=q[i]
  for(const n of [k+1,k-1,k+N,k-N]){
   if(d[n]!==-1||wall(n%N,Math.floor(n/N)))continue
   d[n]=d[k]+1;q.push(n)
  }
 }
 return d
}
