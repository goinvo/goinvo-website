const template = `<style>
*{box-sizing:border-box}:host{margin:0;color:#203e45;background:#fbfaf6;font:16px/1.5 open-sans,"Segoe UI",sans-serif}main{height:260svh}.stage{position:sticky;top:0;min-height:100svh;display:grid;align-content:center;padding:24px max(5vw,20px)}.spread{max-width:1280px;width:100%;margin:auto}.top,nav{display:flex;align-items:center;justify-content:space-between;gap:12px;border-bottom:1px solid #bbc9c7;padding-bottom:12px}.studio{font:28px adobe-jenson-pro,Georgia,serif}.top button{font-size:13px}.body{display:grid;grid-template-columns:0.86fr 1.14fr;align-items:center;min-height:min(65vh,660px)}h1,h2{font-family:adobe-jenson-pro,Georgia,serif;font-weight:400;letter-spacing:-.045em;line-height:1.02;text-wrap:balance}h1{font-size:clamp(40px,4.7vw,78px);margin:0 0 .6em}h2{font-size:clamp(25px,2.2vw,36px);margin:0 0 8px}.copy{max-width:480px}.caption{min-height:9em}.caption p{max-width:35ch;margin:0 0 14px}a{color:#006577;text-underline-offset:4px}svg{display:block;width:100%;max-height:65svh;overflow:visible}nav{border-bottom:none;border-top:1px solid #bbc9c7;padding:0;justify-content:flex-start}button{color:inherit;font:inherit;background:none;cursor:pointer;border:0;padding:10px 0}nav button{border-top:3px solid transparent;min-height:48px;padding-inline:6px;color:#50666a}button[aria-pressed=true]{border-color:#007385;color:#005766;font-weight:650}button:focus-visible,a:focus-visible{outline:2px solid #007385;outline-offset:3px}.compact{display:none}@media(max-width:720px){.stage{padding:14px 20px}.body{display:flex;flex-direction:column;align-items:stretch;min-height:0}.copy{display:contents}h1{font-size:clamp(32px,7.6vw,48px);margin:18px 0 0;max-width:15em}svg{order:1;height:min(40svh,360px)}.caption{order:2;min-height:8em}h2{font-size:26px}.caption p{font-size:15px;margin-bottom:6px}nav{justify-content:space-between;gap:6px}nav button{font-size:14px}.long{display:none}.compact{display:inline}}
@media(max-height:560px) and (min-width:721px){.stage{padding-block:6px}h1{font-size:36px}.caption{min-height:0}svg{max-height:62svh}}

:host{--ink:#173f44;--paper:#fbfaf6;--rule:#bac7bf}:host{background:var(--paper);color:var(--ink)}
.studio{letter-spacing:-.05em}.copy{max-width:490px}.caption p{max-width:38ch}.stage{align-content:center}
#hotspot{cursor:pointer}#hotspot:focus-visible{outline:0}#hotspot:hover .tag,#hotspot:focus-visible .tag{fill:#006c75;stroke:#183f44;stroke-width:3}
dialog{border:0;border-top:4px solid #007385;background:#fbfaf6;color:#183f44;padding:0;width:min(740px,92vw);max-height:90svh;box-shadow:0 28px 90px #14383c35}
dialog::backdrop{background:#16383dbb}dialog header{display:flex;align-items:center;justify-content:space-between;padding:12px 24px;border-bottom:1px solid var(--rule)}dialog header button{font-size:24px;min-width:44px}dialog figure{margin:0;padding:20px 24px;background:white;text-align:center}dialog img{max-height:41svh;max-width:100%;width:auto;object-fit:contain;vertical-align:middle}dialog article{padding:24px}dialog h2{font-size:clamp(28px,4vw,42px)}dialog p{max-width:56ch;margin:12px 0}.top button[aria-pressed=true]{text-decoration:underline}

:host{background:#24434d;color:#dbefee}.top,nav{border-color:#ffffff38}h1,h2,.studio{color:#fff}
a,nav button{color:#b1d3d7}nav button[aria-pressed=true],.top button[aria-pressed=true]{color:#ffdec3;border-color:#ffbb83}
button:focus-visible,a:focus-visible{outline-color:#ffdec3}
#hotspot:hover .tag,#hotspot:focus-visible .tag{fill:#ffdec3;stroke:#fff;stroke-width:1.5}
dialog{background:#24434d;color:#dbefee;border-color:#a9edef}dialog header{border-color:#ffffff38}

#contact{margin-left:1em}main{height:360svh}.project-name{font-size:.9rem;color:#a9edef;margin:0 0 1rem}.copy h2{font-size:clamp(38px,4.2vw,67px)}.caption p{font-size:clamp(16px,1.4vw,20px);max-width:37ch}.caption{min-height:8.5em}
@media(max-width:720px){.project-name{margin:12px 0 0}.copy h2{font-size:clamp(30px,7vw,44px);margin:6px 0}.caption{min-height:8em}}
svg{overflow:hidden}main{height:455svh}
.intro{background:#f8f7f2;color:#24434d;padding:30px max(5vw,20px) 0}.intro-inner{max-width:1280px;margin:auto}.intro header{display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #24434d44;padding-bottom:14px}.intro .studio,.intro h1,.intro h2,.intro a{color:#24434d}.intro a{font-size:15px;text-underline-offset:5px}.opening{display:grid;grid-template-columns:1.2fr 1fr;gap:8%;align-items:center;padding:clamp(56px,8vw,130px) 0}.opening h1{font-size:clamp(55px,7.3vw,110px);max-width:11ch;line-height:.95;margin:0}.opening figure{margin:0;border-left:2px solid #dd8257;padding-left:clamp(20px,2.5vw,40px)}blockquote{font:clamp(22px,2.2vw,34px)/1.19 adobe-jenson-pro,Georgia,serif;margin:0 0 18px;text-wrap:pretty}.opening figcaption{font-size:14px;line-height:1.4}.highlights{display:grid;grid-template-columns:repeat(3,1fr);gap:4%;border-top:1px solid #24434d44;padding:28px 0 38px}.highlights h2{font-size:clamp(27px,2.5vw,38px);margin:0 0 8px}.highlights p{margin:0;max-width:37ch}.copy h2{line-height:1.02;margin-bottom:.6em}.proof{margin:14px 0 0;border-left:2px solid #ffbb83;padding-left:12px;font-size:14px;max-width:45ch}.proof a{color:#dbefee}.proof[hidden]{display:none}
@media(max-width:720px){.intro{padding-top:15px}.opening{grid-template-columns:1fr;gap:27px;padding:38px 0}.opening h1{font-size:clamp(50px,12vw,74px);max-width:13ch}.opening figure{padding-left:15px}.highlights{grid-template-columns:1fr;gap:21px;padding:24px 0 32px}.highlights h2{margin:0 0 4px}.copy h2{margin-bottom:0}.proof{margin-top:7px;font-size:13px}}

#result{border-top:1px solid #77929880;margin:17px 0 0;padding-top:8px;max-width:38ch}
#result span{display:block;font-size:12px;letter-spacing:.05em;color:#b1d3d7}
#result strong{font:clamp(30px,3vw,47px)/1.08 adobe-jenson-pro,Georgia,serif;color:#ffdec3;display:block;margin:4px 0}
#result small{font-size:14px;line-height:1.3;display:block}
@media(max-width:720px){#result{margin:9px 0;padding-top:5px}#result strong{font-size:29px;margin:2px 0}.caption:has(#result:not([hidden])) p{margin-bottom:5px}}
@media(max-height:740px) and (max-width:720px){.body svg{height:29svh}}

[hidden]{display:none!important}.body{grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr)}#hero h1{font-size:clamp(46px,5.6vw,89px);line-height:.98;margin:0 0 26px;max-width:13ch}
#hero figure{margin:0;max-width:43ch;padding-left:17px;border-left:2px solid #ffbb83}#hero blockquote{font-size:clamp(17px,1.45vw,23px)}#hero figcaption{font-size:12px}#visual{min-width:0;position:relative}#visual svg{max-height:54svh}#excerpt-slot{min-height:4em;text-align:center;display:grid;place-items:center}#excerpt{font-size:14px;color:#ffdec3;max-width:44ch;line-height:1.4}
.highlights{border-color:#ffffff38;padding:16px 0 0}.highlights h2{font-size:clamp(20px,2vw,28px)}.highlights p{font-size:14px}
@media(max-width:720px){#hero{display:contents}#hero h1{order:0;font-size:clamp(38px,9vw,55px);margin:14px 0 0;max-width:16ch}#visual{order:1}#hero figure{order:2}#hero blockquote{font-size:16px;margin-bottom:5px}#hero figcaption br{display:none}#hero figcaption strong{margin-right:.4em}#visual svg{height:clamp(160px,32svh,300px)}#excerpt-slot{min-height:2.8em}#excerpt{font-size:13px}.highlights{grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;padding-top:8px}.highlights h2{font-size:18px}.highlights p{font-size:12px}.stage{padding-block:8px}}
@media(max-width:720px) and (max-height:800px){.highlights p{display:none}#hero blockquote{font-size:15px}}

.editorial{display:grid;align-items:center}.editorial>#hero,.editorial>.copy{grid-area:1/1;display:block;min-width:0}
.body{min-height:clamp(490px,69svh,760px);gap:2%}.stage{min-height:100svh}
#hero h1{font-size:clamp(40px,4.9vw,76px);max-width:15ch;margin:0 0 .35em}
#point{min-height:8em;margin:0 0 14px}#point h2{font-size:clamp(24px,2.2vw,34px);color:#ffdec3}#point p{margin:.4em 0 0;max-width:38ch}
#hero blockquote{font-size:clamp(16px,1.3vw,21px)}.controls{display:flex;align-items:center;gap:16px}#pause{font:16px monospace;min-width:44px;min-height:44px}#pause:disabled{visibility:hidden}
@media(max-width:720px){.body{display:grid;grid-template-columns:1fr;min-height:0;gap:4px}.editorial{min-height:0}#hero h1{font-size:clamp(34px,7vw,48px);margin-bottom:10px;max-width:18ch}#point{min-height:5em;margin-bottom:12px}#point h2{font-size:23px}#point p{font-size:14px}#hero blockquote{font-size:14px}#hero figcaption{font-size:11px}#visual svg{height:clamp(135px,31svh,300px)}.controls{gap:6px}.body .copy{order:0}}

@media(max-width:720px) and (max-height:740px){
 .stage{padding:4px 16px}.top{padding:0}.top .studio{font-size:24px}
 #hero figure blockquote{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
 #point{min-height:5em;margin-bottom:6px}#hero h1{font-size:34px}#visual svg{height:27svh}
 #hero figure{margin:0}#excerpt-slot{min-height:2.25em}nav button{min-height:44px}
}

#point h2{width:fit-content;position:relative;padding-bottom:.14em}
#point h2::after{content:"";position:absolute;left:0;bottom:0;width:100%;height:1px;background:#ffbb83;transform:scaleX(var(--ink,1));transform-origin:left}

#point h2{display:none}#point{min-height:4em}#visual{isolation:isolate}#visual:focus-visible{outline:1px solid #a9edef}
#excerpt-slot{position:absolute;z-index:3;right:2%;bottom:1%;display:block;text-align:left;background:#18353d;color:#dbefee;border-left:2px solid #ffbb83;padding:14px 32px 14px 16px;max-width:min(370px,94%);box-shadow:0 6px 20px #142f3655}#excerpt-slot blockquote{font-size:20px;margin:0 0 6px}#credit{font-size:12px;margin:0 0 5px}#dismiss{position:absolute;right:3px;top:0;width:28px;font-size:20px}
#explore{border-bottom:1px solid #a9edef;color:#dbefee}#dna-labels a{cursor:pointer;text-decoration:none}#dna-labels a:hover h2,#dna-labels a:focus-visible h2{text-decoration:underline;text-underline-offset:.12em}
@media(max-width:720px){#visual svg{height:clamp(220px,42svh,400px)}#excerpt-slot blockquote{font-size:16px}}

#excerpt-slot{display:flex;flex-direction:column;align-items:flex-start;justify-content:start;width:min(370px,96%);max-width:none;right:0;bottom:0;padding:20px 22px;border:1px solid #527078;border-top:2px solid #ffbb83;box-shadow:0 10px 24px #132e3440;text-align:left}
#excerpt-slot #work-name{font:600 12px/1.4 open-sans,sans-serif;color:#a9edef;margin:0 32px 8px 0}
#contribution{font:normal clamp(22px,2.2vw,30px)/1.08 adobe-jenson-pro,Georgia,serif;letter-spacing:-.025em;color:white;margin:0 0 10px}
#work-note{font:15px/1.45 open-sans,sans-serif;margin:0 0 12px;color:#dbefee}
#excerpt-slot #credit{margin:-4px 0 14px;text-align:left;line-height:1.4}
#excerpt-slot #excerpt{display:inline-block;text-align:left;text-underline-offset:4px;font-size:14px}
#excerpt-slot #dismiss{right:5px;top:4px;width:40px;height:40px;padding:0;text-align:center;color:#b1d3d7}
.coding-case{padding:clamp(42px,7vw,104px) max(5vw,20px);background:#f8f7f2;color:#24434d}.coding-case>div{max-width:1280px;margin:auto}.coding-case h2{color:#24434d;font-size:clamp(32px,4vw,58px)}.coding-case p{max-width:58ch}.coding-case a{color:#006577}
@media(max-width:720px){#excerpt-slot{padding:15px 17px}#work-note{font-size:14px}}
#excerpt-slot #work-note{margin:0 16px 10px 0;font:normal clamp(18px,1.7vw,24px)/1.22 adobe-jenson-pro,Georgia,serif}#excerpt-slot #credit{margin:0 0 12px}
#hero .hero-subheading{color:#dbefee;font:clamp(18px,1.65vw,27px)/1.3 open-sans,sans-serif;margin:0 0 30px}
#hero .endorsement{margin:0;border-left:1px solid #ffbb83;padding-left:17px;max-width:40ch}
#hero .endorsement blockquote{display:block;overflow:visible;font:clamp(18px,1.6vw,24px)/1.2 adobe-jenson-pro,Georgia,serif;margin:0 0 10px}
.strand-copy h2{font:500 34px/1.08 adobe-jenson-pro,Georgia,serif;letter-spacing:-.035em;margin:0 0 5px;color:#dbefee}
.strand-copy p{font:18px/1.26 open-sans,sans-serif;margin:0;color:#dbefee}.strand-copy.current h2{color:#ffdec3}
#visual:has(#dna-labels:not([style*="hidden"])) svg{max-height:68svh}
@media(max-width:720px){#hero .hero-subheading{font-size:17px;margin:5px 0 12px}#hero .endorsement blockquote{font-size:16px;margin-bottom:4px}#hero .endorsement figcaption{font-size:11px}#visual:has(#dna-labels:not([style*="hidden"])) svg{height:auto;max-height:none}.strand-copy h2{font-size:29px}.strand-copy p{font-size:18px;line-height:1.24}}

:host{display:block;position:relative}
.stage{top:var(--spacing-header-height,50px);min-height:calc(100svh - var(--spacing-header-height,50px))}
.top{justify-content:flex-end;border:0;padding:0}

.editorial{position:relative}
.editorial>#excerpt-slot{grid-area:1/1;position:relative;inset:auto;align-self:center;width:min(100%,44ch);padding:10px 40px 10px 16px;background:transparent;border:0;border-left:2px solid #ffbb83;box-shadow:none;opacity:0;visibility:hidden;transform:translateY(5px);transition:opacity 180ms ease,transform 180ms ease,visibility 0s 180ms}
.editorial[data-reading]>#excerpt-slot{opacity:1;visibility:visible;transform:none;transition-delay:0s}
.editorial>#hero,.editorial>.copy{transition:filter 160ms ease,visibility 0s}
.editorial[data-reading]>#hero,.editorial[data-reading]>.copy{filter:opacity(0);visibility:hidden;transition:filter 140ms ease,visibility 0s 140ms}
:host([data-story-low]) .editorial>#hero,:host([data-story-low]) .editorial>.copy,:host([data-story-low]) .editorial>#excerpt-slot{transition:none;transform:none}
@media(pointer:coarse){
 main{--pin-height:calc(100svh - var(--spacing-header-height,50px));height:calc(var(--pin-height) + (455svh - var(--pin-height)) / var(--story-speed,1))}
}
</style><main id="work"><section class="stage" aria-label="Three GoInvo projects"><div class="spread">
<header class="top"><span class="controls"><button id="pause" aria-label="Pause opening sequence">Ⅱ</button></span></header>
<div class="body"><div class="editorial"><div id="hero"><h1>Design is the backbone of better care.</h1><p class="hero-subheading">We help you choose the right product, then design and build it together.</p><figure class="endorsement"><blockquote>“The GoInvo studio is one of the most talented groups of designers I have ever met in the healthcare space.”</blockquote><figcaption><strong>Eric Topol, MD</strong><br>Scripps Research Translational Institute</figcaption></figure></div><div class="copy" hidden><p class="project-name" id="project"></p><h2 id="title">Know what your product will ask a patient, and why.</h2><div class="caption"><p id="description"></p><a id="contact" hidden href="#contact">Discuss your product →</a><div id="result" hidden><span></span><strong></strong><small></small></div><aside id="proof" class="proof" hidden><span id="reach"></span><a id="proof-source"></a></aside></div></div>
<div id="excerpt-slot" inert aria-hidden="true"><button id="dismiss" aria-label="Close excerpt">×</button><blockquote id="work-note"></blockquote><p id="credit"></p><a id="excerpt"></a></div></div><div id="visual" tabindex="0" aria-label="Diagram. Show quote and project link" aria-controls="excerpt-slot"><svg viewBox="0 0 600 440" role="group" aria-label="Digital health component layers"><g id="art"></g></svg></div></div>
<button id="explore">Explore the work ↓</button><nav aria-label="Choose a project"><button><span class="long">Digital Health Components</span><span class="compact">Components</span></button><button aria-label="Determinants of Health"><span class="long">Determinants of Health</span><span class="compact">Determinants</span></button><button>hGraph</button></nav></div></section></main>
<section class="coding-case" aria-labelledby="coding-title"><div><p>Client work · 3M / CodeRyte</p><h2 id="coding-title">Hospital coding at Memorial Hermann</h2><p>We designed a coding workspace with built-in automation for CodeRyte. Memorial Hermann Hospital saw a <strong>200% increase in coding efficiency and productivity.</strong></p><a href="https://www.goinvo.com/work/3m-coderyte/">Read the CodeRyte case study ↗</a></div></section>`;

