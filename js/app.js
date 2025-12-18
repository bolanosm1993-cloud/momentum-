
/*************** PROGRAM DATA (BASE) ***************/
const workouts = {
  "Full Body Heavy": {
    note: "Staple full-body strength day.",
    type: "full",
    exercises: [
      {name:"Back Squat",sets:"4×4–6",muscle:"legs"},
      {name:"Deadlift",sets:"3×4–6",muscle:"posterior chain"},
      {name:"Bench Press",sets:"4×4–6",muscle:"chest"},
      {name:"Seated DB OHP",sets:"3×5–6",muscle:"shoulders"},
      {name:"T-Bar / BB Row",sets:"4×5–6",muscle:"back"},
      {name:"Pull-Ups (Assist)",sets:"3×5–6",muscle:"back"},
      {name:"Leg Press Calf Raises",sets:"3×12–15",muscle:"calves"},
      {name:"Incline DB Curl",sets:"3×8–10",muscle:"biceps"},
      {name:"Rope Pushdowns / Dips",sets:"3×8–10",muscle:"triceps"}
    ]
  },
  "Upper A": {
    note:"Bench-focused strength upper day.",
    type:"upper",
    exercises:[
      {name:"Bench Press – Top Set",sets:"1×6–8 (185)",muscle:"chest"},
      {name:"Bench Press – Back-Offs",sets:"3×6–10 (165)",muscle:"chest"},
      {name:"Overhead Press",sets:"3×8–10",muscle:"shoulders"},
      {name:"DB Laterals",sets:"3×12–15 (15)",muscle:"shoulders"},
      {name:"Rope Pushdowns",sets:"3×10–12",muscle:"triceps"},
      {name:"Barbell Rows",sets:"4×8–10 (120)",muscle:"back"},
      {name:"Barbell Curls",sets:"3×10 (60)",muscle:"biceps"},
      {name:"Hammer Curls",sets:"3×12",muscle:"biceps"},
      {name:"Shrugs",sets:"3×15 (65)",muscle:"traps"}
    ]
  },
  "Upper B":{
    note:"Machine-focused upper day.",
    type:"upper",
    exercises:[
      {name:"Machine Row",sets:"4×8–12 (160)",muscle:"back"},
      {name:"Lat Pulldown",sets:"4×8–12 (160)",muscle:"back"},
      {name:"Machine Shoulder Press",sets:"3×8–10 (90)",muscle:"shoulders"},
      {name:"Machine Chest Fly",sets:"3×8–12 (140)",muscle:"chest"},
      {name:"Machine Tricep Ext",sets:"3×10–12 (100)",muscle:"triceps"},
      {name:"Machine Curls",sets:"3×10–12",muscle:"biceps"},
      {name:"Face Pulls",sets:"3×12–15",muscle:"rear delts"}
    ]
  },
  "Lower A":{
    note:"Dumbbells + free weights lower day.",
    type:"lower",
    exercises:[
      {name:"Goblet Squat",sets:"4×12–15 (80)",muscle:"quads"},
      {name:"DB Sumo Squat",sets:"4×8–10 (120)",muscle:"glutes"},
      {name:"Romanian Deadlift",sets:"4×8–10 (110)",muscle:"hamstrings"},
      {name:"Walking Lunges",sets:"3×12/leg",muscle:"legs"},
      {name:"Step-Ups",sets:"3×12/leg",muscle:"legs"},
      {name:"Standing Calf Raises",sets:"4×15–20",muscle:"calves"}
    ]
  },
  "Lower B":{
    note:"Machine-based lower day.",
    type:"lower",
    exercises:[
      {name:"Leg Press",sets:"4×10–12",muscle:"quads"},
      {name:"Leg Extensions",sets:"3×10–12 (220)",muscle:"quads"},
      {name:"Leg Curls (Seated)",sets:"3×10–12 (200)",muscle:"hamstrings"},
      {name:"Leg Curls (Lying)",sets:"3×10–12 (120)",muscle:"hamstrings"},
      {name:"Hip Abductors",sets:"3×12–15 (300)",muscle:"glutes"},
      {name:"Hip Adductors",sets:"3×12–15 (300)",muscle:"groin"},
      {name:"Seated Calf Raises",sets:"4×15–20 (300)",muscle:"calves"}
    ]
  }
};
const ORDER = ["Full Body Heavy","Upper A","Lower A","Upper B","Lower B"];

/*************** STORAGE KEYS ***************/
const KEY_CHECKS    = "mw_checks_v1";
const KEY_LOGS      = "mw_logs_v1";
const KEY_OVERRIDES = "mw_overrides_v1";
const KEY_NOTES     = "mw_notes_v1";
const KEY_CARDIO    = "mw_cardio_v1";
const KEY_PROFILE   = "mw_profile_v1";
const KEY_ONBOARD   = "mw_onboard_v1";
const KEY_SESSIONS  = "mw_sessions_v1";
const KEY_FEEL      = "mw_feel_v1";
const KEY_API       = "momentum_api_key_v1";
const KEY_CUSTOM_WORKOUTS = "mw_custom_workouts_v1";
const KEY_CUSTOM_ORDER    = "mw_custom_order_v1";

/*************** HELPERS ***************/
const load = (k,f)=>{try{return JSON.parse(localStorage.getItem(k))||f;}catch{return f;}};
const save = (k,v)=>localStorage.setItem(k,JSON.stringify(v));
const today = ()=>new Date().toISOString().slice(0,10);
const diffDays = (a,b)=>Math.round((new Date(b)-new Date(a))/86400000);

const viewEl      = document.getElementById("view-container");
const navBtns     = document.querySelectorAll(".nav-btn");
const streakEl    = document.getElementById("streak-count");
const onboardRoot = document.getElementById("onboard-root");
const modalRoot   = document.getElementById("modal-root");

/*************** STATE ***************/
let currentView    = "today";
let currentDayName = null;
let checks         = load(KEY_CHECKS,{});
let logs           = load(KEY_LOGS,[]);
let overrides      = load(KEY_OVERRIDES,{});
let notes          = load(KEY_NOTES,{});
let cardioLogs     = load(KEY_CARDIO,{});
let profile        = load(KEY_PROFILE,{
  name:"",
  gender:"",
  weight:"",
  unit:"lb",
  level:"intermediate"
});
let onboard        = load(KEY_ONBOARD,{
  done:false,
  goal:"strength",
  days:3,
  level:"intermediate"
});
let sessions       = load(KEY_SESSIONS,[]);
let feel           = load(KEY_FEEL,{});
let coachChat      = [];
let restSeconds    = 0;
let restTimerId    = null;
let openaiApiKey   = localStorage.getItem(KEY_API) || "";

let customWorkouts = load(KEY_CUSTOM_WORKOUTS,{});
let customOrder    = load(KEY_CUSTOM_ORDER, Object.keys(customWorkouts));
let editingCustomDay = null;

/*************** PROGRAM HELPERS ***************/
function saveCustomState(){
  save(KEY_CUSTOM_WORKOUTS, customWorkouts);
  save(KEY_CUSTOM_ORDER, customOrder);
}
function allDayOrder(){
  return [...ORDER, ...customOrder];
}
function getWorkoutMeta(dayName){
  return customWorkouts[dayName] || workouts[dayName];
}
function getAllWorkoutsMap(){
  return {...workouts, ...customWorkouts};
}
function muscleIcon(muscle){
  const m=(muscle||"").toLowerCase();
  if(m.includes("quad")) return "🦵";
  if(m.includes("hamstring")) return "🦵";
  if(m.includes("glute")) return "🍑";
  if(m.includes("calf")) return "🦵";
  if(m.includes("groin")) return "🦵";
  if(m.includes("chest")) return "💪";
  if(m.includes("back") || m.includes("posterior")) return "🎯";
  if(m.includes("shoulder") || m.includes("delt")) return "🏋️";
  if(m.includes("tricep")) return "💪";
  if(m.includes("bicep")) return "💪";
  if(m.includes("trap")) return "🏋️";
  return "🏃";
}

