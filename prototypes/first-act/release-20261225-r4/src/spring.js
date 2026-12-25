  // Local r1 comparison. Use only the r3 display cup, never replace a card.
  const cup=new Image(),flask=new Image();
  cup.src='data:image/webp;base64,@@CUP@@';
  flask.src='data:image/png;base64,@@FLASK@@';
  function plate(image,column,row,x,y,size){
    const w=size*108/116;
    c.drawImage(image,column*108,row*108,108,108,x-w/2,y-w/2,w,w)
  }
  function spout(y,yaw){
    const frame=9+Math.round(Math.sin(Math.round(yaw*15)/15)*9);
    plate(cup,0,frame,0,y,188)
  }
  function springFlask(x,y,t,rise){
    const turn=Math.round(6+6*sin(t*.78));
    plate(flask,turn,Math.round(8*rise),x,y,202+rise*20)
  }