// The SVG stage uses the homepage scroll position and its accessibility settings.
export function mountHealthStory(host,low){
const root=host.shadowRoot??host.attachShadow({mode:'open'});
root.innerHTML=template;
const controller=new AbortController(),signal=controller.signal;
let clockFrame=0,inView=true;
const observer=new IntersectionObserver(([entry])=>{
 inView=entry.isIntersecting;
 cancelAnimationFrame(clockFrame);
 if(inView){lastTime=performance.now();render();clockFrame=requestAnimationFrame(tick)}
});
observer.observe(host);
const projects=[
 ['Digital Health Components','See the component map','https://goinvo.github.io/DigitalHealthServiceComponents/'],
 ['Determinants of Health','See the full map','https://www.goinvo.com/vision/determinants-of-health/'],
 ['hGraph','Read the hGraph case study','https://www.goinvo.com/work/hgraph/']
];
const narrativeHeadings=[
 'Know what your product will ask a patient, and why.',
 'Make a short visit count.',
 'See what needs attention before the visit.'
];
const story=[
 [0,narrativeHeadings[0],'A different answer can send a patient down a different path.'],
 [.42,narrativeHeadings[0],'We put the prompt and its rule on one map. Clinicians can challenge the logic before engineers ship it.'],
 [.96,narrativeHeadings[1],'A patient mentions poor sleep. What might a routine check-in miss?'],
 [1.17,narrativeHeadings[1],'Our map brings daily life into the conversation. The team can ask what keeps this patient awake.'],
 [1.54,narrativeHeadings[2],'A list of readings leaves the clinician to work out which one matters.'],
 [1.78,narrativeHeadings[2],'hGraph shows each measure against its own range. Weight stands out for review while the rest of the record stays in sight.']
];
const NS='http://www.w3.org/2000/svg', art=root.querySelector('#art');
function element(tag,attrs,parent=art){const el=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);parent.append(el);return el}
const mix=(a,b,t)=>a+(b-a)*t, clamp=x=>Math.min(1,Math.max(0,x)), ease=x=>(x=clamp(x),x*x*(3-2*x));
const tau=2*Math.PI, tones=['#9bbbc0','#86afb5','#72c3c9','#a9edef','#ffbb83'];
// Sector angles follow the version of the GoInvo poster in the one-pager.
const wheel=element('g',{});
const factors=[
 ['Individual behavior',36,'#ffbb83'],['Social circumstances',24,'#a9edef'],
 ['Genetics and biology',22,'#80c8cc'],['Medical care',11,'#9bbbc0'],
 ['Physical environment',7,'#b1d3d7']
];
function polar(radius,angle){return [300+radius*Math.cos(angle),220+radius*Math.sin(angle)]}
const behaviorRoutes=[];
let startAngle=-Math.PI/2;
for(const [name,share,color] of factors){
 const end=startAngle+tau*share/100, mid=(startAngle+end)/2;
 const group=element('g',{},wheel);
 element('path',{d:'M300 220 L'+polar(162,startAngle)+' A162 162 0 0 1 '+polar(162,end)+' Z',fill:color,'fill-opacity':name==='Individual behavior'?.28:.16,stroke:'#a5dddd','stroke-width':.85},group);
 const branches=name==='Individual behavior'?5:0;
 for(let j=0;j<branches;j++){
  const tip=startAngle+(end-startAngle)*(j+.5)/branches;
  const fork=polar(72,mid),control=polar(110,tip);
  const routeShape=element('path',{d:'M'+polar(14,mid)+' Q'+polar(44,mid+.06)+' '+fork+' Q'+control+' '+polar(148,tip),fill:'none',stroke:'#ffbb83','stroke-width':1.65},group);
  behaviorRoutes.push({routeShape,end:polar(148,tip)});
 }
 startAngle=end;
}
element('circle',{cx:300,cy:220,r:17,fill:'#d2edee'},wheel);
element('circle',{cx:300,cy:213,r:3,fill:'#24434d'},wheel);
element('path',{d:'M295 223v-4q5-5 10 0v4 M298 219v11 M302 219v11',stroke:'#24434d','stroke-width':2.5,'stroke-linecap':'round',fill:'none'},wheel);