/*************** ONBOARDING ***************/
function planSummaryText(){
  if(!onboard.done) return "";
  const d=onboard.days||3;
  if(d<=3) return "Base plan: 3-day rotation · Full Body Heavy → Upper A → Lower A.";
  if(d===4) return "Base plan: 4-day split · Upper A → Lower A → Upper B → Lower B.";
  return "Base plan: cycle Full Body Heavy + Upper/Lower days across the week.";
}
function renderOnboarding(){
  onboardRoot.innerHTML = `
    <div class="onboard-backdrop">
      <div class="onboard-card">
        <h2 class="onboard-title">Welcome to Momentum</h2>
        <p class="onboard-sub">
          30-second setup. This just shapes your base plan. You can change anything later.
        </p>
        <div class="onboard-row">
          <div class="onboard-label">What’s your main goal right now?</div>
          <select id="ob-goal" class="onboard-select">
            <option value="strength">Get stronger</option>
            <option value="fatloss">Lose fat</option>
            <option value="muscle">Build muscle</option>
            <option value="general">General fitness / feel better</option>
          </select>
        </div>
        <div class="onboard-row">
          <div class="onboard-label">How many days per week can you realistically train?</div>
          <select id="ob-days" class="onboard-select">
            <option value="3">3 days</option>
            <option value="4">4 days</option>
            <option value="5">5 days</option>
          </select>
        </div>
        <div class="onboard-row">
          <div class="onboard-label">Training experience</div>
          <select id="ob-level" class="onboard-select">
            <option value="beginner">Beginner</option>
            <option value="intermediate" selected>Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
        </div>
        <button class="btn primary" id="ob-start">Build my base plan</button>
        <p class="small-muted">
          All data stays on your device. No accounts, no feeds, no ads.
        </p>
      </div>
    </div>
  `;
  document.getElementById("ob-start").onclick=()=>{
    const goal=document.getElementById("ob-goal").value;
    const days=parseInt(document.getElementById("ob-days").value,10);
    const level=document.getElementById("ob-level").value;
    onboard={done:true,goal,days,level};
    save(KEY_ONBOARD,onboard);
    profile.level=level;
    save(KEY_PROFILE,profile);
    onboardRoot.innerHTML="";
    render();
  };
}

/*************** STREAK & PROGRESS ***************/
function streak(){
  if(logs.length===0) return 0;
  const dates=[...new Set(logs.map(l=>l.date))].sort();
  const last=dates[dates.length-1];
  if(diffDays(last,today())>1) return 0;
  let s=1; let cur=last;
  for(let i=dates.length-2;i>=0;i--){
    if(diffDays(dates[i],cur)===1){s++;cur=dates[i];}
    else break;
  }
  return s;
}
function updateStreak(){
  streakEl.textContent=streak();
}
function progressStats(){
  if(logs.length===0) return {total:0,last7:0,last30:0,types:{},dates:[]};
  const todayStr=today();
  const types={};
  let last7=0,last30=0;
  const dates=new Set();
  logs.forEach(l=>{
    const d=diffDays(l.date,todayStr);
    if(d>=0 && d<=6) last7++;
    if(d>=0 && d<=29) last30++;
    const wm=getWorkoutMeta(l.day);
    const t=wm?.type||"other";
    types[t]=(types[t]||0)+1;
    dates.add(l.date);
  });
  return {total:logs.length,last7,last30,types,dates:[...dates].sort()};
}

/*************** REST TIMER ***************/
function stopRestTimer(){
  if(restTimerId!==null){
    clearInterval(restTimerId);
    restTimerId=null;
  }
}
function formatSeconds(sec){
  const m=Math.floor(sec/60);
  const s=sec%60;
  return `${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`;
}

/*************** EXERCISES & NOTES ***************/
function getExercises(dayName){
  const meta=getWorkoutMeta(dayName);
  if(!meta) return [];
  return overrides[dayName] ? overrides[dayName] : meta.exercises;
}
function lastNoteForExercise(name){
  let latest=null;
  sessions.forEach(s=>{
    s.exercises.forEach(ex=>{
      if(ex.name===name && ex.note && ex.note.trim()){
        if(!latest || s.date>latest.date){
          latest={date:s.date,note:ex.note};
        }
      }
    });
  });
  return latest;
}

/*************** ROOT RENDER ***************/
function render(){
  updateStreak();
  if(!onboard.done){
    renderOnboarding();
    viewEl.innerHTML="";
    return;
  } else {
    onboardRoot.innerHTML="";
  }
  if(currentView==="today")   renderToday();
  if(currentView==="profile") renderProfile();
  if(currentView==="library") renderLibrary();
  if(currentView==="custom")  renderCustom();
  if(currentView==="progress")renderProgress();
  if(currentView==="coach")   renderCoach();
}

