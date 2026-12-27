// Course examples run locally. A frame is a snapshot, so rewinding never replays mutations.
const studies={}
function study(key,topics,concepts,title,cases,build,source=''){
 studies[key]={key,topics,concepts,title,cases,build,source}
}
function recorder(){
 const frames=[]
 function step(phase,action,why,tracks){
  const lanes=Object.entries(tracks).map(([label,values])=>[label,Array.isArray(values)?values.map(String):String(values).split('|')])
  frames.push({phase,action,why,lanes})
 }
 return {frames,step}
}
const marked=(xs,i,j=-1)=>xs.map((v,k)=>(k===i?'+':k===j?'?':'')+v)
const slot=(k,v)=>k+'·'+v
const pairs=m=>[...m].map(([k,v])=>slot(k,v))
study('lsm',[5],[57,56,58,131],'LSM-tree · от записи до слияния',[
 'Цена B · новая версия','Цена C · старый файл','Товар F · отсутствует','Сбой и восстановление','Удаление B','Диапазон B…D'
],mode=>{
 const {frames,step}=recorder()
 const key=['B','C','F','E','B','B'][mode]
 const goal=['Какую цену B увидит покупатель после двух поставок?','Как найти C, если последняя поставка его не меняла?','Как понять, что товара F нет ни в одном файле?','Что станет с ценой E, если питание пропадёт до сброса на диск?','Почему удалённый товар B не появится из старого файла?','Как собрать цены от B до D из двух файлов без повторов?'][mode]
 let ram=new Map(),fixed=[],log=[],files=[],out=[],serial=0,reads=0
 const sorted=m=>[...m].sort(([a],[b])=>a.localeCompare(b))
 const fmt=([k,v])=>slot(k,v)
 const row=(name,values,focus)=>values.map(v=>(focus===name||focus===name+':'+v.split('·')[0]?'+':'')+v)
 function shot(phase,action,why,focus='',details={}){
  const lanes={'WAL · диск':row('log',log.map(fmt),focus),'MemTable · ОЗУ':row('ram',sorted(ram).map(fmt),focus)}
  if(fixed.length)lanes['Заморожена']=fixed.map(fmt)
  for(const [name,data] of files)lanes[name+' · диск']=row(name,data.map(fmt),focus)
  step(phase,action,why,{...lanes,...details})
 }
 shot('Запись S'+(serial+1),goal,'У магазина пять товаров A…E. B·20 означает «товар B стоит 20 ₽». Для примера лимит памяти — три разных ключа, а блок файла вмещает две записи.')
 function put(k,v){
  log.push([k,v])
  shot('Запись S'+(serial+1),v==='×'?'DELETE '+k:'PUT '+k+' = '+v+' ₽','Прежде чем подтвердить изменение, сохраняем его в Write-Ahead Log (журнале предзаписи). Записи идут в порядке поступления. Чтение по ключу в обычном режиме этот журнал не перебирает.','log:'+k)
  ram.set(k,v)
  shot('Запись S'+(serial+1),'MemTable ← '+slot(k,v),v==='×'?'Маркер удаления (tombstone) перекрывает старую цену. Стирать B только из памяти опасно — он сохранился на диске.':'Вставляем в упорядоченную структуру в памяти. Здесь показан обход дерева по ключу. Сравни порядок в памяти и журнале. '+ram.size+' из 3 мест занято.','ram:'+k)
 }
 function flush(){
  const name='S'+(++serial)
  fixed=sorted(ram);ram=new Map()
  shot('Сброс '+name,'Лимит достигнут · замораживаем дерево','Новые записи теперь могут идти в другую MemTable. До завершения сброса старую всё ещё можно читать. Журнал пока нужен.')
  files.unshift([name,fixed])
  shot('Сброс '+name,'Flush → '+name,'Sorted String Table (SSTable) — неизменяемый файл. Последовательно пишем уже упорядоченные пары, затем индекс блоков и фильтр. В этой модели один ключ встречается в файле один раз. Символ ▸ отмечает начало блока.',name,{'Блоки':fixed.map((e,i)=>(i%2===0?'▸ ':'')+fmt(e))})
  fixed=[];log=[]
  shot('Сброс '+name,'Файл '+name+' зарегистрирован','Файл надёжно сохранён и включён в набор для чтения. Теперь можно освободить замороженную память и удалить только покрытый этим сбросом участок журнала. Новые файлы показаны сверху.',name)
 }
 put('C',30);put('A',10);put('B',20);flush()
 put('E',50)
 if(mode===3){
  ram.clear()
  shot('Сбой','Пропало питание','Содержимое оперативной памяти потеряно. S1 и сохранённая запись E·50 в журнале остались на диске.','log')
  for(const [k,v] of log)ram.set(k,v)
  shot('Сбой','Replay · повтор журнала','Читаем сохранённые после последнего сброса записи по порядку и заново строим MemTable. Для A, B и C повтор не нужен.','ram')
 }
 put('B',mode===4?'×':25)
 shot('Проверка B','GET B до сброса','Сначала проверяем самое свежее состояние. '+(mode===4?'Находим маркер удаления и прекращаем поиск.':'Возвращаем 25 ₽ из памяти.')+' Читать старую цену B·20 в S1 не требуется.','ram:B')
 put('D',40);flush()
 const answer=v=>v==='×'?'товар удалён':v+' ₽'
 // A small teaching filter. Each key sets two positions in an eight-bit array.
 function hash(k){const n=k.charCodeAt(0)-65;return [n%8,(n+4)%8]}
 function get(k){
  reads=0
  shot('Поиск','GET '+k+' · начинаем с памяти','Активная MemTable пуста, замороженных деревьев нет. Проверим SSTable от новой к старой. Внизу считаем только прочитанные блоки данных, без метаданных.')
  for(const [name,data] of files){
   const bits=Array(8).fill(0)
   for(const [a] of data)for(const h of hash(a))bits[h]=1
   const test=hash(k),maybe=test.every(i=>bits[i])
   shot('Поиск','Bloom · '+name+' · '+(maybe?'возможно есть':'точно нет'),'При построении файла каждый ключ выставил два бита. Для '+k+' смотрим позиции '+test.join(' и ')+' (с нуля). '+(maybe?'Обе единицы могут принадлежать другим ключам. Проверим индекс.':'Есть ноль. Пропускаем файл, не читая блоки данных.'),'',{'Бит → значение':bits.map((b,i)=>(test.includes(i)?b?'?':'-':'')+i+'→'+b),'Блоков прочитано':reads})
   if(!maybe)continue
   const index=data.filter((_,i)=>i%2===0).map(([a],i)=>[a,i+1])
   const block=index.findLastIndex(([a])=>a<=k)
   shot('Поиск','Разреженный индекс '+name,'Один ориентир на блок, а не на каждый товар. Выбираем последнюю начальную букву, которая не больше '+k+'. '+(block<0?'Ключ левее первого блока.':'Переходим к блоку №'+(block+1)+'.'),'',{'Ключ → блок':marked(index.map(([a,b])=>a+' → '+b),block)})
   if(block<0)continue
   const chunk=data.slice(2*block,2*block+2);reads++
   for(const [a,v] of chunk){
    shot('Поиск',name+' · сравниваем '+a+' и '+k,a===k?'Ключ совпал. Результат — '+answer(v)+'. Старые версии больше не проверяем.':a<k?(a===chunk.at(-1)[0]?'Блок закончился. Ключ в нём отсутствует. Фильтр дал ложное совпадение, можно перейти к следующему файлу.':'Ключ меньше нужного. Проверим следующую пару в блоке.'):'Мы уже прошли место ключа. В этом файле его нет.',name+':'+a,{['Блок №'+(block+1)]:chunk.map(e=>(e[0]===a?'+':'')+fmt(e)),'Блоков прочитано':reads})
    if(a===k)return v
    if(a>k)break
   }
  }
  shot('Поиск','GET '+k+' · нет такого товара','Проверили все возможные источники. В этом примере F дал ложное совпадение в обоих фильтрах, поэтому прочитали два блока. Для C фильтр S2 экономит одно чтение.','',{'Блоков прочитано':reads})
 }
 const before=mode===5?null:get(key)
 const [[,fresh],[,old]]=files
 let i=0,j=0
 const phase=mode===5?'Диапазон':'Слияние'
 shot(phase,mode===5?'SCAN B…D · два курсора':'Compaction · два курсора',mode===5?'Начинаем с первого ключа не меньше B в каждом файле. Как и при слиянии, выбираем меньший ключ, а при равенстве — более свежую версию.':'Фоновой задаче достаточно держать текущие блоки файлов. Сравниваем первые непрочитанные ключи и пишем результат по возрастанию. Исходные файлы ещё доступны читателям.')
 if(mode===5){i=fresh.findIndex(([a])=>a>='B');j=old.findIndex(([a])=>a>='B')}
 while(i<fresh.length||j<old.length){
  const x=fresh[i],y=old[j],takeX=!y||!!x&&x[0]<=y[0],equal=!!x&&!!y&&x[0]===y[0],pair=takeX?x:y
  if(mode===5&&pair[0]>'D')break
  const desc=equal?'Одинаковый ключ. Берём версию из S2 и сдвигаем оба курсора. S1 содержит устаревшую цену.':x&&y?'Берём меньший ключ. Сдвигаем только курсор '+(takeX?'S2.':'S1.'):'Один поток закончился. Копируем остаток другого по порядку.'
  if(pair[1]!=='×')out.push(pair)
  step(phase,(x?fmt(x):'конец')+'  ↔  '+(y?fmt(y):'конец'),desc+(pair[1]==='×'?' В примере объединены все версии и нет старых снимков, поэтому маркер и старую запись можно отбросить вместе.':''),
   {'S2 · новый':marked(fresh.map(fmt),i),'S1 · старый':marked(old.map(fmt),j),[mode===5?'Ответ':'Новый файл']:marked(out.map(fmt),pair[1]==='×'?-1:out.length-1)})
  if(takeX)i++
  if(!takeX||equal)j++
 }
 if(mode===5){
  shot('Итог','Три цены от B до D','E больше верхней границы, A меньше нижней. B встречается в результате один раз. Чтение диапазона не переписывает файлы.','',{'Ответ':out.map(fmt)})
 }else{
  files=[['S3',out]]
  shot('Итог','S3 опубликован · проверяем GET '+key,'Построены новые ориентиры и фильтр. Старые файлы можно освободить, когда их отпустят читатели. Ответ не изменился. При записи мы заплатили за фоновое слияние, зато теперь для поиска достаточно одного файла.','S3:'+key,{'До слияния':before===undefined?'нет':answer(before),'После':out.some(e=>e[0]===key)?answer(out.find(e=>e[0]===key)[1]):'нет'})
 }
 for(const frame of frames)frame.lsm=true
 return frames
},'Строки 583–592 · учебная модель без активных снимков. Размеры блоков и функции фильтра условны.')
study('joins',[7,3],[74,147,27],'JOIN · соединение клиентов и заказов',['Nested Loop','Index Nested Loop','Hash Join','Merge Join'],mode=>{
 const {frames,step}=recorder(),people=['1 Ира','2 Лев','3 Макс'],orders=['1 чай','1 мёд','3 сок','4 рис'],result=[]
 const state=(i,j,mid={})=>({'Клиенты':marked(people,i),'Заказы':marked(orders,j),...mid,'Пары':result})
 const emit=(i,j)=>result.push(people[i].slice(2)+' · '+orders[j].slice(2))
 step('Вход','Кто что заказал?','Соединяем по номеру клиента. У Иры две покупки, у Льва ни одной. Заказ 4 относится к клиенту за пределами выборки. Во всех четырёх случаях это INNER JOIN.',state())
 let tests=0
 if(mode<2){
  const idx={'1':[0,1],'3':[2],'4':[3]}
  for(const [i,p] of people.entries()){
   const js=mode?idx[p[0]]||[]:orders.map((_,j)=>j)
   const extra=mode?{'Индекс':['1 → 1,2','3 → 3','4 → 4'].map(x=>(x[0]===p[0]?'+':'')+x)}:{}
   step('Внешний цикл',p,mode?js.length?'По номеру клиента находим в индексе позиции заказов. В другие строки заходить не нужно.':'Ключа нет, сразу переходим к следующему клиенту.':'Для нового клиента возвращаемся к началу списка заказов.',state(i,-1,extra))
   for(const j of js){
    const ok=p[0]===orders[j][0]
    if(ok)emit(i,j)
    step('Внутренний цикл','Проверка '+(++tests)+' · '+p[0]+(ok?' = ':' ≠ ')+orders[j][0],ok?'Добавляем пару. Проверяем и остальные заказы этого клиента.':'Ключи различны. В результат ничего не добавляем.',state(i,j,extra))
   }
  }
 }else if(mode===2){
  const buckets=[[],[]],table=()=>({'Хеш-таблица':buckets.map((xs,n)=>n+' → '+(xs.map(i=>people[i]).join(', ')||'∅'))})
  people.forEach((v,i)=>{
   const h=v[0]%2;buckets[h].push(i)
   step('Build','Ключ '+v[0]+' mod 2 → '+h,'В памяти строим две учебные корзины по меньшему набору. Ключи 1 и 3 попадут в одну корзину.',state(i,-1,table()))
  })
  orders.forEach((o,j)=>{
   for(const i of buckets[o[0]%2]){
    const ok=people[i][0]===o[0]
    if(ok)emit(i,j)
    tests++
    step('Probe',o+' → корзина '+o[0]%2,ok?'Равенство подтверждено, сохраняем пару. Проверим остальных кандидатов этой корзины.':'Коллизия. Совпало только значение хеша, ключи различны.',state(i,j,table()))
   }
  })
 }else{
  let i=0,j=0
  step('Сортировка','Оба потока по возрастанию','В примере номера уже упорядочены. Иначе для этого способа может потребоваться сортировка.',state(0,0))
  while(i<people.length&&j<orders.length){
   const a=people[i][0],b=orders[j][0]
   if(a===b)emit(i,j)
   tests++
   step('Слияние',a+(a===b?' = ':a<b?' < ':' > ')+b,a===b?'Клиент уникален, а покупок может быть несколько. Оставляем указатель на клиенте и сдвигаем заказ.':'Сдвигаем указатель меньшего ключа. В другом потоке ключи дальше только возрастают.',state(i,j))
   if(a<b)i++;else j++
  }
 }
 step('Итог','Получили '+result.length+' пары','Сравнений ключей в показанном цикле — '+tests+'. Здесь не посчитаны построение индекса, сортировка и вычисление хеша. Сравни способ получения тех же пар в других режимах.',state())
 return frames
})
study('sort',[7],[75,76],'Сортировка · цены витрины',['Quicksort','Top-N · две минимальные','External Merge','Gather Merge'],mode=>{
 const {frames,step}=recorder(),xs=[7,2,9,4,1,6],asc=(a,b)=>a-b
 step('Вход',mode===1?'ORDER BY price LIMIT 2':'ORDER BY price','Нужно вывести цены по возрастанию. Единица измерения — сотни рублей.',{'Цены':xs})
 if(mode===0){
  function quick(a){
   if(a.length<2)return a
   const pivot=a[Math.floor(a.length/2)],left=[],right=[],same=[]
   a.forEach((n,i)=>{
    ;(n<pivot?left:n>pivot?right:same).push(n)
    step('Разбиение','Опорный элемент '+pivot,'Сравниваем '+n+' с опорным. Элементы меньше него пойдут в левую часть, больше — в правую. Отдельно оставляем равные.',{'Подмассив':marked(a,i),'Меньше':left,'Равны':same,'Больше':right})
   })
   const sorted=[...quick(left),...same,...quick(right)]
   step('Возврат','Часть отсортирована','В частях длины 0 или 1 сортировать нечего. Теперь можем вернуть результат на уровень выше.',{'Исходная часть':a,'Результат':sorted})
   return sorted
  }
  quick(xs)
 }else if(mode===1){
  let heap=[]
  xs.forEach((x,i)=>{
   const keep=heap.length<2||x<heap[0],prev=heap[0]
   if(keep)heap=[...heap,x].sort(asc).slice(0,2).reverse()
   step('Куча','Читаем '+x,i<2?'Заполняем два места. В корне держим большую из оставленных цен.':keep?'Цена меньше '+prev+'. Вытесняем прежний максимум и восстанавливаем кучу.':'Цена не меньше '+prev+'. Для первой двойки этот товар уже не нужен.',{'Поток':marked(xs,i),'Корень':'+'+heap[0],'Потомок':heap.slice(1)})
  })
  step('Итог','Две лучшие цены','По прочтении всего входа сортируем только оставшиеся элементы.',{'Результат':heap.reverse()})
 }else{
  let files=[],out=[]
  for(let k=0;k<2;k++){
   const part=xs.slice(3*k,3*k+3)
   files.push(part.slice().sort(asc))
   step('Серии',mode===2?'Записываем серию '+(k+1):'Работник '+(k+1),mode===2?'В память входят только три числа. Сортируем порцию и сохраняем как временный файл.':'У каждого процесса своя порция. Он передаёт отсортированный поток ведущему.',{'Порция':part,'По порядку':files[k]})
  }
  const pos=[0,0]
  while(out.length<xs.length){
   const pick=(files[0][pos[0]]??Infinity)<(files[1][pos[1]]??Infinity)?0:1
   out.push(files[pick][pos[pick]])
   step('Слияние','Забираем '+out.at(-1),'Выбираем меньшую из доступных голов потоков. Двигается только курсор '+(pick+1)+'. '+(mode===3?'Обычный Gather мог бы нарушить порядок.':'Считывать обе серии целиком в память не требуется.'),{'Поток 1':marked(files[0],pos[0]),'Поток 2':marked(files[1],pos[1]),'Результат':out})
   pos[pick]++
  }
 }
 return frames
})
study('group',[7,3],[75,34,31],'Агрегация и окна',['Hash Aggregate','Group Aggregate','Окно · последние две покупки'],mode=>{
 const {frames,step}=recorder(),xs=[['Ира',4],['Лев',8],['Ира',7],['Ира',2],['Лев',5]]
 const sums=new Map(),out=[]
 step('Вход',mode===2?'Сумма по двум строкам':'Сколько заплатил каждый?','Каждая пара содержит имя клиента и сумму покупки. Порядок на входе соответствует времени.',{'Чеки':xs.map(x=>slot(...x))})
 if(mode)xs.sort((a,b)=>a[0].localeCompare(b[0],'ru'))
 xs.forEach(([who,cost],i)=>{
  const change=i&&xs[i-1][0]!==who
  if(change&&mode===1){out.push(...pairs(sums));sums.clear()}
  const prev=mode===2?(!i||change?0:xs[i-1][1]):sums.get(who)||0
  if(mode===2)out.push(slot(who,prev+cost))
  else sums.set(who,prev+cost)
  step('Расчёт',who+' · '+prev+' + '+cost+' = '+(prev+cost),['Находим в хеш-таблице накопитель по имени. Обновляем только его. Порядок входа не важен.',change?'Клиент сменился. Выдаём итог предыдущего и начинаем новую группу.':'После сортировки по клиенту держим сумму одной текущей группы.','PARTITION BY клиент ORDER BY время. Рамка ROWS BETWEEN 1 PRECEDING AND CURRENT ROW включает предыдущий чек этого клиента и текущий. На границе раздела начинаем заново.'][mode],{'Чеки':marked(xs.map(x=>slot(...x)),i,mode===2&&!change?i-1:-1),...(mode!==2?{'В памяти':pairs(sums)}:{}),'Выдано':out})
 })
 step('Итог',mode===2?'Пять строк':'Две строки',mode===2?'Каждая исходная покупка сохранилась вместе со своей скользящей суммой.':'Завершаем оставшиеся группы. Теперь одна строка соответствует одному клиенту.',{'Результат':[...out,...pairs(sums)]})
 return frames
})
study('closure',[4],[36,37,39,40,41,44,128,129],'Замыкание и декомпозиция',['Студент + курс','Только студент','Студент + куратор'],mode=>{
 const {frames,step}=recorder(),start=[['студент','курс'],['студент'],['студент','куратор']][mode],known=new Set(start)
 const rules=[[['группа'],'куратор'],[['студент'],'группа'],[['студент','курс'],'балл']]
 const show=i=>({'Исходные':start,'Зависимости':marked(rules.map(([lhs,rhs])=>lhs.join(' + ')+' → '+rhs),i),'Замыкание':[...known]})
 step('Старт','Можно ли определить всю ведомость?','В отношении пять атрибутов. Известно то, с чего начали. Куратор может вести несколько групп, поэтому обратной зависимости нет.',show())
 let round=0,changed
 do{
  changed=false;round++
  rules.forEach(([lhs,rhs],i)=>{
   const missing=lhs.filter(a=>!known.has(a)),add=!missing.length&&!known.has(rhs)
   if(add){known.add(rhs);changed=true}
   step('Проход '+round,lhs.join(' + ')+' → '+rhs,missing.length?'Пока неизвестно поле «'+missing.join(', ')+'». Вернёмся после других правил.':add?'Левая часть целиком известна, добавляем «'+rhs+'».':'Правая часть уже известна.',show(i))
  })
 }while(changed)
 const key=['студент','курс','балл','группа','куратор'].every(x=>known.has(x))
 step('Проверка',key?'Минимальный ключ':'Не суперключ',key?'Замыкание покрывает все столбцы. Студент и курс не встречаются справа, поэтому убрать ни один из них нельзя.':'Последний проход ничего не добавил. Не хватает курса и балла.',show())
 step('2НФ','Отделяем частичную зависимость','Группа определяется студентом, без курса. Выносим сведения о студенте из ведомости. Общий атрибут «студент» однозначно задаёт строку справочника.',{'Результаты':'студент|курс|балл','Студенты':'студент|группа|куратор'})
 step('3НФ','Отделяем транзитивную зависимость','Куратор определяется группой. После переноса смена куратора затронет одну запись. Обратное соединение по ключам восстанавливает строки.',{'Результаты':'студент|курс|балл','Студенты':'студент|группа','Группы':'группа|куратор'})
 return frames
})
study('bfs',[2,3,10],[13,18,33,99,160],'Обход графа и рекурсивный CTE',['Подчинённые','С обратным ребром'],mode=>{
 const {frames,step}=recorder(),adj={'Анна':['Лев','Ира'],'Лев':['Борис'],'Ира':['Вера'],'Вера':mode?['Анна']:[]},seen=new Set(['Анна'])
 let work=['Анна'],depth=0
 const state=(i,next)=>({'Рёбра':Object.entries(adj).filter(([,v])=>v.length).map(([k,v])=>k+' → '+v.join(', ')),'Текущий уровень':marked(work,i),'Следующий':next,'Найдены':[...seen]})
 step('База','Начинаем с директора Анны','Начальная часть WITH RECURSIVE записывает директора в рабочую таблицу. Храним множество посещённых ID, как при UNION по одному ID.',state(-1,[]))
 while(work.length){
  const next=[]
  work.forEach((v,i)=>{
   const children=adj[v]||[],added=children.filter(x=>!seen.has(x))
   for(const x of added){seen.add(x);next.push(x)}
   step('Обход','Глубина '+depth+' · '+v,added.length?'Ищем строки, где manager_id равен ID выбранного сотрудника. Новые имена попадут в следующий уровень.':children.length?'Анна уже посещена. Отбрасываем повтор. Если хранить ещё и глубину, одного UNION может быть мало, нужна проверка пути.':'У этого сотрудника нет прямых подчинённых.',state(i,next))
  })
  work=next;depth++
 }
 step('Итог','Следующий уровень пуст','Рекурсия завершается. Исключаем исходного директора из выдачи. Порядок строк SQL-результата задаётся отдельно через ORDER BY.',{'Подчинённые':[...seen].slice(1)})
 return frames
})
const ssiText=[
 ['WR · Write → Read (запись → чтение)','T₁ записала остаток 9 и зафиксировалась. T₂ прочитала именно её версию 9. В последовательной истории T₁ должна быть раньше T₂.'],
 ['WW · Write → Write (запись → запись)','T₁ создала версию 9, T₂ заменила её версией 8. Направление задаёт порядок версий. Попытка двух параллельных транзакций обновить одну строку может привести к ожиданию и ошибке уже при Repeatable Read.'],
 ['RW · Read → Write (чтение → запись)','T₁ видит прежнее значение 10. У T₂ новая версия 9, невидимая снимку T₁. Стрелка идёт от читателя к писателю, даже если физически T₂ успела записать раньше чтения. Это антизависимость. Подходит и вставка в ранее прочитанный пустой диапазон.'],
 ['Опасная структура','Tᵢₙ —rw→ Tₚᵢᵥₒₜ —rw→ Tₒᵤₜ. У средней транзакции есть входящая и исходящая RW-связи с конкурентными транзакциями. Крайние вершины могут совпасть. В цикле при снимочной изоляции есть такая пара, где Tₒᵤₜ фиксируется первой в цикле. PostgreSQL учитывает порядок фиксации. Обратное неверно — две стрелки ещё не доказывают цикл, поэтому возможна лишняя отмена.'],
 ['Как обнаруживают конфликт','SIReadLock отмечает прочитанные данные. В зависимости от плана отметки ставятся на кортежи, страницы или отношение и могут сохраняться после COMMIT. Они позволяют заметить пересечение с записью, не заставляя писателя ждать. FOR UPDATE, напротив, может заставить писателя ждать.'],
 ['Что уже обеспечивает снимок','В PostgreSQL Repeatable Read исключает грязное чтение, неповторяемое чтение и видимые фантомы. Конкурентная запись поверх изменённой после снимка строки может завершиться ошибкой 40001. Но две транзакции всё ещё могут принять несовместимые решения и изменить разные строки.'],
 ['Что добавляет SSI','Serializable Snapshot Isolation (сериализуемая снимочная изоляция) предотвращает аномалии сериализации, в том числе write skew (перекос записи) и конфликты решений по отсутствующим строкам. Для этого все участники проверки правила должны использовать Serializable. Сама проверка должна присутствовать в транзакции. SSI не угадывает бизнес-правило и не исключает взаимоблокировки.'],
 ['После SQLSTATE 40001','Отмени неуспешную попытку и повтори всю транзакцию с новым снимком, включая чтение и решение. Повторять только COMMIT бесполезно. Внешние действия вроде отправки письма нужно согласовать с успешной фиксацией.']
]
function ssiGuide(){
 return '<section class="ssi-notes"><h3>Как читать граф зависимостей</h3><p>Стрелка T₁ → T₂ означает, что при последовательном выполнении T₁ должна идти раньше T₂. R означает чтение, W — запись. Сами зависимости нормальны. Цикл делает последовательный порядок невозможным.</p>'+ssiText.map(([h,p])=>'<p><b>'+esc(h)+'</b><br>'+esc(p)+'</p>').join('')+'<div class="links">'+ext('https://www.postgresql.org/docs/current/transaction-iso.html','Уровни изоляции')+ext('https://github.com/postgres/postgres/blob/master/src/backend/storage/lmgr/README-SSI','Реализация SSI')+ext('https://www.vldb.org/pvldb/vol5/p1850_danrkports_vldb2012.pdf','Ports и Grittner · 2012')+'</div></section>'
}
study('ssi',[6],[64,61,62,63,132],'SSI · граф зависимостей',['Перекос записи · SSI','Тот же случай · Repeatable Read','WR · чтение новой версии','WW · смена версий','RW · старый снимок','Бронь · пустой диапазон','Две RW без цикла','Два UPDATE одной строки'],mode=>{
 const {frames,step}=recorder()
 const snap=(phase,title,why,t1,t2,data,edges=[],t3)=>{
  step(phase,title,why,{'T₁':t1,'T₂':t2,...(t3?{'T₃':t3}:{}),'В базе':data})
  frames.at(-1).edges=edges
 }
 if(mode<=1||mode===5){
  const room=mode===5,rr=mode===1,init=room?'Нет пересечений':'Ира дежурит|Лев дежурит',one=room?'Бронь Иры 12–13':'Ира ушла|Лев дежурит'
  const check=room?'Проверить 12–13':'Сколько дежурных?',seen=room?'Свободно':'Вижу двоих'
  const a=room?'INSERT Ира':'Ира снимает смену',b=room?'INSERT Лев':'Лев снимает смену'
  snap('Снимки',rr?'Repeatable Read':'Serializable',room?'Переговорная пока свободна. Каждая транзакция проверяет пересечение, затем вставляет отдельную бронь. Дополнительного ограничения на пересечение здесь нет.':'Хотя бы один врач должен остаться. Перед уходом каждый считает дежурных и уходит, только если есть замена.',check,check,init)
  snap('Снимки','Одинаковый ответ',rr?'Оба решения приняты по исходному снимку.':'Оба запроса прочитали одно условие. SIReadLock поможет заметить записи, которые повлияли бы на результат.',seen,seen,init)
  snap('Записи','Сначала пишет T₁','T₂ уже читала состояние без этой записи. Если поставить T₁ перед T₂, T₂ получила бы другой ответ. Поэтому T₂ должна стоять раньше T₁.',a,seen,init,['21rw'])
  const cycle=['21rw','12rw']
  snap('Записи','Теперь пишет T₂','T₁ тоже не видела изменения T₂. Появляется обратная антизависимость. Изменены разные строки, конфликта WW между ними нет. Обе записи пока не зафиксированы.',a,b,init,cycle)
  snap('Проверка','T₁ → T₂ → T₁','Для последовательного порядка теперь каждая должна идти первой. '+(rr?'Снимочная изоляция не проверяет этот цикл. Показываем граф для разбора.':'Две соседние RW-связи образовали цикл. SSI не даст обеим транзакциям зафиксироваться. Крайние вершины здесь совпадают.'),a,b,init,cycle)
  snap('Решение','COMMIT T₁','Рассмотрим один возможный исход. Изменение Иры подтверждено. Вторая транзакция принимала решение со старым снимком.','COMMIT',b,one,cycle)
  if(rr)snap('Итог','Оба COMMIT успешны','Произошёл write skew. При последовательном выполнении второй врач увидел бы одного дежурного и остался.','COMMIT','COMMIT','-Никого нет',cycle)
  else{
   snap('Решение','T₂ · SQLSTATE 40001','Одна попытка отменена. Точный момент ошибки и выбор жертвы могут различаться. Перезапускаем транзакцию целиком.','COMMIT','Отмена',one)
   snap('Итог','Повтор с новым снимком',room?'Новый запрос находит пересекающуюся бронь. Вторая вставка больше не нужна.':'Лев видит одного дежурного. Проверка больше не разрешает уход, правило сохранено.','COMMIT',room?'Занято':'Остаюсь',one,['12wr'])
  }
 }else if(mode===6){
  snap('Начало','Три операции в магазине','T₁ читает A и будет писать C. T₂ читает B и меняет A. T₃ меняет B. Других пересечений нет.','R(A)','R(B)','A=0|B=0|C=0',[],'BEGIN')
  snap('Связи','T₂ изменяет A','T₁ видела старое A. Ставим первую стрелку.','R(A)','W(A=1)','A=0|B=0|C=0',['12rw'],'BEGIN')
  snap('Связи','T₃ изменяет B','T₂ видела старое B. Возникает вторая стрелка, T₂ оказывается в середине цепочки.','W(C=1)','W(A=1)','A=0|B=0|C=0',['12rw','23rw'],'W(B=1)')
  snap('Итог','T₃ фиксируется первой','Обратного пути из T₃ в T₁ нет. Последовательность T₁, T₂, T₃ объясняет все чтения. При такой структуре SSI может отменить попытку из предосторожности, не выясняя весь граф.','W(C=1)','W(A=1)','A=0|B=1|C=0',['12rw','23rw'],'COMMIT')
 }else{
  const wr=mode===2,ww=mode===3,rw=mode===4
  snap('Начало','Остаток на складе · 10',rw?'T₁ получает снимок до изменения остатка.':mode===7?'Обе транзакции читают одну версию в Repeatable Read.':'Рассмотрим две последовательные транзакции. У первой задача уменьшить остаток на единицу.',rw?'Снимок':mode===7?'R(10)':'BEGIN',mode===7?'R(10)':rw?'BEGIN':'—','10')
  if(rw){
   snap('Запись','T₂ меняет 10 на 9','Изменение зафиксировано после создания снимка T₁.','Снимок','W(9) · COMMIT','9')
   snap('Чтение','T₁ читает старое 10','T₁ логически предшествует T₂, хотя SELECT выполнен позже. Новая версия ей невидима.','R(10)','COMMIT','9',['12rw'])
   snap('Итог','Одна RW допустима','Порядок T₁, затем T₂ объясняет оба результата. Антизависимость сама по себе не требует отката.','COMMIT','COMMIT','9',['12rw'])
  }else if(mode===7){
   snap('Запись','T₁ меняет ту же строку','Вторая попытка записи ждёт освобождения строки. Это ожидание блокировки, не стрелка сериализации.','W(9)','UPDATE · ждёт','10')
   snap('Проверка','T₁ фиксирует изменение','Строка изменилась после создания снимка T₂.','COMMIT','Просыпается','9')
   snap('Итог','T₂ · 40001','Уже Repeatable Read в PostgreSQL не даёт затереть конкурентную версию строки. Для такого конфликта не нужен поиск цепочки RW.','COMMIT','Отмена','9')
  }else{
   snap('Запись','T₁ записывает 9','После фиксации запускаем T₂. Новая версия доступна её снимку.','W(9) · COMMIT','BEGIN','9')
   snap('Версия',wr?'T₂ получает 9':'T₂ заменяет 9 на 8',wr?'Читатель использовал результат писателя. Ребро направлено от писателя.':'Показан порядок соседних версий. Если вторая транзакция также читает 9, между ними будет и WR.','COMMIT',wr?'R(9)':'W(8)','9',[ww?'12ww':'12wr'])
   snap('Итог','Допустимый порядок T₁, T₂','Такое ребро согласуется с порядком версий и не вызывает отмены само по себе. Для поиска опасной структуры SSI отслеживает RW между конкурентными транзакциями.','COMMIT','COMMIT',wr?'9':'8',[ww?'12ww':'12wr'])
  }
 }
 return frames
})
function dependencyPlot(f){
 const three='T₃' in Object.fromEntries(f.lanes)
 const coords=three?[38,180,322]:[75,285]
 const paths=f.edges.map(edge=>{
  const [a,b]=edge,dir=a<b?1:-1,x=coords[a-1],y=coords[b-1],cy=dir===1?28:78
  return '<path d="M'+(x+dir*21)+' 53 Q'+((x+y)/2)+' '+(2*cy-53)+' '+(y-dir*23)+' 53" fill="none" stroke="currentColor" stroke-width="2"/><path d="M'+(y-dir*23)+' 53 l'+(-dir*11)+' '+(-dir*1)+' l'+(dir*5)+' '+(-dir*9)+'Z" fill="currentColor"/><text x="'+((x+y)/2)+'" y="'+(cy-dir*12+4)+'">'+edge.slice(2).toUpperCase()+'</text>'
 }).join('')
 return '<svg class="sim-graph" role="img" aria-label="'+esc(f.edges.map(e=>'T'+e[0]+' '+e.slice(2)+' → T'+e[1]).join(', ')||'Зависимостей пока нет')+'" viewBox="0 0 360 106">'+paths+coords.map((x,i)=>'<circle cx="'+x+'" cy="53" r="21" fill="none" stroke="currentColor" stroke-width="2"/><text x="'+x+'" y="58">T'+(i+1)+'</text>').join('')+'</svg>'
}
// Keep the controls in place when stepping, including during automatic playback.
function simFrame(frames,index){
 const f=frames[index],prev=frames[index-1],before=new Map(prev?.lanes||[])
 const rows=f.lanes.map(([label,vals])=>{
  const old=before.get(label)
  const cells=vals.map((s,i)=>{
   const css={'+':'focus-cell','?':'candidate','-':'discarded'}[s[0]]||''
   const changed=old&&old[i]!==s
   return '<span class="'+css+(changed?' sim-new':'')+'">'+esc(css?s.slice(1):s)+'</span>'
  }).join('')
  return '<div class="sim-lane"><b>'+esc(label)+'</b><div>'+(cells||'<i>пусто</i>')+'</div></div>'
 }).join('')
 return '<div class="sim-caption"><small>'+esc(f.phase)+' · '+(index+1)+' / '+frames.length+'</small><h4>'+esc(f.action)+'</h4><p>'+esc(f.why)+'</p></div>'+(f.lsm?lsmPath(f):'')+(f.tree?memPlot(f.tree):'')+(f.edges?dependencyPlot(f):'')+'<div class="sim-board">'+rows+'</div>'
}
function simulator(key,mode=0){
 const s=studies[key]
 if(!Number.isInteger(mode)||!s.cases[mode])mode=0
 const frames=s.build(mode)
 const phases=frames.map((f,i)=>i===0||frames[i-1].phase!==f.phase?'<button type="button" data-go="'+i+'" aria-pressed="'+(i===0)+'">'+esc(f.phase)+'</button>':'').join('')
 const choose=s.cases.map((title,i)=>'<option value="'+i+'" '+(i===mode?'selected':'')+'>'+esc(title)+'</option>').join('')
 return '<section class="simulator" data-sim="'+key+'" data-at="0"><header><span>Пошаговый разбор</span><h3>'+esc(s.title)+'</h3></header>'+(s.cases.length>1?'<label>Сценарий<select data-scenario aria-label="Сценарий">'+choose+'</select></label>':'')+'<div class="sim-steps">'+phases+'</div><div class="sim-tools"><button type="button" data-go="start" title="С начала" aria-label="С начала">↺</button><button type="button" data-go="prev" disabled>Назад</button><button type="button" data-go="play">▶ Авто</button><button type="button" data-go="next">Дальше →</button></div><input type="range" min="0" max="'+(frames.length-1)+'" step="1" value="0" data-scrub aria-label="Шаг алгоритма"><div data-scene aria-live="polite">'+simFrame(frames,0)+'</div>'+(s.source?'<p class="sim-source">'+esc(s.source)+'</p>':'')+'</section>'
}
const simCache=new WeakMap()
let runningSim=null
function pauseSim(){
 if(!runningSim)return
 clearInterval(runningSim.timer)
 runningSim.box.querySelector('[data-go=play]').textContent='▶ Авто'
 runningSim=null
}
function simMove(box,value){
 let frames=simCache.get(box)
 if(!frames){
  frames=studies[box.dataset.sim].build(Number(box.querySelector('[data-scenario]')?.value||0))
  simCache.set(box,frames)
 }
 const at=Math.min(frames.length-1,Math.max(0,value))
 box.dataset.at=at
 box.querySelector('[data-scrub]').value=at
 box.querySelector('[data-scene]').innerHTML=simFrame(frames,at)
 box.querySelector('[data-go=prev]').disabled=!at
 const end=at===frames.length-1
 box.querySelector('[data-go=next]').textContent=end?'Сначала ↺':'Дальше →'
 const stages=[...box.querySelectorAll('.sim-steps button')]
 stages.forEach((b,j)=>b.setAttribute('aria-pressed',String(+b.dataset.go<=at&&(!stages[j+1]||+stages[j+1].dataset.go>at))))
 if(end&&runningSim?.box===box)pauseSim()
}
document.addEventListener('click',event=>{
 const btn=event.target.closest?.('[data-go]')
 if(!btn)return
 const box=btn.closest('[data-sim]')
 if(!box)return
 const at=Number(box.dataset.at),cmd=btn.dataset.go,last=Number(box.querySelector('[data-scrub]').max)
 const wasPlaying=runningSim?.box===box
 pauseSim()
 if(cmd==='play'){
  if(wasPlaying)return
  if(at===last)simMove(box,0)
  btn.textContent='Ⅱ Пауза'
  runningSim={box,timer:setInterval(()=>{
   if(!box.isConnected||document.hidden||!box.getClientRects().length){pauseSim();return}
   simMove(box,Number(box.dataset.at)+1)
  },4800)}
  return
 }
 simMove(box,cmd==='prev'?at-1:cmd==='next'?(at===last?0:at+1):cmd==='start'?0:Number(cmd))
})
document.addEventListener('input',e=>{
 if(!e.target.matches?.('[data-scrub]'))return
 pauseSim()
 simMove(e.target.closest('[data-sim]'),Number(e.target.value))
})
document.addEventListener('change',e=>{
 if(!e.target.matches?.('[data-scenario]'))return
 pauseSim()
 const box=e.target.closest('[data-sim]'),temp=document.createElement('template')
 temp.innerHTML=simulator(box.dataset.sim,+e.target.value)
 const fresh=temp.content.firstElementChild
 box.replaceWith(fresh)
 fresh.querySelector('select').focus({preventScroll:true})
})
function simHref(s,t,mode=0){return 'topic/'+t+'/sim'+s.key+'-'+mode}
function simDirectory(t){
 const list=Object.values(studies).filter(s=>s.topics.includes(t)).sort((a,b)=>Number(b.key==='ssi')-Number(a.key==='ssi'))
 if(!list.length)return ''
 const [key,mode]=anchor.slice(3).split('-'),current=list.find(s=>s.key===key)
 return panel(fold('Алгоритмы по шагам · '+list.length,'<div class="sim-list">'+list.map(s=>link(simHref(s,t),esc(s.title),'btn'+(current===s?' primary':''))).join('')+'</div>',list.length<=3&&!current)+(current?'<div id="'+esc(anchor)+'">'+simulator(key,+mode)+(key==='ssi'?ssiGuide():'')+'</div>':''))
}
function simLinks(c){
 const items=Object.values(studies).filter(s=>s.concepts.some(id=>(cardAliases.get(id)??id)===c.id)&&!(s.key==='lsm'&&c.id===57)&&!(s.key==='ssi'&&c.id===64))
 if(!items.length)return ''
 return '<div class="sim-list">'+items.map(s=>link(simHref(s,s.topics.includes(c.t)?c.t:s.topics[0]),'▶ '+esc(s.title),'btn')).join('')+'</div>'
}
function simFind(q,put){
 for(const s of Object.values(studies)){
  const url=simHref(s,s.topics[0])
  if(normalize(s.title).includes(q))put(url,'Алгоритм',s.title)
  else s.cases.forEach((name,i)=>{if(normalize(name).includes(q))put(simHref(s,s.topics[0],i),s.title,name)})
 }
 if(ssiText.some(pair=>normalize(pair.join(' ')).includes(q)))put('topic/6/c64','SSI','RW, WW, WR · зависимости и аномалии')
}
study('files',[1,5],[117,56,131],'Файлы · поиск накладной',['Перебор','Двоичный поиск','Журнал и хеш-индекс'],mode=>{
 const {frames,step}=recorder()
 const values=[7,12,8,2,10,9,1,6],a=mode===1?values.slice().sort((x,y)=>x-y):values
 if(mode===2){
  const log=[],map=new Map()
  for(const [k,v] of [[7,30],[2,50],[7,40],[9,70]]){
   const offset=log.length*8
   log.push(offset+' → '+slot(k,v))
   step('Добавление','Ключ '+k+', сумма '+v,'Учебная запись занимает 8 байт. Добавили её в конец по смещению '+offset+'. Предыдущие записи пока на месте.',{'Сегмент':marked(log,log.length-1),'Ключ → байт':pairs(map)})
   map.set(k,offset)
   step('Индекс','Индекс['+k+'] ← '+offset,'Меняем адрес в памяти. Повторный ключ теперь ведёт к последней версии.',{'Сегмент':log,'Ключ → байт':pairs(map)})
  }
  step('Поиск','Накладная 7 · читаем с байта 16','Второй вариант суммы равен 40. Нужен один переход по смещению, но для ключей требуется место в памяти.',{'Сегмент':marked(log,2),'Ключ → байт':marked(pairs(map),0)})
  step('Сжатие','Уплотняем сегмент','Переносим только последние значения в новый файл. После переноса пересчитываем смещения и переключаем индекс.',{'Новый файл':'0 → 2·50|8 → 7·40|16 → 9·70','Ключ → байт':'2·0|7·8|9·16'})
 }else{
  let l=0,r=a.length-1
  step('Вход','Ищем номер 9',mode?'Файл уже отсортирован. Можно выбрать середину, имея прямой доступ к записям.':'Записи добавляли в порядке поступления. Перескочить сразу в середину рискованно.',{'Файл':a})
  for(let n=1;l<=r;n++){
   const i=mode?Math.floor((l+r)/2):l,x=a[i]
   step('Поиск','Проверка '+n+' · № '+x,x===9?'Накладная найдена в позиции '+(i+1)+'.':!mode?'Не совпало, переходим на одну запись вперёд.':x<9?'Ключ меньше 9, исключаем всю левую часть вместе с ним.':'Ключ больше 9, отбрасываем середину и правую часть.',{'Файл':a.map((v,k)=>(k===i?'+':k<l||k>r?'-':'')+v),'Позиции':(l+1)+' … '+(r+1)})
   if(x===9)break
   if(!mode||x<9)l=i+1;else r=i-1
  }
 }
 return frames
})
study('pages',[5,7],[48,47,53,73,76],'Поиск по страницам',['B+ tree · вставка и split','Seq Scan','Index Scan','Index Only Scan','Bitmap Heap Scan','Кэш страниц'],mode=>{
 const {frames,step}=recorder()
 if(!mode){
  const cells={'Корень':'20','Левый лист':'5|12','Правый лист':'20|28|36'}
  step('Спуск','Добавляем цену 24','В учебном дереве максимум три ключа в листе. Разделитель 20 отправляет все большие либо равные цены вправо.',cells)
  cells['Правый лист']='20|+24|28|36'
  step('Вставка','Четвёртый ключ не помещается','Сначала находим позицию между 20 и 28. Порядок нужен для поиска и чтения диапазона.',cells)
  step('Split','Распределяем записи поровну','Создаём новый лист, переносим старшую половину и обновляем ссылки соседей.',{'Корень':'20','Цепочка':'5 12|→|20 24|→|+28 36'})
  step('Split','Копируем 28 в родителя','Минимум нового листа становится разделителем. В листе запись остаётся. Если родитель переполнится, разбиение пойдёт выше, вплоть до создания нового корня.',{'Корень':'20|+28','Ветви':'<20|20…27|≥28','Листья':'5 12|20 24|28 36'})
  step('Проверка','Ищем 24 ещё раз','20 ≤ 24 < 28. Спускаемся в средний лист и находим нужную цену. Это упрощённая схема B+ дерева, без конкурентных изменений.',{'Корень':'20|28','Ветви':'<20|+20…27|≥28','Лист':'20|+24'})
 }else if(mode===5){
  const cache=[]
  for(const page of [2,3,2,5,3]){
   const hit=cache.includes(page)
   if(!hit)cache.push(page)
   step('Чтение','Блок '+page+' · '+(hit?'hit':'miss'),hit?'Копия уже в shared buffers. Повторно запрашивать страницу у ОС не нужно.':'Блока нет в буферном пуле СУБД. Просим его у ОС, которая может вернуть данные из своего кэша.',{'Запросы':'2|3|2|5|3','В памяти':marked(cache,cache.indexOf(page))})
  }
 }else{
  const heap=['7 чай','9 сок','7 мёд','4 рис','7 кофе','8 хлеб'],hits=[0,2,4],out=[]
  const state=i=>({'Блок A':marked(heap.slice(0,3),i),'Блок B':marked(heap.slice(3),i-3),'Ответ':out})
  step('Вход','Заказы клиента 7','Два блока по три строки. Первая цифра — клиент. Сравни способы получить названия товаров.',state(-1))
  if(mode===4){
   step('Карта','Получаем адреса из индекса','Устанавливаем биты для подходящих позиций. В этом примере карта точная.',{'Адреса':'A1|B2|A3','Биты A':'+1|0|+1','Биты B':'0|+1|0'})
   for(const block of [0,1]){
    for(const i of hits.filter(i=>Math.floor(i/3)===block))out.push(heap[i].slice(2))
    step('Heap Scan','Читаем блок '+(block?'B':'A'),'Посещаем блок один раз, проверяем видимость всех отмеченных строк. При нехватке памяти карта может указывать только страницу, тогда проверяют условие по строкам.',state(block?4:0))
   }
  }else{
   if(mode>1)step('Индекс','Ключ 7 → три позиции',mode===3?'Название уже в INCLUDE. Остаётся проверить видимость страниц.':'В обычном индексе по клиенту нет названия. За ним идём в таблицу.',{'Лист':'7→A1|7→A3|7→B2','Все видимы':'A · да|B · нет'})
   for(const i of mode===1?heap.keys():hits){
    const ok=heap[i].startsWith('7')
    if(ok)out.push(heap[i].slice(2))
    const addr=(i<3?'A':'B')+(1+i%3)
    step('Чтение',addr+' · '+(ok?'подходит':'пропускаем'),mode===3?(i<3?'Страница A отмечена all-visible. Забираем название из индекса, в таблицу не идём.':'Для B бит снят. Видимость версии проверяем в таблице.'):mode===1?'Последовательно читаем строки и проверяем условие client_id = 7.':'По адресу из индекса читаем версию в таблице и проверяем видимость.',mode===3&&i<3?{'Из индекса':'+'+heap[i],'Карта':'A · да|B · нет','Ответ':out}:state(i))
   }
  }
 }
 return frames
})
study('planner',[7,3,11],[68,69,70,71,72,77,114,115,134,144,31],'Путь SELECT и статистика',['От VIEW до результата','Материализованное VIEW','Частое значение','Редкое значение','Порядок JOIN'],mode=>{
 const {frames,step}=recorder()
 if(mode<2){
  const q='SELECT name FROM active WHERE grp = 7'
  step('Разбор','Что попросили?','Нужны активные студенты группы 7. Разбираем ключевые слова и структуру выражения.',{'SQL':q,'Дерево':'name|active|grp = 7'})
  step('Разбор','Семантическая проверка','Находим объект active, связываем поля с ним и проверяем, что сравнение с числом допустимо.',{'Объект':mode?'Materialized View':'View','Поля':'name · text|grp · int'})
  step('Rewriter',mode?'Читаем сохранённые строки':'Раскрываем active',mode?'Определение не подставляется. Снимок данных хранится отдельно и может отстать до REFRESH.':'В дерево добавляется сохранённый запрос. Внешнее условие про группу остаётся. Строки ещё не читались.',{'Источник':mode?'active':'students','Условия':mode?'grp = 7':'active = true|grp = 7'})
  step('План','Выбираем доступ','Для трёх строк в учебном примере выбираем последовательный просмотр. Реальный выбор зависит от стоимости и статистики.',{'План':'Seq Scan|→|Filter|→|name'})
  step('Выполнение','Борис недавно стал активным',mode?'С момента сохранения отчёта он ещё не обновлялся. В нём нет Бориса.':'Обычное представление видит зафиксированное до начала запроса изменение.',{'Источник':mode?'+Ира 7|-Лев 8':'+Ира 7|+Борис 7|-Лев 8','Результат':mode?'Ира':'Ира|Борис'})
  if(mode)step('Обновление','REFRESH MATERIALIZED VIEW active','Выполняем определение заново, обновляем сохранённый набор, затем повторяем SELECT.',{'Источник':'+Ира 7|+Борис 7|-Лев 8','Результат':'Ира|Борис'})
 }else if(mode<4){
  const hot=mode===2,f=hot ? 0.5 : 0.05
  step('Статистика','10 000 заказов · 8 городов','После ANALYZE в списке частых значений два города. Для простоты пропусков нет.',{'MCV':'Москва 50%|Казань 20%','Прочие':'6 городов'})
  step('Оценка',hot?'Москва есть в MCV':'Тула вне MCV',hot?'Берём наблюдаемую частоту Москвы.':'Оставшиеся 30% делим поровну между шестью прочими городами.',{'Доля':hot?'0,50':'(1 − 0,5 − 0,2) / 6 = 0,05'})
  step('Оценка','Ожидаем '+10000*f+' строк','Умножаем долю на размер таблицы. Это оценка до запуска, а не фактическое количество.',{'reltuples':'10 000','Строки':'+'+10000*f})
  step('Проверка','EXPLAIN ANALYZE','Сопоставляем прогноз с фактическим результатом одного прохода. При заметной ошибке проверяют свежесть статистики и зависимость условий.',{'План':10000*f,'Факт':hot?5020:620})
 }else{
  step('Вход','Клиенты K, заказы Z, товары T','Оставили одного клиента. Есть связи K–Z и Z–T. Числа условны.',{'Строки':'K · 1|Z · 1000|T · 50'})
  step('Подмножества','Считаем варианты для пар','Для каждой связанной пары рассматриваем доступные пути и сохраняем выгодные альтернативы. K и T напрямую не связаны.',{'K ⋈ Z':'5 строк · цена 8','Z ⋈ T':'1000 строк · цена 90'})
  step('Расширение','Добавляем третью таблицу','В учебной модели прибавляем оценку следующего соединения. Реальный планировщик учитывает и порядок данных.',{'(K ⋈ Z) ⋈ T':'8 + 10 = 18','K ⋈ (Z ⋈ T)':'90 + 5 = 95'})
  step('Выбор','Расчётная цена 18','Самый дешёвый из рассмотренных планов сначала сужает заказы по клиенту. Цена дана в условных единицах, не в миллисекундах.',{'Порядок':'+K ⋈ Z|→|+⋈ T'})
 }
 return frames
})
study('division',[3],[28,32,25,26],'Деление отношений · кто сдал всё',['Два обязательных','Добавить физику','Пустой набор'],mode=>{
 const {frames,step}=recorder(),required=[['БД','Матан'],['БД','Матан','Физика'],[]][mode],results={'Ира':['БД','Матан'],'Лев':['БД'],'Ася':['Физика','Матан','БД']},ok=[]
 step('Вход','R ÷ S','Кандидаты — студенты, встречающиеся в ведомости R. Для каждого ищем хотя бы один обязательный экзамен из S, которого нет среди сданных.',{'Кандидаты':Object.keys(results),'Обязательные':required})
 for(const [who,list] of Object.entries(results)){
  const miss=required.filter(x=>!list.includes(x))
  step('Проверка',who+' · проверяем каждый предмет','Мысленно вычитаем из обязательного набора все сданные студентом предметы. Лишние предметы не мешают.',{'Нужно':required,'Сдано':list,'Не хватает':miss})
  if(!miss.length)ok.push(who)
  step('Проверка',miss.length?'Есть пропуск':'Пропусков нет',miss.length?'Нашёлся контрпример. Внешний NOT EXISTS ложен.':'Нет обязательного экзамена без соответствующей сдачи. Внешний NOT EXISTS истинен.',{'Кандидат':who,'Результат':ok})
 }
 step('Ответ','Остаются только студенты',required.length?'Набор содержит имена, предметы использовались для проверки.':'Любой кандидат удовлетворяет условию для пустого множества.',{'Результат':ok})
 return frames
})
study('mvcc',[6],[59,60,61,62,63,55],'MVCC · две кассы и один остаток',['Read Committed','Repeatable Read','Потерянное обновление','Проверка версии'],mode=>{
 const {frames,step}=recorder()
 const state=(a,b,v)=>({'Касса A':a,'Касса B':b,'Версии':v})
 step('Чтение','Касса A видит 10 единиц','Один товар покупают в двух кассах. В начале доступна версия v1.',state('SELECT → 10','—','+v1 · 10'))
 step('Изменение','B продаёт одну единицу','UPDATE создаёт версию v2. До фиксации A не увидит её обычным SELECT.',state('SELECT → 10','UPDATE → 9','+v1 · 10|?v2 · 9'))
 step('Фиксация','COMMIT кассы B','Другие транзакции смогут прочитать новую версию в свежем снимке. Старую пока нельзя удалять, если её может видеть активный снимок.',state('Открыта','COMMIT','v1 · 10|+v2 · 9'))
 if(mode<2){
  step('Чтение','A снова выполняет SELECT',mode?'Снимок транзакции сохранён. B зафиксировалась после его создания, поэтому A всё ещё видит 10.':'Каждая команда получает свежий снимок. Вторая видит 9. Это неповторяемое чтение.',state(mode?'SELECT → 10':'SELECT → 9','Закрыта',mode?'+v1 · 10|v2 · 9':'v1 · 10|+v2 · 9'))
  step('Очистка','A завершилась · VACUUM','Когда старых снимков больше нет, место v1 можно переиспользовать. Возвращать диск операционной системе при этом необязательно.',state('COMMIT','Закрыта','+v2 · 9'))
 }else{
  step('Запись','A вычитает 1 из старого числа 10',mode===2?'Приложение при Read Committed безусловно записывает 9. Вторая продажа потерялась.':'Приложение проверяет версию в WHERE. Для v1 изменено 0 строк. Нельзя считать покупку успешной.',state(mode===2?'SET n = 9':'WHERE version = 1','Закрыта',mode===2?'+v3 · 9':'+v2 · 9'))
  step('Итог',mode===2?'Ожидали 8, получили 9':'Повтор по свежей версии',mode===2?'Для такого счётчика можно вычитать прямо в UPDATE с проверкой остатка и числа изменённых строк.':'A читает 9 и меняет на 8 только при совпадении версии 2. Обе продажи учтены.',state('COMMIT','COMMIT',mode===2?'v3 · 9':'+v3 · 8'))
 }
 return frames
})
study('locks',[6],[65,132,153],'2PL · блокировки и взаимоблокировка',['Встречный захват','Единый порядок'],mode=>{
 const {frames,step}=recorder()
 const state=(a,b,wait)=>({'T₁ держит':a,'T₂ держит':b,'Ожидание':wait})
 step('Захват','Два перевода между счетами A и B','В учебном строгом варианте двухфазного блокирования эксклюзивные блокировки держатся до завершения. Обеим транзакциям нужны оба счёта.',state([],[],[]))
 step('Захват','T₁ занимает A','Пока счёт A занят, другая запись в него должна ждать.',state('A',[],[]))
 if(!mode){
  step('Захват','T₂ занимает B','Первый перевод теперь запрашивает B. Ставим стрелку от того, кто ждёт, к владельцу.',state('A','B','T₁ → T₂'))
  step('Ожидание','T₂ тоже запрашивает A','Замкнулся граф ожиданий. Это deadlock. Обе транзакции не могут продвинуться.',state('A','B','T₁ → T₂|T₂ → T₁'))
  step('Разрешение','Например, T₂ получает 40P01','СУБД отменяет одну из транзакций. Блокировки жертвы освобождаются. T₁ может завершить перевод.',state('A|B',[],[]))
 }else{
  step('Ожидание','T₂ тоже начинает с A','Вторая транзакция ждёт и не занимает B. Цикла нет.',state('A',[],'T₂ → T₁'))
  step('Захват','T₁ занимает B','Теперь у первой транзакции есть всё для проведения операции.',state('A|B',[],'T₂ → T₁'))
 }
 step('Освобождение','COMMIT T₁','Освобождаем A и B. '+(mode?'Ожидавшая T₂ продолжает работу.':'Повторяем T₂ с начала.'),state([],'A|B',[]))
 step('Освобождение','COMMIT T₂','Оба перевода выполнены. Одинаковый порядок захвата этих двух ресурсов убирает показанный цикл.',state([],[],[]))
 return frames
})
study('wal',[6,9],[66,67,87,95,133],'WAL · подтверждение и восстановление',['local','off · сбой до сброса','remote_write','on · синхронная реплика','remote_apply'],mode=>{
 const {frames,step}=recorder()
 let data='Остаток 10',wal='до LSN 20',replica='до LSN 20',client='Ждёт'
 function save(t,d,ph='Запись'){step(ph,t,d,{'Основной файл':data,'WAL на диске':wal,'Реплика':replica,'Клиент':client})}
 save('Контрольная точка','Пример начинается с сохранённой страницы. LSN обозначает позицию в журнале. Реплика настроена как синхронная.')
 save('Заказ уменьшает остаток до 9','Изменённая страница в буфере, запись изменения и COMMIT подготовлены в журнале. До записи страницы должен быть сохранён соответствующий WAL.')
 if(mode===1){
  client='Успех'
  save('Ответ раньше сброса','Асинхронная фиксация допускает ответ до гарантированного сохранения журнала.','Ответ')
  save('Сбой · остаток опять 10','В этом сценарии журнал ещё не попал на устойчивый носитель. Подтверждённое изменение потеряно, целостность базы сохраняется.','Сбой')
 }else{
  wal='LSN 21 · n=9|LSN 22 · COMMIT'
  save('Журнал сохранён локально','Страница таблицы ещё старая. Локальный WAL уже позволяет восстановить подтверждённое изменение.')
  if(mode>=2){replica='ОС получила WAL';save('Реплика записала WAL в ОС','Для remote_write достаточно записи на стороне ОС реплики. При сбое самой ОС долговечность пока не гарантирована.','Реплика')}
  if(mode>=3){replica='WAL на диске';save('Сброс на реплике','При on и выбранной синхронной реплике ждём также её надёжной записи. Чтение на реплике может ещё отставать.','Реплика')}
  if(mode===4){replica='Применено · 9';save('Replay на реплике','Теперь реплика применила изменение, и оно доступно свежему снимку.','Реплика')}
  client='Успех'
  save('Ответ клиенту','Для выбранного режима условия выполнены. Сброс самой страницы данных при COMMIT не обязателен.','Ответ')
  save('Сбой основного узла','Оперативная память потеряна. При запуске читаем журнал с позиции восстановления контрольной точки.','Сбой')
  data='Остаток 9'
  save('REDO · изменение восстановлено','Необходимая запись журнала применена к старой странице. Новая транзакция увидит 9.','Сбой')
 }
 return frames
})
study('access',[8,11],[79,80,81,82,83,84,111,158],'Права и фильтрация строк',['Преподаватель','Нет SELECT','Нет подходящей политики','Функция · Invoker','Функция · Definer'],mode=>{
 const {frames,step}=recorder(),fn=mode>=3,owner=mode===4
 const state=(r,candidates,out)=>({'Активная роль':r,'Проверка':candidates,'Выдано':out})
 step('Вход','Кто запрашивает ведомость?','Сеанс уже установлен. Обычная роль имеет доступ к схеме, владельца таблицы и обхода RLS в примере нет.',state('Преподаватель',fn?'Вызов функции':'SELECT',[]))
 if(fn)step('Функция','EXECUTE разрешён',owner?'SECURITY DEFINER переключает права внутри функции на владельца функции. Он не владеет таблицей.':'SECURITY INVOKER сохраняет права вызывающего. Право запуска само по себе не даёт прав на таблицу.',state(owner?'Методист':'Преподаватель','+EXECUTE',[]))
 const role=owner?'Методист':'Преподаватель'
 if(mode===1||mode===3){
  step('Права','Нет права на таблицу','Роль не может выполнить SELECT. Даже если для неё определена политика, сама политика право чтения не выдаёт.',state(role,'SELECT · отказ',[]))
  step('Итог','Ошибка доступа','Запрос завершается ошибкой. Пустая выборка и отказ в доступе различаются.',state(role,'42501',[]))
 }else{
  step('Права','SELECT разрешён','Для таблицы включена Row-Level Security. Rewriter подбирает политики для текущей роли и команды.',state(role,'+SELECT',[]))
  const cond=mode===2?'FALSE':'group_id = 7'
  step('Политика',cond,mode===2?'Без применимой разрешающей политики действует запрет по умолчанию.':'В данном примере политика разрешает только группу 7. Условие добавляется в дерево запроса.',state(role,cond,[]))
  const out=[]
  for(const [name,g] of [['Ира',7],['Лев',8]]){
   const ok=g===7&&mode!==2
   if(ok)out.push(name)
   step('Выполнение',name+' · группа '+g,ok?'Условие истинно. Строка видна.':'Строка не проходит условие и не попадает в ответ.',state(role,cond,out))
  }
  step('Итог',out.length+' из 2 строк','Проверено содержимое результата. '+(owner?'После выхода из функции снова действуют права вызывающего.':'Таблица не изменилась.'),state('Преподаватель','Готово',out))
 }
 return frames
})
study('shard',[9,2],[88,89,137,142],'Шардирование · куда уйдёт заказ',['Диапазон','Хеш','Справочник','По региону'],mode=>{
 const {frames,step}=recorder(),nodes=[[],[],[]],xs=[12,19,24,27,28,29],regions=['Юг','Юг','Запад','Север','Запад','Юг'],lookup=[1,0,2,1,1,2]
 const rules=['0–9 → A, 10–19 → B, остальные → C.','Для примера hash(id) = id. Остатки 0, 1, 2 соответствуют A, B, C.','Смотрим явно заданное соответствие ключа узлу.','Юг — A, Запад — B, Север — C.']
 xs.forEach((v,i)=>{
  const n=[Math.min(Math.floor(v/10),2),v%3,lookup[i],['Юг','Запад','Север'].indexOf(regions[i])][mode]
  nodes[n].push(v)
  step('Запись','Заказ '+v+' → '+('ABC'[n]),rules[mode],{'Маршрут':[v+' в диапазоне '+n*10+'…'+(n*10+9),v+' mod 3 = '+n,v+' → '+('ABC'[n]),regions[i]][mode],A:nodes[0],B:nodes[1],C:nodes[2]})
 })
 step('Чтение','Ищем все ID от 24 до 29',mode===0?'Хватает одного шарда, но именно туда попала вся свежая нагрузка.':mode===2?'Нужно выяснить назначения подходящих ключей в справочнике.':'Без дополнительной информации опрашиваем все узлы и объединяем ответы.',{'Узлы':mode===0?'C':mode===2?'B|C':'A|B|C','Ответ':xs.filter(x=>x>=24)})
 return frames
})
study('commit',[9],[93,94,90,91],'Распределённый заказ',['2PC · успех','2PC · отказ','2PC · потеря координатора','Saga · отказ доставки','Outbox · повтор события'],mode=>{
 const {frames,step}=recorder()
 const state=(a,b,c)=>({'Заказ':a,'Склад':b,'Оплата':c})
 if(mode<3){
  step('Prepare','Координатор просит подготовиться','Склад резервирует товар, платёжный сервис проверяет списание. До общего решения ни один участник не должен самовольно зафиксировать заказ.',state('PREPARE','Проверка','Проверка'))
  step('Prepare','Голосование','Участник, ответивший YES, сохраняет состояние подготовки и может удерживать блокировки до решения.',state('Ждём', 'YES',mode===1?'NO':'YES'))
  if(mode===2)step('Сбой','Координатор недоступен','Участники проголосовали за, но ещё не знают решения. По одному таймауту делать COMMIT или ABORT небезопасно. В нашем сценарии координатор восстанавливается.',state('Недоступен','Ожидание','Ожидание'))
  const decision=mode===1?'ABORT':'COMMIT'
  step('Решение',decision,mode===1?'Одного отказа достаточно для отмены. Решение сохраняется до рассылки.':'Получены все YES. Прежде чем рассылать решение, координатор надёжно его сохраняет.',state(decision,'Подготовлен',mode===1?'Отказ':'Подготовлен'))
  step('Итог','Участники завершили операции','Получив решение, участники применили его и освободили ресурсы.',state(decision,mode===1?'Резерв снят':'Товар списан',mode===1?'Нет списания':'Оплачено'))
 }else if(mode===3){
  step('Локальные шаги','Резерв подтверждён','У склада своя зафиксированная транзакция.',state('Создан','Резерв','—'))
  step('Локальные шаги','Платёж подтверждён','Прошла вторая локальная транзакция. Одного общего ROLLBACK уже нет.',state('В обработке','Резерв','Оплачено'))
  step('Сбой','Доставка отказала','Запускаем предусмотренные бизнесом компенсирующие операции.',state('Отмена','Резерв','Оплачено'))
  step('Компенсация','Возвращаем деньги','Возврат — новая операция. В истории видны и списание, и возврат.',state('Отмена','Резерв','Возврат'))
  step('Компенсация','Снимаем резерв','Оба шага компенсированы. При сетевой ошибке повтор компенсации должен быть безопасен.',state('Отменён','Свободно','Возврат'))
 }else{
  step('Транзакция','Заказ и событие в одной базе','Записываем заказ и строку в таблицу исходящих событий в одной локальной транзакции.',{'orders':'№7','outbox':'evt42','Получатель':[]})
  step('Доставка','Отправитель передал событие','Получатель сохраняет ID события вместе с обработкой, но подтверждение теряется.',{'orders':'№7','outbox':'evt42','Получатель':'evt42|Резерв 1'})
  step('Доставка','Повтор evt42','Получатель распознаёт уже обработанный ID, поэтому повторная отправка не создаёт второй резерв.',{'orders':'№7','outbox':'evt42 · доставлено','Получатель':'evt42|Резерв 1'})
 }
 return frames
})
study('knowledge',[10],[97,98,99,100,101,102,139,140,159,160],'Логический вывод · факультет Ани',['Прямой вывод','Обратный вывод','Факта не хватает','Графовый запрос'],mode=>{
 const {frames,step}=recorder()
 const facts=['Аня → К1','Илья → К2','К2 → Физика']
 if(mode!==2)facts.push('К1 → ИТ')
 const rule='учится(X, G) ∧ относится(G, F) ⇒ факультет(X, F)'
 step('База','На каком факультете учится Аня?','Первые два факта связывают студентов с группами, остальные — группы с факультетами. G должна быть одной и той же группой в обеих частях.',{'Факты':facts,'Правило':rule})
 if(!mode){
  const out=[]
  for(const [name,group,dept] of [['Аня','К1','ИТ'],['Илья','К2','Физика']]){
   step('Подстановка','X = '+name+', G = '+group,'Начинаем с известных фактов. Ищем второй факт, где группа совпадает с уже выбранной.',{'Факты':facts.map(v=>(v.includes(group)?'+':'')+v),'Выведено':out})
   out.push(name+' → '+dept)
   step('Вывод','F = '+dept,'Оба условия выполнены. Добавляем новый факт в базу.',{'Факты':facts,'Выведено':out})
  }
  step('Итог','Новых фактов больше нет','Правило больше не порождает новых утверждений. Ответ про Аню уже есть среди результатов.',{'Выведено':marked(out,0)})
 }else{
  step('Цель',mode===3?'Связываем два шаблона':'Раскрываем цель в две подцели','Нужно найти группу Ани и факультет именно этой группы.',{'Ищем':'Аня → ?G|?G → ?F','Факты':facts})
  step('Подстановка','?G = К1','Первый шаблон связал переменную G с К1. Эту подстановку переносим во вторую часть.',{'Шаблон':'К1 → ?F','Факты':marked(facts,0)})
  step('Проверка','К2 не подходит','Связь с физическим факультетом относится к К2. Использовать её для К1 нельзя.',{'Факты':facts.map(v=>v.startsWith('К2')?'-'+v:v),'Ищем':'К1 → ?F'})
  step('Итог',mode===2?'Цель не доказана':'?F = ИТ',mode===2?'В условиях открытого мира отсутствие факта не означает его отрицания. Можно запросить дополнительную связь.':'Подстановка К1 удовлетворяет обеим частям. Получили факультет без хранения отдельного поля у Ани.',{'Результат':mode===2?'Неизвестно':'+Аня → ИТ'})
 }
 return frames
})
study('vectors',[2,10],[16,103,104],'Поиск по смыслу и RAG',['Точный поиск','Граф соседей','Нет релевантных фрагментов'],mode=>{
 const {frames,step}=recorder(),q=mode===2?[0,-1]:[1,0],docs=[['A · кухня',0,1],['B · журнал',.6,.8],['C · WAL',.8,.6],['D · REDO',1,0]]
 const result=[]
 step('Кодирование',mode===2?'Как нарисовать портрет?':'Как восстановить базу после сбоя?','Взяли условные двумерные векторы единичной длины. Для таких векторов косинусное сходство равно скалярному произведению. Чем оно выше, тем ближе текст.',{'Вопрос':q.join(' ; '),'Фрагменты':docs.map(d=>d[0])})
 for(const i of mode===1?[0,2,3]:[0,1,2,3]){
  const [name,x,y]=docs[i],score=x*q[0]+y*q[1]
  result.push([name,score]);result.sort((a,b)=>b[1]-a[1])
  step('Поиск',name+' · сходство '+score,'Считаем '+x+' × '+q[0]+' + '+y+' × '+q[1]+' = '+score+'. '+(mode===1?'Для примера прошли по рёбрам A → C → D. Пропущенный узел B мог оказаться полезным.':'Перебираем каждый фрагмент.'),{'Запрос':q.join(' ; '),'Вектор':x+' ; '+y,'Лидеры':result.slice(0,2).map(([v,s])=>v+' · '+s)})
 }
 const retrieved=result.filter(([,score])=>score>=.75).slice(0,2).map(x=>x[0])
 step('Контекст','Порог 0,75 · максимум два фрагмента','Порог условный. Даже семантически близкий текст надо проверить на соответствие вопросу.',{'В контексте':retrieved})
 step('Ответ',retrieved.length?'Есть основания для ответа':'Источника не хватает',retrieved.length?'На этапе генерации ответ опирается на выбранные фрагменты. Здесь показан заранее написанный пример.':'Пустой результат поиска не позволяет сделать вывод по материалам курса.',{'Ответ':retrieved.length?'Применить нужные записи WAL при восстановлении.':'В конспекте не найдено.'})
 return frames
})
study('routines',[11,3],[105,106,109,110,112,113,125,151,161,162],'Триггеры, STRICT и UPSERT',['UPDATE OF + WHEN','FOR EACH STATEMENT','INTO STRICT · 0 строк','INTO STRICT · 1 строка','INTO STRICT · 2 строки','UPSERT · повторный импорт'],mode=>{
 const {frames,step}=recorder()
 if(mode<2){
  step('Событие','UPDATE orders SET total = …','Одна команда затрагивает три строки. Проверим AFTER UPDATE OF total. Новые суммы уже рассчитаны.',{'OLD':'900|700|NULL','NEW':'900|750|300'})
  step('Столбец','Есть ли total в SET?','Да, поэтому событие подходит. Команда SET status = … без total не прошла бы этот фильтр.',{'UPDATE OF':'+total','Затронуто':3})
  if(mode===1){
   step('Команда','FOR EACH STATEMENT','Уровень команды даёт один вызов на весь UPDATE, даже при нуле строк. Здесь нет отдельных OLD и NEW.',{'Строки':3,'Вызовов':1})
   step('Итог','Для всех изменённых строк нужен другой вариант','Для переходных таблиц используют AFTER UPDATE без списка OF и REFERENCING OLD TABLE / NEW TABLE. При необходимости сравнивают наборы внутри функции.',{'Старая таблица':'900|700|NULL','Новая таблица':'900|750|300'})
  }else{
   const log=[]
   for(const [a,b] of [[900,900],[700,750],['NULL',300]]){
    if(a!==b)log.push(a+' → '+b)
    step('WHEN',a+' → '+b,a===b?'Сумма прежняя. OLD.total IS DISTINCT FROM NEW.total ложно. Вызов пропускаем.':'Условие истинно, в том числе для перехода из NULL в число. Вызываем функцию аудита.',{'OLD':a,'NEW':b,'Журнал':log,'Вызовов':log.length})
   }
   step('Итог','Три строки, два вызова','UPDATE OF проверяет список столбцов, WHEN фильтрует конкретные изменения.',{'Журнал':log})
  }
 }else if(mode<5){
  const rows=['42 · Ира','57 · Ира'].slice(0,mode-2)
  step('Блок','DECLARE r record','Объявляем переменную для одной строки. Затем BEGIN начинает исполняемую часть.',{'r':[],'Запрос':'Найти Иру'})
  step('Запрос','SELECT … INTO STRICT r','Запрос должен вернуть ровно одну строку. Условие поиска по имени не гарантирует уникальность.',{'Совпадения':rows})
  if(mode===3){
   step('Успех','r.id = 42','Присваиваем единственную строку переменной r. FOUND принимает значение true.',{'r':rows,'FOUND':'true'})
   step('Диагностика','GET DIAGNOSTICS n = ROW_COUNT','Копируем счётчик последней команды без повторного выполнения. RAISE NOTICE покажет число и позволит продолжить.',{'n':1,'r':rows})
  }else{
   step('Исключение',mode===2?'NO_DATA_FOUND':'TOO_MANY_ROWS','Управление переходит в подходящий обработчик EXCEPTION. Следующая строка обычного блока не выполняется.',{'Совпадений':rows.length,'Обработчик':mode===2?'Не найден':'Уточните ID'})
  }
 }else{
  const orders=new Map()
  for(const [id,n] of [[7,900],[8,250],[7,950]]){
   const conflict=orders.has(id)
   step('Проверка','INSERT ('+id+', '+n+')','Проверяем уникальный ключ id. '+(conflict?'Строка с этим ID уже есть.':'Можно вставить новую запись.'),{'Таблица':pairs(orders),'Предложено':slot(id,n)})
   orders.set(id,n)
   step('Изменение',conflict?'ON CONFLICT (id) DO UPDATE':'INSERT',conflict?'Берём новую сумму из EXCLUDED.total. Дубликат заказа не появился.':'Конфликта не было. Ветка обновления пропущена.',{'Таблица':pairs(orders)})
  }
 }
 return frames
})
study('replicas',[9],[86,87,91,92,95,96,146],'Реплики · кворум и выборы',['W=2, R=2','W=1, R=1','Отказ ведущего'],mode=>{
 const {frames,step}=recorder()
 if(mode===2){
  step('Норма','Три голосующих узла','В примере все узлы имеют актуальную копию данных и право участвовать в выборах.',{'A':'Ведущий','B':'Реплика','C':'Реплика'})
  step('Сбой','Узел A изолирован','B и C могут общаться, но A не отвечает. После обнаружения сбоя начинается выбор нового ведущего.',{'A':'Недоступен','B':'Кандидат','C':'Реплика'})
  step('Голоса','B получает два голоса','Учитываем собственный голос B и голос C. Два из трёх составляют большинство.',{'A':'Нет голоса','B':'+За B','C':'+За B'})
  step('Итог','B обрабатывает записи','A не может собрать большинство в своём сегменте. При возвращении он должен согласовать данные с действующим ведущим. Это упрощённые выборы в наборе реплик.',{'A':'Изолирован','B':'+Ведущий','C':'Реплика'})
 }else{
  step('Старт','У всех значение 8','Рассмотрим три постоянные реплики без конкурентных записей. Версии сравнимы, читаем самую новую среди полученных.',{A:'v1 · 8',B:'v1 · 8',C:'v1 · 8'})
  step('Запись','Новое значение 9','Клиент дождался '+(mode?'одного подтверждения.':'двух подтверждений.')+' Остальные копии пока отстают.',{A:'+v2 · 9',B:mode?'v1 · 8':'+v2 · 9',C:'v1 · 8'})
  step('Чтение',mode?'Ответил C':'Ответили B и C','Из ответов выбираем наибольшую версию.',{'Ответы':mode?'C · v1':'B · v2|C · v1','Значение':mode?8:9})
  step('Итог',mode?'1 + 1 ≤ 3':'2 + 2 > 3',mode?'Чтение могло полностью разминуться с записью. Здесь получено старое значение.':'Любые две пары из трёх пересекаются. Это аргумент о пересечении множеств, а не полный алгоритм консенсуса.',{'Подтвердили':mode?'A':'A|B','Читали':mode?'C':'B|C','Общий узел':mode?[]:'B'})
 }
 return frames
})
study('sstable',[5],[57,131,58],'SSTable · разреженный индекс',['handiwork · найдено','handprint · пропуск','handsome · граница блока'],mode=>{
 const {frames,step}=recorder(),target=['handiwork','handprint','handsome'][mode]
 const terms=['anchor','book','handbag','handbook','handiwork','handsome','ink','paper','pen'],blocks=[terms.slice(0,2),terms.slice(2,5),terms.slice(5,7),terms.slice(7)],pointers=blocks.map(a=>a[0])
 const idx=pointers.map((a,i)=>a+' → '+i*64)
 step('Построение','Словарь магазина','Ключи отсортированы лексикографически. Разместим их в четырёх условных блоках по 64 байта. У каждого слова есть значение, здесь показаны ключи.',{'Ключи':terms})
 for(let i=0;i<blocks.length;i++)step('Построение','Блок '+(i+1)+' · байт '+64*i,'В индекс переносим только первый ключ и смещение этого блока. Дальше можно найти нужный фрагмент, не загружая весь файл.',{'Блок':marked(blocks[i],0),'Индекс':idx.slice(0,i+1)})
 let lo=0,hi=idx.length
 while(lo<hi){
  const m=Math.floor((lo+hi)/2),le=pointers[m]<=target
  step('Индекс',pointers[m]+(le?' ≤ ':' > ')+target,le?'Этот ориентир подходит. Проверим, есть ли правее ещё более близкий.':'Начало блока уже больше искомого слова. Сужаем диапазон влево.',{'Ищем':target,'Индекс':marked(idx,m)})
  if(le)lo=m+1;else hi=m
 }
 const k=lo-1
 step('Блок','SEEK '+64*k,'Берём последний ориентир, не превосходящий '+target+'. Читаем один блок от найденного смещения.',{'Индекс':marked(idx,k),'Блок':blocks[k]})
 let found=false
 for(const [i,t] of blocks[k].entries()){
  found=t===target
  step('Блок',t+(found?' = ':t<target?' < ':' > ')+target,found?'Возвращаем значение этого ключа.':t<target?'Ключ меньше нужного, идём дальше.':'Правее будут только большие ключи. Останавливаемся.',{'Блок':marked(blocks[k],i)})
  if(t>=target)break
 }
 step('Ответ',found?'Ключ найден':'В файле нет ключа','Нам хватило четырёх ориентиров на девять записей и одного блока. '+(found?'Следующий блок читать не нужно.':'Следующее начало handsome уже больше handprint.'),{'Ищем':target,'Прочитано блоков':1})
 return frames
})
study('memtable',[5],[57],'MemTable · как упорядочиваются ключи',['C → A → B · двойной поворот','C → B → A · один поворот'],mode=>{
 const {frames,step}=recorder()
 const journal=[]
 const draw=(phase,title,why,positions,focus,ordered=[])=>{
  step(phase,title,why,{'WAL':journal,'Обход слева направо':ordered})
  frames.at(-1).tree={positions,focus}
 }
 journal.push('C·30')
 draw('Вставки','C — первый ключ','MemTable в примере реализована AVL-деревом. В журнале сохраняется порядок поступления, в дереве меньшие ключи идут влево, большие вправо.',['C'],'C',['C·30'])
 journal.push(mode?'B·20':'A·10')
 draw('Вставки','Второй ключ меньше C','От корня идём налево. Высоты двух поддеревьев отличаются только на единицу, баланс ещё допустим.',['C',mode?'B':'A'],mode?'B':'A',journal.slice().reverse())
 journal.push(mode?'A·10':'B·20')
 const output=['A·10','B·20','C·30']
 draw('Вставки',mode?'A < B < C':'A < B < C · вставляем B',mode?'От C дважды идём влево. У корня высота левого поддерева стала на два больше правого.':'От C идём влево, от A — вправо. У C разница высот равна двум. Требуется двойной поворот.',mode?['C','B',null,'A']:['C','A',null,null,'B'],mode?'A':'B',output)
 if(!mode)draw('Балансировка','Поворот влево вокруг A','B поднимается на место A, а A уходит в левое поддерево B. Теперь три вершины лежат на одной левой ветви.',['C','B',null,'A'],'B',output)
 draw('Балансировка','Поворот вправо вокруг C','B становится корнем, A и C — его детьми. Порядок обхода сохранился. При росте сбалансированного дерева поиск занимает O(log n).',['B','A','C'],'B',output)
 journal.push('B·25')
 draw('Обновление','PUT B = 25','В журнал добавили ещё одну операцию. Для простоты в MemTable храним только последнее значение ключа. Число различных ключей осталось равным трём.',['B','A','C'],'B',['A·10','B·25','C·30'])
 draw('Сброс','Левое поддерево → корень → правое','При сбросе обходим дерево в порядке ключей. На диск последовательно уходят A, B, C. В реальных движках вместо AVL также применяют другие упорядоченные структуры.',['B','A','C'],'',['A·10','B·25','C·30'])
 return frames
})
function memPlot({positions,focus}){
 const points=[[180,24],[100,91],[260,91],[42,158],[158,158]]
 return '<svg class="sim-graph" viewBox="0 0 360 184" role="img" aria-label="'+esc(positions.map((v,i)=>v?(i?v+(i%2?' слева от ':' справа от ')+positions[(i-1)>>1]:'корень '+v):'').join(' '))+'">'+positions.map((v,i)=>{
  if(!i||!v)return ''
  const [x,y]=points[i],[px,py]=points[(i-1)>>1]
  return '<path d="M'+px+' '+py+' L'+x+' '+y+'" stroke="currentColor" stroke-width="2"/>'
 }).join('')+positions.map((v,i)=>{
  if(!v)return ''
  const [x,y]=points[i]
  return '<g transform="translate('+x+' '+y+')"><circle r="21" stroke="currentColor" stroke-width="2" fill="'+(v===focus?'currentColor':'var(--back)')+'"/><text y="5" '+(focus===v?'style="fill:var(--back)"':'')+'>'+v+'</text></g>'
 }).join('')+'</svg>'
}
study('select',[3],[31,34,25,26],'SELECT · логический порядок',['Оборот по городам','Без HAVING'],mode=>{
 const {frames,step}=recorder()
 const xs=[['Москва',4],['Казань',5],['Москва',3],['Тула',2],['Тула',8]],rows=xs.map(([n,v])=>slot(n,v))
 step('Источник','FROM orders JOIN clients','Получили суммы заказов с городами клиентов. Последний заказ отменён. Вопрос — какой город лидирует по оплаченным заказам?',{'Заказы':rows})
 rows.pop()
 step('Строки','WHERE paid','Отбрасываем отменённый заказ Тулы на 8 до группировки.',{'Осталось':rows})
 step('Группы','GROUP BY city · SUM(total)','Вместо двух чеков Москвы одна группа с суммой 4 + 3. Казань и Тула имеют по одному чеку.',{'Группы':'Москва · 7|Казань · 5|Тула · 2'})
 const groups=['Москва · 7','Казань · 5','Тула · 2']
 if(!mode)groups.pop()
 step('Группы',mode?'HAVING нет':'HAVING SUM(total) ≥ 5',mode?'Все три группы продолжают участвовать.':'Проверяем уже рассчитанную сумму города. Тулу исключаем.',{'Осталось':groups})
 const ranked=groups.map((v,i)=>v+' · №'+(i+1))
 step('Окно','ROW_NUMBER() OVER (ORDER BY SUM(total) DESC)','Оконная функция нумерует оставшиеся группы. Сортировка внутри OVER задаёт номера, но сама по себе не обещает порядок выдачи.',{'После окна':ranked})
 step('Проекция','SELECT DISTINCT city, сумма, номер','Выводим нужные атрибуты. DISTINCT проверяет полные строки, совпадений здесь нет.',{'Проекция':ranked})
 step('Выдача','ORDER BY номер LIMIT 1','Только теперь оставляем первую строку. Логический порядок объясняет результат, физический план может выглядеть иначе.',{'Лидер':ranked.slice(0,1)})
 return frames
})
study('bloom',[5],[58,57],'Фильтр Блума · откуда берутся биты',['Ключ B · совпадение','Ключ C · точно нет','Ключ F · ложное совпадение'],mode=>{
 const {frames,step}=recorder(),bits=Array(8).fill(0),keys=['B','D','E'],target=['B','C','F'][mode]
 const state=(hits=[])=>({'Позиция → бит':bits.map((b,i)=>(hits.includes(i)?'+':'')+i+'→'+b),'Ключи в файле':keys})
 const hash=k=>{const n=k.charCodeAt(0)-65;return [n%8,(n+4)%8]}
 step('Вход','Строим фильтр для S2','Условимся, что A = 0, B = 1 и так далее. Учебные функции дают n mod 8 и (n + 4) mod 8. Для демонстрации коллизий используем всего 8 бит.',state())
 for(const k of keys){
  const pos=hash(k)
  pos.forEach(i=>bits[i]=1)
  step('Построение',k+' → '+pos.join(' и '),'Выставляем обе позиции в единицу. Ранее выставленные биты остаются. В самом фильтре нет значений товаров.',state(pos))
 }
 const test=hash(target),maybe=test.every(i=>bits[i])
 step('Проверка','GET '+target+' → '+test.join(' и '),maybe?'Обе позиции выставлены. Нужно свериться с файлом.':'Нулевой бит гарантирует отсутствие, потому что вставка обязательно выставила бы оба бита.',state(test))
 step('Итог',maybe?'Проверяем SSTable':'Пропускаем SSTable',mode===2?'У F тот же набор позиций, что у B, но ключа F в файле нет. Именно поэтому «возможно» требует проверки.':mode===1?'Экономим чтение блока данных.':'Ключ нашёлся. Совпадение подтвердили по реальной записи.',{'Блоков данных':maybe?1:0,'Результат':keys.includes(target)?'B · 25':'Ключа нет'})
 return frames
})
study('hashfile',[5],[49,56],'Hash · рост числа корзин',['Удачное расщепление','Осталась коллизия'],mode=>{
 const {frames,step}=recorder(),keys=mode?[2,6,10]:[2,4,6],buckets=[[],[]]
 for(const k of keys){
  buckets[k%2].push(k)
  step('Вставка',k+' mod 2 = '+k%2,'В этой модели в корзине два места. Ключи распределяем по остатку от деления.',{'Корзина 0':buckets[0].slice(0,2),'Корзина 1':buckets[1],'Переполнение':buckets[0].slice(2)})
 }
 step('Рост','Добавляем корзину 2','Упрощённое линейное хеширование. Делим корзину 0, проверяя следующий бит через mod 4. Корзина 1 не меняется.',{'Разделяем':keys,'Новые адреса':keys.map(x=>x+' → '+x%4)})
 const moved=keys.filter(k=>k%4===2)
 step('Итог',mode?'Нужна страница переполнения':'Все ключи помещаются',mode?'Рост числа корзин не гарантирует исчезновения коллизий. Продолжаем цепочку страниц.':'Для поиска вычисляем номер корзины и перепроверяем совпадение фактического ключа.',{'Корзина 0':keys.filter(k=>k%4===0),'Корзина 1':[],'Корзина 2':moved.slice(0,2),'Переполнение':moved.slice(2)})
 return frames
})
study('decompose',[4],[41,42,43,44,129],'Декомпозиция · проверка соединением',['НФБК · расписание','4НФ · независимые списки','5НФ · лишняя тройка','5НФ · правило выполняется'],mode=>{
 const {frames,step}=recorder()
 if(mode===0){
  step('Дано','Преподаватель ведёт один предмет','У студента по каждому предмету один преподаватель. Обозначим студента S, предмет C, преподавателя T.',{'Расписание':'Аня БД Иванов|Лев БД Иванов|Аня ОС Петров','Зависимости':'SC → T|T → C'})
  step('Ключи','Ключи SC и ST','SC определяет преподавателя. ST через T определяет предмет. Замыкание T включает лишь T и C, поэтому T не суперключ.',{'SC⁺':'S|C|T','ST⁺':'S|T|C','T⁺':'T|C'})
  step('Разбиение','T → C нарушает НФБК','Переносим предмет к преподавателю, а пары студент–преподаватель сохраняем отдельно. Повтор Иванов–БД устраняется.',{'TC':'Иванов БД|Петров ОС','ST':'Аня Иванов|Лев Иванов|Аня Петров'})
  step('Проверка','Соединяем по T','У каждого T единственный C. Лишних строк нет. Правило SC → T теперь нельзя проверить в одной из двух таблиц отдельно.',{'ST ⋈ TC':'Аня БД Иванов|Лев БД Иванов|Аня ОС Петров'})
 }else if(mode===1){
  const courses=['БД','ОС'],languages=['RU','EN','DE'],out=[]
  step('Дано','Два курса и три языка','По условию преподаватель ведёт любой из этих курсов на каждом из трёх языков. Эти два списка независимы.',{'Курсы':courses,'Языки':languages})
  for(const c of courses){
   for(const l of languages)out.push(c+' · '+l)
   step('Произведение','Добавляем все языки курса '+c,'Хранение всех сочетаний дублирует каждый курс и язык. При новом языке пришлось бы добавлять по строке на курс.',{'Тройки Иванова':out})
  }
  step('Разбиение','Два независимых факта','Теперь достаточно добавить один язык в один список. Соединение по преподавателю вернёт исходные шесть троек только благодаря условию независимости.',{'Ведёт':'Иванов БД|Иванов ОС','Владеет':'Иванов RU|Иванов EN|Иванов DE'})
 }else{
  const triples=['112','121','211']
  if(mode===3)triples.push('111')
  const project=(i,j)=>[...new Set(triples.map(v=>v[i]+v[j]))]
  const sp=project(0,1),sj=project(0,2),pj=project(1,2),joined=[]
  step('Дано','Поставщик S, деталь P, проект J','Запись 112 означает, что поставщик 1 поставляет деталь 1 проекту 2. Проверим, можно ли восстановить все допустимые тройки из пар.',{'SPJ':triples})
  step('Проекции','Оставляем только пары','Убираем дубликаты внутри каждой проекции. В каждой паре цифры идут в порядке её заголовка.',{SP:sp,SJ:sj,PJ:pj})
  for(const [s,p] of sp)for(const [v,j] of sj)if(s===v){
   const ok=pj.includes(p+j),t=s+p+j
   if(ok)joined.push(t)
   step('Соединение','Проверяем '+t,ok?'Все три пары присутствуют. Соединение выдаст тройку, даже если исходной поставки не было.':'Нет пары деталь–проект. Кандидата отбрасываем.',{SP:s+p,SJ:s+j,PJ:(ok?'+':'-')+p+j,'Получили':joined})
  }
  const bad=joined.filter(t=>!triples.includes(t))
  step('Итог',bad.length?'Появилась лишняя тройка 111':'На этом наборе потерь нет',bad.length?'Результат отличается от исходного отношения. Такое разбиение не подходит.':'Совпадение на одной выборке ещё не доказательство. Для применения разбиения нужна зависимость соединения, гарантированная для всех допустимых данных.',{'Было':triples,'Стало':joined,'Лишние':bad})
 }
 return frames
})
function lsmPath(f){
 const path=f.phase.startsWith('Сброс')?['MemTable','SSTable','Индекс + фильтр']:
 f.phase==='Сбой'?['WAL','Replay','MemTable']:
 f.phase==='Поиск'?['Память','Bloom','Индекс','Блок']:
 ['Слияние','Диапазон','Итог'].includes(f.phase)?['S2 + S1','Курсоры',f.phase==='Диапазон'||f.action.startsWith('Три цены')?'Ответ':'S3']:
 f.phase==='Проверка B'?['GET B','MemTable','Ответ']:['Запрос','WAL','MemTable']
 let active=0
 if(f.phase.startsWith('Запись'))active=/^(PUT|DELETE)/.test(f.action)?1:f.action.startsWith('MemTable')?2:0
 else if(f.phase==='Поиск')active=f.action.startsWith('GET')?0:f.action.startsWith('Bloom')?1:f.action.startsWith('Разреженный')?2:3
 else if(f.phase.startsWith('Сброс'))active=f.action.startsWith('Лимит')?0:f.action.startsWith('Flush')?1:2
 else if(f.phase==='Сбой')active=f.action.startsWith('Replay')?2:0
 else active=f.phase==='Итог'?2:1
 return '<div class="sim-path">'+path.map((name,i)=>'<span'+(active===i?' class="now"':'')+'>'+name+'</span>').join('<i>→</i>')+'</div>'
}
study('gin',[5,2],[51,12],'GIN · пересечение списков',['Оба слова','Хотя бы одно','JSONB · два условия'],mode=>{
 const {frames,step}=recorder()
 const a=mode===2?'цвет=белый':'белый',b=mode===2?'вид=чай':'чай'
 const docs=[[a,'сахар'],[b,'чёрный'],[a,b],[a,b,'мята'],[b,'зелёный']]
 const list1=[],list2=[],out=[]
 const state=(i=-1,j=-1)=>({[a]:marked(list1,i),[b]:marked(list2,j),'Ответ':out})
 step('Вход','Какие товары подходят?',mode===2?'Ищем включение двух пар в JSONB. Для схемы взяли условные ключи «поле=значение», реальное кодирование определяется классом операторов.':'Слова уже приведены к лексемам. Для краткости показываем только два списка адресов. Номер товара заменяет физический адрес строки.',{'Условия':a+(mode===1?' ИЛИ ':' И ')+b})
 docs.forEach((xs,i)=>{
  if(xs.includes(a))list1.push(i+1)
  if(xs.includes(b))list2.push(i+1)
  step('Индекс','Товар '+(i+1),'Добавляем адрес в список каждой найденной компоненты. Списки упорядочены.',{'Компоненты':xs,...state()})
 })
 let i=0,j=0
 while(i<list1.length&&j<list2.length){
  const x=list1[i],y=list2[j]
  if(mode===1||x===y)out.push(Math.min(x,y))
  step('Курсоры',x+(x===y?' = ':x<y?' < ':' > ')+y,x===y?'Адрес встречается в обоих списках. Записываем его один раз и двигаем оба курсора.':(mode===1?'Для ИЛИ достаточно одного вхождения. Забираем меньший адрес.':'Для И нужны оба вхождения. Меньший адрес дальше не встретится во втором списке.')+' Продвигаем курсор меньшего адреса.',state(i,j))
  if(x<=y)i++
  if(y<=x)j++
 }
 if(mode===1)out.push(...list1.slice(i),...list2.slice(j))
 step('Ответ','Один список закончился',mode===1?'При объединении забираем оставшиеся адреса второго списка.':'У оставшихся адресов уже не будет пары. Проверяем видимость найденных строк и при необходимости перепроверяем исходное условие.',state())
 return frames
})
study('range',[5],[48,52,53],'Диапазон · от листьев до блоков',['B-tree · соседние листья','BRIN · по порядку','BRIN · вперемешку'],mode=>{
 const {frames,step}=recorder(),xs=mode===2?[[11,16,24],[13,17,21],[14,18,26]]:[[11,13,14],[16,17,18],[21,24,26]],out=[]
 const state=(k=-1,i=-1)=>Object.fromEntries([...xs.map((a,j)=>[(mode?'Блок ':'Лист ')+(j+1),marked(a,k===j?i:-1)]),['Найдены',out]])
 step('Вход','Ищем события за 17–21 мая','Три группы по три записи. Во всех сценариях нужны события за одни и те же даты, включая обе границы.',state())
 if(!mode){
  step('Спуск','Находим начало по ключу 17','Разделители 16 и 21 направляют нас в средний лист. Даты левее 16 проверять не нужно.',{'Корень':'< 16|+16…20|≥ 21',...state()})
  for(const [k,i] of [[1,0],[1,1],[1,2],[2,0],[2,1]]){
   const day=xs[k][i]
   if(day>=17&&day<=21)out.push(day)
   step('Листья','Лист '+(k+1)+' · '+day+' мая',day===16?'До нижней границы ещё один шаг.':day===21?'Переходим по связи на следующий лист без повторного спуска из корня. 21 входит в интервал.':day>21?'Первое число за правой границей. Благодаря порядку дальше читать не нужно.':'Ключ попал в диапазон, берём соответствующую запись.',state(k,i))
  }
 }else{
  let reads=0
  for(const [i,x] of xs.entries()){
   const lo=Math.min(...x),hi=Math.max(...x),candidate=lo<=21&&hi>=17
   step('Сводка','Блок '+(i+1)+' · '+lo+'…'+hi,candidate?'Интервалы пересекаются. Даже если внутри нет подходящих строк, придётся открыть блок.':'Интервалы не пересекаются. Блок можно пропустить.',{'Диапазон':'17…21','Min / Max':(candidate?'?':'-')+lo+'…'+hi,'Прочитано':reads})
   if(!candidate)continue
   reads++
   for(const d of x)if(d>=17&&d<=21)out.push(d)
   step('Строки','Перепроверяем даты','Просматриваем значения внутри подходящего блока и оставляем только даты 17…21.',{'Строки':x.map(d=>(d>=17&&d<=21?'+':'-')+d),'Найдены':out})
  }
  step('Итог','Прочитано блоков · '+reads+' из 3','Чем теснее физический порядок связан с датой, тем точнее сводки отсекают лишние страницы. Переключи сценарий и сравни число чтений.',{'Даты':out})
 }
 return frames
})
study('near',[5],[50,52],'Ближайшие соседи · пункты выдачи',['Найти один пункт','Найти два пункта'],mode=>{
 const {frames,step}=recorder(),n=mode+1,best=[]
 const queue=[['Зона A',2],['Зона B',6],['Зона C',9]]
 const state=()=>({'Очередь':queue.map(([k,d])=>k+' · '+d),'Ближайшие':best.map(([k,d])=>k+' · '+d+' км')})
 step('Старт','Нужно пунктов · '+n,'Клиент в точке (0,0). В очереди сначала находятся границы зон. Число у зоны — минимальное возможное расстояние, у пункта — точное.',state())
 for(const [zone,points] of [['Зона A',[['P (3,4)',5],['Q (0,8)',8]]],['Зона B',[['R (0,7)',7]]]]){
  queue.shift();queue.push(...points);queue.sort((a,b)=>a[1]-b[1])
  step('Спуск','Раскрываем '+zone,'Заменяем область её потомками. Расстояния до точек считаем по теореме Пифагора. Например, для (3,4) получаем 5. Снова упорядочиваем очередь.',state())
  const p=queue.shift()
  best.push(p)
  step('Выбор','Выдаём '+p[0],'Пункт оказался первым в очереди. Никакая необследованная область уже не может дать более близкую точку.',state())
  if(best.length===n)break
 }
 step('Отсечение','Нужное количество найдено','Лучшая оставшаяся граница — '+queue[0][1]+' км. Дальнейший обход ничего не улучшит. Так работает поиск по расстоянию при поддержке соответствующего оператора индексом.',state())
 return frames
})
