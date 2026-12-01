(() => {
  const $ = id => document.getElementById(id);
  const STORAGE_KEY = "operator-shift-manager-v1";
  let operators = load();
  let viewDate = new Date();
  let selectedId = operators[0]?.id || "";

  function load() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); }
    catch { return []; }
  }
  function save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(operators)); }
  function dateOnly(value) { const [y,m,d] = value.split("-").map(Number); return new Date(y,m-1,d); }
  function iso(date) { return [date.getFullYear(),String(date.getMonth()+1).padStart(2,"0"),String(date.getDate()).padStart(2,"0")].join("-"); }
  function dayDiff(a,b) { return Math.round((Date.UTC(a.getFullYear(),a.getMonth(),a.getDate())-Date.UTC(b.getFullYear(),b.getMonth(),b.getDate()))/86400000); }
  function isWorking(op, date) {
    const start = dateOnly(op.cycleStart);
    const cycle = Number(op.workDays) + Number(op.offDays);
    const offset = ((dayDiff(date,start) % cycle) + cycle) % cycle;
    return offset < Number(op.workDays);
  }
  function monthName(date) { return new Intl.DateTimeFormat("ru-RU",{month:"long",year:"numeric"}).format(date); }
  function esc(value) { return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
  function render() {
    $("month-label").textContent = monthName(viewDate);
    $("stat-operators").textContent = operators.length;
    const y=viewDate.getFullYear(), m=viewDate.getMonth();
    const days=new Date(y,m+1,0).getDate();
    let total=0, todayCount=0;
    const today=new Date();
    operators.forEach(op=>{ for(let d=1;d<=days;d++) if(isWorking(op,new Date(y,m,d))) total++; if(isWorking(op,today)) todayCount++; });
    $("stat-shifts").textContent=total;
    $("stat-today").textContent=todayCount;
    const select=$("operator-select"), old=selectedId;
    select.innerHTML='<option value="">Выберите оператора</option>'+operators.map(o=>'<option value="'+esc(o.id)+'">'+esc(o.name)+'</option>').join("");
    if(operators.some(o=>o.id===old)) select.value=old; else { selectedId=operators[0]?.id||""; select.value=selectedId; }
    renderCalendar(); renderDetail(); renderOperators();
  }
  function renderCalendar() {
    const y=viewDate.getFullYear(),m=viewDate.getMonth(), first=new Date(y,m,1), offset=(first.getDay()+6)%7, days=new Date(y,m+1,0).getDate();
    const cells=[];
    ["Пн","Вт","Ср","Чт","Пт","Сб","Вс"].forEach(w=>cells.push('<div class="weekday">'+w+'</div>'));
    const today=iso(new Date());
    for(let i=0;i<42;i++){
      const n=i-offset+1, d=new Date(y,m,n), inMonth=n>=1&&n<=days;
      if(i>=offset+days && i>=35) break;
      const chips=inMonth?operators.filter(op=>isWorking(op,d)).slice(0,3).map(op=>'<div class="shift-chip" title="'+esc(op.name)+' · '+esc(op.shiftStart)+'–'+esc(op.shiftEnd)+'">'+esc(op.name)+'</div>').join(""):"";
      const more=inMonth?operators.filter(op=>isWorking(op,d)).length-3:0;
      cells.push('<div class="day '+(!inMonth?'muted ':'')+(iso(d)===today?'today':'')+'"><div class="day-number">'+d.getDate()+'</div>'+chips+(more>0?'<div class="shift-chip">+'+more+' ещё</div>':'')+'</div>');
    }
    $("calendar").innerHTML=cells.join("");
  }
  function renderDetail() {
    const op=operators.find(o=>o.id===selectedId), root=$("operator-detail");
    if(!op){root.className="operator-detail empty-state";root.textContent="Добавьте оператора, чтобы увидеть его график и оставшиеся смены.";return;}
    const y=viewDate.getFullYear(),m=viewDate.getMonth(),days=new Date(y,m+1,0).getDate();
    let shifts=0,remaining=0;
    for(let d=1;d<=days;d++){const date=new Date(y,m,d);if(isWorking(op,date)){shifts++;if(date>=new Date(new Date().setHours(0,0,0,0)))remaining++;}}
    root.className="operator-detail";
    root.innerHTML='<div class="detail-name">'+esc(op.name)+'</div><div class="detail-meta">Цикл '+op.workDays+'/'+op.offDays+' · '+esc(op.shiftStart)+'–'+esc(op.shiftEnd)+'</div><div class="metric-box"><span>Осталось смен в '+esc(monthName(viewDate))+'</span><strong>'+remaining+'</strong></div><div class="detail-section">Всего смен в месяце: <b>'+shifts+'</b><br>Рабочих дней подряд: <b>'+op.workDays+'</b><br>Выходных подряд: <b>'+op.offDays+'</b><br>Начало цикла: <b>'+esc(op.cycleStart)+'</b></div>';
  }
  function renderOperators() {
    $("operator-list").innerHTML=operators.length?operators.map(op=>'<div class="operator-row"><div><strong>'+esc(op.name)+'</strong><small>Цикл '+op.workDays+'/'+op.offDays+' · '+esc(op.shiftStart)+'–'+esc(op.shiftEnd)+' · старт '+esc(op.cycleStart)+'</small></div><div class="operator-actions"><button data-edit="'+esc(op.id)+'">Изменить</button><button data-delete="'+esc(op.id)+'">Удалить</button></div></div>').join(""):'<div class="empty-state">Список пока пуст. Добавьте первого оператора.</div>';
  }
  function openDialog(op) {
    $("operator-form").reset();
    $("operator-id").value=op?.id||"";
    $("dialog-title").textContent=op?"Изменить оператора":"Новый оператор";
    $("operator-name").value=op?.name||"";
    $("work-days").value=op?.workDays??4;
    $("off-days").value=op?.offDays??3;
    $("cycle-start").value=op?.cycleStart||iso(new Date());
    $("shift-start").value=op?.shiftStart||"09:00";
    $("shift-end").value=op?.shiftEnd||"18:00";
    $("operator-dialog").showModal();
  }
  function showView(view) {
    $("calendar-view").classList.toggle("hidden",view!=="calendar");
    $("operators-view").classList.toggle("hidden",view!=="operators");
    $("page-title").textContent=view==="calendar"?"Календарь смен":"Операторы";
    document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.view===view));
  }
  $("add-operator").onclick=$("add-operator-top").onclick=()=>openDialog();
  $("close-dialog").onclick=$("cancel-dialog").onclick=()=> $("operator-dialog").close();
  $("operator-form").onsubmit=e=>{
    e.preventDefault();
    const id=$("operator-id").value||crypto.randomUUID();
    const op={id,name:$("operator-name").value.trim(),workDays:Number($("work-days").value),offDays:Number($("off-days").value),cycleStart:$("cycle-start").value,shiftStart:$("shift-start").value,shiftEnd:$("shift-end").value};
    if(!op.name||!op.cycleStart||op.workDays<1||op.offDays<1)return;
    const index=operators.findIndex(o=>o.id===id);
    if(index>=0)operators[index]=op;else operators.push(op);
    selectedId=id;save();$("operator-dialog").close();render();
  };
  $("operator-select").onchange=e=>{selectedId=e.target.value;renderDetail();};
  $("prev-month").onclick=()=>{viewDate=new Date(viewDate.getFullYear(),viewDate.getMonth()-1,1);render();};
  $("next-month").onclick=()=>{viewDate=new Date(viewDate.getFullYear(),viewDate.getMonth()+1,1);render();};
  $("today-btn").onclick=()=>{viewDate=new Date();render();};
  $("export-btn").onclick=async()=>{
    const target=$("calendar-view");
    if(window.html2canvas){const canvas=await html2canvas(target,{backgroundColor:"#f4f6fa",scale:2});const a=document.createElement("a");a.download="grafik-operatorov-"+iso(new Date())+".png";a.href=canvas.toDataURL("image/png");a.click();}
    else window.print();
  };
  $("operator-list").onclick=e=>{
    const edit=e.target.closest("[data-edit]"),del=e.target.closest("[data-delete]");
    if(edit){const op=operators.find(o=>o.id===edit.dataset.edit);if(op)openDialog(op);}
    if(del){const op=operators.find(o=>o.id===del.dataset.delete);if(op&&confirm('Удалить оператора "'+op.name+'"?')){operators=operators.filter(o=>o.id!==op.id);if(selectedId===op.id)selectedId=operators[0]?.id||"";save();render();}}
  };
  document.querySelectorAll(".nav-item").forEach(b=>b.onclick=()=>showView(b.dataset.view));
  render();
})();