/*************** TODAY VIEW ***************/
function renderToday(){
  stopRestTimer();
  restSeconds=0;

  const allDays=allDayOrder();
  if(!allDays.length){
    viewEl.innerHTML="<p>No program days defined.</p>";
    return;
  }
  if(!currentDayName || !allDays.includes(currentDayName)){
    currentDayName=allDays[0];
  }

  const meta=getWorkoutMeta(currentDayName);
  if(!meta){
    currentDayName=allDays[0];
    return renderToday();
  }

  const exs=getExercises(currentDayName);
  const ck=checks[currentDayName]||{};
  const cardio=cardioLogs[today()]||{type:"",duration:"",distance:""};
  const feelToday = feel[today()] || {score:"7",flag:false};

  const rows=exs.map((ex,i)=>{
    const last=lastNoteForExercise(ex.name);
    const placeholder=last?`Last: ${last.note}`:"weight / reps (optional)";
    return `
      <tr>
        <td class="exercise-name">
          <span class="muscle-icon">${muscleIcon(ex.muscle)}</span>${ex.name}
        </td>
        <td class="exercise-sets">
          ${ex.sets}
          <input class="note-input" data-i="${i}" placeholder="${placeholder.replace(/"/g,"&quot;")}" />
        </td>
        <td class="swap-cell">
          <button class="swap-btn" data-i="${i}">⇄</button>
        </td>
        <td class="checkbox-cell">
          <input type="checkbox" data-i="${i}" ${ck[i]?"checked":""}>
        </td>
      </tr>
    `;
  }).join("");

  const planText=planSummaryText();

  viewEl.innerHTML=`
    <h2 class="view-title">Today: ${currentDayName}</h2>
    ${planText?`<p class="plan-note">${planText}</p>`:""}
    <p class="view-note">${meta.note||""}</p>
    <div class="today-meta">
      <span>📅 ${today()}</span>
      <span>${(meta.type||"other").toUpperCase()} DAY</span>
    </div>

    <table class="table">
      <thead>
        <tr>
          <th>Exercise</th>
          <th>Sets / Note</th>
          <th>Swap</th>
          <th>Done</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>

    <div class="bottom-actions">
      <button class="btn" id="cycle">Change Day</button>
      <button class="btn primary" id="finish">Finish Workout</button>
      <button class="btn small" id="share-card-btn">Share card</button>
    </div>
    <p class="small-muted">
      Tap ⇄ to swap an exercise. Notes can auto-fill your last logged weight/reps for that move.
    </p>

    <div class="cardio-card">
      <div class="cardio-title">Cardio</div>
      <div class="cardio-row">
        <label for="cardio-type">Type</label>
        <input id="cardio-type" class="cardio-input" placeholder="Stairmaster, walk, run…" />
      </div>
      <div class="cardio-row">
        <label for="cardio-duration">Minutes</label>
        <input id="cardio-duration" class="cardio-input" placeholder="20" />
      </div>
      <div class="cardio-row">
        <label for="cardio-distance">Distance</label>
        <input id="cardio-distance" class="cardio-input" placeholder="miles / km (optional)" />
      </div>
      <p class="small-muted">
        Cardio is saved per day so you can see what you actually did, not just the plan.
      </p>
    </div>

    <div class="rest-card">
      <div class="rest-title">Rest timer</div>
      <div class="rest-display" id="rest-display">00:00</div>
      <div class="rest-controls">
        <button class="rest-preset" data-sec="60">60s</button>
        <button class="rest-preset" data-sec="90">90s</button>
        <button class="rest-preset" data-sec="120">120s</button>
        <button class="rest-main-btn" id="rest-main">Start</button>
      </div>
      <p class="small-muted">
        Tap a preset then Start. Timer keeps running while you scroll. Reset by tapping Start again.
      </p>
    </div>

    <div class="feel-card">
      <div class="feel-title">Session RPE</div>
      <div class="feel-row">
        <span>Effort: <span id="feel-score-label">${feelToday.score || 7}</span> / 10</span>
      </div>
      <div class="feel-row" style="width:100%;">
        <input id="feel-score-range" type="range" min="1" max="10" step="1"
               value="${feelToday.score || 7}" style="width:100%;">
      </div>
      <div class="feel-row">
        <span>Day flag:</span>
        <button id="feel-flag" class="feel-flag-btn">
          ${feelToday.flag ? "Rough day flagged" : "Tap if this session felt rough"}
        </button>
      </div>
      <p class="small-muted">
        RPE = how hard today felt overall. This doesn’t touch your streak; it just marks patterns.
      </p>
    </div>
  `;

  /* checkboxes */
  viewEl.querySelectorAll('input[type="checkbox"]').forEach(cb=>{
    cb.onchange=e=>{
      const i=e.target.dataset.i;
      checks[currentDayName]=checks[currentDayName]||{};
      checks[currentDayName][i]=e.target.checked;
      save(KEY_CHECKS,checks);
    };
  });

  /* notes with true auto-fill on focus */
  const noteData=notes[currentDayName]||{};
  viewEl.querySelectorAll(".note-input").forEach(inp=>{
    const i=inp.dataset.i;
    const ex=exs[i];
    if(noteData[i]) inp.value=noteData[i];

    inp.addEventListener("focus", ()=>{
      if(inp.value.trim()) return;
      const last=lastNoteForExercise(ex.name);
      if(last && last.note) {
        inp.value=last.note;
      }
    });

    inp.onchange=e=>{
      notes[currentDayName]=notes[currentDayName]||{};
      notes[currentDayName][i]=e.target.value;
      save(KEY_NOTES,notes);
    };
  });

  /* swaps */
  viewEl.querySelectorAll(".swap-btn").forEach(btn=>{
    btn.onclick=e=>{
      const idx=Number(e.target.dataset.i);
      openSwapModal(currentDayName,idx);
    };
  });

  /* change day */
  document.getElementById("cycle").onclick=()=>{
    const all=allDayOrder();
    const idx=all.indexOf(currentDayName);
    const nextIndex = idx===-1 ? 0 : (idx+1)%all.length;
    currentDayName=all[nextIndex];
    renderToday();
  };

  /* finish workout */
  document.getElementById("finish").onclick=()=>{
    const total=exs.length;
    const done=Object.values(checks[currentDayName]||{}).filter(Boolean).length;
    logs=logs.filter(l=>!(l.date===today() && l.day===currentDayName));
    logs.push({date:today(),day:currentDayName,done,total});
    save(KEY_LOGS,logs);

    const dayNotes=notes[currentDayName]||{};
    const exSnapshot=exs.map((ex,idx)=>({
      name:ex.name,
      sets:ex.sets,
      muscle:ex.muscle,
      note:dayNotes[idx]||"",
      done:!!(checks[currentDayName]&&checks[currentDayName][idx])
    }));
    const c=cardioLogs[today()]||{type:"",duration:"",distance:""};
    const f=feel[today()]||{score:"7",flag:false};

    sessions=sessions.filter(s=>!(s.date===today() && s.day===currentDayName));
    sessions.push({
      date:today(),
      day:currentDayName,
      exercises:exSnapshot,
      cardio:c,
      feelScore:f.score,
      feelFlag:f.flag
    });
    save(KEY_SESSIONS,sessions);

    updateStreak();
    alert("Workout logged. Nice work.");
  };

  /* cardio bindings */
  const typeEl=document.getElementById("cardio-type");
  const durEl =document.getElementById("cardio-duration");
  const distEl=document.getElementById("cardio-distance");
  typeEl.value=cardio.type||"";
  durEl.value =cardio.duration||"";
  distEl.value=cardio.distance||"";
  function saveCardio(){
    cardioLogs[today()]={type:typeEl.value.trim(),duration:durEl.value.trim(),distance:distEl.value.trim()};
    save(KEY_CARDIO,cardioLogs);
  }
  typeEl.onchange=saveCardio;
  durEl.onchange =saveCardio;
  distEl.onchange=saveCardio;

  /* RPE / feel bindings */
  const scoreRange=document.getElementById("feel-score-range");
  const scoreLabel=document.getElementById("feel-score-label");
  const flagBtn=document.getElementById("feel-flag");

  function saveFeelLocal(){
    feel[today()] = feel[today()] || {score:"7",flag:false};
    feel[today()].score = String(scoreRange.value);
    save(KEY_FEEL,feel);
  }
  scoreRange.oninput=()=>{scoreLabel.textContent=scoreRange.value;};
  scoreRange.onchange=saveFeelLocal;

  flagBtn.onclick=()=>{
    const cur=feel[today()]||{score:String(scoreRange.value),flag:false};
    cur.flag=!cur.flag;
    feel[today()]=cur;
    save(KEY_FEEL,feel);
    flagBtn.textContent = cur.flag ? "Rough day flagged" : "Tap if this session felt rough";
  };

  /* rest timer */
  const display=document.getElementById("rest-display");
  const mainBtn=document.getElementById("rest-main");
  function updateDisplay(){display.textContent=formatSeconds(restSeconds);}
  updateDisplay();
  viewEl.querySelectorAll(".rest-preset").forEach(btn=>{
    btn.onclick=()=>{
      restSeconds=parseInt(btn.dataset.sec,10);
      updateDisplay();
    };
  });
  mainBtn.onclick=()=>{
    if(restTimerId===null){
      if(restSeconds<=0) restSeconds=60;
      mainBtn.textContent="Reset";
      updateDisplay();
      restTimerId=setInterval(()=>{
        if(restSeconds>0){
          restSeconds--;
          updateDisplay();
          if(restSeconds===0 && "vibrate" in navigator){
            navigator.vibrate(200);
          }
        }
      },1000);
    } else {
      stopRestTimer();
      restSeconds=0;
      mainBtn.textContent="Start";
      updateDisplay();
    }
  };

  /* share card */
  document.getElementById("share-card-btn").onclick=()=>openShareCard(currentDayName,exs,cardio,feelToday);
}

