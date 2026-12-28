
"use strict"
const $=s=>document.querySelector(s),root=$("#root"),modal=$("#modal"),level=+document.body.dataset.level,dir=document.body.dataset.role==="dashboard",key="vector-pilot-"+level
const titles=["","Критический минимум","Расширение управления","Развитие продаж"],staff=["Анна Соколова","Илья Орлов","Мария Белова"],models=["ZEEKR 9X MAX","Li L9 Ultra","Li L7 Pro","Li MEGA Max"],colors=["Чёрный","Белый","Серебристый","Синий"],prices=[11480000,9380000,6750000,8900000],sources=["Сайт","Авито","Авто.ру","Визит"],flows=["В наличии","Под заказ","Комиссия","Сервис","Прокат"]
const paths=[["Новый лид","Подбор","Предложение","Бронь","Продано"],["Новый лид","Расчёт","Договор","Логистика","Продано"],["Новый лид","Оценка","Осмотр","Размещение","Продано"],["Новый лид","Расчёт","Запись","Работы","Продано"],["Новый лид","Бронь","Договор","Выдача","Продано"]]
const names=["Кирилл Серов","Ольга Миронова","Павел Степанов","Ирина Литвинова","Артём Соколов","Михаил Исаев","Олег Фомин","Алла Котова","Денис Егоров","Юлия Волкова","Иван Зорин","Елена Власова","Андрей Цветков","Вера Сергеева","Егор Смирнов","Марина Лукина","Виктор Белов","Дарья Лапина","Лев Зубов","Инна Морозова","Антон Крылов","Пётр Ветров","Майя Полякова","Максим Антонов","Роман Зимин","Яна Мартынова","Полина Климова","Никита Фёдоров","Ева Седова","Алина Белова"]
const fields={price:"Цена продажи",cost:"Себестоимость",shipping:"Логистика",prep:"Подготовка",fee:"Комиссия",extra:"Доход от допуслуг",expense:"Расходы на услуги"}
const money=n=>n.toLocaleString("ru-RU")+" ₽",pct=(a,b)=>b?Math.round(100*a/b)+"%":"—",esc=s=>String(s??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;"),sum=(a,f)=>a.reduce((n,r)=>n+f(r),0)
function calc(car,i){let price=prices[car];return {price,cost:price-423172-i*2000,shipping:68000,prep:23000,fee:38000,extra:90000,expense:42000,terms:"Наличные · самовывоз"}}
const profit=f=>f.price-f.cost-f.shipping-f.prep-f.fee+f.extra-f.expense
function seed(){
 const rows=names.map((name,i)=>{
 const car=(i*3+Math.floor(i/5))%4,stage=[0,0,1,2,3,1,0,3,2,1,2,0,1,2,1,1,0,2,0,3,2,1,1,4,4,4,4,4,4,4][i],lost=[9,14,20,21].includes(i)
 const reason=["Цена","Срок поставки","Нет в наличии","Нет ответа"][i%4]
 const r={id:1239+i,name,car,owner:i%3,source:(i+1)%4,flow:level===1||i<8?0:i%5,stage,lost,age:stage===0?1+i*2:i*31,day:28-(i%3===0&&i<10?0:i%22),missed:i===6||i===11,fin:calc(car,i),rev:1,status:stage===4?"Продано":i===4?"На согласовании":"Черновик",note:"",log:[],tasks:[],facts:{},messages:[],reason,quote:i===9?"Я три дня ждал вашего звонка. Уже купил в другом салоне.":i===14?"Машина подходит, но у вас дороже на полмиллиона.":i===20?"Цена выше моего бюджета.":"Я так и не получил расчёт.",mismatch:i!==20,skill:60+i%8*5}
 r.log.push(r.day+" декабря · Обращение · "+sources[r.source]+" · "+staff[r.owner])
 if(stage===4)r.log.unshift("Директор согласовал расчёт · Продано")
 if(i&&stage!==4&&!lost&&i%5!==0)r.tasks.push({text:r.missed?"Перезвонить клиенту":["Ответить на заявку","Уточнить комплектацию","Обсудить предложение","Проверить бронь"][stage],due:i%4===0?585:650+i*6})
 return r
 })
 return {rows,time:630,limits:flows.map(()=>[5,10,360]),weights:report.breakdown.map(x=>x.weight),rules:[true,true,true,true],stock:[2,3,1,0],audit:[]}
}
const read=()=>JSON.parse(localStorage.getItem(key)||"null")||seed()
let db=read(),page="home",current=0,tab="card",who=-1,flow=-1,period=28,subset=null,query="",timer
const closed=r=>r.lost||r.stage===4,own=r=>dir||r.owner===0,visible=()=>db.rows.filter(own),scope=()=>visible().filter(r=>(who<0||r.owner===who)&&(flow<0||r.flow===flow)&&r.day>28-period),by=id=>db.rows.find(r=>r.id===+id),clock=n=>[Math.floor(n/60),n%60].map(x=>String(x).padStart(2,"0")).join(":"),pending=r=>r.tasks.filter(t=>!t.done)
function risk(r){
 if(closed(r))return ""
 const [first,miss,stage]=db.limits[r.flow]
 if(r.missed&&r.age>=miss)return "Пропущен звонок · нет перезвона"
 if(!r.stage&&r.age>=first)return "Не получен первый ответ"
 if(pending(r).some(t=>t.due<db.time))return "Просрочена задача"
 if(!pending(r).length&&r.stage)return "Нет следующего действия"
 if(r.age>=stage)return "Задержка на этапе"
 return ""
}
function save(msg){
 localStorage.setItem(key,JSON.stringify(db));render();if(current)detail();if(msg)toast(msg)
}
function toast(msg){const t=$("#toast");(modal.open?modal:document.body).append(t);t.textContent=msg;t.hidden=false;clearTimeout(timer);timer=setTimeout(()=>t.hidden=true,3200)}
window.onstorage=e=>{if(e.key===key){db=read();render();if(current)detail()}}
const btn=(label,action,style="",other="")=>`<button class="${style}" data-do="${action}" ${other}>${label}</button>`,badge=(s,c="")=>`<span class="badge ${c}">${esc(s)}</span>`,state=r=>badge(r.lost?"Отказ":r.status,r.lost||r.status==="Возвращено"?"red":r.stage===4||r.status==="Согласовано"?"green":r.status==="На согласовании"?"amber":""),opts=(a,v)=>a.map((s,i)=>`<option value="${i}" ${+v===i?"selected":""}>${esc(s)}</option>`).join(""),select=(id,a,v,all="")=>`<select id="${id}" aria-label="${all||id}">${all?`<option value="-1">${all}</option>`:""}${opts(a,v)}</select>`,empty=(s="Нет сделок по выбранным условиям")=>`<p class="empty">${s}</p>`
const symbols={home:"M3 10L12 3L21 10V21H15V14H9V21H3Z",deals:"M3 5H21V20H3ZM8 5V2H16V5M3 11H21",risk:"M12 3L22 21H2ZM12 9V14M12 17V18",approval:"M6 3H18V21H6ZM9 12L11 14L16 9",score:"M3 12H6L10 4L14 20L18 12H21",lost:"M3 4V20H21M6 7L12 13L15 10L21 16M16 16H21V11",rules:"M3 6H9M13 6H21M3 18H14M18 18H21M9 4H13V8H9ZM14 16H18V20H14Z",team:"M4 20V17Q4 13 10 13T16 17V20M10 3A4 4 0 1 0 10 11A4 4 0 1 0 10 3M18 5Q23 9 18 11M19 14Q22 15 22 19",stock:"M3 17V11L6 5H18L21 11V17ZM3 11H21M7 14H8M16 14H17M5 17V20M19 17V20",money:"M2 5H22V19H2ZM12 9A3 3 0 1 0 12 15A3 3 0 1 0 12 9",growth:"M3 20V4M3 20H21M7 15L12 10L15 13L21 6M16 6H21V11"}
const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${symbols[k]||symbols.home}"/></svg>`
const nav=dir?{home:"Обзор продаж",deals:"Все сделки",risk:"Риск потери",approval:"Согласования",score:"Оценка звонка",lost:"Отказы",...level>1&&{money:"Финансы",team:"Команда"},...level>2&&{growth:"Спрос и реклама"},rules:"Настройки"}:{home:"Мой день",deals:"Мои сделки",approval:"Согласования",score:"Мой звонок",...level>1&&{stock:"Склад и КП"},...level>2&&{growth:"Сегменты"}}
const card=(title,body,extra="")=>`<article><div class="between"><h2>${title}</h2>${extra}</div>${body}</article>`
const metric=(name,value,info,a)=>btn(`<small>${name}</small><strong class="${String(value).includes("₽")?"cash":""}">${value}</strong><span>${info}</span>`,a,"metric")
function render(){
 const rows=scope(),queue=visible().filter(r=>r.status==="На согласовании"&&!closed(r)),filters=dir&&["home","deals","money","team","growth","lost","risk"].includes(page)
 root.innerHTML=`<aside><div class="logo"><i></i>Вектор Авто</div><nav>${Object.entries(nav).map(([k,v])=>btn(icon(k)+v+(k==="approval"&&queue.length?`<em>${queue.length}</em>`:""),"page:"+k,page===k?"on":"")).join("")}</nav><a href="versions.html">← Все версии</a></aside>
 <main><header class="between"><div><small>ДЕМО　 /　 0${level}</small><b>${titles[level]}</b></div><div class="row"><a class="switch" href="${dir?"crm":"dashboard"}${level}.html" target="_blank" rel="noopener">${dir?"CRM":"Дашборд"} ↗</a><div class="profile"><b>${dir?"Андрей Волков":staff[0]}</b><small>${dir?"Коммерческий директор":"Менеджер"}</small></div><i class="avatar">${dir?"АВ":"АС"}</i></div></header>
 <div class="between heading"><div><h1>${nav[page]}</h1><p>28 декабря 2026 · ${clock(db.time)}　${btn("+15 мин","tick","link")}</p></div><div class="row">${filters?select("who",staff,who,"Все менеджеры")+(level>1?select("flow",flows,flow,"Все направления"):"")+select("period",["Сегодня","7 дней","28 дней"],[1,7,28].indexOf(period)):""}${!dir&&["home","deals"].includes(page)?btn("＋ Новая сделка","new","primary"):""}</div></div>
 ${content(rows,queue)}<footer>Демонстрационные данные · Все суммы в рублях · Только в этом браузере</footer></main>`
}
function list(rows,reason=false){
 return `<div class="list">${rows.map(r=>btn(`<span><b>${esc(r.name)}</b><small>№ ${r.id} · ${models[r.car]}</small></span><span>${reason?esc(risk(r)||(r.lost?r.reason:r.stage===4?"Продажа":"В срок")):paths[r.flow][r.stage]}<small>${staff[r.owner]} · ${r.age} мин</small></span>${state(r)}<strong>›</strong>`,"open:"+r.id,"deal")).join("")||empty()}</div>`
}
const tasks=rows=>rows.flatMap(r=>closed(r)?[]:pending(r).map(t=>({r,t}))).sort((a,b)=>a.t.due-b.t.due)
function taskrows(items){return items.map(({r,t})=>`<div class="task">${btn("✓",`done:${r.id}:${r.tasks.indexOf(t)}`,"check",'aria-label="Завершить задачу"')}${btn(`<b>${esc(t.text)}</b><small>${esc(r.name)} · ${models[r.car]}</small>`,"open:"+r.id,"plain")}${badge(clock(t.due),t.due<db.time?"red":"")}</div>`).join("")||empty("Все задачи выполнены")}
const average=rows=>rows.length?Math.round(sum(rows,r=>r.id===1239?score():r.skill)/rows.length):"—"
function content(rows,q){
 const paid=rows.filter(r=>r.stage===4),active=rows.filter(r=>!closed(r)),risks=rows.filter(risk),lost=rows.filter(r=>r.lost),todo=tasks(rows)
 if(page==="home"){
 const r=by(1239)
 if(!dir)return `<div class="hero"><div>${badge("Входящий звонок · 01:00","mint")}<h2>Кирилл Серов</h2><p>ZEEKR 9X MAX　 /　 № 1239</p>${btn(r.called?"Открыть карточку →":"Разобрать звонок →","open:1239","primary")}</div><div class="photo car0"></div></div>
 <div class="metrics">${metric("Активные сделки",active.length,"Моя воронка","group:active")}${metric("На сегодня",todo.length,"Открытые задачи","group:tasks")}${metric("В зоне риска",risks.length,"Требуют внимания","group:risk")}${metric("Продажи",paid.length,"Из "+rows.length+" обращений","group:paid")}</div>
 <div class="grid">${card("Задачи на сегодня",taskrows(todo),badge(todo.length))}${card("Приоритетные клиенты",list(risks.slice(0,4),true))}</div>`
 const plan=Math.ceil(period/7)*(who<0?3:1)
 return `<div class="metrics">${metric("Обращения",rows.length,active.length+" активных сделок","group:all")}${metric("Продажи",paid.length+" / "+plan,pct(paid.length,plan)+" плана отдела","group:paid")}${metric("Под угрозой",risks.length,"Открыть причины →","page:risk")}${metric("На согласовании",q.length,"Все направления →","page:approval")}</div>
 <div class="grid">${card("Воронка продаж",`<p>Достигли этапа · конверсия с предыдущего</p>`+ (flow<0&&level>1?["Обращение","В работе","Условия","Оформление","Продано"]:paths[Math.max(flow,0)]).map((s,i)=>{
 const count=rows.filter(r=>r.stage>=i).length
 return btn(`<span>${s}</span><i><u style="width:${pct(count,rows.length)}"></u></i><b>${count}</b><small>${i?pct(count,rows.filter(r=>r.stage>=i-1).length):"—"}</small>`,"stage:"+i,"funnel")
 }).join(""),badge(pct(paid.length,rows.length)+" в продажу","green"))}
 ${card("Контроль отдела",["Первый ответ","Нет перезвона","Просрочены задачи","Без следующего шага","Задержка на этапе"].map((t,i)=>btn(`${t}${badge(risks.filter(r=>riskindex(r)===i).length,"red")}`,"why:"+i,"line")).join(""),btn("Все риски →","page:risk","link"))}</div>
 ${card("Клиенты с риском потери",list(risks.slice(0,5),true),btn("Все "+risks.length+" →","page:risk","link"))}`
 }
 if(page==="deals")return card(subset?.title||"Реестр сделок",`<input id="search" placeholder="Имя, модель или номер сделки" value="${esc(query)}"><div id="results">${results()}</div>`,subset?btn("Сбросить","page:deals","link"):badge(rows.length))
 if(page==="risk")return card("Требуют внимания",list(risks,true),badge(risks.length,"red"))
 if(page==="approval")return card("Ожидают решения",list(q),badge(q.length,"amber"))+card("Остальные расчёты",list(visible().filter(r=>!r.lost&&!q.includes(r)).sort((a,b)=>b.rev-a.rev)))
 if(page==="score")return scoring()
 if(page==="rules")return rules()
 if(page==="lost")return card("Проверка отказов",`<p>Демо · Примеры размечены заранее. Новые отказы сверяются по ключевым словам. Проверьте вывод по фразе клиента.</p>`+(lost.map(r=>`<section><div class="between">${btn(esc(r.name)+" · № "+r.id,"open:"+r.id,"link")}${badge(r.checked?"Проверено":r.mismatch?"Расхождение":"Совпадает",r.checked||!r.mismatch?"green":"red")}</div><p>${staff[r.owner]} · ${esc(r.reason)}</p><blockquote>«${esc(r.quote)}»</blockquote>${r.mismatch&&!r.checked?btn("Уточнить причину","verify:"+r.id):""}</section>`).join("")||empty()),badge(lost.filter(r=>r.mismatch&&!r.checked).length+" к проверке","red"))
 return extended(rows,paid,active)
}
function riskindex(r){return ["первый","перезвона","задача","действия","этапе"].findIndex(s=>risk(r).includes(s))}
function results(){
 const rows=scope().filter(r=>(!subset||subset.ids.includes(r.id))&&`${r.name} ${r.id} ${models[r.car]}`.toLowerCase().includes(query.toLowerCase()))
 if(subset?.stage!=null)return ["На этапе","Перешли дальше","Отказ на этапе"].map((t,i)=>{
 const group=rows.filter(r=>(r.stage>subset.stage?1:r.lost?2:0)===i)
 return `<h3>${t} · ${group.length}</h3>`+list(group,true)
 }).join("")
 return list(rows,!!subset)
}


const labels={car:"Автомобиль",trim:"Комплектация",color:"Цвет",budget:"Бюджет",payment:"Оплата",term:"Срок покупки",supply:"Наличие",objection:"Возражение"}
const num=(name,title,value,max=999999999,min=0)=>`<label>${title}<input type="number" name="${name}" min="${min}" max="${max}" required value="${value}"></label>`
const audio=()=>`<audio controls preload="metadata" src="call.wav"></audio>`
const quote=(text,i)=>btn(`▷ ${clock(Math.floor(report.turns[i].start))}　«${esc(text)}»`,"play:"+i,"quote")
function score(w=db.weights){const total=sum(w,x=>x);return total?Math.round(100*sum(report.breakdown,(x)=>w[report.breakdown.indexOf(x)]*x.points/x.weight)/total):"—"}
function scoring(){
 return card("Анна Соколова · входящий",`<p>Кирилл Серов · № 1239 · Готовый разбор</p>${audio()}<form id="weights"><div class="between sticky"><b>Итоговая оценка</b><strong id="points">${score()} / 100</strong>${dir?'<button class="primary">Сохранить веса</button>':""}</div><p>Вес 0 исключает критерий. Балл приведён к шкале от 0 до 100.</p>
 ${report.breakdown.map((c,i)=>`<section class="criterion"><div><b>${c.name} · ${c.points}/${c.weight}</b><p>${c.reason}</p>${quote(c.quote,report.turns.findIndex(t=>t.text.includes(c.quote)))}</div>${dir?num("w"+i,"Вес",db.weights[i],100):badge("Вес "+db.weights[i])}</section>`).join("")}</form>`,btn("К сделке →","open:1239","link"))
}
const automation=["Первый разговор → приветственное SMS","КП → задача связаться повторно","Продажа → сообщение о выдаче","Поступление → подборка заинтересованных"]
function rules(){return card("Нормативы отдела",`<form id="limits"><p>Минуты в рабочее время · 09:00–19:00. Нормативы применяются к открытым сделкам.</p>${db.limits.slice(0,level>1?5:1).map((a,i)=>`<h3>${flows[i]}</h3><div class="formgrid">${a.map((v,j)=>num("l"+i+j,["Первый ответ","Перезвон","На этапе"][j],v,10080,1)).join("")}</div>`).join("")}
 ${level>1?`<h3>Автоматизация · демо</h3>${automation.slice(0,level===3?4:3).map((s,i)=>`<label class="toggle"><input type="checkbox" name="a${i}" ${db.rules[i]?"checked":""}>${s}</label>`).join("")}`:""}<button class="primary">Сохранить настройки</button></form>`)+card("Журнал изменений",historylog(db.audit))}
const historylog=logs=>logs.map(x=>`<p class="event">${esc(x)}</p>`).join("")||empty("Изменений пока нет")
function account(r){
 const f=r.fin,editable=!dir&&!closed(r)
 return `<div class="between"><h3>Расчёт № ${r.id} · версия ${r.rev}</h3>${state(r)}</div>
 <p>${staff[r.owner]} · ${models[r.car]} · ${flows[r.flow]}</p>${r.note?`<blockquote>Комментарий директора · ${esc(r.note)}</blockquote>`:""}
 <form id="finance"><fieldset ${editable?"":"disabled"}><div class="formgrid">${Object.entries(fields).map(([k,t])=>num(k,t+" · ₽",f[k],999999999,k==="price"||k==="cost"?1:0)).join("")}<label>Условия<input name="terms" required maxlength="100" value="${esc(f.terms)}"></label></div></fieldset>
 <div class="totals" id="totals">${totals(f)}</div>
 ${editable?`<p>Изменение суммы или условий отменяет согласование. Для продажи нужен утверждённый расчёт.</p><div class="row"><button name="draft">Сохранить расчёт</button><button class="primary" name="send" ${r.status==="На согласовании"||r.status==="Согласовано"?"disabled":""}>На согласование</button><button name="sell" class="primary" ${r.status==="Согласовано"?"":"disabled"}>Закрыть продажу</button></div>`:""}</form>
 ${dir&&r.status==="На согласовании"&&!closed(r)?`<form id="decision"><label>Комментарий<input name="comment" placeholder="Для возврата укажите причину" maxlength="200"></label><div class="row"><button name="approve" class="primary">Согласовать</button><button name="back">Вернуть на доработку</button></div></form>`:""}
 <h3>История согласования</h3>${historylog(r.log)}`
}
function totals(f){return `<div><small>Валовая прибыль · GM1</small><strong>${money(f.price-f.cost)}</strong></div><div><small>Итоговая прибыль</small><strong>${money(profit(f))}</strong></div><div><small>Маржа</small><strong>${pct(profit(f),f.price+f.extra)}</strong></div>`}
function readfin(form){const d=new FormData(form);return {...Object.fromEntries(Object.keys(fields).map(k=>[k,Number(d.get(k))])),terms:d.get("terms").trim()}}
function invalidate(r){r.rev++;r.status="Черновик";r.approved=null;r.log.unshift(clock(db.time)+" · Новый расчёт v"+r.rev+" · "+money(r.fin.price)+" · прибыль "+money(profit(r.fin)))}
function signature(r){return JSON.stringify([r.rev,r.fin,r.car,r.flow])}
function detail(){
 const r=by(current)
 if(!r||!own(r)){modal.close();return}
 const tabs={card:"Карточка",tasks:"Задачи",finance:"Согласование",...level>1&&{offer:"КП и связь"},log:"История"}
 $("#toast").hidden=true;document.body.append($("#toast"));modal.innerHTML=`<div class="between"><div><small>Сделка № ${r.id}　 /　 ${staff[r.owner]}</small><h2>${esc(r.name)}</h2></div>${btn("×","close","close",'aria-label="Закрыть"')}</div><div class="tabs">${Object.entries(tabs).map(([k,v])=>btn(v,"tab:"+k,k===tab?"active":"")).join("")}</div>
 ${tab==="finance"?account(r):tab==="log"?historylog(r.log):tab==="tasks"?taskrows(tasks([r]))+(closed(r)?"":`<form id="addtask" class="row"><label>Новая задача<input name="text" required maxlength="100"></label><label>Сегодня до<input type="time" name="due" min="${clock(db.time)}" max="19:00" value="18:00" required></label><button class="primary">Добавить задачу</button></form>`):tab==="offer"?offer(r):customer(r)}`
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
 modal.querySelector(".tabs .active")?.scrollIntoView({block:"nearest",inline:"nearest"})
}
function factsheet(r){
 const limit=db.limits[r.flow][r.missed?1:r.stage?2:0]
 const rows=[["Модель",models[r.car]],["Канал",sources[r.source]],["Дата обращения",r.day+" декабря"],["Ответственный",staff[r.owner]]]
 if(r.stage>0)rows.push(["Цена в расчёте",money(r.fin.price)],["Условия",r.fin.terms])
 if(!closed(r))rows.push(["Норматив",limit+" мин"],["Следующий шаг",pending(r)[0]?.text||"Назначьте задачу"])
 return '<div class="formgrid overview">'+rows.map(([k,v])=>`<div><small>${k}</small><b>${esc(v)}</b></div>`).join("")+'</div>'
}
function customer(r){
 const special=r.id===1239
 return `<div class="between"><b>${models[r.car]} · ${flows[r.flow]}</b>${state(r)}</div><p>${sources[r.source]} · ${paths[r.flow][r.stage]} · ${r.age} мин ${risk(r)?badge(risk(r),"red"):""}</p>
 ${r.lost?`<blockquote>${esc(r.reason)} · «${esc(r.quote)}»</blockquote>`:""}
 ${!special?factsheet(r):""}
 ${special?`${audio()}${!r.called?`<p>Первый разговор с Кириллом · 1 минута. Потребности ещё не заполнены.</p>${btn("Применить разбор звонка","apply","primary")}`:`<div class="between"><h3>Данные из разговора</h3>${btn("Оценка "+score()+"/100 →","page:score","link")}</div>
 ${report.facts.map(x=>`<section class="fact"><div><small>${labels[x.key]} · ${r.facts[x.key]!==x.value?"исправлено":x.certain?"подтверждено":"проверить"}</small><b>${esc(r.facts[x.key])}</b></div>${quote(x.quote,x.evidence-1)}</section>`).join("")}
 <p>Уточнить у клиента · ${report.questions.join(" ")}</p>
 ${!dir&&!closed(r)?`<details><summary>Исправить данные</summary><form id="facts"><div class="formgrid">${report.facts.map(x=>`<label>${labels[x.key]}<input name="${x.key}" required maxlength="160" value="${esc(r.facts[x.key])}"></label>`).join("")}</div><button>Сохранить исправления</button></form></details>`:""}`}
 <details><summary>Расшифровка по ролям</summary>${report.turns.map((t,i)=>`<p><b>${t.manager?"Анна":"Кирилл"}</b> ${quote(t.text,i)}</p>`).join("")}</details>`:""}
 ${!closed(r)?`<div class="row actions">${btn("Лист согласования →","tab:finance","primary")}${!dir&&(!special||r.called)?(r.stage<3?btn("Далее · "+paths[r.flow][r.stage+1],"next"):"")+btn("Оформить отказ","reject"):""}</div>`:""}
 ${r.messages.map(x=>`<blockquote>${esc(x)}</blockquote>`).join("")}`
}
function popup(html){current=0;$("#toast").hidden=true;document.body.append($("#toast"));modal.innerHTML=`<div class="between"><h2>Вектор Авто</h2>${btn("×","close","close")}</div>${html}`;if(!modal.open)modal.showModal()}
function offer(r){
 return `<h3>Коммерческое предложение</h3><div class="proposal"><div class="photo car${r.car}"></div><div><small>ВЕКТОР АВТО　 /　 КП № ${r.id}</small><h2>${models[r.car]}</h2><p>${esc(r.name)} · ${colors[r.car]} · 2026</p><h2>${money(r.fin.price)}</h2><p>${esc(r.fin.terms)} · ${db.stock[r.car]?"В наличии":"Под заказ, 35 дней"}</p><b>${staff[r.owner]}</b></div></div>
 <div class="row">${btn("Печать / PDF","print","primary")}${!dir&&!closed(r)?btn("Отправить КП в демо","sendoffer"):""}</div>
 ${!dir&&!closed(r)?`<form class="row" id="message">${select("channel",["SMS","Telegram","WhatsApp","MAX"],0)}<input name="text" required maxlength="300" placeholder="Текст сообщения"><button>Отправить в демо</button></form>`:""}${historylog(r.messages)}`
}


function extended(rows,paid,active){
 const total=a=>sum(a,r=>profit(r.fin)),revenue=sum(paid,r=>r.fin.price+r.fin.extra)
 if(page==="money")return `<div class="metrics">${metric("Выручка",money(revenue),"Авто и услуги","group:paid")}${metric("Валовая прибыль",money(sum(paid,r=>r.fin.price-r.fin.cost)),"GM1 по автомобилям","group:paid")}${metric("Итоговая прибыль",money(total(paid)),pct(total(paid),revenue)+" маржа","group:paid")}${metric("Потенциал",money(total(active)),"Все открытые расчёты","group:active")}</div>`+card("Прибыль по направлениям",flows.map((s,i)=>btn(`${s}<b>${money(total(paid.filter(r=>r.flow===i)))}</b>`,"income:"+i,"line")).join(""))+card("Сводка за период",`<p>Из ${rows.length} обращений закрыто ${paid.length} продаж. Открыто ${active.length} сделок, из них под угрозой ${rows.filter(risk).length}. Ожидают согласования ${active.filter(r=>r.status==="На согласовании").length}.</p>`,btn("Печать","print","link"))
 if(page==="team")return staff.map((s,i)=>{
 const a=rows.filter(r=>r.owner===i),wins=a.filter(r=>r.stage===4),calls=a.filter(r=>r.stage>0&&!r.lost)
 if(!a.length)return ""
 return card(s,`<p>${a.length} обращений · ${wins.length} продаж · конверсия ${pct(wins.length,a.length)} · прибыль ${money(total(wins))}</p><h3>Оценка разговоров · ${average(calls)} / 100</h3><p>${["Отработка цены · уточнить состав предложения конкурента.","Следующий шаг · закрепить дату контакта.","Подбор · предлагать альтернативу со склада."][i]}</p>${i===0?btn("Разбор разговора →","page:score","link"):""}<details><summary>План обучения</summary><label class="toggle"><input type="checkbox" data-coach="${i}" ${db["coach"+i]?"checked":""}>Разобрать два звонка и отработать навык</label></details>`,btn("Сделки →","person:"+i,"link"))
 }).join("")||empty()
 if(page==="stock")return `<div class="catalog">${models.map((s,i)=>card(s,`<div class="photo car${i}"></div><p>VA-0${i+1} · ${colors[i]} · 2026 · Москва</p><h3>${money(prices[i])}</h3><div class="row">${btn("Подготовить КП","pick:"+i,"primary")}${btn("＋ Поступление","arrive:"+i)}</div>`,badge(db.stock[i]?"В наличии · "+db.stock[i]:"Под заказ",db.stock[i]?"green":"amber"))).join("")}</div>`
 if(!dir)return ["Готовы к покупке","Ждут поставку","Вернуть в работу"].map((s,i)=>{
 const a=active.filter(r=>[r.stage>=2,!db.stock[r.car],!!risk(r)][i])
 return card(s,list(a),btn("Поставить задачи · "+a.length,"segment:"+i,"link"))
 }).join("")
 return card("Спрос и ассортимент",models.map((s,i)=>{
 const a=rows.filter(r=>r.car===i),w=paid.filter(r=>r.car===i)
 return btn(`<span>${s} · ${colors[i]}<small>Запросы ${a.length} · продажи ${w.length} · отказы ${a.filter(r=>r.lost).length} · склад ${db.stock[i]}</small></span><span>${money(total(w))}<small>Конверсия ${pct(w.length,a.length)}</small></span>`,"model:"+i,"line")
 }).join(""))+card("Окупаемость рекламы",sources.map((s,i)=>{
 const a=rows.filter(r=>r.source===i),w=a.filter(r=>r.stage===4),cost=Math.round([120000,210000,180000,0][i]*period/28*(who<0?1:1/3)*(flow<0?1:1/5))
 return btn(`<span>${s} · ${a.length} лидов<small>Расход ${money(cost)} · лид ${a.length?money(Math.round(cost/a.length)):"—"} · покупатель ${w.length?money(Math.round(cost/w.length)):"—"}</small></span><span>${money(total(w)-cost)}<small>После рекламы · ROMI ${pct(total(w)-cost,cost)}</small></span>`,"source:"+i,"line")
 }).join("")+"<p>Бюджет распределён поровну по дням, сотрудникам и направлениям.</p>")
}
function move(r,n){r.stage=n;r.missed=false;r.age=0;r.log.unshift(clock(db.time)+" · "+paths[r.flow][n])}
function task(r,text,due=Math.min(db.time+30,1140)){if(!pending(r).some(t=>t.text===text))r.tasks.push({text,due})}
function go(p){modal.close();current=0;page=p;subset=null;query="";render();$("nav .on")?.scrollIntoView({block:"nearest",inline:"center"});window.scrollTo(0,0)}
function group(title,rows,stage){go("deals");subset={title,ids:rows.map(r=>r.id),stage};render()}
modal.onclose=()=>{document.body.append($("#toast"));if(!modal.open)current=0}
document.addEventListener("click",e=>{
 const b=e.target.closest("[data-do]");if(!b)return
 e.preventDefault()
 const [a,x,y]=b.dataset.do.split(":"),n=+x,r=by(current),rows=scope()
 if(a==="page")return go(x)
 if(a==="close"){current=0;modal.close();return}
 if(a==="open"){current=n;tab=page==="approval"?"finance":"card";return detail()}
 if(a==="tab"){tab=x;return detail()}
 if(a==="play"){const player=modal.open?modal.querySelector("audio"):$("audio");player.currentTime=report.turns[n].start;player.play().catch(err=>{if(err.name!=="AbortError")toast("Запись недоступна")});return}
 if(a==="tick"){const delta=Math.min(15,1140-db.time);db.time+=delta;db.rows.filter(r=>!closed(r)).forEach(r=>r.age+=delta);return save(delta?"Время обновлено":"Рабочий день завершён")}
 if(a==="stage")return group("Этап "+(n+1)+" · детализация",rows.filter(r=>r.stage>=n),n)
 if(a==="why")return group("Причины задержки",rows.filter(r=>riskindex(r)===n))
 if(a==="group"){
 if(x==="tasks")return popup(taskrows(tasks(rows)))
 return group({paid:"Продажи",all:"Все обращения",active:"В работе",risk:"Требуют внимания"}[x],rows.filter(r=>({paid:r.stage===4,all:true,active:!closed(r),risk:risk(r)})[x]))
 }
 if(["income","model","source","person"].includes(a))return group(({income:flows,model:models,source:sources,person:staff})[a][n],rows.filter(r=>({income:r.flow===n&&r.stage===4,model:r.car===n,source:r.source===n,person:r.owner===n})[a]))
 if(a==="print")return window.print()
 if(a==="verify"&&dir)return popup(`<form id="verify" data-id="${n}"><blockquote>${esc(by(n).quote)}</blockquote><label>Уточнённая причина отказа<input name="reason" required maxlength="120"></label><button class="primary">Подтвердить</button></form>`)
 if(dir)return
 if(a==="new")return popup(`<form id="create"><h3>Новая сделка</h3><label>Имя клиента<input required name="name" maxlength="70" placeholder="Вымышленные данные"></label><label>Автомобиль${select("model",models,0)}</label><label>Источник${select("source",sources,0)}</label>${level>1?`<label>Направление${select("direction",flows,0)}</label>`:""}<button class="primary">Создать сделку</button></form>`)
 if(a==="done"&&own(by(n))){
 const row=by(n),t=row.tasks[+y];t.done=true
 if(row.missed||!row.stage&&n!==1239)move(row,1)
 row.log.unshift(clock(db.time)+" · Выполнено · "+t.text)
 if(!current)modal.close();return save("Задача выполнена")
 }
 if(a==="pick")return popup(`<h3>КП · ${models[n]}</h3><p>Выберите сделку. Смена автомобиля заменит расчёт и отменит согласование.</p>${visible().filter(t=>!closed(t)).map(t=>btn(`${esc(t.name)} · ${models[t.car]}`,"choose:"+t.id+":"+n,"line")).join("")}`)
 if(a==="choose"){
 const row=by(n);if(!own(row)||closed(row))return
 if(row.car!==+y){row.car=+y;row.fin=calc(+y,0);invalidate(row)}
 current=n;tab="offer";return save()
 }
 if(a==="arrive"){db.stock[n]++;if(level===3&&db.rules[3])visible().filter(t=>!closed(t)&&t.car===n).forEach(t=>task(t,"Сообщить о поступлении"));return save("Автомобиль добавлен")}
 if(a==="segment"){rows.filter(t=>!closed(t)&&[t.stage>=2,!db.stock[t.car],risk(t)][n]).forEach(t=>task(t,["Согласовать покупку","Уточнить дату поставки","Возобновить контакт"][n]));return save("Очередь дня обновлена")}
 if(!r||!own(r)||closed(r))return
 if(a==="apply"&&!r.called&&r.id===1239){
 if(r.stage<1)move(r,1)
 r.called=true;r.facts=Object.fromEntries(report.facts.map(f=>[f.key,f.value]))
 report.tasks.forEach((t,i)=>task(r,t.text,Math.min(db.time+30+i*30,1140)))
 if(db.rules[0])r.messages.push("SMS · Доставлено в демо · Ваш менеджер Анна Соколова, +7 (000) 000-00-01. Вектор Авто, ул. Примерная, 15, 09:00–19:00.")
 r.log.unshift("Применён разбор звонка · "+score()+"/100 · две задачи")
 return save("Карточка заполнена · добавлены две задачи")
 }
 if(a==="next"&&r.stage<3){move(r,r.stage+1);return save()}
 if(a==="sendoffer"){r.messages.push("КП · "+models[r.car]+" · "+money(r.fin.price)+" · доставлено в демо");if(r.stage<2)move(r,2);if(db.rules[1])task(r,"Обсудить КП");return save("КП сохранено в переписке")}
 if(a==="reject")return popup(`<form id="reject" data-id="${r.id}"><label>Причина отказа<input name="reason" required maxlength="100"></label><label>Фраза клиента<input name="quote" required maxlength="200"></label><button>Закрыть с отказом</button></form>`)
})


document.onchange=e=>{
 const t=e.target
 if(t.id==="who")who=+t.value
 else if(t.id==="flow")flow=+t.value
 else if(t.id==="period")period=[1,7,28][+t.value]
 else if(t.dataset.coach!=null&&dir){db["coach"+t.dataset.coach]=t.checked;return save("Отметка сохранена")}
 else return
 subset=null;render()
}
document.oninput=e=>{
 const t=e.target,f=t.form
 if(t.id==="search"){query=t.value;$("#results").innerHTML=results()}
 if(f?.id==="weights")$("#points").textContent=score([...new FormData(f).values()].map(Number))+" / 100"
 if(f?.id==="finance"){
 const data=readfin(f),valid=f.checkValidity()&&data.terms,changed=JSON.stringify(data)!==JSON.stringify(by(current).fin)
 $("#totals").innerHTML=valid?totals(data):"Заполните все суммы. Если расходов нет, укажите 0."
 f.elements.sell.disabled=changed||by(current).status!=="Согласовано"
 f.elements.send.disabled=!changed&&["Согласовано","На согласовании"].includes(by(current).status)
 }
}
document.onsubmit=e=>{
 e.preventDefault()
 const f=e.target,d=new FormData(f),v=k=>String(d.get(k)||"").trim(),action=e.submitter?.name,r=by(current||f.dataset.id)
 const fresh=read()
 if(JSON.stringify(fresh)!==JSON.stringify(db)){db=fresh;render();if(current)detail();return toast("Данные изменились. Проверьте их ещё раз.")}
 if(dir){
 if(f.id==="weights"){
 const w=[...d.values()].map(Number);if(!w.some(Boolean))return toast("Оставьте хотя бы один критерий")
 db.weights=w;db.audit.unshift("Веса оценки · "+w.join(", "));return save("Оценка пересчитана")
 }
 if(f.id==="limits"){
 db.limits.forEach((a,i)=>a.forEach((_,j)=>{if(d.has("l"+i+j))a[j]=+v("l"+i+j)}))
 if(level>1)db.rules=db.rules.map((_,i)=>d.has("a"+i))
 db.audit.unshift(clock(db.time)+" · Нормативы в минутах · "+db.limits.slice(0,level>1?5:1).map(a=>a.join(" / ")).join(" · "))
 return save("Нормативы применены")
 }
 if(f.id==="verify"&&v("reason")){r.log.unshift("Причина менеджера · "+r.reason);r.reason=v("reason");r.checked=true;modal.close();return save("Проверено")}
 if(f.id==="decision"&&r.status==="На согласовании"&&!closed(r)){
 const ok=action==="approve";if(!ok&&!v("comment"))return toast("Укажите причину возврата")
 r.approved=ok?signature(r):null;r.status=ok?"Согласовано":"Возвращено";r.note=v("comment")
 r.log.unshift(`${clock(db.time)} · Андрей Волков · ${r.status} v${r.rev} · ${money(profit(r.fin))} ${r.note}`)
 return save(r.status)
 }
 return
 }
 if(f.id==="create"&&v("name")){
 const car=+$("#model").value,id=Math.max(...db.rows.map(t=>t.id))+1
 db.rows.unshift({id,name:v("name"),car,owner:0,source:+$("#source").value,flow:+($("#direction")?.value||0),day:28,stage:0,age:0,fin:calc(car,0),rev:1,status:"Черновик",log:["Сделка создана"],tasks:[{text:"Ответить на заявку",due:Math.min(1140,db.time+db.limits[+($("#direction")?.value||0)][0])}],messages:[],skill:75})
 current=id;tab="card";return save()
 }
 if(!r||!own(r)||closed(r))return
 if(f.id==="finance"){
 const data=readfin(f)
 if(!data.terms||!f.checkValidity())return toast("Проверьте суммы и условия")
 if(JSON.stringify(data)!==JSON.stringify(r.fin)){r.fin=data;invalidate(r)}
 if(action==="sell"){
 if(r.status!=="Согласовано"||r.approved!==signature(r))return save("Сначала согласуйте расчёт")
 move(r,4);r.status="Продано";r.tasks.forEach(t=>t.done=true)
 if(level>1&&r.flow===0)db.stock[r.car]=Math.max(0,db.stock[r.car]-1)
 if(level>1&&db.rules[2])r.messages.push("Демо · Спасибо за покупку! Менеджер согласует с вами выдачу.")
 return save("Продажа закрыта")
 }
 if(action==="send"){r.status="На согласовании";r.log.unshift(clock(db.time)+" · "+staff[0]+" · Отправлено v"+r.rev+" · "+money(profit(data)))}
 return save(action==="send"?"Отправлено директору":"Расчёт сохранён")
 }
 if(f.id==="addtask"&&v("text")){const [h,m]=v("due").split(":").map(Number);task(r,v("text"),h*60+m);return save()}
 if(f.id==="facts"){const changes=Object.keys(r.facts).filter(k=>r.facts[k]!==v(k));if(changes.length){changes.forEach(k=>r.facts[k]=v(k));invalidate(r);r.log.unshift("Исправлены поля · "+changes.map(k=>labels[k]).join(", "))}return save()}
 if(f.id==="message"&&v("text")){r.messages.push($("#channel").selectedOptions[0].text+" · Демо · "+v("text"));return save()}
 if(f.id==="reject"&&v("reason")&&v("quote")){r.lost=true;r.reason=v("reason");r.quote=v("quote");r.mismatch=discrepancy(r.reason,r.quote);r.status="Отказ";r.approved=null;modal.close();return save()}
}
render()




function discrepancy(reason,quote){
 const groups=[/цен|дорог|дорож|бюджет|дорого|стоимост|дешев/i,/срок|постав|везти|достав/i,/комплектац|наличи|цвет/i,/звон|ответ|связ|перезвон/i]
 const low=reason.toLowerCase()
 return !quote.toLowerCase().includes(low)&&!groups.some(rx=>rx.test(low)&&rx.test(quote))
}

