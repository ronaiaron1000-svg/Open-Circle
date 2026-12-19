const OC=(()=>{
const el=(tag,props={},...kids)=>{const e=document.createElement(tag);for(const k in props){if(k==="class")e.className=props[k];else if(k.startsWith("on"))e.addEventListener(k.slice(2),props[k]);else e.setAttribute(k,props[k])}
kids.flat().forEach(c=>e.append(c))
return e};
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const card=q=>el("a",{class:"card",href:"quizzes.html#"+q.id},el("span",{class:"pill"},q.cat),el("h3",{},q.title),el("p",{},q.intro.split(". ")[0].replace(/\.$/,"")+"."),el("span",{style:"color:var(--blue);font-weight:600"},"Start quiz"));
const fill=(id,list)=>{const n=document.getElementById(id);list.forEach(q=>n.append(card(q)))};
const toast=t=>{const n=el("div",{class:"toast",role:"status"},t);document.body.append(n);setTimeout(()=>n.remove(),2200)};

const makeImage=(quiz,r,nick)=>new Promise(res=>{
  const c=document.createElement("canvas");c.width=1080;c.height=1350;const x=c.getContext("2d");
  const F="system-ui,-apple-system,'Segoe UI',Roboto,sans-serif";
  const g=x.createLinearGradient(0,0,1080,1350);g.addColorStop(0,"#101426");g.addColorStop(1,"#191F35");x.fillStyle=g;x.fillRect(0,0,1080,1350);
  x.textAlign="center";
  x.strokeStyle="#A78BFA";x.lineWidth=6;x.beginPath();x.arc(540,330,150,0,7);x.stroke();
  x.strokeStyle="#659BFF";x.beginPath();x.arc(620,330,150,0,7);x.stroke();
  x.fillStyle="#fff";x.font="800 64px "+F;x.fillText("OpenCircle",540,150);
  x.fillStyle="#AAB2C5";x.font="600 38px "+F;x.fillText(quiz.title,540,600);
  const wrap=(t,w)=>{const o=[];let l="";t.split(" ").forEach(k=>{const n=l?l+" "+k:k;if(x.measureText(n).width>w&&l){o.push(l);l=k}else l=n});o.push(l);return o};
  x.fillStyle="#fff";x.font="800 100px "+F;
  let y=740;wrap(r.t,880).forEach(l=>{x.fillText(l,540,y);y+=116});
  if(nick){x.fillStyle="#A78BFA";x.font="600 52px "+F;x.fillText(nick,540,y+40)}
  x.fillStyle="#659BFF";x.font="600 40px "+F;x.fillText("Your voice. Your circle.",540,1250);
  c.toBlob(res,"image/png");
});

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
    const canSave=!!(typeof OC_CONFIG!=="undefined"&&OC_CONFIG.url&&OC_CONFIG.key);
    let mode="none";
    const MODES=[["none","Don't share","Nothing is saved anywhere. Only you see your result, once, on this screen. At the end you can create a picture to share if you like."],["anon","Share anonymously","Your answers and result are saved without your nickname. Only the site owner can see them."],["owner","Share with the site owner","Your nickname, answers and result are saved. Only the site owner can see them."]];
    const intro=()=>{
      const p=panel();
      const inp=el("input",{type:"text",id:"nick",maxlength:"24",autocomplete:"off",placeholder:"Optional nickname"});
      inp.value=nick;
      const choices=el("div",{role:"radiogroup","aria-label":"Sharing choice"});
      MODES.forEach(m=>{
        const off=m[0]!=="none"&&!canSave;
        const r=el("input",{type:"radio",name:"mode",value:m[0]});
        r.checked=mode===m[0]&&!off;r.disabled=off;
        r.addEventListener("change",()=>{mode=m[0]});
        choices.append(el("label",{class:"choice"+(off?" off":"")},r,el("span",{},el("strong",{},m[1]+(off?" (not available yet)":"")),el("small",{},m[2]))));
      });
      p.append(el("span",{class:"pill"},quiz.cat),el("h1",{},quiz.title),el("p",{},quiz.intro),
        el("label",{for:"nick"},"Nickname (optional)"),inp,
        el("p",{class:"note"},"Never use your real name. Your nickname appears on your result picture. It's only saved if you choose \"Share with the site owner\"."),
        el("label",{},"What should happen with your answers?"),choices,
        el("p",{class:"note"},"Results are for fun, not a psychological assessment. By starting you agree to the ",el("a",{href:"terms.html"},"Terms"),". See the ",el("a",{href:"privacy.html"},"Privacy Policy"),"."),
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
      const status=el("p",{class:"note",role:"status"},mode==="none"?"Nothing was saved. Your result exists only on this screen.":"Saving your answers...");
      if(mode!=="none"){
        const body={quiz_id:quiz.id,share_mode:mode,nickname:mode==="owner"&&nick?nick:null,result:r.t,answers:questions.map((q,n)=>({q:q.t,a:q.o[ans[n]][0]}))};
        fetch(OC_CONFIG.url+"/rest/v1/quiz_submissions",{method:"POST",headers:{apikey:OC_CONFIG.key,Authorization:"Bearer "+OC_CONFIG.key,"Content-Type":"application/json",Prefer:"return=minimal"},body:JSON.stringify(body)})
          .then(x=>{if(!x.ok)throw 0;status.textContent=mode==="anon"?"Saved anonymously. Only the site owner can see it.":"Saved for the site owner. Only they can see it."})
          .catch(()=>{status.textContent="Sorry, we couldn't save your answers. Your result above is still yours."});
      }
      const share=()=>makeImage(quiz,r,nick).then(blob=>{
        const f=new File([blob],"opencircle-result.png",{type:"image/png"});
        if(navigator.canShare&&navigator.canShare({files:[f]}))navigator.share({files:[f],title:"OpenCircle"}).catch(()=>{});
        else{const a=el("a",{href:URL.createObjectURL(blob),download:"opencircle-result.png"});document.body.append(a);a.click();a.remove();toast("Picture downloaded")}
      });
      p.append(el("span",{class:"pill"},quiz.title),el("p",{},nick?"Nice work, "+nick+". Your result:":"Your result:"),el("h1",{},r.t),el("p",{style:"color:var(--text);font-size:1.1rem"},r.d),
        el("p",{class:"note"},"This is just for fun and isn't a scientific or psychological result."+(quiz.id==="crush-like-back"?" A quiz can't tell you how someone else feels. Only they can.":"")),dist,status,
        el("div",{class:"row"},el("button",{class:"btn",type:"button",onclick:()=>{ans.length=0;questions.forEach((q,n)=>q.o=shuffle(q.o));i=0;intro()}},"Restart"),el("button",{class:"btn alt",type:"button",onclick:share},"Create share picture"),el("a",{class:"btn alt",href:"quizzes.html"},"More quizzes")));
      p.querySelector("h1").tabIndex=-1;p.querySelector("h1").focus();
    };
    intro();
  };

  const route=()=>{const id=location.hash.slice(1),q=QUIZZES.find(x=>x.id===id);q?run(q):list();window.scrollTo(0,0)};
  addEventListener("hashchange",route);route();
}
return{home,quizPage};
})();
