let muscleView='Today',selectedZone='',filterZone='',picker='browse',searchLimit=18,aspect='3D'
const frontPlate={
 Shoulders:'M163 324 Q143 209 265 216 Q210 245 178 326Z',
 Chest:'M211 296 Q224 269 267 225 C309 220 330 230 330 269 L330 304 C318 347 240 356 211 296Z',
 Core:'M219 318 Q265 359 331 324 L331 547 L301 545 L232 525 Q255 441 219 366Z',
 Arms:'M214 297 C225 369 193 392 185 424 Q179 481 151 508 L110 574 L79 569 Q95 537 99 485 Q101 443 139 400 Q159 318 163 331 Q186 299 214 297Z',
 Quads:'M229 554 Q292 565 328 639 Q328 691 305 760 Q296 809 278 813 Q258 801 253 764 Q238 782 226 812 Q191 728 201 641Z',
 Calves:'M222 837 Q247 883 278 844 Q304 918 270 985 L254 1087 L217 1087 Q218 1047 201 965 Q189 892 222 837Z'
}
const backPlate={
 Shoulders:'M746 316 Q730 217 814 217 L846 242 Q819 257 787 295Z',
 Back:'M879 151 Q870 187 812 215 Q898 238 865 330 Q819 329 794 302 Q830 397 825 462 L822 489 Q868 491 891 518 L918 519 L918 119 Z M850 245 Q895 322 860 328 Q824 333 788 297Z',
 Arms:'M787 296 Q810 339 794 381 Q769 414 769 443 Q761 482 730 523 L695 578 L665 570 Q682 520 686 472 Q692 434 724 399 Q730 326 746 316Z',
 Glutes:'M816 563 Q841 516 894 550 Q920 569 914 631 Q892 674 826 648 Q803 631 816 563Z',
 Hamstrings:'M812 578 Q793 703 915 643 Q917 688 896 766 Q890 822 870 857 Q846 808 811 858 Q820 810 798 760 Q771 653 812 578Z',
 Calves:'M810 856 Q835 811 867 857 Q904 937 865 990 L849 1100 L804 1100 Q817 1052 792 966 Q780 922 810 856Z'
}
function anatomyArt(paint){
 if(aspect==='3D')return figure3(paint)
 const shapes=(data,center)=>Object.entries(data).map(([key,d])=>{
 const mirror='translate('+center+' 0) scale(-1 1)',mark=selectedZone===key
 const path='<path d="'+d+'"/>'
 return '<g data-do="zone:'+key+'" fill="'+paint(key)+'" class="region '+(mark?'picked':'')+'"><title>'+key+'</title>'+path+'<g transform="'+mirror+'">'+path+'</g></g>'
 }).join('')
 return '<div class="scope '+aspect+'"><div class="plate"><svg viewBox="0 0 1254 1254" aria-label="Select a muscle region">'+shapes(frontPlate,662)+shapes(backPlate,1836)+'</svg></div></div>'
}
function bodyPanel(){
 const sum=muscleSummary(db.h,today),working=new Set(((day===today&&db.active)||planFor(day)).items.flatMap(m=>anatomy[m.id]))
 const paint=k=>{
 const t=sum[k],dim='#9b9da0',hot='#ff600b'
 if(selectedZone)return k===selectedZone?'#ff620a':'#9c9fa1'
 return muscleView==='Today'?(working.has(k)?hot:dim):muscleView==='Volume'?(t.sets>7?'#ff502d':t.sets?'#ffc290':dim):muscleView==='Load'?(t.load>=3?hot:t.load>=1?'#ffbe82':t.last!==null?'#fff2e7':dim):(t.last===null||t.last>=7?hot:dim)
 }
 const modes=['Today','Volume','Load','Gaps'],desc=['Orange shows muscles in this workout','7 days · Peach 1–7 sets · Orange 8+','Recent load · Ivory low, peach medium, orange high','Orange shows areas with no sets in 7 days']
 let k=selectedZone,t=sum[k]
 return '<section class="anatomy"><div class="between"><h2>Muscle map</h2><div class="tools">'+B('maphelp',icon('info'),'','About the map')+B('expandMap',icon('expand'),'','Enlarge muscle map')+'</div></div><div class="seg">'+modes.map(m=>B('map:'+m,m==='Today'?'Session':m,m===muscleView?'on':'')).join('')+'</div>'+anatomyArt(paint)+'<div class="faces">'+['3D','Front','Both','Back'].map(f=>B('aspect:'+f,f,f===aspect?'on':'')).join('')+'</div><div class="insight">'+(k?'<div class="between"><strong>'+k+'</strong>'+B('zone:'+k,icon('close'),'','Clear selection')+'</div><small>'+t.sets+' working sets in 7 days · '+estimatedRest(t)+'</small>'+B('zonebrowse:'+k,'Find exercises '+icon('arrow'),'text'):'<small>'+desc[modes.indexOf(muscleView)]+'</small>')+'</div><div class="zones">'+zones.map(z=>B('zone:'+z,'<i style="background:'+paint(z)+'"></i>'+z+(muscleView==='Volume'?' '+sum[z].sets:''),k===z?'on':'')).join('')+'</div></section>'
}
function updatePlate(){
 if(!document.querySelector)return modal.open?zoomPlate():render()
 const el=document.querySelector?.('dialog[open] .anatomy')||document.querySelector?.('main .anatomy')
 if(!el)return render()
 const active=document.activeElement?.dataset?.do
 let old=el.querySelector('.plate'),before=Array.from(el.querySelectorAll('.region'),node=>node.getAttribute('fill'))
 const where=el.parentElement
 el.outerHTML=bodyPanel();mountSculpt(where)
 let current=where.querySelector('.plate')
 if(old&&current?.animate&&gym().motion&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 if(old.parentElement.className!==current.parentElement.className)current.animate([{opacity:.25,transform:'scale(.96)'},{opacity:1,transform:'scale(1)'}],{duration:270,easing:'ease-out'})
 current.querySelectorAll('.region').forEach((node,i)=>node.animate([{fill:before[i]},{fill:node.getAttribute('fill')}],{duration:230,easing:'ease-out'}))
 }
 if(active)Array.from((modal.open?modal:app).querySelectorAll('.anatomy button')).find(b=>b.dataset.do===active)?.focus({preventScroll:true})
}
function zoomPlate(){
 modal.innerHTML='<div class="between"><b>Training anatomy</b>'+B('close',icon('close'),'square','Close')+'</div>'+bodyPanel()
 if(!modal.open)modal.showModal()
 modal.scrollTop=0;mountSculpt(modal)
}
function findMoves(purpose='browse',zone=''){
 picker=purpose;filterZone=zone;searchLimit=18
 const all=Object.keys(exercises)
 openBox(purpose==='browse'?'Exercise library':purpose==='swap'?'Replace exercise':'Choose exercises','<label class="field">Search '+all.length+' exercises<input type="search" id="lookup" placeholder="Try squat, chest or row"></label><div class="fields">'+select('area','Muscle',['All',...zones],zone||'All')+select('gear','Equipment',['All',...new Set(Object.values(kit))],'All')+'</div><div class="between">'+B('newmove','Create exercise','text')+B('favorites','Favourites','text')+'</div><div id="matches"></div><div class="fixedbtn">'+secondary('backPicker',purpose==='draft'?'Back to routine':'Done')+'</div>');listMoves()
}
function listMoves(){
 let q=$('lookup').value?.toLowerCase().trim()||'',zone=$('area').value||'All',e=$('gear').value||'All'
 let ids=Object.keys(exercises).filter(k=>(q==='★'?gym().pins.includes(k):(exercises[k][0]+' '+exercises[k][1]+' '+(details[k]?.primary||[]).join(' ')).toLowerCase().includes(q))&&(zone==='All'||anatomy[k].includes(zone))&&(e==='All'||kit[k]===e))
 $('matches').innerHTML='<small>'+ids.length+' matches</small>'+ids.slice(0,searchLimit).map(k=>{
 const exists=picker==='draft'?draft.items.some(m=>m.id===k):db.active?.items.some(m=>m.id===k)
 return '<div class="row">'+B('guide:'+k,'<span class="grow">'+esc(exercises[k][0])+'<small>'+esc(kit[k])+' · '+esc(exercises[k][1])+'</small></span>','grow left')+(picker==='browse'?B('pin:'+k,gym().pins.includes(k)?'★':'☆','square','Toggle favourite'):exists?icon('check'):B('pick:'+k,icon('plus'),'square','Add '+exercises[k][0]))+'</div>'
 }).join('')+(ids.length>searchLimit?B('moreMoves','Show more','text full'):'')
}
function teach(id){
 let x=exercises[id],t=details[id],source=$('lookup')&&modal.open
 openBox(esc(x[0]),demoArt(id)+'<div class="kicker">'+esc(x[1])+' · '+esc(kit[id])+'</div>'+(t?'<small>'+esc(t.difficulty)+' · '+esc(t.primary.join(', '))+'</small><ol>'+t.steps.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol>':'<p>'+esc(x[3])+'</p>')+B('guidePin:'+id,gym().pins.includes(id)?'Remove favourite':'Save favourite','text')+secondary('trend:'+id,'View exercise history')+(source?btn('libraryBack','Back to library'):secondary('close','Close')))
}
function newMovement(){
 openBox('New exercise','<label class="field">Exercise name<input id="moveName" maxlength="50" placeholder="Name your exercise"></label>'+select('moveZone','Main muscle',zones,'Chest')+select('moveType','Tracking',[['body','Reps'],['load','Weight and reps'],['time','Time'],['cardio','Cardio time and distance']],'body')+'<label class="field">Form cue<input id="cue" maxlength="160" placeholder="Optional reminder"></label>'+btn('makeMove','Save exercise'))
}
document.addEventListener('input',e=>{if(e.target.id==='lookup'){searchLimit=18;listMoves()}})
document.addEventListener('change',e=>{if(['area','gear'].includes(e.target.id)){searchLimit=18;listMoves()}})

