// The sampler and the workspace catalogue share one reviewer.
function book(){
  const marks=[['here','所在'],['shop','调流工坊'],['blade','血契奇遇'],['left','常规遭遇 / 近处双刃'],['right','快攻护盾'],['elite','高防圣坝'],['boss','重炮浸潮'],['rest','养血庭'],['temple','器脏圣所'],
    ['coin','凝血'],['blood','心血（L）'],['pack','暂存仓'],['capacity','容量（L）'],['hit','创击'],['wave','震荡'],['pierce','穿盾'],['ward','护盾'],['up','精修'],['lock','暂不可用'],['check','确认'],['leave','离开']];
  const links=(p,t)=>'<a href="'+p+'" target="_blank" rel="noopener">'+t+'</a>';
  const tiles=editions.map(({id,group,title:label,shot:still},i)=>{
    const picture=id+'/proofs/'+still;
    const note=['combat','prepare'].includes(id)?'首层双刃入口':id==='demo'?'从标题开始':'直达样本';
    return '<article><a class="print" target="_blank" rel="noopener" href="'+id+'/index.html">'+
      '<img src="'+picture+'" alt="'+label+'"><small>'+String(i+1).padStart(2,'0')+'　/　'+group+'</small>'+
      '<strong>'+label+'</strong></a><footer>'+links(id+'/index.html',note+' ↗')+'<button type="button" data-spec="'+i+'">设计</button>'+links(picture,'原图')+'</footer></article>'
  }).join('');
  modal('<header><small>B L O O D L E T T I N G　 /　 EXP – 011</small><h2>赤潮圣堂 · 场景审阅</h2>'+
    '<p>整局从第一层起航。分景使用固定样本，战前与实战请在地图选择双刃。关掉画册即可试走首战后的分岔。</p></header>'+
    '<div class="shelf">'+tiles+'</div><section id="pageSpec" hidden></section>'+
    '<h3>实机录像</h3><video src="demo/proofs/journey.mp4" preload="metadata" poster="prepare/proofs/hands.png" muted controls></video>'+
    '<p>'+[['demo/proofs/journey.mp4','整局'],['title/proofs/entrance.mp4','标题'],['workshop/proofs/workshop.mp4','交付与锻造'],['loot/proofs/model.mp4','普通与精英倾倒'],['recharge/proofs/recap.mp4','回图'],['victory/proofs/finale.mp4','胜败两幕']].map(row=>links(...row)).join('　')+'</p>'+
    '<h3>图例与样本</h3><div class="key">'+marks.map(([k,name])=>'<span><i data-icon="'+k+'"></i>'+name+'</span>').join('')+'</div>'+
    '<p>'+[['loot/elite.html','精英战后'],['index.html#refit','换瓶整备'],['index.html#full','满血养血庭'],['src/marks.html','航标'],['src/bench.html','器物转台'],['src/landscapes.html','场景原画']].map(row=>links(...row)).join('　')+'</p>','library');
  const spec=$('pageSpec');
  for(const button of drawer.querySelectorAll('[data-spec]')){
    button.onclick=()=>{
      const pos=drawer.scrollTop;
      const {id,title,shot,details,media}=editions[+button.dataset.spec];
      const close=()=>{
        drawer.classList.remove('reading');spec.hidden=true;spec.replaceChildren();
        drawer.scrollTop=pos;button.focus({preventScroll:true})
      };
      const back=document.createElement('button');
      back.textContent='← 返回目录';back.onclick=close;spec.append(back);
      const heading=document.createElement('h2');heading.textContent=title;spec.append(heading);
      const spread=document.createElement('div'),preview=document.createElement('div'),copy=document.createElement('div');
      spread.className='spread';spread.append(preview,copy);spec.append(spread);
      const picture=document.createElement('img');
      picture.src=id+'/proofs/'+shot;picture.alt=title;
      const link=document.createElement('a');
      link.href=picture.src;link.target='_blank';link.append(picture);preview.append(link);
      const headings=['目标','构图与材质','操作与反馈','边界与状态','验收'];
      details.forEach((item,n)=>{
        const row=document.createElement('p'),tag=document.createElement('b');
        tag.textContent=headings[n];row.append(tag,document.createTextNode(item));copy.append(row)
      });
      const nav=document.createElement('nav');
      for(const [label,path] of [['打开页面','index.html'],['设计源文档','README.md'],...media]){
        const a=document.createElement('a');a.textContent=label;a.href=id+'/'+path;a.target='_blank';a.rel='noopener';nav.append(a)
      }
      preview.append(nav);
      drawer.querySelector('video').pause();
      drawer.classList.add('reading');spec.hidden=false;drawer.scrollTop=0;back.focus({preventScroll:true})
    }
  }
  drawer.querySelectorAll('[data-icon]').forEach(el=>el.replaceChildren(Sign.icon(el.dataset.icon)))
}
