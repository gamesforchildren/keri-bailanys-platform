(function(){
  const categories=["ТҮСІНБЕДІМ","СҰРАҒЫМ БАР","ТҮСІНДІМ"];
  const icons=["☁","♡","☀"],colors=["#718ce8","#ef8eb4","#e8bf4d"];
  const storage=window.KeriStorage;
  let state=storage.get(),worlds=[],audioContext=null,toastTimer;
  const $=id=>document.getElementById(id);
  function sound(frequency=620){
    if(!state.soundOn)return;
    try{audioContext=audioContext||new(window.AudioContext||window.webkitAudioContext)();const osc=audioContext.createOscillator(),gain=audioContext.createGain();osc.type="sine";osc.frequency.value=frequency;gain.gain.setValueAtTime(.0001,audioContext.currentTime);gain.gain.exponentialRampToValueAtTime(.11,audioContext.currentTime+.015);gain.gain.exponentialRampToValueAtTime(.0001,audioContext.currentTime+.18);osc.connect(gain);gain.connect(audioContext.destination);osc.start();osc.stop(audioContext.currentTime+.2);}catch(_){}
  }
  function toast(message){const el=$("toast");el.textContent=message;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2200);}
  function updateStatus(){
    $("vote-status").textContent=state.votingOpen?"Дауыс беру ашық":"Дауыс беру аяқталды";
    $("status-dot").classList.toggle("closed",!state.votingOpen);
    $("panel-status-text").textContent=state.votingOpen?"Дауыс беру ашық":"Дауыс беру аяқталды";
    $("panel-status-dot").classList.toggle("closed",!state.votingOpen);
    $("sound-toggle").classList.toggle("muted",!state.soundOn);
    $("sound-toggle").textContent=state.soundOn?"♫":"♪̸";
  }
  function createWorlds(){
    worlds.forEach(w=>w.stop());worlds=[];
    for(let i=0;i<3;i++){
      const canvas=$("canvas-"+(i+1));
      const world=new JarPhysics(canvas,i);
      worlds.push(world);
      world.restore(state.votes[i]);
    }
  }
  function vote(index){
    if(!state.votingOpen){toast("Дауыс беру аяқталды. Мұғалімнен сұра!");return;}
    storage.addVote(index);state=storage.get();
    worlds[index].addToken();sound([440,560,700][index]);
    const button=document.querySelector(`[data-vote="${index}"]`),card=button.closest(".feedback-card");
    button.classList.remove("pop");void button.offsetWidth;button.classList.add("pop");
    card.classList.remove("jar-hit");void card.offsetWidth;card.classList.add("jar-hit");
  }
  function setVoting(open){state.votingOpen=!!open;storage.setVotingOpen(open);updateStatus();}
  function toggleSound(){state.soundOn=!state.soundOn;storage.setSoundOn(state.soundOn);updateStatus();if(state.soundOn)sound(720);}
  function clearVotes(){storage.clear();state=storage.get();worlds.forEach((w,i)=>w.restore(0));}
  function renderResults(){
    const list=$("result-list");list.innerHTML="";
    categories.forEach((name,i)=>{
      const row=document.createElement("div");row.className="result-row";
      row.innerHTML=`<div class="result-swatch" style="background:${colors[i]}22;color:${colors[i]}">${icons[i]}</div><div><strong>${name}</strong><br><span>Жиналған жетондар</span></div><div class="result-count">${state.votes[i]}</div>`;
      list.appendChild(row);
    });
    $("results-total").textContent="Барлығы: "+state.votes.reduce((a,b)=>a+b,0)+" дауыс";
  }
  // Load the bundled SVG placeholder when a custom PNG character is not present.
  document.querySelectorAll(".character-image").forEach(img=>{
    img.addEventListener("error",function(){
      const fallback=this.dataset.fallback;
      if(fallback && !this.dataset.fallbackUsed){this.dataset.fallbackUsed="1";this.src=fallback;}
    });
  });
  const app={setVoting,toggleSound,clearVotes,renderResults,toast};
  document.querySelectorAll("[data-vote]").forEach(button=>button.addEventListener("click",()=>vote(Number(button.dataset.vote))));
  $("sound-toggle").addEventListener("click",toggleSound);
  TeacherPanel.init(app);
  updateStatus();
  createWorlds();
  let resizeTimer;
  window.addEventListener("resize",()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>worlds.forEach(w=>w.resize()),120);});
  // A font/layout settle can change canvas dimensions after first paint.
  window.addEventListener("load",()=>{worlds.forEach((w,i)=>{w.resize();w.restore(state.votes[i]);});});
  window.KeriApp=app;
})();