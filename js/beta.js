// Beta notice: shown once per browser tab, visitor must confirm it.
(()=>{
  try{if(sessionStorage.getItem("oc-beta")==="1")return}catch(e){}
  const st=document.createElement("style");
  st.textContent="dialog.beta{background:var(--bg2,#191F35);color:#fff;border:1px solid var(--purple,#A78BFA);border-radius:18px;padding:28px;max-width:min(460px,calc(100vw - 32px));font:inherit}dialog.beta::backdrop{background:rgba(8,10,20,.85)}dialog.beta h2{margin:10px 0 8px;font-size:1.4rem}dialog.beta p{color:var(--muted,#AAB2C5);margin-bottom:20px}";
  document.head.append(st);
  const d=document.createElement("dialog");d.className="beta";d.setAttribute("aria-labelledby","beta-t");
  d.innerHTML='<span class="pill">Beta</span><h2 id="beta-t">Welcome to the OpenCircle beta</h2><p>This is a brand-new site and it is not finished yet. You may run into bugs, broken pages or features that do not work. Thanks for your patience, and for trying it out!</p><button class="btn" type="button" id="beta-ok">I understand</button>';
  d.addEventListener("cancel",e=>e.preventDefault());
  document.body.append(d);
  d.querySelector("#beta-ok").addEventListener("click",()=>{try{sessionStorage.setItem("oc-beta","1")}catch(e){}d.close();d.remove()});
  d.showModal();
})();