/*************** SHARE CARD MODAL ***************/
function openShareCard(dayName,exs,cardio,feelToday){
  const doneMap=checks[dayName]||{};
  const exHtml=exs.map((ex,i)=>{
    const mark = doneMap[i] ? "✅" : "⬜";
    return `
      <div class="share-ex-row">
        <span>${mark} ${ex.name}</span>
        <span>${ex.sets}</span>
      </div>
    `;
  }).join("");

  const cardioText = cardio && (cardio.type || cardio.duration || cardio.distance)
    ? `${cardio.type || ""} ${cardio.duration?`· ${cardio.duration} min`:""} ${cardio.distance?`· ${cardio.distance}`:""}`
    : "No cardio logged.";

  modalRoot.innerHTML = `
    <div class="backdrop" id="share-backdrop">
      <div class="modal">
        <div class="share-card">
          <div class="share-header">
            <div>
              <div class="share-title">Momentum • ${dayName}</div>
              <div class="share-sub">${today()}</div>
            </div>
            <div class="logo-dot" style="width:28px;height:28px;font-size:0.9rem;">M</div>
          </div>
          <div class="share-body">
            <h4>Strength work</h4>
            ${exHtml || "<div style='font-size:0.72rem;'>No exercises.</div>"}
            <h4 style="margin-top:8px;">Cardio</h4>
            <div style="font-size:0.72rem;">${cardioText}</div>
            <h4 style="margin-top:8px;">Session RPE</h4>
            <div style="font-size:0.72rem;">RPE ${feelToday.score || 7} ${feelToday.flag?"· rough day":""}</div>
          </div>
        </div>
        <button class="btn" id="share-close" style="margin-top:8px;">Close</button>
        <p class="small-muted">Screenshot this card to share your session.</p>
      </div>
    </div>
  `;
  document.getElementById("share-close").onclick=()=>{modalRoot.innerHTML="";};
  document.getElementById("share-backdrop").onclick=e=>{
    if(e.target.id==="share-backdrop") modalRoot.innerHTML="";
  };
}

/*************** SWAPS ***************/
function collectAllExercises(){
  const allMap=getAllWorkoutsMap();
  const list=[];
  Object.values(allMap).forEach(w=>w.exercises.forEach(ex=>list.push(ex)));
  return list;
}
let currentSwap=null;
function openSwapModal(dayName,index){
  const exs=getExercises(dayName);
  const currentEx=exs[index];
  const all=collectAllExercises();
  const sameMuscle=all.filter(e=>e.muscle===currentEx.muscle && e.name!==currentEx.name);
  const candidates=sameMuscle.length?sameMuscle:all;
  currentSwap={dayName,index,candidates};

  const backdrop=document.createElement("div");
  backdrop.className="swap-backdrop";
  backdrop.id="swap-backdrop";
  backdrop.innerHTML=`
    <div class="swap-modal">
      <h3>Swap: ${currentEx.name}</h3>
      <p>Choose a replacement${sameMuscle.length?" (same muscle group)":""}.</p>
      <div class="swap-list">
        ${candidates.map((ex,i)=>`
          <button class="swap-item" data-i="${i}">
            <div class="swap-item-top">
              <span class="swap-name">${ex.name}</span>
              <span class="swap-muscle">${ex.muscle}</span>
            </div>
            <div class="swap-sets">${ex.sets}</div>
          </button>
        `).join("")}
      </div>
      <button class="btn swap-close" id="swap-close">Cancel</button>
    </div>
  `;
  document.body.appendChild(backdrop);
  backdrop.querySelectorAll(".swap-item").forEach(btn=>{
    btn.onclick=()=>{
      const idx=Number(btn.dataset.i);
      applySwap(idx);
    };
  });
  document.getElementById("swap-close").onclick=closeSwapModal;
  backdrop.onclick=e=>{if(e.target===backdrop)closeSwapModal();};
}
function closeSwapModal(){
  const el=document.getElementById("swap-backdrop");
  if(el) el.remove();
  currentSwap=null;
}
function applySwap(candidateIndex){
  if(!currentSwap) return;
  const {dayName,index,candidates}=currentSwap;
  const chosen=candidates[candidateIndex];
  const currentList=getExercises(dayName).slice();
  currentList[index]={...chosen};
  overrides[dayName]=currentList;
  save(KEY_OVERRIDES,overrides);
  closeSwapModal();
  renderToday();
}

/*************** LIBRARY VIEW ***************/
function renderLibrary(){
  const allMap=getAllWorkoutsMap();
  const all=[];
  Object.entries(allMap).forEach(([day,w])=>{
    w.exercises.forEach(ex=>all.push({...ex,day,type:w.type}));
  });
  viewEl.innerHTML=`
    <h2 class="view-title">Exercise Library</h2>
    <p class="view-note">All moves in your system. Swaps are done from the Today tab.</p>
    <div class="library-list">
      ${all.map(ex=>`
        <div class="library-item">
          <div class="library-title-line">
            <span class="library-ex-name">
              <span class="muscle-icon">${muscleIcon(ex.muscle)}</span>${ex.name}
            </span>
            <span class="library-tag">${ex.muscle}</span>
          </div>
          <div class="library-meta">
            ${ex.sets} · ${(ex.type||"other").toUpperCase()} · ${ex.day}
          </div>
        </div>
      `).join("")}
    </div>
  `;
}