const rings=[162,136,108,80,50], band=[144,120,118,117,116];
const grids=[];
const bubbles=[];
const chatType={'font-family':'var(--font-sans, Open Sans, sans-serif)','font-weight':400,'font-style':'normal'};
const prompt={x:-86,y:-50,width:188,padding:13,lineHeight:17};
const promptHeight=2*prompt.padding+11+5+2*prompt.lineHeight;
const replyHeight=28,replyGap=7;
const replyY=prompt.y+promptHeight+9;
const replyWidths=[44,40,62];
let replyX=prompt.x+prompt.width-replyWidths.reduce((sum,w)=>sum+w,0)-2*replyGap;
const replies=['Yes','No','Unsure'].map((label,i)=>{
 const width=replyWidths[i],x=replyX;
 replyX+=width+replyGap;
 return {label,x,width,cx:x+width/2,cy:replyY+replyHeight/2};
});
const answer=replies[1];
const motifs=[];
const layers=tones.map((color,index)=>{
 const plane=element('path',{stroke:color,'stroke-width':1.35});
 grids.push(element('path',{fill:'none',stroke:color,'stroke-width':.7}));
 // Place each drawing on its own plane, in the same back-to-front order as the stack.
 const motif=element('g',{stroke:color,'stroke-width':2,fill:'none','stroke-linejoin':'round'});
 motifs.push(motif);
 const line=d=>element('path',{d},motif);
 const tile=(x,y,w,h,fill)=>element('rect',{x,y,width:w,height:h,fill},motif);
 if(index===0 || index===2){
  // Data completeness uses missing cells; care scenarios are organized in rows.
  for(let row=0;row<4;row++)for(let col=0;col<8;col++){
   const marked=index===0?(row*3+col)%5!==1:col>row&&col<row+4;
   tile(col*14-56,row*14-28,12,12,marked?color:'#24434d');
  }
 }else if(index===1){
  let a=0;
  for(const [,share,ink] of factors){
   const next=a+share*tau/100;
   element('path',{d:'M0 0 L'+[38*Math.cos(a),38*Math.sin(a)]+' A38 38 0 0 1 '+[38*Math.cos(next),38*Math.sin(next)]+' Z',fill:ink,stroke:'#24434d'},motif);
   a=next;
  }
 }else if(index===3){
  const points=[[-64,0],[-30,-27],[-25,23],[8,-4],[44,-26],[59,19]];
  line('M-64 0L-30 -27 8 -4 44 -26 M-64 0L-25 23 8 -4 59 19');
  points.forEach(([cx,cy])=>element('circle',{cx,cy,r:5,fill:color},motif));
 }else{
  for(const [x,y,w,h] of [[-66,-36,88,52],[-8,-8,74,46]]){
   const group=element('a',{href:'https://github.com/goinvo/DigitalHealthServiceComponents/wiki/Terminology','aria-label':bubbles.length?'Patient reply. Read the project documentation.':'Eva chat. Read the project documentation.'},motif);
   const box=element('path',{fill:'#33555c','vector-effect':'non-scaling-stroke','stroke-width':1.15},group);
   const preview=element('path',{d:'M'+(x+9)+' '+(y+13)+'h40m-40 10h26'},group);
   const words=element('g',{stroke:'none',fill:'#dbefee',...chatType},group);
   bubbles.push({group,box,preview,words,x,y,w,h});
  }
  function say(bubble,x,y,text,size,color,anchor='start'){
   element('text',{x,y,fill:color,'font-size':size,'text-anchor':anchor,'dominant-baseline':'central'},bubble.words).textContent=text;
  }
  const left=prompt.x+prompt.padding,top=prompt.y+prompt.padding;
  say(bubbles[0],left,top+5.5,'Eva',10,'#a9edef');
  say(bubbles[0],left,top+16+prompt.lineHeight/2,'Is it similar to the one',14,'#fff');
  say(bubbles[0],left,top+16+1.5*prompt.lineHeight,'you had a week ago?',14,'#fff');
  say(bubbles[1],answer.cx,answer.cy,answer.label,14,'currentColor','middle');

 }
 return plane;
});
// A continuous outline lets the tile corners soften and the tail grow out of the edge.
function bubbleOutline(x,y,w,h,r,tail,right){
 const b=y+h, end=x+w;
 const base=right?end-r-6:x+r+6;
 const notch=tail>0?'H'+(base+4*tail)+'l'+((right?3:-10)*tail)+' '+(6*tail)+'L'+(base-4*tail)+' '+b:'';
 const arc='a'+r+' '+r+' 0 0 1 ';
 return 'M'+(x+r)+' '+y+'H'+(end-r)+arc+r+' '+r+'V'+(b-r)+arc+(-r)+' '+r+notch+
  'H'+(x+r)+arc+(-r)+' '+(-r)+'V'+(y+r)+arc+r+' '+(-r)+'Z';
}
const choices=element('g',{'aria-hidden':'true',...chatType},motifs[4]);
for(const reply of [replies[0],replies[2]]){
 element('rect',{x:reply.x,y:replyY,width:reply.width,height:replyHeight,rx:replyHeight/2,fill:'#24434d',stroke:'#b1d3d7','stroke-width':1,'vector-effect':'non-scaling-stroke'},choices);
 element('text',{x:reply.cx,y:reply.cy,fill:'#dbefee',stroke:'none','font-size':14,'text-anchor':'middle','dominant-baseline':'central'},choices).textContent=reply.label;
}
const avatars=bubbles.map(({group},i)=>{
 const g=element('g',{transform:i?'translate('+(answer.x+answer.width+15)+' '+answer.cy+')':'translate('+(prompt.x-15)+' '+(prompt.y+promptHeight-9)+')',fill:'#24434d',stroke:i?'#ffdec3':'#a9edef','stroke-linecap':'round'},group);
 element('circle',{r:10},g);
 if(i){element('circle',{cy:-2,r:2.4},g);element('path',{d:'M-5 5q1-6 5-5q4 0 5 5',fill:'none'},g)}
 else{element('rect',{x:-5,y:-3,width:10,height:7,rx:2},g);element('path',{d:'M0 -6v3m-2 3v.5m4-.5v.5'},g)}
 for(const child of g.children){child.setAttribute('vector-effect','non-scaling-stroke');child.setAttribute('stroke-width','1.15')}
 return g;
});
const gesture=element('g',{'aria-hidden':'true','pointer-events':'none'},motifs[4]);
const tapRing=element('circle',{cx:answer.cx,cy:answer.cy,fill:'none',stroke:'#fff','stroke-width':1.2,'vector-effect':'non-scaling-stroke'},gesture);
const cursor=element('path',{d:'M0 0l3 15 3.4-5 5.6-1.6Z',fill:'#fff',stroke:'#18353d','stroke-width':1,'vector-effect':'non-scaling-stroke'},gesture);
function point(layer,a,r,t,u){
 const cosine=Math.cos(a),sine=Math.sin(a),square=154*r/Math.max(Math.abs(cosine),Math.abs(sine));
 const distance=mix(square,r*mix(rings[layer],band[layer],u),t);
 const angle=a+mix(Math.PI/4,0,t);
 return [300+Math.cos(angle)*distance,220+mix(114-layer*57,0,t)+Math.sin(angle)*distance*mix(.46,1,t)]
}
function path(points,close=false){return points.map(([x,y],i)=>(i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)).join(' ')+(close?'Z':'')}
const radii=[1.10,.84,.67,.96,.94,.75,1.03,.90,.82,.97,.85,.88];
const polygon=element('path',{fill:'#a9edef','fill-opacity':.12,stroke:'#a5dddd','stroke-width':2});
const nodes=radii.map(()=>element('circle',{stroke:'#24434d','stroke-width':1}));
// Keep the choices in context while the selected branch or reading gains emphasis.
const detailLabels=element('g',{'pointer-events':'none','font-family':'open-sans, sans-serif','font-size':15,fill:'#dbefee'});
function diagramLabel(text){
 const label=element('text',{'paint-order':'stroke',stroke:'#24434d','stroke-width':4,'stroke-linejoin':'round'},detailLabels);
 label.textContent=text;
 return label;
}
const topics=['Activity','Sleep','Mood'].map((text,i)=>({label:diagramLabel(text),branch:behaviorRoutes[[0,2,4][i]]}));
const sleepBranch=topics[1].branch;
const sleepTrace=element('path',{d:sleepBranch.routeShape.getAttribute('d'),pathLength:1,fill:'none',stroke:'#ffbb83','stroke-width':3,'stroke-linecap':'round'},detailLabels);
const readings=['Weight','Exercise'].map((text,i)=>({label:diagramLabel(text),index:[0,1][i]}));
const weightHalo=element('circle',{fill:'none',stroke:'#ffbb83','stroke-width':1.5},detailLabels);
const focuses=[[300,106],[300,220],sleepBranch.end,[315,172]];
const sources=[
 ['tailored health education, prompts, and decision support','Digital Health Service Components · project terminology','Eva terminology','https://github.com/goinvo/DigitalHealthServiceComponents/wiki/Terminology'],
 ['We need to see the major components of a digital health service from data to data use to decision-making.','Digital Health Service Components · project overview','Digital Health Components overview','https://github.com/goinvo/DigitalHealthServiceComponents'],
 ['Smoking habits, sleep and exercise patterns, sexual activity, and mood levels are all examples of individual behavior','Determinants of Health · Individual Behavior','Determinants of Health map',projects[1][2]],
 ['swiftly spot problem areas while retaining context of rest of the patient’s health','hGraph · case study','hGraph case study',projects[2][2]]
];
const excerpt=root.querySelector('#excerpt');
const visual=root.querySelector('#visual'),panel=root.querySelector('#excerpt-slot');
let excerptIndex=0, dismissed=false;
const editorial=panel.parentElement;
let closeTimer;
function showPanel(){
 clearTimeout(closeTimer);
 if(dismissed)return;
 editorial.setAttribute('data-reading','');
 panel.inert=false;
 panel.setAttribute('aria-hidden','false');
}
function hidePanel(){
 clearTimeout(closeTimer);
 editorial.removeAttribute('data-reading');
 panel.inert=true;
 panel.setAttribute('aria-hidden','true');
}
function scheduleClose(){
 clearTimeout(closeTimer);
 closeTimer=setTimeout(()=>{
  if(!visual.matches(':hover,:focus-within')&&!panel.matches(':hover,:focus-within'))hidePanel();
 },450);
}
panel.onpointerenter=()=>clearTimeout(closeTimer);
panel.onpointerleave=scheduleClose;
panel.onfocusout=scheduleClose;
panel.onkeydown=e=>{if(e.key==='Escape'){dismissPanel();visual.focus({preventScroll:true})}};
function dismissPanel(){hidePanel();dismissed=true}
const answerStart={x:300+answer.cx,y:106+answer.cy};
const route=element('path',{d:'M'+answerStart.x+' '+answerStart.y+' C388 165 349 200 300 220',pathLength:1,fill:'none',stroke:'#ffbb83','stroke-width':2.4,'stroke-linecap':'round'});

