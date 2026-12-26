// Place two native-scale views of the same left bottle side by side.
// Preserve game pixels and number typography. The captions are review-only.
([name,title,finish])=>{
  const crop=name==='choice',y=crop?335:0,h=crop?430:838;
  let board=document.getElementById('proof');
  if(!board){
    board=document.createElement('div');board.id='proof';
    board.style.cssText='position:absolute;left:150px;top:6px;width:1300px;background:#0b0709;display:flex;z-index:50;pointer-events:none;visibility:hidden';
    document.getElementById('stage').append(board)
  }
  const item=document.createElement('section');
  item.style.cssText='width:650px;position:relative;height:'+(h+50)+'px;overflow:hidden';
  const label=document.createElement('div');
  label.textContent=title;
  label.style.cssText='background:#170f10;color:#e7c295;font:700 27px/50px KaiTi,STKaiti,SimSun,serif;text-align:center;letter-spacing:3px;position:relative;z-index:3';
  const area=document.createElement('div');
  area.style.cssText='position:absolute;top:'+(50-y)+'px;left:-128px;width:1600px;height:900px';
  const source=document.getElementById('scene'),c=source.cloneNode();
  c.getContext('2d').drawImage(source,0,0);
  const ink=document.getElementById('ink').cloneNode(true);
  area.append(c,ink);
  const line=document.createElement('div');
  line.style.cssText='position:absolute;inset:0;z-index:4;box-shadow:inset 0 0 0 1px #42281b';
  item.append(area,label,line);board.append(item);
  if(finish)board.style.visibility='visible'
}