/*************** CUSTOM SPLIT BUILDER ***************/
function renderCustom(){
  const editingName=editingCustomDay;
  const editingData=editingName ? customWorkouts[editingName] : null;

  const dayNameVal = editingName || "";
  const dayTypeVal = editingData?.type || "other";
  const dayNoteVal = editingData?.note || "";
  const exTextVal = editingData
    ? editingData.exercises.map(e=>`${e.name} | ${e.sets} | ${e.muscle}`).join("\n")
    : "";

  const listHtml = customOrder.length
    ? customOrder.map(day=>{
        const w=customWorkouts[day];
        if(!w) return "";
        const nEx=w.exercises?.length||0;
        return `
          <div class="custom-card">
            <div class="custom-card-header">
              <span class="custom-card-title">${day}</span>
              <span class="custom-card-type">${(w.type||"other").toUpperCase()}</span>
            </div>
            <div class="custom-card-meta">
              ${w.note||"No note"} · ${nEx} exercise${nEx===1?"":"s"}
            </div>
            <div class="custom-card-actions">
              <button class="btn small" data-edit="${day}">Edit</button>
              <button class="btn small" data-delete="${day}">Delete</button>
            </div>
          </div>
        `;
      }).join("")
    : '<p class="small-muted" style="margin-top:6px;">No custom days yet. Create your first one above.</p>';

  viewEl.innerHTML=`
    <h2 class="view-title">Custom splits</h2>
    <p class="view-note">
      Build your own days (Push/Pull/Legs, full-body variants, etc.). They show up in the Today “Change Day” rotation,
      Library, Progress, and coach analysis.
    </p>

    <div class="custom-section-title">
      ${editingName ? `Editing day: ${editingName}` : "Create / edit a custom day"}
    </div>

    <div class="custom-row">
      <div class="custom-label">Day name</div>
      <input id="custom-day-name" class="custom-input"
        placeholder="e.g. Push, Pull, Legs, Conditioning"
        value="${dayNameVal}"
        ${editingName ? "disabled" : ""}>
    </div>

    <div class="custom-row">
      <div class="custom-label">Day type</div>
      <select id="custom-day-type" class="custom-select">
        <option value="full"  ${dayTypeVal==="full"?"selected":""}>Full body</option>
        <option value="upper" ${dayTypeVal==="upper"?"selected":""}>Upper</option>
        <option value="lower" ${dayTypeVal==="lower"?"selected":""}>Lower</option>
        <option value="other" ${dayTypeVal==="other"?"selected":""}>Other / mixed</option>
      </select>
    </div>

    <div class="custom-row">
      <div class="custom-label">Day note (optional)</div>
      <input id="custom-day-note" class="custom-input"
        placeholder="Heavy push focus, pump day, conditioning, etc."
        value="${dayNoteVal.replace(/"/g,"&quot;")}">
    </div>

    <div class="custom-row">
      <div class="custom-label">Exercises (one per line)</div>
      <textarea id="custom-exercises" class="custom-textarea"
        placeholder="Bench Press | 4×6–8 | chest&#10;Incline DB Press | 3×8–10 | chest&#10;Lat Pulldown | 3×10–12 | back">${exTextVal}</textarea>
      <p class="small-muted">
        Format: <strong>Name | sets | muscle</strong>. Example: <em>Bench Press | 4×6–8 | chest</em>.
      </p>
    </div>

    <div class="bottom-actions" style="margin-top:8px;">
      <button class="btn primary" id="custom-save">${editingName?"Update day":"Save day"}</button>
      <button class="btn" id="custom-clear">Clear form</button>
    </div>

    <div class="custom-list">
      <div class="custom-section-title">Your custom days</div>
      ${listHtml}
    </div>
  `;

  document.getElementById("custom-save").onclick=()=>{
    const nameEl=document.getElementById("custom-day-name");
    const typeEl=document.getElementById("custom-day-type");
    const noteEl=document.getElementById("custom-day-note");
    const exEl=document.getElementById("custom-exercises");

    const rawName=nameEl.value.trim();
    const type=typeEl.value;
    const note=noteEl.value.trim();
    const exText=exEl.value;

    const dayName = editingName || rawName;

    if(!dayName){
      alert("Give this day a name.");
      return;
    }
    if(!editingName){
      if(workouts[dayName] || customWorkouts[dayName]){
        alert("There is already a day with that name. Choose a different one.");
        return;
      }
    }

    const lines=exText.split("\n").map(l=>l.trim()).filter(Boolean);
    const exercises=[];
    lines.forEach(line=>{
      const parts=line.split("|").map(p=>p.trim()).filter(Boolean);
      if(parts.length>=1){
        exercises.push({
          name:parts[0],
          sets:parts[1]||"",
          muscle:parts[2]||""
        });
      }
    });
    if(exercises.length===0){
      alert("Add at least one exercise (one per line).");
      return;
    }

    customWorkouts[dayName]={note,type,exercises};
    if(!customOrder.includes(dayName)){
      customOrder.push(dayName);
    }
    saveCustomState();
    editingCustomDay=null;
    render();
  };

  document.getElementById("custom-clear").onclick=()=>{
    editingCustomDay=null;
    render();
  };

  customOrder.forEach(day=>{
    const editBtn=viewEl.querySelector(`button[data-edit="${day}"]`);
    const delBtn =viewEl.querySelector(`button[data-delete="${day}"]`);
    if(editBtn){
      editBtn.onclick=()=>{
        editingCustomDay=day;
        render();
      };
    }
    if(delBtn){
      delBtn.onclick=()=>{
        if(!confirm(`Delete custom day "${day}"? This won't remove past log history.`)) return;
        delete customWorkouts[day];
        customOrder=customOrder.filter(d=>d!==day);
        saveCustomState();
        if(currentDayName===day){
          currentDayName=null;
        }
        if(overrides[day]) delete overrides[day];
        save(KEY_OVERRIDES,overrides);
        render();
      };
    }
  });
}

/*************** PROFILE VIEW ***************/
function renderProfile(){
  const p=profile||{};
  viewEl.innerHTML=`
    <h2 class="view-title">Profile</h2>
    <p class="view-note">Optional. Used to make coach answers feel more “you”. Stored locally only.</p>

    <div class="profile-row">
      <div class="profile-label">Name</div>
      <input id="prof-name" class="profile-input" placeholder="Your name" value="${p.name||""}">
    </div>

    <div class="profile-row">
      <div class="profile-label">Gender</div>
      <select id="prof-gender" class="profile-select">
        <option value="">Prefer not to say</option>
        <option value="male"   ${p.gender==="male"?"selected":""}>Male</option>
        <option value="female" ${p.gender==="female"?"selected":""}>Female</option>
        <option value="other"  ${p.gender==="other"?"selected":""}>Other</option>
      </select>
    </div>

    <div class="profile-row">
      <div class="profile-label">Body weight</div>
      <div style="display:flex; gap:6px;">
        <input id="prof-weight" class="profile-input" style="flex:2;" placeholder="e.g. 190" value="${p.weight||""}">
        <select id="prof-unit" class="profile-select" style="flex:1;">
          <option value="lb" ${p.unit==="lb"?"selected":""}>lb</option>
          <option value="kg" ${p.unit==="kg"?"selected":""}>kg</option>
        </select>
      </div>
    </div>

    <div class="profile-row">
      <div class="profile-label">Experience level</div>
      <select id="prof-level" class="profile-select">
        <option value="beginner"     ${p.level==="beginner"?"selected":""}>Beginner</option>
        <option value="intermediate" ${p.level==="intermediate"?"selected":""}>Intermediate</option>
        <option value="advanced"     ${p.level==="advanced"?"selected":""}>Advanced</option>
      </select>
    </div>

    <div class="profile-row">
      <div class="profile-label">OpenAI API key (optional)</div>
      <input id="prof-api" class="profile-input" placeholder="sk-..." value="${openaiApiKey ? "••••••••••••" : ""}">
    </div>

    <p class="profile-summary">
      API key is stored only in this browser and used to call OpenAI directly for advanced coaching.
      Don’t use this exact setup if you publish a public app.
    </p>
  `;

  document.getElementById("prof-name").oninput=e=>{profile.name=e.target.value;save(KEY_PROFILE,profile);};
  document.getElementById("prof-gender").onchange=e=>{profile.gender=e.target.value;save(KEY_PROFILE,profile);};
  document.getElementById("prof-weight").oninput=e=>{profile.weight=e.target.value;save(KEY_PROFILE,profile);};
  document.getElementById("prof-unit").onchange=e=>{profile.unit=e.target.value;save(KEY_PROFILE,profile);};
  document.getElementById("prof-level").onchange=e=>{profile.level=e.target.value;save(KEY_PROFILE,profile);};

  const apiInput=document.getElementById("prof-api");
  apiInput.onfocus=()=>{
    if(openaiApiKey && apiInput.value==="••••••••••••"){
      apiInput.value="";
    }
  };
  apiInput.onchange=e=>{
    const val=e.target.value.trim();
    if(!val){
      openaiApiKey="";
      localStorage.removeItem(KEY_API);
      apiInput.value="";
      return;
    }
    openaiApiKey=val;
    localStorage.setItem(KEY_API,val);
    apiInput.value="••••••••••••";
  };
}

