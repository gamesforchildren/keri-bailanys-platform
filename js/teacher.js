/* Teacher controls are wired here; app methods are supplied by KeriApp. */
(function(){
  const $=id=>document.getElementById(id);
  window.TeacherPanel={
    init(app){
      const teacherModal=$("teacher-modal"),resultsModal=$("results-modal");
      const open=()=>{teacherModal.hidden=false;};
      const close=()=>{teacherModal.hidden=true;};
      $("teacher-open").addEventListener("click",open);
      $("teacher-close").addEventListener("click",close);
      teacherModal.addEventListener("click",e=>{if(e.target===teacherModal)close();});
      $("start-voting").addEventListener("click",()=>{app.setVoting(true);close();app.toast("Дауыс беру басталды!");});
      $("finish-voting").addEventListener("click",()=>{app.setVoting(false);app.toast("Дауыс беру аяқталды.");});
      $("show-results").addEventListener("click",()=>{app.renderResults();resultsModal.hidden=false;});
      $("panel-sound").addEventListener("click",()=>app.toggleSound());
      $("clear-votes").addEventListener("click",()=>{
        if(window.confirm("Барлық банкідегі жетондар мен нәтижелерді тазартқыңыз келе ме?")){app.clearVotes();close();app.toast("Барлық банкілер тазартылды.");}
      });
      $("results-close").addEventListener("click",()=>{resultsModal.hidden=true;});
      resultsModal.addEventListener("click",e=>{if(e.target===resultsModal)resultsModal.hidden=true;});
      document.addEventListener("keydown",e=>{if(e.key==="Escape"){close();resultsModal.hidden=true;}});
    }
  };
})();