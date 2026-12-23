// Crisp 1:1 HTML/CSS recreations of original lecture slides (16:9, container-scaled with cqi).
// Keys use "<lectureNumber>:<slideNumber>", matching A.slides[n-1][page-1].
const CLEAN_SLIDES={
 '1:1':{
  cls:'cs-lec1',
  title:'Логический уровень',
  body:'<ul><li>Для реляционной модели: «Сущность Пользователь превращается в таблицу users с полями: id (число), email (текст), password_hash (текст)».</li><li>Проектируется структура, но ещё без привязки к производительности и конкретной СУБД.</li></ul>'
 },
 '1:2':{
  cls:'cs-lec1',
  title:'Физический уровень',
  body:'<ul><li>На какие диски будут положены данные?</li><li>Какие индексы создать для ускорения поиска?</li><li>Как партиционировать данные?</li></ul>'
 }
}
function getCleanSlide(n,page){
 return CLEAN_SLIDES[n+':'+page]||null
}
function renderCleanSlide(s,n,page){
 if(s.html)return '<div class="clean-slide '+(s.cls||'')+'" aria-label="Чистый слайд '+n+'.'+page+'">'+s.html+'</div>'
 return '<div class="clean-slide '+(s.cls||'')+'" aria-label="Чистый слайд '+n+'.'+page+'">'+
  (s.title?'<div class="cs-title">'+s.title+'</div>':'')+
  (s.body?'<div class="cs-body">'+s.body+'</div>':'')+
 '</div>'
}