/*************** PROGRESS VIEW ***************/
function renderProgress(){
  const s=progressStats();
  const st=streak();

  const todayDate=new Date();
  const weekHtml=[];
  for(let i=6;i>=0;i--){
    const d=new Date(todayDate);
    d.setDate(d.getDate()-i);
    const label="SMTWTFS"[d.getDay()];
    const iso=d.toISOString().slice(0,10);
    const active=logs.some(l=>l.date===iso);
    weekHtml.push(`
      <div class="week-day">
        <span>${label}</span>
        <div class="week-dot ${active?"active":""}"></div>
      </div>
    `);
  }

  const sortedSessions=[...sessions].sort((a,b)=>{
    if(a.date===b.date) return a.day.localeCompare(b.day);
    return a.date<b.date?1:-1;
  }).slice(0,10);

  const historyHtml=sortedSessions.map((sesh,idx)=>{
    const pct=sesh.exercises.length
      ? Math.round(100*sesh.exercises.filter(e=>e.done).length/sesh.exercises.length)
      : 0;
    const feelText=sesh.feelFlag?"Rough day":`Effort ${sesh.feelScore||"-"}/10`;
    return `
      <div class="history-card">
        <div class="history-header">
          <span class="history-day">${sesh.date} · ${sesh.day}</span>
          <span class="history-link" data-h="${idx}">Details</span>
        </div>
        <div>Completed: <span class="progress-highlight">${pct}%</span></div>
        <div style="font-size:0.72rem; color:#9ca3af;">${feelText}</div>
      </div>
    `;
  }).join("");

  viewEl.innerHTML=`
    <h2 class="view-title">Progress</h2>
    <p class="view-note">Consistency > everything.</p>

    <div class="progress-stat">Total workouts: <span class="progress-highlight">${s.total}</span></div>
    <div class="progress-stat">Last 7 days: <span class="progress-highlight">${s.last7}</span></div>
    <div class="progress-stat">Last 30 days: <span class="progress-highlight">${s.last30}</span></div>
    <div class="progress-stat">Current streak: <span class="progress-highlight">${st}</span> days 🔥</div>

    <div class="week-strip">
      ${weekHtml.join("")}
    </div>
    <p class="small-muted">Dots show days you logged any workout in the last 7 days.</p>

    <div class="progress-list" style="margin-top:8px;">
      <div class="progress-list-item"><strong>By type:</strong></div>
      ${
        Object.keys(s.types).length
          ? Object.entries(s.types).map(([t,c])=>`
              <div class="progress-list-item">• ${t.toUpperCase()}: <span class="progress-highlight">${c}</span></div>
            `).join("")
          : '<div class="progress-list-item">No data yet.</div>'
      }
    </div>

    <div class="progress-list" style="margin-top:8px;">
      <div class="progress-list-item"><strong>Recent sessions:</strong></div>
      ${historyHtml || '<div class="progress-list-item">No sessions logged yet.</div>'}
    </div>

    <div class="bottom-actions" style="margin-top:10px;">
      <button class="btn" id="export-csv">Export CSV</button>
      <button class="btn" id="exercise-history">Exercise history</button>
    </div>
    <p class="small-muted">
      Export creates a CSV of all sessions on this device. Exercise history lets you review logs for a specific movement.
    </p>
  `;

  sortedSessions.forEach((sesh,idx)=>{
    const link=viewEl.querySelector(`.history-link[data-h="${idx}"]`);
    if(link){
      link.onclick=()=>openSessionModal(sesh);
    }
  });

  document.getElementById("export-csv").onclick=exportCsv;
  document.getElementById("exercise-history").onclick=exerciseHistoryPrompt;
}

