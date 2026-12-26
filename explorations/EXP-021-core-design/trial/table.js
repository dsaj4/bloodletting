// Art uses the original model for an early shielding vessel as a visual stand-in.
BL.cards.push(...LabData.starters);
const model=n=>n===77?2:n;
const Voyage=window.Voyage={
  run:null,quiet:false,equipment:true,finish:1,recut:true,glass:false,emphasis:true,closed:true,
  view:frameFor(140),forms:{has:n=>Forms.has(model(n)),render:(n,...a)=>Forms.render(model(n),...a,1)},
  cast:(...a)=>Cabinet.get(...a),mark:id=>Marks.icon(id),
};
