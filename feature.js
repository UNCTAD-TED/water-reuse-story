if (['#export', '#contrast', '#journey', '#map', '#pump', '#spares', '#classify', '#discussion'].includes(location.hash)) {
  location.replace('./' + location.hash);
}
const walk=document.querySelector('.walk'),opening=document.querySelector('.opening'),rates=document.querySelector('.rates');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const bound=n=>Math.max(0,Math.min(1,n));
const beats=[
 ['Follow the feed pipe.','A pump sends water into a pressure vessel. Its housing holds the membrane used to separate water from dissolved substances.'],
 ['Fit the membrane.','The cartridge fits inside the housing. The membrane lets water pass while retaining much of the dissolved material.'],
 ['Look down the line.','A mill needs the housing, membrane and replacement parts to keep water circulating. Some of that equipment crosses borders.'],
 ['From component to installation.','This reverse osmosis plant at El Prat, Spain, treats seawater. Textile mills can also use membranes to recover process water. Importing the machinery brings it into the tariff schedule.']
];
let frame=0,beat=-1;
function paint(){frame=0;const vh=innerHeight,r=walk.getBoundingClientRect(),p=bound(-r.top/Math.max(1,r.height-vh));
 const n=p<.18?0:p<.50?1:p<.80?2:3;
 const pos=reduce.matches?[0,.38,.67,1][n]:p;
 installation(pos);walk.style.setProperty('--walk-progress',p);walk.classList.toggle('in-photo',p>.76);
 if(n!==beat){beat=n;document.querySelector('#walk-title').textContent=beats[n][0];document.querySelector('#walk-copy').textContent=beats[n][1];document.querySelector('#walk-count').textContent='0'+(n+1)+' / 04'}
 opening.style.setProperty('--travel',reduce.matches?0:bound(scrollY/vh));rates.style.setProperty('--fill',reduce.matches?1:bound((vh-rates.getBoundingClientRect().top)/(.44*vh)));
}
function refresh(){if(!frame)frame=requestAnimationFrame(paint)}
addEventListener('scroll',refresh,{passive:true});addEventListener('resize',refresh);reduce.addEventListener('change',refresh);paint();