function openSessionModal(sesh){
  const pct = sesh.exercises.length
    ? Math.round(100 * sesh.exercises.filter(e=>e.done).length / sesh.exercises.length)
    : 0;
  const exRows=sesh.exercises.map(ex=>`
    <div class="modal-ex-row">
      <div><strong>${ex.name}</strong> · ${ex.sets}</div>
      <div style="font-size:0.72rem; color:#9ca3af;">
        ${ex.muscle} · ${ex.done?"✅ done":"⬜ skipped"}
      </div>
      ${ex.note?`<div style="font-size:0.72rem; color:#e5e7eb;">Note: ${ex.note}</div>`:""}
    </div>
  `).join("");

  const cardioText = sesh.cardio && (sesh.cardio.type || sesh.cardio.duration || sesh.cardio.distance)
    ? `${sesh.cardio.type || ""} ${sesh.cardio.duration?`· ${sesh.cardio.duration} min`:""} ${sesh.cardio.distance||""}`
    : "No cardio logged.";

  modalRoot.innerHTML=`
    <div class="backdrop" id="session-backdrop">
      <div class="modal">
        <h3>${sesh.date} · ${sesh.day}</h3>
        <p>Completed <span class="progress-highlight">${pct}%</span> of planned exercises.</p>
        <p>Session effort: ${sesh.feelScore || "-"} / 10${sesh.feelFlag?" · marked as rough day":""}</p>

        <div class="modal-section-title">Exercises</div>
        ${exRows || "<p>No exercises recorded.</p>"}

        <div class="modal-section-title">Cardio</div>
        <p>${cardioText}</p>

        <button class="btn" id="session-close" style="margin-top:8px;">Close</button>
      </div>
    </div>
  `;
  document.getElementById("session-close").onclick=closeSessionModal;
  document.getElementById("session-backdrop").onclick=e=>{
    if(e.target.id==="session-backdrop") closeSessionModal();
  };
}
function closeSessionModal(){modalRoot.innerHTML="";}
function exportCsv(){
  if(!sessions.length){
    alert("No sessions to export yet.");
    return;
  }
  const header=["date","day","exercise","sets","muscle","done","note","cardio_type","cardio_duration","cardio_distance","feel_score","feel_flag"];
  const rows=[header.join(",")];
  sessions.forEach(s=>{
    s.exercises.forEach(ex=>{
      const row=[
        s.date,
        s.day,
        ex.name.replace(/,/g,";"),
        ex.sets.replace(/,/g,";"),
        ex.muscle.replace(/,/g,";"),
        ex.done?"1":"0",
        (ex.note||"").replace(/"/g,"'").replace(/,/g,";"),
        (s.cardio?.type||"").replace(/,/g,";"),
        s.cardio?.duration||"",
        (s.cardio?.distance||"").replace(/,/g,";"),
        s.feelScore||"",
        s.feelFlag?"1":"0"
      ];
      rows.push(row.join(","));
    });
  });
  const csv=rows.join("\n");
  const blob=new Blob([csv],{type:"text/csv"});
  const url=URL.createObjectURL(blob);
  const a=document.createElement("a");
  a.href=url;
  a.download="momentum_sessions.csv";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
function exerciseHistoryPrompt(){
  const name=prompt("Enter exercise name to view history (e.g. Bench Press):");
  if(!name) return;

  const history=[];
  sessions.forEach(s=>{
    s.exercises.forEach(ex=>{
      if(ex.name.toLowerCase()===name.toLowerCase()){
        history.push({
          date:s.date,
          day:s.day,
          note:ex.note||"",
          done:ex.done
        });
      }
    });
  });

  if(!history.length){
    alert("No history found for that exercise yet.");
    return;
  }

  history.sort((a,b)=>a.date<b.date?1:-1);
  const listHtml=history.map(h=>`
    <div class="modal-ex-row">
      <div><strong>${h.date}</strong> · ${h.day}</div>
      <div style="font-size:0.72rem; color:#9ca3af;">${h.done?"✅ done":"⬜ not done"}</div>
      ${h.note?`<div style="font-size:0.72rem; color:#e5e7eb;">${h.note}</div>`:""}
    </div>
  `).join("");

  modalRoot.innerHTML=`
    <div class="backdrop" id="exercise-backdrop">
      <div class="modal">
        <h3>History for ${name}</h3>
        ${listHtml}
        <button class="btn" id="exercise-close" style="margin-top:8px;">Close</button>
      </div>
    </div>
  `;
  document.getElementById("exercise-close").onclick=()=>{modalRoot.innerHTML="";};
  document.getElementById("exercise-backdrop").onclick=e=>{
    if(e.target.id==="exercise-backdrop") modalRoot.innerHTML="";
  };
}

/*************** COACH (OFFLINE + LLM) ***************/
function coachMessage(){
  const st=streak();
  const stats=progressStats();
  const last=stats.dates[stats.dates.length-1];
  const daysAgo=last?diffDays(last,today()):999;

  if(stats.total===0){
    return {vibe:"Day 1 energy",quote:"You don't need perfect. You need reps.",tip:"Log your first workout today. Break the seal."};
  }
  if(st>=5){
    return {vibe:"On a heater",quote:"Most people fall off here. You didn’t.",tip:"Protect the streak with minimums. Small reps count."};
  }
  if(st>=2){
    return {vibe:"Momentum building",quote:"Stacking days teaches your brain 'we train now'.",tip:"Decide tomorrow’s workout before bed."};
  }
  if(daysAgo>3){
    return {vibe:"Getting back up",quote:"You slipped. So what. You're here now.",tip:"Do today at 70%. Re-enter clean."};
  }
  return {vibe:"Recalibrating",quote:"Life got loud. Opening the app is a rep.",tip:"Keep it simple: 1 main lift + 2 accessories."};
}
function ensureCoachChatInit(){
  if(coachChat.length===0){
    coachChat.push({
      from:"coach",
      text:"Yo. I’m your Momentum coach.\nAsk me stuff while you lift:\n• \"tips for squats?\"\n• \"bench setup?\"\n• \"beginner routine?\"\n• \"review my training and suggest changes\"\nI’ll keep it practical and straight to the point."
    });
  }
}
function offlineCoachAnswer(raw){
  const q=raw.toLowerCase();
  const p=profile||{};

  if(q.includes("routine") || q.includes("program") || q.includes("split")){
    return "Simple routine using this app:\n\nOption A (3x/week):\n• Day 1: Full Body Heavy\n• Day 2: Upper A\n• Day 3: Lower A\n\nOption B (4x/week):\n• Day 1: Upper A\n• Day 2: Lower A\n• Day 3: Upper B\n• Day 4: Lower B\n\nRun 6–8 weeks. Add a little weight, a rep, or cleaner form over time.";
  }
  if(q.includes("beginner") || q.includes("new lifter")){
    return "Beginner rules:\n• 3–4 training days per week is plenty.\n• Big moves first: squats, presses, rows, deadlifts, lunges.\n• Keep most sets in the 6–12 rep range.\n• Stop each set with 1–3 good reps left.\n• Sleep, food, and stress matter as much as the plan.";
  }
  if(q.includes("fat loss") || q.includes("lose fat") || q.includes("cut")){
    return "Fat loss basics:\n• Lift 3–4x/week to keep muscle.\n• Add 2–4 low-intensity cardio sessions of 20–30 min.\n• Keep protein high and calories slightly below maintenance.\n• Don’t crash diet—small deficit you can stick to beats “perfect” for 3 days.";
  }
  if(q.includes("squat")){
    return "Squat basics:\n• Feet about shoulder-width, toes slightly out.\n• Big breath into your belly, brace like you’re about to get punched.\n• Sit between your hips, not forward into your knees.\n• Chest proud, hips + knees bend together.\n• Go as low as you can while staying tight and pain-free.";
  }
  if(q.includes("bench")){
    return "Bench setup:\n• Eyes under the bar, slight arch in your back.\n• Shoulder blades squeezed together and down into the bench.\n• Feet planted hard into the floor.\n• Bar over mid-chest, not your throat.\n• Think “bend the bar” to keep elbows ~45–60°.\nUse a spotter or safeties if you push heavy.";
  }
  if(q.includes("deadlift")){
    return "Deadlift cues:\n• Bar over mid-foot, shins close but not smashed.\n• Hinge back, grab the bar, then pull your chest up before it leaves the floor.\n• Think “push the floor away” with your legs.\n• Keep the bar close; it should almost drag on your legs.";
  }
  if(q.includes("overhead") || q.includes("ohp") || q.includes("shoulder press")){
    return "Overhead press tips:\n• Squeeze glutes and abs so you don’t over-arch.\n• Bar starts around chin level, press in a straight line.\n• Move your head slightly back, then under the bar at the top.\n• Don’t let your ribs flare—keep the core locked.";
  }
  if(q.includes("warmup") || q.includes("warm up")){
    return "Simple warmup:\n• 3–5 minutes light cardio.\n• 1–2 light sets of the main lift for higher reps.\n• Add weight gradually until you reach working sets.\nYou don’t need a 30-minute routine—just get warm and feel the pattern.";
  }
  if(q.includes("rest") || q.includes("how long between")){
    return "Rest guidelines:\n• Heavy compounds: ~2–3 minutes.\n• Accessories: ~60–90 seconds.\nIf you’re still gasping for air, take a bit longer so sets stay clean.";
  }
  if(q.includes("failure") || q.includes("to failure") || q.includes("rpe")){
    return "Failure / RPE:\n• Big barbell lifts: usually stop 1–3 reps before true failure.\n• Accessories: you can push closer.\nThink “leave 1–2 reps in the tank” on most sets so you can recover.";
  }
  if(q.includes("tired") || q.includes("low energy") || q.includes("fatigue")){
    return "Low-energy day play:\n• Keep the same exercises, drop the weight a bit, and focus on clean reps.\n• Or cut 1 set from each exercise.\nShowing up and doing a B-level session still beats disappearing.";
  }
  if(q.includes("knee") || q.includes("back") || q.includes("shoulder")){
    return "Pain vs fatigue:\nIf a joint (knee, back, shoulder, etc.) feels like sharp or weird pain—not normal muscle burn—don’t push through.\nReduce load, change the movement, or skip it.\nIf it keeps bugging you, talk to a qualified medical or rehab pro.";
  }
  if(q.includes("sets and reps") || q.includes("how many sets") || q.includes("how many reps")){
    return "General sets/reps:\n• Strength: 3–5 sets of 3–6 reps on main lifts.\n• Muscle/size: 3–4 sets of 6–12 reps.\n• Endurance: 2–3 sets of 12–20 reps.\nThe plan in this app already hits a good mix—your job is to execute.";
  }
  if(q.includes("cardio") || q.includes("steps") || q.includes("walking")){
    return "Cardio guidance:\n• 2–4 sessions a week of 20–30 minutes is solid.\n• Easy pace where you can still talk is perfect for recovery and fat loss.\nWalking after lifting or later in the day is money.";
  }
  if(q.includes("progress") || q.includes("stuck") || q.includes("not growing")){
    return "Progress check:\n• Are you adding a little weight, a rep, or cleaner reps over weeks? That’s progress.\n• Sleep, food, and stress matter as much as sets.\n• If you’re stuck for weeks, take a lighter deload week, then ramp back up.";
  }
  if(q.includes("for me") || q.includes("my stats") || q.includes("my weight")){
    const namePart=p.name?`${p.name}, `:"";
    const level=p.level||"intermediate";
    return `${namePart}based on what you saved (${p.weight||"?"} ${p.unit||"lb"}, ${level} lifter), focus on: consistent sessions, controlled form, small weekly progress.\nWeights and details can change, but showing up doesn’t.`;
  }
  return "Quick rule:\n• Prioritize clean form over ego weight.\n• Warm up, control the reps, and don’t chase pain.\nYou can always refine the plan later—the main win is showing up and logging what you did.";
}
function wantsLLM(q){
  const s=q.toLowerCase();
  return (
    s.includes("review my training") ||
    s.includes("review my history") ||
    s.includes("analyze my training") ||
    s.includes("suggest changes") ||
    s.includes("adjust my program") ||
    s.includes("build me a split") ||
    s.includes("create a split") ||
    s.includes("custom split")
  );
}
function buildHistorySummary(maxSessions=10){
  const sorted=[...sessions].sort((a,b)=>{
    if(a.date===b.date) return a.day.localeCompare(b.day);
    return a.date<b.date?1:-1;
  }).slice(0,maxSessions);
  if(sorted.length===0) return "No training sessions logged yet.";
  return sorted.map(s=>{
    const pct = s.exercises.length
      ? Math.round(100 * s.exercises.filter(e=>e.done).length / s.exercises.length)
      : 0;
    const lineExercises = s.exercises
      .filter(e=>e.done)
      .slice(0,4)
      .map(e=>`${e.name} (${e.sets}${e.note?`, note: ${e.note}`:""})`)
      .join("; ");
    const feelText = s.feelScore ? `RPE ${s.feelScore}${s.feelFlag?" (rough day)":""}` : "";
    const cardioText = s.cardio && (s.cardio.type || s.cardio.duration || s.cardio.distance)
      ? `Cardio: ${s.cardio.type || ""} ${s.cardio.duration?`${s.cardio.duration} min`:""} ${s.cardio.distance||""}`
      : "";
    return `Date: ${s.date}, Day: ${s.day}, Completed: ${pct}%. ${feelText}. ${cardioText}. Lifts: ${lineExercises || "none"}.`;
  }).join("\n");
}
async function llmCoachAnswer(question){
  if(!openaiApiKey){
    throw new Error("No API key set");
  }

  const histSummary = buildHistorySummary(10);
  const st = streak();
  const p  = profile || {};
  const goal = onboard.goal || "general";

  const systemPrompt =
    "You are a strength and conditioning coach.\n" +
    "User logs their workouts in an offline app. You can see a compact summary of their recent training, their goal, and profile.\n" +
    "Give specific, practical suggestions. Avoid medical advice. If you suggest changes to their split, be very clear.\n" +
    "Keep answers concise but detailed enough to be actionable.\n";

  const userContext =
    `User profile: name=${p.name||"?"}, gender=${p.gender||"?"}, weight=${p.weight||"?"} ${p.unit||"lb"}, level=${p.level||"intermediate"}.\n` +
    `Goal: ${goal}.\n` +
    `Current streak: ${st} days.\n` +
    `Recent history:\n${histSummary}\n\n` +
    `User question: ${question}`;

  const body = {
    model: "gpt-4o-mini",
    messages: [
      {role:"system", content: systemPrompt},
      {role:"user",   content: userContext}
    ],
    temperature: 0.5,
  };

  const res = await fetch("https://api.openai.com/v1/chat/completions",{
    method:"POST",
    headers:{
      "Content-Type":"application/json",
      "Authorization":"Bearer " + openaiApiKey
    },
    body: JSON.stringify(body)
  });

  if(!res.ok){
    const text = await res.text().catch(()=>String(res.status));
    throw new Error("OpenAI error: " + text);
  }
  const data = await res.json();
  const reply = data.choices?.[0]?.message?.content || "No reply.";
  return reply.trim();
}

/*************** COACH VIEW ***************/
function renderCoach(){
  ensureCoachChatInit();
  const msg=coachMessage();
  const logHtml=coachChat.map(m=>`
    <div class="chat-row">
      <div class="chat-bubble ${m.from}">
        <div class="chat-label">${m.from==="you"?"You":"Coach"}</div>
        <div class="chat-text">${m.text.replace(/</g,"&lt;")}</div>
      </div>
    </div>
  `).join("");

  const apiMode = openaiApiKey
    ? "Advanced AI mode available (OpenAI). Ask: \"review my training and suggest changes\", \"build me a 4 day split\"."
    : "Offline coach mode only. Add an OpenAI API key in Profile to enable advanced analysis.";

  viewEl.innerHTML=`
    <h2 class="view-title">AI Coach</h2>
    <p class="view-note">
      Offline rules-based coach by default. Optional OpenAI integration for deeper analysis.
    </p>

    <div class="coach-card">
      <div class="coach-label">Current vibe</div>
      <div class="coach-title">${msg.vibe}</div>
      <div class="coach-quote">“${msg.quote}”</div>
      <div class="coach-tip">${msg.tip}</div>
      <div class="coach-mode">${apiMode}</div>
    </div>

    <div class="coach-chat">
      <div class="coach-chat-log" id="coach-chat-log">
        ${logHtml}
      </div>
      <div class="coach-chat-input-row">
        <input type="text" class="coach-input" id="coach-input"
          placeholder="Ask: “review my training”, “build me a 4 day split”, “tips for squats”" />
        <button class="coach-send-btn" id="coach-send">Ask</button>
      </div>
      <p class="small-muted">
        Coach gives general training tips only. If something feels wrong or painful,
        back off and talk to a qualified professional.
      </p>
    </div>
  `;

  const inputEl=document.getElementById("coach-input");
  const sendBtn=document.getElementById("coach-send");
  const logEl=document.getElementById("coach-chat-log");

  async function sendMessage(){
    const text=inputEl.value.trim();
    if(!text) return;
    inputEl.value="";

    coachChat.push({from:"you",text});
    renderCoach();

    const useLLM = openaiApiKey && wantsLLM(text);

    if(useLLM){
      coachChat.push({from:"coach",text:"(Looking over your log and thinking…)"});
      renderCoach();
      try{
        const reply = await llmCoachAnswer(text);
        coachChat.pop(); // remove placeholder
        coachChat.push({from:"coach",text:reply});
        renderCoach();
      } catch(err){
        coachChat.push({from:"coach",text:"I couldn’t reach the OpenAI API:\n"+err.message+"\nFalling back to offline advice."});
        coachChat.push({from:"coach",text:offlineCoachAnswer(text)});
        renderCoach();
      }
    } else {
      const reply=offlineCoachAnswer(text);
      coachChat.push({from:"coach",text:reply});
      renderCoach();
    }
  }

  sendBtn.onclick=sendMessage;
  inputEl.addEventListener("keydown",e=>{if(e.key==="Enter")sendMessage();});
  logEl.scrollTop=logEl.scrollHeight;
}

/*************** NAV ***************/
navBtns.forEach(btn=>{
  btn.onclick=()=>{
    navBtns.forEach(b=>b.classList.remove("active"));
    btn.classList.add("active");
    currentView=btn.dataset.view;
    render();
  };
});

/*************** INIT ***************/
render();