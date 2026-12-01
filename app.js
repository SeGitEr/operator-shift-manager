(() => {
const $=id=>document.getElementById(id), KEY="shiftflow-data-v2", COLORS=["#7766ee","#3394d6","#20ae83","#e5a13d","#df6c91","#3ca6a0","#8b75c8","#71839e"];
function initialTeam(){return [
{id:"op-alexander",name:"Салтанов Александр Павлович",work:1,rest:1,start:"2026-12-01",from:"",to:"",color:COLORS[7],note:"График ожидается",paused:true},
{id:"op-radzikhovsky",name:"Радзиховский Андрей Леонидович",work:1,rest:1,start:"2026-12-01",end:"2026-12-01",from:"",to:"",color:COLORS[4],note:"Последняя смена — 1 декабря 2026"},
{id:"op-veronika",name:"Вероника Исаметова",work:2,rest:2,start:"2026-12-01",from:"",to:"",color:COLORS[0],quotaDone:7,quotaTotal:10,note:""},
{id:"op-samsonov",name:"Самсонов Андрей Валерьевич",work:2,rest:2,start:"2026-12-02",from:"",to:"",color:COLORS[1],quotaDone:5,quotaTotal:10,note:"Смена 1 декабря снята"},
{id:"op-shchigolev",name:"Щиголев Егор Сергеевич",work:4,rest:3,start:"2026-11-29",from:"",to:"",color:COLORS[2],quotaDone:5,quotaTotal:10,note:""},
{id:"op-gudnev",name:"Гуднев Артём Максимович",work:2,rest:2,start:"2026-11-30",from:"",to:"",color:COLORS[3],quotaDone:2,quotaTotal:10,note:""}
]}
let operators=read(), date=new Date(), mode="month", selected="", filter="all", query="", chosenColor=COLORS[0], toastTimer;
function read(){try{const raw=localStorage.getItem(KEY);if(raw===null)return initialTeam();const value=JSON.parse(raw);return Array.isArray(value)?value.filter(o=>o&&typeof o.name==="string"&&typeof o.start==="string"&&Number.isInteger(+o.work)&&+o.work>0&&Number.isInteger(+o.rest)&&+o.rest>0):[]}catch{return []}}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(operators));$("save-status").textContent="● Сохранено локально";return true}catch(e){$("save-status").textContent="⚠ Не удалось сохранить";notify("Не удалось сохранить данные. Скачайте резервную копию и проверьте место в браузере.");return false}}
function demo(){return [
{id:"demo-1",name:"Алексей Морозов",work:4,rest:3,start:"2026-11-30",from:"08:00",to:"20:00",color:COLORS[0],note:"Старший смены"},
{id:"demo-2",name:"Мария Волкова",work:2,rest:2,start:"2026-12-01",from:"09:00",to:"21:00",color:COLORS[1],note:""},
{id:"demo-3",name:"Дмитрий Соколов",work:5,rest:2,start:"2026-11-27",from:"20:00",to:"08:00",color:COLORS[2],note:"Ночная смена"},
{id:"demo-4",name:"Екатерина Белова",work:3,rest:3,start:"2026-11-29",from:"10:00",to:"22:00",color:COLORS[4],note:""},
{id:"demo-5",name:"Никита Орлов",work:4,rest:4,start:"2026-11-28",from:"08:00",to:"20:00",color:COLORS[3],note:""}
]}
const iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
const parse=s=>{const [y,m,d]=s.split("-").map(Number);return new Date(y,m-1,d)};
const diff=(a,b)=>Math.round((Date.UTC(a.getFullYear(),a.getMonth(),a.getDate())-Date.UTC(b.getFullYear(),b.getMonth(),b.getDate()))/86400000);
const working=(o,d)=>{const day=iso(d);if(o.paused||(o.end&&day>o.end))return false;const c=+o.work + +o.rest, n=((diff(d,parse(o.start))%c)+c)%c;return n<+o.work};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt=(d,opt={day:"numeric",month:"long"})=>new Intl.DateTimeFormat("ru-RU",opt).format(d);
const initials=n=>n.trim().split(/\s+/).slice(0,2).map(x=>x[0]||"").join("").toUpperCase();
function notify(s){const t=$("toast");t.textContent=s;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),2400)}
function visible(){return operators.filter(o=>(filter==="all"||o.id===filter)&&o.name.toLowerCase().includes(query.toLowerCase()))}
function render(){
$("stat-people").textContent=operators.length;$("nav-count").textContent=operators.length;
const y=date.getFullYear(),m=date.getMonth(),count=new Date(y,m+1,0).getDate(), today=new Date();let total=0;
operators.forEach(o=>{for(let d=1;d<=count;d++)if(working(o,new Date(y,m,d)))total++});
$("stat-shifts").textContent=total;$("stat-today").textContent=operators.filter(o=>working(o,today)).length;
const next=operators.flatMap(o=>{for(let i=0;i<15;i++){const d=new Date(today);d.setDate(d.getDate()+i);if(working(o,d))return [{o,d}]}return []}).sort((a,b)=>a.d-b.d)[0];
$("stat-next").textContent=next?fmt(next.d,{day:"numeric",month:"short"}):"—";$("stat-next-sub").textContent=next?next.o.name:"Нет ближайших смен";
$("month-title").textContent=mode==="month"?fmt(date,{month:"long",year:"numeric"}):"Неделя · "+fmt(weekStart(date))+" — "+fmt(add(weekStart(date),6));
$("today-label").textContent=fmt(today,{weekday:"long",day:"numeric",month:"long"}).toUpperCase();
$("today-date").textContent=fmt(today,{day:"numeric",month:"short"});
const options='<option value="all">Все операторы</option>'+operators.map(o=>'<option value="'+esc(o.id)+'">'+esc(o.name)+'</option>').join("");
$("filter-operator").innerHTML=options;$("filter-operator").value=filter;
$("person-select").innerHTML='<option value="">Выберите оператора</option>'+operators.map(o=>'<option value="'+esc(o.id)+'">'+esc(o.name)+'</option>').join("");$("person-select").value=selected;
renderLegend();renderCalendar();renderToday();renderPerson();renderTeam();renderLoad();
}
function add(d,n){const x=new Date(d);x.setDate(x.getDate()+n);return x}
function weekStart(d){const x=new Date(d);x.setHours(0,0,0,0);x.setDate(x.getDate()-((x.getDay()+6)%7));return x}
function renderLegend(){$("legend").innerHTML=visible().map(o=>'<span class="legend-item"><i style="background:'+o.color+'"></i>'+esc(o.name.split(" ")[0])+'</span>').join("")||'<span class="legend-item">Добавьте оператора, чтобы увидеть смены</span>'}
function renderCalendar(){
const root=$("calendar"),items=visible(),start=mode==="month"?weekStart(new Date(date.getFullYear(),date.getMonth(),1)):weekStart(date),length=mode==="month"?42:7;
let html=["ПН","ВТ","СР","ЧТ","ПТ","СБ","ВС"].map(x=>'<div class="weekday">'+x+'</div>').join("");
const today=iso(new Date());
for(let i=0;i<length;i++){const d=add(start,i), inMonth=d.getMonth()===date.getMonth(), dayOps=items.filter(o=>working(o,d)), classes=["day",mode==="month"&&!inMonth?"outside":"",iso(d)===today?"today":""].filter(Boolean).join(" ");
html+='<div class="'+classes+'" data-day="'+iso(d)+'"><div class="day-number">'+d.getDate()+'</div><div class="day-events">'+dayOps.slice(0,3).map(o=>'<div class="event" style="--event-bg:'+o.color+'18;--event-color:'+o.color+'" title="'+esc(o.name)+' · '+esc(o.from)+'–'+esc(o.to)+'">'+esc(o.name.split(" ")[0])+' · '+esc(o.from)+'</div>').join("")+(dayOps.length>3?'<div class="more">+'+(dayOps.length-3)+' ещё</div>':"")+'</div></div>'}
root.innerHTML=html;$("result-count").textContent=items.length+" чел.";
}
function renderToday(){const list=operators.filter(o=>working(o,new Date()));$("today-list").innerHTML=list.length?list.map(o=>'<div class="today-row"><i class="person-dot" style="background:'+o.color+'"></i><div><strong>'+esc(o.name)+'</strong><small>'+esc(o.from)+' — '+esc(o.to)+(o.note?" · "+esc(o.note):"")+'</small></div></div>').join(""):'<div class="today-empty">Сегодня у команды выходной. Время восстановиться ✨</div>'}
function renderPerson(){
const o=operators.find(x=>x.id===selected),root=$("person-detail");if(!o){root.className="person-detail empty";root.textContent="Выберите человека, чтобы увидеть его смены, выходные и загрузку.";return}
const y=date.getFullYear(),m=date.getMonth(),n=new Date(y,m+1,0).getDate();let shifts=0,remaining=0;
for(let d=1;d<=n;d++){const x=new Date(y,m,d);if(working(o,x)){shifts++;if(x>=new Date(new Date().setHours(0,0,0,0)))remaining++}}
const nextDay=Array.from({length:40},(_,i)=>add(new Date(),i)).find(d=>working(o,d));
root.className="person-detail";root.innerHTML='<div class="person-name">'+esc(o.name)+'</div><div class="person-sub">Цикл '+o.work+'/'+o.rest+' · '+esc(o.from)+'–'+esc(o.to)+'</div><div class="person-metrics"><div class="mini-metric"><span>Смен в месяце</span><b>'+shifts+'</b></div><div class="mini-metric"><span>Осталось смен</span><b>'+remaining+'</b></div></div><div class="progress"><i style="width:'+(shifts?100*remaining/shifts:0)+'%"></i></div><div class="progress-caption"><span>Выполнено / осталось</span><span>'+Math.max(0,shifts-remaining)+' / '+remaining+'</span></div><div class="person-next">'+(nextDay?"Ближайшая смена: <b>"+fmt(nextDay,{weekday:"short",day:"numeric",month:"short"})+"</b>":"Нет запланированных смен")+(o.note?"<br>"+esc(o.note):"")+'</div>';
}
function renderLoad(){
const root=$("load-list");if(!root)return;
if(!operators.length){root.innerHTML='<div class="today-empty">Добавьте операторов — здесь появится сравнение нагрузки.</div>';return}
const y=date.getFullYear(),m=date.getMonth(),days=new Date(y,m+1,0).getDate();
const rows=operators.map(o=>{let n=0;for(let d=1;d<=days;d++)if(working(o,new Date(y,m,d)))n++;return {o,n}}).sort((a,b)=>b.n-a.n);
const max=Math.max(1,...rows.map(x=>x.n)),avg=rows.reduce((s,x)=>s+x.n,0)/rows.length;
root.innerHTML='<div class="load-summary"><b>'+avg.toFixed(1)+'</b><span>среднее число смен на оператора в месяце</span></div>'+rows.map(x=>'<div class="load-row"><div class="load-label"><span>'+esc(x.o.name)+'</span><b>'+x.n+'</b></div><div class="load-track"><i style="width:'+(100*x.n/max)+'%;background:'+x.o.color+';box-shadow:0 0 10px '+x.o.color+'66"></i></div></div>').join("")+'<div class="load-note">Сравнение рассчитано по повторяющимся циклам за выбранный месяц</div>';
}
function renderTeam(){$("team-grid").innerHTML=operators.length?operators.map(o=>'<article class="team-card"><div class="team-card-top"><div class="team-avatar" style="background:'+o.color+'1b;color:'+o.color+'">'+initials(o.name)+'</div><div><strong>'+esc(o.name)+'</strong><small>'+esc(o.from)+' — '+esc(o.to)+'</small></div></div><div class="team-cycle"><span>График <b>'+o.work+'/'+o.rest+'</b></span><span>Старт '+esc(o.start)+'</span></div>'+(o.note?'<small>'+esc(o.note)+'</small>':"")+'<div class="team-card-actions"><button data-edit="'+o.id+'">Изменить</button><button data-remove="'+o.id+'">Удалить</button><button data-focus="'+o.id+'">График</button></div></article>').join(""):'<div class="team-empty">Пока здесь тихо. Добавьте первого оператора или загрузите демо-данные.</div>'}
function view(v){$("calendar-view").classList.toggle("hidden",v!=="calendar");$("operators-view").classList.toggle("hidden",v!=="operators");$("page-title").textContent=v==="calendar"?"Обзор графиков":"Команда операторов";document.querySelectorAll(".nav[data-view]").forEach(b=>b.classList.toggle("active",b.dataset.view===v))}
function openForm(o){$("operator-form").reset();$("op-id").value=o?.id||"";$("modal-title").textContent=o?"Изменить оператора":"Новый оператор";$("op-name").value=o?.name||"";$("op-work").value=o?.work??4;$("op-rest").value=o?.rest??3;$("op-start").value=o?.start||iso(new Date());$("op-from").value=o?.from||"09:00";$("op-to").value=o?.to||"18:00";$("op-note").value=o?.note||"";chosenColor=o?.color||COLORS[0];$("swatches").innerHTML=COLORS.map(c=>'<button type="button" class="swatch '+(c===chosenColor?"chosen":"")+'" data-color="'+c+'" style="background:'+c+'" aria-label="Выбрать цвет"></button>').join("");$("operator-dialog").showModal()}
$("swatches").onclick=e=>{const b=e.target.closest("[data-color]");if(!b)return;chosenColor=b.dataset.color;document.querySelectorAll(".swatch").forEach(x=>x.classList.toggle("chosen",x.dataset.color===chosenColor))};
$("operator-form").onsubmit=e=>{e.preventDefault();const id=$("op-id").value||"op-"+crypto.randomUUID();const o={id,name:$("op-name").value.trim(),work:+$("op-work").value,rest:+$("op-rest").value,start:$("op-start").value,from:$("op-from").value,to:$("op-to").value,color:chosenColor,note:$("op-note").value.trim()};if(!o.name||!o.start||o.work<1||o.rest<1)return;const i=operators.findIndex(x=>x.id===id);if(i<0)operators.push(o);else operators[i]=o;selected=id;persist();$("operator-dialog").close();render();notify("График "+o.name+" сохранён")};
$("team-grid").onclick=e=>{const b=e.target.closest("button");if(!b)return;const o=operators.find(x=>x.id===b.dataset.edit||x.id===b.dataset.remove||x.id===b.dataset.focus);if(!o)return;if(b.dataset.edit)openForm(o);if(b.dataset.remove&&confirm("Удалить оператора "+o.name+"?")){operators=operators.filter(x=>x.id!==o.id);if(selected===o.id)selected="";if(filter===o.id)filter="all";persist();render();notify("Оператор удалён")}if(b.dataset.focus){selected=o.id;$("person-select").value=o.id;view("calendar");renderPerson()}};
function showDay(s){const d=parse(s),day=operators.filter(o=>working(o,d));$("day-title").textContent=fmt(d,{weekday:"long",day:"numeric",month:"long",year:"numeric"});$("day-content").innerHTML=day.length?day.map(o=>'<div class="day-person"><i class="person-dot" style="background:'+o.color+'"></i><div><b>'+esc(o.name)+'</b><small>'+esc(o.from)+' — '+esc(o.to)+(o.note?" · "+esc(o.note):"")+'</small></div></div>').join(""):'<div class="day-off">На этот день смен не запланировано.</div>';$("day-dialog").showModal()}
$("calendar").onclick=e=>{const cell=e.target.closest("[data-day]");if(cell)showDay(cell.dataset.day)};
$("close-modal").onclick=$("cancel-modal").onclick=()=>$("operator-dialog").close();$("close-day").onclick=()=>$("day-dialog").close();
$("add-top").onclick=$("add-person").onclick=()=>openForm();$("person-select").onchange=e=>{selected=e.target.value;renderPerson()};
$("prev").onclick=()=>{date=mode==="month"?new Date(date.getFullYear(),date.getMonth()-1,1):add(date,-7);render()};$("next").onclick=()=>{date=mode==="month"?new Date(date.getFullYear(),date.getMonth()+1,1):add(date,7);render()};$("today").onclick=()=>{date=new Date();render()};
document.querySelectorAll("[data-mode]").forEach(b=>b.onclick=()=>{mode=b.dataset.mode;document.querySelectorAll("[data-mode]").forEach(x=>x.classList.toggle("selected",x===b));render()});
$("filter-operator").onchange=e=>{filter=e.target.value;render()};$("search").oninput=e=>{query=e.target.value;renderLegend();renderCalendar()};
document.querySelectorAll(".nav[data-view]").forEach(b=>b.onclick=()=>view(b.dataset.view));
$("demo-btn").onclick=()=>{if(operators.length&&!confirm("Добавить демонстрационных операторов к текущему списку?"))return;const sample=demo();sample.forEach(o=>{if(!operators.some(x=>x.id===o.id))operators.push(o)});selected=sample[0].id;persist();render();notify("Демо-команда загружена — изучайте возможности")};
function download(name,content,type){const a=document.createElement("a"),u=URL.createObjectURL(new Blob([content],{type}));a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
$("backup-btn").onclick=()=>download("shiftflow-backup-"+iso(new Date())+".json",JSON.stringify({app:"ShiftFlow",version:2,exportedAt:new Date().toISOString(),operators},null,2),"application/json");
$("import-btn").onclick=()=>$("import-file").click();
$("import-file").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{
const data=JSON.parse(await f.text()),arr=Array.isArray(data)?data:data.operators;
const validTime=v=>typeof v==="string"&&/^([01]\d|2[0-3]):[0-5]\d$/.test(v);
const validDate=v=>typeof v==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&!Number.isNaN(parse(v).getTime())&&iso(parse(v))===v;
if(!Array.isArray(arr)||arr.length>500||!arr.every(o=>o&&typeof o.name==="string"&&o.name.trim().length>0&&o.name.length<=80&&validDate(o.start)&&Number.isInteger(+o.work)&&+o.work>=1&&+o.work<=31&&Number.isInteger(+o.rest)&&+o.rest>=1&&+o.rest<=31&&validTime(o.from)&&validTime(o.to)&&(!o.color||/^#[0-9a-fA-F]{6}$/.test(o.color))&&(!o.note||typeof o.note==="string")))throw Error("Неверный формат");
const ids=arr.map(o=>String(o.id||""));if(ids.some((id,i)=>id&&ids.indexOf(id)!==i))throw Error("Повторяются ID");
if(!confirm("Заменить текущий список данными из файла?"))return;
operators=arr.map(o=>({...o,id:String(o.id||"op-"+crypto.randomUUID()),name:o.name.trim(),work:+o.work,rest:+o.rest,color:o.color||COLORS[0],note:o.note||""}));
selected=operators[0]?.id||"";filter="all";persist();render();notify("Резервная копия восстановлена")
}catch(err){notify("Файл повреждён или содержит некорректные графики. Текущие данные не изменены.")}finally{e.target.value=""}};
$("png-btn").onclick=async()=>{if(!window.html2canvas){notify("Для PNG нужен интернет. Используйте печать.");return}try{const canvas=await html2canvas($("calendar-view"),{backgroundColor:"#f3f5fa",scale:2,windowWidth:document.documentElement.scrollWidth});const a=document.createElement("a");a.download="shiftflow-"+iso(date)+".png";a.href=canvas.toDataURL("image/png");a.click();notify("Календарь сохранён как PNG")}catch(e){notify("Не удалось создать PNG")}};
$("print-btn").onclick=()=>window.print();
$("csv-btn").onclick=()=>{const y=date.getFullYear(),m=date.getMonth(),n=new Date(y,m+1,0).getDate(),rows=[["Дата","День недели","Оператор","Начало","Окончание","Статус"]];for(let d=1;d<=n;d++){const x=new Date(y,m,d);operators.forEach(o=>rows.push([iso(x),fmt(x,{weekday:"long"}),o.name,working(o,x)?o.from:"",working(o,x)?o.to:"",working(o,x)?"Работа":"Выходной"]))}const csv="\ufeff"+rows.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(";")).join("\r\n");download("shiftflow-"+y+"-"+String(m+1).padStart(2,"0")+".csv",csv,"text/csv;charset=utf-8");notify("CSV-файл подготовлен")};
if(!operators.length){selected=""}
if(localStorage.getItem(KEY)===null)persist();
render();
})();