/* First-time tips: one short line the first time you meet each kind of step. */
const COACH={
  first:'Tap any Spanish word to hear it.',
  T:{add:'Drag each one into the pot, or just tap it.',chop:'Swipe down along the dotted lines to cut.',squeeze:'Press and hold the lime to squeeze it.',
    stir:'Circle your finger around the pot to stir.',rub:'Swipe side to side to spin the molinillo.',knead:'Push the dough with your finger, again and again.',
    shape:'Rub each piece in little circles to make a ball.',press:'Pull the press down to close it.',cook:'When one glows, tap it to flip. Nothing burns here.',
    mash:'Tap all over to mash.',wait:'Nothing to do but wait. You can leave and come back.',blend:'Press and hold the blender.',
    pour:'Drag the pot toward the glass and hold it there.',sprinkle:'Rub your finger over it to sprinkle.',spread:'Rub your finger over each one to spread.',
    drizzle:'Draw lines over the top.',place:'Drag each piece onto a spot, or tap the spots.',fold:'Swipe across each tortilla.',score:'Draw lines across each concha.',
    serve:'Drag it to the plate, then add garnishes if you like and tap Listo.'},
  tip(k,step){if(k==='serve'&&step&&!step.drag)return'Add garnishes if you like, then tap Listo.';return this.T[k]||''}
};
