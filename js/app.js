const OC=(()=>{
const el=(tag,props={},...kids)=>{const e=document.createElement(tag);for(const k in props){if(k==="class")e.className=props[k];else if(k.startsWith("on"))e.addEventListener(k.slice(2),props[k]);else e.setAttribute(k,props[k])}
kids.flat().forEach(c=>e.append(c))
return e};
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const card=q=>el("a",{class:"card",href:"quizzes.html#"+q.id},el("span",{class:"pill"},q.cat),el("h3",{},q.title),el("p",{},q.intro.split(". ")[0].replace(/\.$/,"")+"."),el("span",{style:"color:var(--blue);font-weight:600"},"Start quiz"));
const fill=(id,list)=>{const n=document.getElementById(id);list.forEach(q=>n.append(card(q)))};
const toast=t=>{const n=el("div",{class:"toast",role:"status"},t);document.body.append(n);setTimeout(()=>n.remove(),2200)};

function home(){
  const by=id=>QUIZZES.find(q=>q.id===id);
  fill("featured",["crush-style","love-language","personality-vibe"].map(by));
  fill("crush",QUIZZES.filter(q=>q.cat==="Crush Test"));
  fill("recent",QUIZZES.slice(-3).reverse());
}

function quizPage(){
  const app=document.getElementById("app");
  let cat="All";
  const list=()=>{
    document.title="Quizzes – OpenCircle";
    app.replaceChildren();
    const cats=["All",...new Set(QUIZZES.map(q=>q.cat))];
    const grid=el("div",{class:"grid"});
    const draw=()=>{grid.replaceChildren();QUIZZES.filter(q=>cat==="All"||q.cat===cat).forEach(q=>grid.append(card(q)))};
    const chips=el("div",{class:"chips",role:"group","aria-label":"Filter by category"});
    cats.forEach(c=>{const b=el("button",{class:"chip",type:"button","aria-pressed":String(c===cat),onclick:()=>{cat=c;[...chips.children].forEach(x=>x.setAttribute("aria-pressed",String(x.textContent===c)));draw()}},c);chips.append(b)});
    app.append(el("section",{class:"block"},el("h2",{},"All quizzes"),el("p",{class:"sub"},"Pick one. Each takes about two minutes and no account is needed."),chips,grid));
    draw();
  };

  const run=quiz=>{
    document.title=quiz.title+" – OpenCircle";
    const questions=quiz.q.map(x=>({t:x[0],o:shuffle(x[1])}));
    const ans=[];let i=0,nick="";
    const panel=()=>{app.replaceChildren();const p=el("div",{class:"panel"});app.append(p);return p};
    const intro=()=>{
      const p=panel();
      const inp=el("input",{type:"text",id:"nick",maxlength:"24",autocomplete:"off",placeholder:"Optional nickname"});
      inp.value=nick;
      p.append(el("span",{class:"pill"},quiz.cat),el("h1",{},quiz.title),el("p",{},quiz.intro),
        el("label",{for:"nick"},"Nickname (optional)"),inp,
        el("p",{class:"note"},"Never use your real name. Nothing is saved or sent anywhere: your nickname and answers stay in this browser tab and disappear when you close it. Results are for fun, not a psychological assessment."),
        el("div",{class:"row"},el("button",{class:"btn",type:"button",onclick:()=>{nick=inp.value.trim().slice(0,24);i=0;ask()}},"Start quiz"),el("a",{class:"btn alt",href:"quizzes.html"},"All quizzes")));
      inp.focus();
    };
    const ask=()=>{
      const p=panel(),q=questions[i];
      const next=el("button",{class:"btn",type:"button",onclick:()=>{i<questions.length-1?(i++,ask()):finish()}},i<questions.length-1?"Next":"See my result");
      next.disabled=ans[i]===undefined;
      const opts=el("div",{class:"opts",role:"group","aria-labelledby":"qt"});
      q.o.forEach((o,k)=>opts.append(el("button",{class:"opt",type:"button","aria-pressed":String(ans[i]===k),onclick:()=>{ans[i]=k;[...opts.children].forEach((b,n)=>b.setAttribute("aria-pressed",String(n===k)));next.disabled=false}},o[0])));
      p.append(el("p",{class:"sub"},"Question "+(i+1)+" of "+questions.length),
        el("div",{class:"bar",role:"progressbar","aria-valuemin":"0","aria-valuemax":String(questions.length),"aria-valuenow":String(i+1)},el("i",{style:"width:"+((i+1)/questions.length*100)+"%"})),
        el("h2",{id:"qt"},q.t),opts,
        el("div",{class:"nav"},el("button",{class:"btn alt",type:"button",onclick:()=>{i>0?(i--,ask()):intro()}},"Back"),next));
    };
    const finish=()=>{
      const c=quiz.results.map(()=>0);
      questions.forEach((q,n)=>c[q.o[ans[n]][1]]++);
      const w=c.indexOf(Math.max(...c)),r=quiz.results[w],total=questions.length;
      const p=panel();p.classList.add("result");
      const dist=el("div",{class:"dist"},el("p",{},"How your answers lined up:"));
      quiz.results.forEach((x,n)=>{if(c[n]){dist.append(el("div",{},x.t+" "+Math.round(c[n]/total*100)+"%"),el("div",{class:"bar"},el("i",{style:"width:"+(c[n]/total*100)+"%"})))}});
      const share=()=>{
        const text='I got "'+r.t+'" on the OpenCircle quiz "'+quiz.title+'"!';
        const url=location.origin+location.pathname+"#"+quiz.id;
        if(navigator.share)navigator.share({title:"OpenCircle",text,url}).catch(()=>{});
        else if(navigator.clipboard)navigator.clipboard.writeText(text+" "+url).then(()=>toast("Copied to clipboard"),()=>toast("Couldn't copy"));
        else toast("Sharing isn't supported here");
      };
      p.append(el("span",{class:"pill"},quiz.title),el("p",{},nick?"Nice work, "+nick+". Your result:":"Your result:"),el("h1",{},r.t),el("p",{style:"color:var(--text);font-size:1.1rem"},r.d),
        el("p",{class:"note"},"This is just for fun and isn't a scientific or psychological result."+(quiz.id==="crush-like-back"?" A quiz can't tell you how someone else feels. Only they can.":"")),dist,
        el("div",{class:"row"},el("button",{class:"btn",type:"button",onclick:()=>{ans.length=0;questions.forEach((q,n)=>q.o=shuffle(q.o));i=0;intro()}},"Restart"),el("button",{class:"btn alt",type:"button",onclick:share},"Share result"),el("a",{class:"btn alt",href:"quizzes.html"},"More quizzes")));
      p.querySelector("h1").tabIndex=-1;p.querySelector("h1").focus();
    };
    intro();
  };

  const route=()=>{const id=location.hash.slice(1),q=QUIZZES.find(x=>x.id===id);q?run(q):list();window.scrollTo(0,0)};
  addEventListener("hashchange",route);route();
}
return{home,quizPage};
})();