const ruleCard=element('a',{...chatType,href:'https://github.com/goinvo/DigitalHealthServiceComponents','aria-label':'Read about the intervention engine'});
element('rect',{x:146,y:234,width:196,height:57,rx:2,fill:'#18353d',stroke:'#ffbb83'},ruleCard);
element('path',{d:'M300 220v14',stroke:'#ffbb83'},ruleCard);
element('text',{x:155,y:250,fill:'#ffdec3','font-size':10},ruleCard).textContent='If the reply is “No”';
element('text',{x:155,y:271,fill:'white','font-size':14},ruleCard).textContent='How painful, from 1 to 10?';
const routeLength=route.getTotalLength();
function reveal(value,start,inEnd,outStart,end){
 return ease((value-start)/(inEnd-start))*(1-ease((value-outStart)/(end-outStart)));
}
const spot=element('a',{id:'hotspot',tabindex:'0'});
const hit=element('circle',{r:26,fill:'transparent'},spot);
const leader=element('path',{stroke:'#a9edef','stroke-width':1.2,fill:'none'},spot);
const halo=element('circle',{r:5,fill:'#ffdec3',stroke:'#24434d','stroke-width':1},spot);
const pill=element('g',{},spot);
const tagWidth=224;
element('rect',{x:-4,y:-28,width:tagWidth+8,height:62,fill:'transparent'},pill);
element('rect',{class:'tag',x:0,y:-16,width:tagWidth,height:27,fill:'#a9edef'},pill);
const featureLabel=element('text',{x:7,y:3,fill:'#18353d',...chatType,'font-size':12},pill);
element('path',{d:'M'+(tagWidth-20)+' 3l9 -9m-7 0h7v7',stroke:'#18353d','stroke-width':1.8},pill);
function goTo(value){scrollTo({top:sectionOffset()+(.24+value)*extent()/2.24,behavior:reduced?'instant':'smooth'})}
const nav=[...root.querySelectorAll('nav button')],media=matchMedia('(prefers-reduced-motion: reduce)');
let reduced=media.matches,active=-1,frame;
const openings=[
 ['Make the right thing','Find where your science can change care.'],
 ['Proteins to pixels','Bring the science into the tools people use.'],
 ['Make it real, faster','Test a working idea before funding a build.']
];
const openingLinks=[
 ['Explore product strategy and research','/services/'],
 ['See the WuXi NextCODE case study','/work/wuxi-nextcode-familycode/'],
 ['See the Ipsos Facto case study','/work/ipsos-facto/']
];
function setOpeningExcerpt(chapter){
 const [label,path]=openingLinks[chapter];
 root.querySelector('#work-note').textContent=openings[chapter][0];
 root.querySelector('#credit').textContent='';
 excerpt.textContent=label+' ↗';excerpt.href='https://www.goinvo.com'+path;
}
let loopTime=0, lastTime=performance.now(), paused=false;
const crossbars=element('g',{'pointer-events':'none'});
art.prepend(crossbars);
const rungs=Array.from({length:24},()=>element('path',{fill:'none','stroke-linecap':'round'},crossbars));
const sixth=element('path',{'pointer-events':'none',stroke:'#ffbb83'});
const dnaLabels=element('g',{id:'dna-labels'});
const labelOrder=[0,2,1];
const labels=labelOrder.map((chapter,section)=>{
 const g=element('a',{href:'https://www.goinvo.com'+openingLinks[chapter][1],tabindex:0,'aria-label':openings[chapter][0]+'. '+openingLinks[chapter][0]},dnaLabels);
 const line=element('path',{fill:'none',stroke:'#a9edef','stroke-width':1},g);
 const dot=element('circle',{r:3,fill:'#ffdec3'},g);
 const flag=element('foreignObject',{},g);
 const copy=document.createElementNS('http://www.w3.org/1999/xhtml','div');
 copy.className='strand-copy';
 const heading=document.createElement('h2'), sub=document.createElement('p');
 heading.textContent=openings[chapter][0];sub.textContent=openings[chapter][1];
 copy.append(heading,sub);flag.append(copy);
 function previewLink(){setOpeningExcerpt(chapter);dismissed=false;showPanel()}
 g.onpointerenter=previewLink;g.onfocus=previewLink;
 return {line,dot,flag,copy,chapter};
});
function helix(section,strand,q,angle){
 const along=(section+(q*.96+.02))/3;
 const theta=along*tau*1.42+angle+strand*Math.PI;
 const narrow=matchMedia('(max-width:720px)').matches;
 return [(narrow?51:100)+(narrow?22:59)*along+(narrow?34:58)*Math.cos(theta),
  39+(narrow?395:359)*along-14*Math.cos(theta)+10*Math.sin(theta)];
}
// Sample both edges of each ribbon, then use that ordered perimeter for its destination.
function ribbon(index,i,angle){
 const side=i<64?1:-1,q=(side===1?i:127-i)/63;
 const sec=Math.floor(index/2),strand=index%2;
 const [x,y]=helix(sec,strand,q,angle);
 const [x2,y2]=helix(sec,strand,q+.001,angle);
 const len=Math.hypot(x2-x,y2-y);
 const width=3.4+1.4*Math.sin(q*Math.PI);
 return [x-side*(y2-y)/len*width,y+side*(x2-x)/len*width];
}
function tilePoint(i){
 const corners=[[-66,-36],[22,-36],[22,16],[-66,16]];
 const j=Math.floor(i/32),a=corners[j],b=corners[(j+1)%4];
 const x=mix(a[0],b[0],i%32/32),y=mix(a[1],b[1],i%32/32);
 return [300+x-y,106+.48*(x+y)];
}
function morphPoint(index,i,dest,amount,angle){
 if(amount===1)return dest;
 const src=ribbon(index,i,angle);
 return [mix(src[0],dest[0],amount),mix(src[1],dest[1],amount)];
}

