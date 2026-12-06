/* Local persistence for the three independent voting jars. */
(function(){
  const KEY = "keri-bailanys-state-v1";
  const defaults = {votes:[0,0,0], votingOpen:true, soundOn:true};
  function load(){
    try{
      const parsed = JSON.parse(localStorage.getItem(KEY) || "null");
      if(!parsed || !Array.isArray(parsed.votes)) return {...defaults};
      return {votes:[0,1,2].map(i=>Math.max(0,Number(parsed.votes[i])||0)),votingOpen:parsed.votingOpen!==false,soundOn:parsed.soundOn!==false};
    }catch(_){return {...defaults};}
  }
  let state = load();
  function save(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){console.warn("LocalStorage қолжетімсіз",e);}}
  window.KeriStorage = {
    get:()=>({...state,votes:[...state.votes]}),
    setVote:(index,value)=>{state.votes[index]=Math.max(0,value|0);save();},
    addVote:index=>{state.votes[index]++;save();},
    setVotingOpen:value=>{state.votingOpen=!!value;save();},
    setSoundOn:value=>{state.soundOn=!!value;save();},
    clear:()=>{state.votes=[0,0,0];save();},
    save
  };
})();