// Drive type from the same progress values as the geometry, including on reverse scroll.
function revealType(node,amount,direction,mask=false){
 const shown=reduced?1:clamp(amount);
 node.style.opacity=shown;
 node.style.transform='translateY('+((1-shown)*direction*14)+'px)';
 if(mask)node.style.clipPath='inset(0 0 '+((1-shown)*100)+'% 0)';
}
function draw(progress){
 const value=Math.max(0,progress);
 const narrow=matchMedia("(max-width:720px)").matches;
 const blend=reduced?Number(progress>=0):ease((progress+.24)/.24);
 const slot=Math.floor(loopTime/6500)%3, phase=(loopTime%6500)/6500;
 const morph=reduced?0:ease((phase-.70)/.30), next=(slot+1)%3;
 const chapter=labelOrder[morph>.5?next:slot];
 const stage=blend<.5?chapter:value<.96?0:value<1.54?1:2;
 const hero=root.querySelector('#hero'),copy=root.querySelector('.copy');
 hero.hidden=blend===1;copy.hidden=blend===0;
 hero.style.opacity=1-ease(blend/.62);copy.style.opacity=ease((blend-.35)/.65);
 hero.inert=blend>.5;copy.inert=blend<.5;
 hero.querySelector('h1').style.transform='translateY('+(-16*blend*(reduced?0:1))+'px)';
 root.querySelector('#pause').disabled=progress>-.235||reduced;
 const beat=story.filter(([start])=>value>=start).at(-1);
 root.querySelector('#project').textContent=projects[stage][0];
 art.ownerSVGElement.setAttribute('aria-label',blend<.5?'Three ways GoInvo helps product teams':projects[stage][0]+' diagram');
 if(root.querySelector('#title').textContent!==beat[1])root.querySelector('#title').textContent=beat[1];
 const description=root.querySelector('#description');
 if(description.textContent!==beat[2])description.textContent=beat[2];
 const beatIndex=story.indexOf(beat);
 const nextBeat=story[beatIndex+1]?.[0]??Infinity;
 const entry=beatIndex===0?1:(value-beat[0])/.035;
 const exit=(nextBeat-value)/.03;
 const headingStarts=beatIndex>0&&story[beatIndex-1][1]!==beat[1];
 const headingEnds=story[beatIndex+1]&&story[beatIndex+1][1]!==beat[1];
 const titleReveal=Math.min(headingStarts?ease(entry):1,headingEnds?ease(exit):1);
 const bodyReveal=Math.min(ease((entry-.13)/.87),ease((exit-.10)/.90));
 revealType(root.querySelector('#title'),titleReveal,entry<exit?1:-1,true);
 revealType(description,bodyReveal,entry<exit?1:-1);
 const question=value>=.41&&stage===0;
 const trace=Number(question);
 root.querySelector('#contact').hidden=value<1.78;
 const evidence=value>=1.78
  ? ['Adopted by Walgreens, Crossover Health, NextGen, and Citizen Health.','https://www.goinvo.com/work/hgraph/']
  : value>=1.17&&stage===1
   ? ['Royal Dutch Medical Association citation (Dutch PDF, p. 1, note 1)','/sources/knmg-health-policy.pdf#page=1:~:text=Determinantsofhealth.org']
   : null;
 const figures=[
  ['1B prescriptions','Through software designed by GoInvo.'],
  ['160M patients','Across clinical analytics, care planning, and risk adjustment systems we designed.','Our work has been used by'],
  ['92% repeat clients','The share of GoInvo clients who return for more work.']
 ];
 const figure=value<.13?figures[0]:value>=1.54&&value<1.78?figures[1]:value>=1.92?figures[2]:null;
 const result=root.querySelector('#result');
 result.hidden=!figure;
 if(figure){result.querySelector('span').textContent=figure[2]??'Across the studio';result.querySelector('strong').textContent=figure[0];result.querySelector('small').textContent=figure[1]}
 const proof=root.querySelector('#proof');
 proof.hidden=!evidence;
 if(evidence){root.querySelector('#reach').textContent=stage===1?'GoInvo has tracked 2,174 citations. ':'';const link=root.querySelector('#proof-source');link.textContent=evidence[0];link.href=evidence[1]}

 const scene=reduced?[0,(value<.30?.24:.35),.51,.71,1.07,1.28,1.69,1.91][story.indexOf(beat)]:value;
 const t=ease((scene-.80)/.28);
 const u=ease((scene-1.41)/.28);
 const exposures=[
  reveal(scene,.08,.18,.32,.44),reveal(scene,.57,.66,.76,.88),
  reveal(scene,1.12,1.23,1.36,1.49),ease((scene-1.73)/.12)
 ];
 const exposure=Math.max(...exposures);
 const index=exposures.indexOf(exposure),focus=focuses[index];
 const zoom=1+exposure*[1.05,.58,.45,.35][index];
 const targetX=mix(300,focus[0],exposure),targetY=mix(220,focus[1],exposure);
 art.setAttribute('transform','translate(300 220) scale('+zoom+') translate('+(-targetX)+' '+(-targetY)+')');
 // The two preview tiles become the speech bubbles. The second tile then follows
 // the curve in diagram coordinates, carrying its own text to the engine node.
 const open=ease((scene-.075)/.102)*(1-ease((scene-.74)/.075));
 const travel=ease((scene-.40)/.19);
 const trail=reveal(scene,.395,.44,.72,.80);
 route.setAttribute('stroke-dasharray',travel+' 1');
 route.setAttribute('opacity',trail);
 const location=route.getPointAtLength(routeLength*travel);

 const ruleOpacity=reveal(scene,.56,.61,.76,.82);
 ruleCard.setAttribute('opacity',ruleOpacity);ruleCard.style.visibility=ruleOpacity?'visible':'hidden';
 const optionsIn=ease((scene-.17)/.045)*open;
 const selected=ease((scene-.275)/.040);
 const optionsOut=ease((scene-.33)/.055);
 choices.setAttribute('opacity',optionsIn*(1-optionsOut));
 gesture.setAttribute('opacity',reduced?0:reveal(scene,.23,.25,.303,.329));
 const approach=ease((scene-.23)/.048);
 cursor.setAttribute('transform','translate('+mix(answer.cx+24,answer.cx,approach)+' '+mix(answer.cy+28,answer.cy,approach)+')');
 tapRing.setAttribute('r',4+10*selected);tapRing.setAttribute('opacity',selected*(1-selected)*4);
 bubbles.forEach(({group,box,preview,words,x,y,w,h},i)=>{
  const target=i===0?[prompt.x,prompt.y,prompt.width,promptHeight]:[answer.x,replyY,answer.width,replyHeight];
  const bounds=[x,y,w,h].map((v,j)=>mix(v,target[j],open));
  box.setAttribute('d',bubbleOutline(...bounds,mix(1,i?replyHeight/2-3*selected:13,open),open*(i?selected:1),i===1));
  const isReply=i===1&&selected>.5;
  box.setAttribute('fill',isReply?'#ffdec3':'#24434d');
  box.setAttribute('stroke',i===0?'#a9edef':isReply?'#ffdec3':'#b1d3d7');
  words.style.color=isReply?'#18353d':'#dbefee';
  preview.setAttribute('opacity',1-open);
  const visible=i===0?ease((open-.7)/.3):optionsIn;
  words.setAttribute('opacity',visible);
  avatars[i].setAttribute('opacity',visible*(i?optionsOut:1));
  const dx=i===1?location.x-answerStart.x:0,dy=i===1?location.y-answerStart.y:0;
  group.setAttribute('transform','translate('+dx+' '+dy+')');
  group.setAttribute('opacity',i===0?1-.87*travel:1-open+optionsIn);
 });
 const angle=reduced?.46:.46+loopTime*tau/19500;
 art.ownerSVGElement.setAttribute('viewBox','0 0 '+mix(narrow?420:600,600,blend)+' '+mix(narrow?465:440,440,blend));
 crossbars.setAttribute('opacity',1-ease(blend/.62));
 dnaLabels.style.visibility=blend>.85?'hidden':'visible';
 dnaLabels.setAttribute('opacity',1-ease(blend/.75));
 if(blend<1){
  rungs.forEach((el,i)=>{
   const section=Math.floor(i/8),q=(i%8+.5)/8;
   el.setAttribute('d',path([helix(section,0,q,angle),helix(section,1,q,angle)]));
   el.setAttribute('stroke',section===labelOrder.indexOf(chapter)?'#ffbb83':'#a9edef');el.setAttribute('stroke-width',1.4);
  });
  labels.forEach(({line,dot,flag,copy,chapter:label},section)=>{
   const [x,y]=helix(section,section%2,.52,angle);
   const lx=narrow?136:265, ly=(narrow?15:18)+section*(narrow?149:140);
   line.setAttribute('d',path([[x,y],[lx-28,ly+21],[lx-7,ly+21]]));
   dot.setAttribute('cx',x);dot.setAttribute('cy',y);
   flag.setAttribute('x',lx);flag.setAttribute('y',ly);
   flag.setAttribute('width',narrow?278:330);flag.setAttribute('height',narrow?149:139);
   copy.classList.toggle('current',label===chapter);
  });
  sixth.setAttribute('d',path(Array.from({length:128},(_,i)=>morphPoint(5,i,tilePoint(i),blend,angle)),true));
 }
 sixth.setAttribute('opacity',1-ease((blend-.93)/.07));sixth.setAttribute('fill','#ffbb83');
 root.querySelector('#explore').hidden=blend>=.5;root.querySelector('nav').hidden=blend<.5;
 layers.forEach((el,l)=>{
 const contour=Array.from({length:128},(_,i)=>morphPoint(l,i,point(l,tau*i/128,1,t,u),blend,angle));
 el.setAttribute('d',path(contour,true));
 if(t<1){
  const lines=[];
  // Project both ends of each grid line with the same rotation and tilt as the plane.
  const project=(i,j)=>point(l,Math.atan2(j,i),Math.max(Math.abs(i),Math.abs(j)),t,u);
  for(let n=-3;n<=3;n++){
   const at=n/4;
   lines.push(path([project(at,-1),project(at,1)]),path([project(-1,at),project(1,at)]));
  }
  grids[l].setAttribute('d',lines.join(' '));
 }
 grids[l].setAttribute('opacity',blend*.14*(1-t));
 // The lower drawings occupy the near edge so they remain visible beneath the next plane.
 const centerY=220+114-l*57+(l===4?0:57);
 const unfold=l===4?open:0;
 motifs[l].setAttribute('transform','matrix(1 '+mix(.48,0,unfold)+' '+mix(-1,0,unfold)+' '+mix(.48,1,unfold)+' 300 '+centerY+')');
 motifs[l].style.visibility=blend<.58?'hidden':'visible';
 motifs[l].setAttribute('opacity',ease((blend-.58)/.42)*(1-ease(t/.54))*(l===3?1:1-.32*trace));
 const rgb=hex=>hex.slice(1).match(/../g).map(c=>parseInt(c,16));
 const target=rgb(l===0?'#538187':'#24434d');
 el.setAttribute('fill','rgb('+rgb(tones[l]).map((v,i)=>Math.round(mix(v,target[i],u))).join(',')+')');
 el.setAttribute('fill-opacity',mix(.84,mix(mix(.18,.015,t),1,u),blend));
 el.setAttribute('stroke-opacity',mix(mix(.9,.40,t),l<2?.72:0,u));
 });
 wheel.setAttribute('opacity',ease((t-.50)/.50)*(1-u));
 const coords=radii.map((r,i)=>{const a=-Math.PI/2+tau*i/radii.length;return point(0,a,mix(1,r*162/band[0],u),t,u)});
 polygon.setAttribute('d',path(coords,true));polygon.setAttribute('opacity',u);
 nodes.forEach((n,i)=>{n.setAttribute('cx',coords[i][0]);n.setAttribute('cy',coords[i][1]);n.setAttribute('r',5*u);n.setAttribute('fill',radii[i]*162>144||radii[i]*162<120?'#ffbb83':'#d2edee');n.setAttribute('opacity',u)});
 const chooseSleep=ease((scene-1.12)/.13);
 const mapVisibility=ease((scene-.97)/.07)*(1-ease((scene-1.39)/.10));
 behaviorRoutes.forEach(({routeShape})=>{
  routeShape.setAttribute('stroke','#a5dddd');
  routeShape.setAttribute('opacity',1-.72*chooseSleep);
 });
 topics.forEach(({branch,label})=>{
  label.setAttribute('x',branch.end[0]+8);label.setAttribute('y',branch.end[1]+4);
  label.setAttribute('opacity',mapVisibility*(branch===sleepBranch?1:1-.78*chooseSleep));
 });
 sleepTrace.setAttribute('stroke-dasharray',chooseSleep+' 1');
 sleepTrace.setAttribute('opacity',mapVisibility*chooseSleep);
 const compare=ease((scene-1.68)/.13);
 const reviewVisibility=ease((scene-1.54)/.08);
 readings.forEach(({label,index})=>{
  const [x,y]=coords[index];
  label.setAttribute('x',x+10);label.setAttribute('y',y+4);
  label.setAttribute('opacity',reviewVisibility);
  label.setAttribute('fill',compare>.65&&index===0?'#ffdec3':'#dbefee');
 });
 if(stage===2){
  nodes.forEach((node,i)=>{
   node.setAttribute('fill',i===0&&compare>.35?'#ffbb83':'#d2edee');
   node.setAttribute('opacity',u*(i===0||i===1?1:1-.68*compare));
  });
 }
 weightHalo.setAttribute('cx',coords[0][0]);weightHalo.setAttribute('cy',coords[0][1]);
 weightHalo.setAttribute('r',7+4*compare);weightHalo.setAttribute('opacity',compare*reviewVisibility);
 const anchor=[question?[300,220]:point(4,-Math.PI/4,.30,t,u),sleepBranch.end,coords[0]][stage];
 const [x,y]=anchor;
 const labelX=stage===2?Math.max(8,x-tagWidth-18):Math.min(592-tagWidth,x+18),labelY=stage===2?y+tagWidth*.577+8:Math.max(tagWidth*.577+24,stage===0?y-4:y-19);
 hit.setAttribute('cx',x);hit.setAttribute('cy',y);
 const labelEdge=stage===2?[labelX+tagWidth,labelY-tagWidth*.577]:[labelX,labelY];
 leader.setAttribute('d',path([anchor,labelEdge]));
 halo.setAttribute('cx',x);halo.setAttribute('cy',y);
 pill.setAttribute('transform','translate('+labelX+' '+labelY+') skewY(-30)');
 excerptIndex=stage===0?Number(question):stage+1;
 const onDNA=blend<.5;
 if(panel.inert&&onDNA)setOpeningExcerpt(chapter);
 if(panel.inert&&!onDNA){
 const [quote,source,link,href]=sources[excerptIndex];
 root.querySelector('#work-note').textContent='“'+quote+'”';
 root.querySelector('#credit').textContent=source;
 excerpt.textContent=link+' ↗';excerpt.href=href;
 }
 const [, ,destination,url]=sources[excerptIndex];
 spot.setAttribute('href',url);
 featureLabel.textContent=destination;
 spot.setAttribute('aria-label',destination);
 spot.style.visibility=(stage===1&&chooseSleep<.85)||(stage===2&&compare<.85)||blend<.97||(stage===0&&open>.4)||(t>0&&t<1)||(u>0&&u<1)?'hidden':'visible';
 if(stage!==active){active=stage;nav.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===stage)))}
}
function extent(){return root.querySelector('main').offsetHeight-root.querySelector('.stage').offsetHeight}
function sectionOffset(){return Math.max(0,host.getBoundingClientRect().top+window.scrollY-50)}
function progress(){return 2.24*clamp((scrollY-sectionOffset())/Math.max(1,extent()))-.24}
function render(){if(inView)draw(progress())}
function tick(now){if(!inView)return;
 const elapsed=Math.max(0,Math.min(now-lastTime,100));lastTime=now;
 if(inView&&progress()<=-.239&&!paused&&!reduced&&!document.hidden){
  loopTime+=elapsed;
  if(elapsed>0)render();
 }
 clockFrame=requestAnimationFrame(tick);
}
clockFrame=requestAnimationFrame(tick);
function pause(value){
 paused=value;
 const button=root.querySelector('#pause');
 button.textContent=paused?'▷':'Ⅱ';button.setAttribute('aria-label',paused?'Play opening sequence':'Pause opening sequence');
}
root.querySelector('#pause').onclick=()=>pause(!paused);
root.querySelector('#explore').onclick=()=>goTo(.04);
visual.onpointerenter=e=>{if(e.pointerType==='mouse'){dismissed=false;showPanel()}};
visual.onpointerleave=scheduleClose;
visual.onfocusin=()=>showPanel();
visual.onfocusout=scheduleClose;
visual.onclick=e=>{
 if(panel.contains(e.target)||e.target.closest('a[href]'))return;
 e.preventDefault();dismissed=false;showPanel();
};
visual.onkeydown=e=>{
 if(e.target.closest('a[href]')&&e.key!=='Escape')return;
 if(e.key==='Escape'){dismissPanel();visual.focus({preventScroll:true})}
 if((e.key==='Enter'||e.key===' ')&&!panel.contains(e.target)){e.preventDefault();dismissed=false;showPanel();excerpt.focus({preventScroll:true})}
};
root.querySelector('#dismiss').onclick=()=>{dismissPanel();visual.focus({preventScroll:true})};
document.addEventListener('pointerdown',e=>{if(!e.composedPath().includes(visual)&&!e.composedPath().includes(panel))dismissPanel()},{signal});
nav.forEach((b,i)=>b.onclick=()=>{
 if(progress()<=-.239){loopTime=i*6500;pause(true);render()}
 else goTo([0,1.07,1.69][i]);
});
function setMotion(v){host.toggleAttribute('data-story-low',v);if(v)loopTime=Math.round(loopTime/6500)*6500;reduced=v;render()}


window.addEventListener('scroll',()=>{if(!inView)return;dismissPanel();cancelAnimationFrame(frame);frame=requestAnimationFrame(render)},{passive:true,signal});
window.addEventListener('resize',render,{signal});
root.querySelector('#contact').onclick=e=>{e.preventDefault();document.getElementById('contact')?.scrollIntoView({behavior:reduced?'instant':'smooth'})};
setMotion(low);
return {setMotion,dispose(){clearTimeout(closeTimer);controller.abort();observer.disconnect();cancelAnimationFrame(clockFrame);cancelAnimationFrame(frame);root.replaceChildren()}};
}
