/* The cookbook: 18 Mexican home recipes, each a short list of calm steps.
   Step kinds (k) are played by js/steps.js. v = the verb it teaches; es/en = the instruction.
   Items are a word key, or {w: key, f: form ('mitad' half, 'picado' chopped, 'asado' roasted,
   'cocido' boiled, 'rebanada' slice), cuts, sides, crack}. */
const CHAPTERS=[
  {id:'basico',es:'Lo básico',en:'The basics'},
  {id:'antojitos',es:'Antojitos',en:'Little bites'},
  {id:'bebidas',es:'Bebidas',en:'Drinks'},
  {id:'dulces',es:'Pan dulce y postres',en:'Sweets'}
];
const It=(w,f,more)=>Object.assign({w,f},more||{});
const x3=a=>[a,a,a],x2=a=>[a,a];
const RECIPES=[
/* ===================== drinks first: the first lesson ===================== */
{id:'limon',ch:'bebidas',es:'Agua de limón',en:'Limeade',start:true,garnish:['limon','hierbabuena'],steps:[
  {k:'chop',v:'partir',es:'Parte los limones',en:'Cut the limes in half',items:x3(It('limon',0,{cuts:1}))},
  {k:'squeeze',v:'exprimir',es:'Exprime los limones',en:'Squeeze the limes',into:'jarra',n:6},
  {k:'add',v:'agregar',es:'Agrega agua y azúcar',en:'Add water and sugar',into:'jarra',items:['agua','azucar']},
  {k:'stir',v:'mover',es:'Mueve con la cuchara',en:'Stir with the spoon',in:'jarra',turns:3,to:'#dcebb0',o:.75},
  {k:'add',v:'agregar',es:'Agrega hielo',en:'Add ice',into:'jarra',items:['hielo']},
  {k:'pour',v:'servir',es:'Sirve en un vaso',en:'Pour it into a glass',from:'jarra',to:'vaso'},
  {k:'serve',v:'adornar',es:'Adorna tu vaso',en:'Decorate your glass',dish:'limon'}
]},
/* ===================== the basics ===================== */
{id:'tortillas',ch:'basico',es:'Tortillas de maíz',en:'Corn tortillas',garnish:[],steps:[
  {k:'add',v:'poner',es:'Pon la harina de maíz, el agua y la sal',en:'Put in the corn flour, water and salt',into:'tazon',items:['masaharina','agua','sal']},
  {k:'knead',v:'amasar',es:'Amasa la masa',en:'Knead the dough',n:8,c:'#ecd58e'},
  {k:'shape',v:'hacer',es:'Haz bolitas',en:'Roll little balls',n:3,on:'tabla',c:'#ecd58e'},
  {k:'press',v:'aplanar',es:'Aplana con la tortillera',en:'Flatten them in the tortilla press',n:3},
  {k:'cook',v:'voltear',es:'Voltea las tortillas en el comal',en:'Flip the tortillas on the griddle',on:'comal',items:x3(It('tortilla',0,{sides:2,puff:true}))},
  {k:'serve',v:'servir',es:'Guárdalas en el tortillero',en:'Tuck them into the tortilla warmer',dish:'tortillas',drag:true,from:'comal',src:'tortilla'}
]},
{id:'salsaroja',ch:'basico',es:'Salsa roja asada',en:'Roasted red salsa',garnish:['totopos','cilantro','cebolla'],steps:[
  {k:'cook',v:'asar',es:'Asa los jitomates, el chile y el ajo',en:'Roast the tomatoes, chile and garlic',on:'comal',items:[It('jitomate',0,{sides:3}),It('jitomate',0,{sides:3}),It('chile',0,{sides:2}),It('ajo',0,{sides:2})]},
  {k:'add',v:'poner',es:'Pon todo en el molcajete',en:'Put it all in the stone mortar',into:'molcajete',items:[It('jitomate','asado'),It('jitomate','asado'),It('chile','asado'),It('ajo','asado')]},
  {k:'stir',v:'moler',es:'Muele con el tejolote',en:'Grind with the pestle',in:'molcajete',tool:'tejolote',turns:4,to:'#b3352a'},
  {k:'sprinkle',v:'poner',es:'Ponle sal',en:'Add a little salt',p:'sal',pot:'molcajete'},
  {k:'serve',v:'adornar',es:'Adórnala si quieres',en:'Garnish it if you like',dish:'salsaroja'}
]},
{id:'guacamole',ch:'basico',es:'Guacamole',en:'Guacamole',garnish:['totopos','jitomate','cilantro'],steps:[
  {k:'chop',v:'partir',es:'Parte los aguacates',en:'Cut the avocados in half',items:x2(It('aguacate',0,{cuts:1}))},
  {k:'add',v:'poner',es:'Pon el aguacate en el molcajete',en:'Scoop the avocado into the mortar',into:'molcajete',items:[It('aguacate','mitad'),It('aguacate','mitad'),It('aguacate','mitad'),It('aguacate','mitad')]},
  {k:'mash',v:'machacar',es:'Machaca el aguacate',en:'Mash the avocado',in:'molcajete',to:'#a7c35a'},
  {k:'chop',v:'picar',es:'Pica la cebolla, el chile y el cilantro',en:'Chop the onion, chile and cilantro',items:[It('cebolla',0,{cuts:4}),It('chile',0,{cuts:4}),It('cilantro',0,{cuts:4})]},
  {k:'add',v:'agregar',es:'Agrégalos al molcajete',en:'Add them to the mortar',into:'molcajete',items:[It('cebolla','picado'),It('chile','picado'),It('cilantro','picado')]},
  {k:'squeeze',v:'exprimir',es:'Exprime el limón',en:'Squeeze the lime',into:'molcajete',n:2},
  {k:'sprinkle',v:'poner',es:'Ponle sal',en:'Add a little salt',p:'sal',pot:'molcajete'},
  {k:'stir',v:'revolver',es:'Revuelve',en:'Mix it together',in:'molcajete',turns:2,keep:true,to:'#a3c158'},
  {k:'serve',v:'adornar',es:'Adórnalo si quieres',en:'Garnish it if you like',dish:'guacamole'}
]},
{id:'frijoles',ch:'basico',es:'Frijoles de la olla',en:'Pot beans',garnish:['quesofresco','cebolla','chile'],steps:[
  {k:'add',v:'poner',es:'Pon los frijoles y el agua en la olla',en:'Put the beans and water in the pot',into:'olla',items:['frijoles','agua']},
  {k:'chop',v:'partir',es:'Parte la cebolla',en:'Cut the onion in half',items:[It('cebolla',0,{cuts:1})]},
  {k:'add',v:'agregar',es:'Agrega la cebolla y el ajo',en:'Add the onion and garlic',into:'olla',items:[It('cebolla','mitad'),'ajo']},
  {k:'wait',v:'hervir',es:'Deja que hiervan',en:'Let them simmer',in:'olla',secs:6,to:'#4b2b26',o:.95,lid:true},
  {k:'add',v:'agregar',es:'Agrega el epazote y la sal',en:'Add epazote and salt',into:'olla',items:['epazote','sal']},
  {k:'stir',v:'mover',es:'Mueve con cuidado',en:'Stir gently',in:'olla',turns:2,keep:true},
  {k:'serve',v:'servir',es:'Sirve los frijoles',en:'Serve the beans',dish:'frijoles',drag:true,from:'olla'}
]},
{id:'salsaverde',ch:'basico',es:'Salsa verde',en:'Green salsa',garnish:['cebolla','cilantro','totopos'],steps:[
  {k:'add',v:'poner',es:'Pon los tomates verdes y el chile en agua',en:'Put the tomatillos and chile in water',into:'olla',items:['tomateverde','tomateverde','chile','agua']},
  {k:'wait',v:'hervir',es:'Deja que hiervan',en:'Let them boil',in:'olla',secs:5,cook:true},
  {k:'add',v:'poner',es:'Pon todo en la licuadora',en:'Put everything in the blender',into:'licuadora',items:[It('tomateverde','cocido'),It('tomateverde','cocido'),It('chile','cocido'),'ajo','cilantro']},
  {k:'blend',v:'licuar',es:'Licúa',en:'Blend it',in:'licuadora',secs:3,to:'#7c9f3a'},
  {k:'pour',v:'verter',es:'Vierte la salsa en el tazón',en:'Pour the salsa into the bowl',from:'licuadora',to:'tazon'},
  {k:'sprinkle',v:'poner',es:'Ponle sal',en:'Add a little salt',p:'sal',pot:'tazon'},
  {k:'serve',v:'adornar',es:'Adórnala si quieres',en:'Garnish it if you like',dish:'salsaverde'}
]},
{id:'pico',ch:'basico',es:'Pico de gallo',en:'Fresh tomato salsa',garnish:['totopos','limon','aguacate'],steps:[
  {k:'chop',v:'picar',es:'Pica el jitomate y la cebolla',en:'Chop the tomato and onion',items:[It('jitomate',0,{cuts:5}),It('cebolla',0,{cuts:5})]},
  {k:'chop',v:'picar',es:'Pica el chile y el cilantro',en:'Chop the chile and cilantro',items:[It('chile',0,{cuts:4}),It('cilantro',0,{cuts:4})]},
  {k:'add',v:'poner',es:'Ponlos en el tazón',en:'Put them in the bowl',into:'tazon',items:[It('jitomate','picado'),It('cebolla','picado'),It('chile','picado'),It('cilantro','picado')]},
  {k:'squeeze',v:'exprimir',es:'Exprime el limón',en:'Squeeze the lime',into:'tazon',n:2},
  {k:'sprinkle',v:'poner',es:'Ponle sal',en:'Add a little salt',p:'sal',pot:'tazon'},
  {k:'stir',v:'revolver',es:'Revuelve',en:'Mix it together',in:'tazon',turns:2,keep:true},
  {k:'serve',v:'adornar',es:'Adórnalo si quieres',en:'Garnish it if you like',dish:'pico'}
]},
/* ===================== little bites ===================== */
{id:'quesadillas',ch:'antojitos',es:'Quesadillas',en:'Quesadillas',garnish:['salsaroja','salsaverde','crema','aguacate'],steps:[
  {k:'place',v:'poner',es:'Pon las tortillas en el comal',en:'Lay the tortillas on the griddle',on:'comal',item:'tortilla',n:2},
  {k:'sprinkle',v:'poner',es:'Ponles queso',en:'Add the cheese',p:'queso',on:'comal',base:{w:'tortilla',n:2}},
  {k:'fold',v:'doblar',es:'Dobla las tortillas',en:'Fold the tortillas',on:'comal',n:2,fill:'queso'},
  {k:'cook',v:'voltear',es:'Voltea las quesadillas',en:'Flip the quesadillas',on:'comal',items:x2(It('quesadilla',0,{sides:2}))},
  {k:'serve',v:'servir',es:'Sirve las quesadillas',en:'Serve the quesadillas',dish:'quesadillas',drag:true,from:'comal',src:'quesadilla'}
]},
{id:'huevos',ch:'antojitos',es:'Huevos a la mexicana',en:'Mexican-style eggs',garnish:['tortilla','frijoles','aguacate'],steps:[
  {k:'chop',v:'picar',es:'Pica el jitomate, la cebolla y el chile',en:'Chop the tomato, onion and chile',items:[It('jitomate',0,{cuts:4}),It('cebolla',0,{cuts:4}),It('chile',0,{cuts:3})]},
  {k:'add',v:'poner',es:'Pon aceite en el sartén',en:'Put oil in the pan',into:'sarten',items:['aceite']},
  {k:'add',v:'agregar',es:'Agrega la verdura picada',en:'Add the chopped vegetables',into:'sarten',items:[It('jitomate','picado'),It('cebolla','picado'),It('chile','picado')]},
  {k:'stir',v:'sofreir',es:'Sofríe la verdura',en:'Sauté the vegetables',in:'sarten',turns:2,keep:true,tool:'espatula'},
  {k:'add',v:'romper',es:'Rompe los huevos',en:'Crack in the eggs',into:'sarten',items:x3(It('huevo',0,{crack:true}))},
  {k:'stir',v:'revolver',es:'Revuelve los huevos',en:'Scramble the eggs',in:'sarten',turns:3,keep:true,to:'#f2c94e',o:1,tool:'espatula'},
  {k:'sprinkle',v:'poner',es:'Ponle sal',en:'Add a little salt',p:'sal',pot:'sarten'},
  {k:'serve',v:'servir',es:'Sirve los huevos',en:'Serve the eggs',dish:'huevos',drag:true,from:'sarten'}
]},
{id:'molletes',ch:'antojitos',es:'Molletes',en:'Bean and cheese toasts',garnish:['pico','aguacate','crema'],steps:[
  {k:'chop',v:'partir',es:'Parte los bolillos',en:'Cut the rolls in half',items:x2(It('bolillo',0,{cuts:1}))},
  {k:'sprinkle',v:'untar',mode:'spread',es:'Unta los frijoles',en:'Spread on the beans',p:'frijoles',on:'charola',base:{w:'bolillo',f:'mitad',n:4}},
  {k:'sprinkle',v:'poner',es:'Ponles queso',en:'Add the cheese',p:'queso',on:'charola',base:{w:'bolillo',f:'mitad',n:4,layers:['frijoles']}},
  {k:'wait',v:'hornear',es:'Hornéalos',en:'Bake them',oven:true,secs:6,base:{w:'bolillo',f:'mitad',n:4,layers:['frijoles','queso']}},
  {k:'serve',v:'servir',es:'Sirve los molletes',en:'Serve the molletes',dish:'molletes',drag:true,from:'charola',base:{w:'bolillo',f:'mitad',n:4,layers:['frijoles','quesoderretido']}}
]},
{id:'enchiladas',ch:'antojitos',es:'Enchiladas verdes',en:'Green enchiladas',garnish:['cebolla','rabano','cilantro','aguacate'],steps:[
  {k:'cook',v:'calentar',es:'Calienta las tortillas',en:'Warm the tortillas',on:'comal',items:x3(It('tortilla',0,{sides:2}))},
  {k:'place',v:'rellenar',es:'Rellénalas con pollo',en:'Fill them with chicken',on:'plato',item:'pollo',n:3,base:{w:'tortilla',n:3}},
  {k:'fold',v:'enrollar',mode:'roll',es:'Enróllalas',en:'Roll them up',on:'plato',n:3,fill:'pollo'},
  {k:'pour',v:'banar',es:'Báñalas con salsa verde',en:'Cover them with green salsa',from:'jarra',to:'plato',src:{liq:'#6f9a36',o:1},base:{w:'enchilada',n:3}},
  {k:'sprinkle',v:'poner',mode:'drizzle',es:'Ponles crema',en:'Drizzle on the cream',p:'crema',on:'plato',base:{w:'enchilada',n:3,layers:['salsaverde']}},
  {k:'sprinkle',v:'poner',es:'Y queso fresco',en:'And some fresh cheese',p:'quesofresco',on:'plato',base:{w:'enchilada',n:3,layers:['salsaverde','crema']}},
  {k:'serve',v:'adornar',es:'Adórnalas si quieres',en:'Garnish them if you like',dish:'enchiladas'}
]},
{id:'platanos',ch:'antojitos',es:'Plátanos fritos',en:'Fried plantains',garnish:['crema','quesofresco','azucar'],steps:[
  {k:'chop',v:'rebanar',es:'Rebana el plátano',en:'Slice the plantain',items:[It('platano',0,{cuts:5,res:'rebanada'})]},
  {k:'add',v:'poner',es:'Pon aceite en el sartén',en:'Put oil in the pan',into:'sarten',items:['aceite']},
  {k:'place',v:'poner',es:'Pon el plátano en el sartén',en:'Lay the slices in the pan',on:'sarten',item:It('platano','rebanada'),n:5},
  {k:'cook',v:'freir',es:'Voltea el plátano',en:'Flip the plantain slices',on:'sarten',items:[1,2,3,4,5].map(()=>It('platano','rebanada',{sides:2}))},
  {k:'serve',v:'servir',es:'Sirve los plátanos',en:'Serve the plantains',dish:'platanos',drag:true,from:'sarten',src:It('platano','rebanada')}
]},
/* ===================== drinks ===================== */
{id:'jamaica',ch:'bebidas',es:'Agua de jamaica',en:'Hibiscus water',garnish:['limon','hierbabuena'],steps:[
  {k:'add',v:'poner',es:'Pon el agua y la jamaica en la olla',en:'Put water and hibiscus in the pot',into:'olla',items:['agua','jamaica']},
  {k:'wait',v:'hervir',es:'Deja que hierva',en:'Let it boil',in:'olla',secs:6,to:'#8c1237',o:.92},
  {k:'pour',v:'colar',es:'Cuélala en la jarra',en:'Strain it into the pitcher',from:'olla',to:'jarra',strain:true},
  {k:'add',v:'agregar',es:'Agrega azúcar y agua fría',en:'Add sugar and cold water',into:'jarra',items:['azucar','agua']},
  {k:'stir',v:'mover',es:'Mueve',en:'Stir',in:'jarra',turns:3,to:'#a81c45',o:.9},
  {k:'add',v:'agregar',es:'Agrega hielo',en:'Add ice',into:'jarra',items:['hielo']},
  {k:'pour',v:'servir',es:'Sirve en un vaso',en:'Pour it into a glass',from:'jarra',to:'vaso'},
  {k:'serve',v:'adornar',es:'Adorna tu vaso',en:'Decorate your glass',dish:'jamaica'}
]},
{id:'chocolate',ch:'bebidas',es:'Chocolate caliente',en:'Hot chocolate',garnish:['canela','concha'],steps:[
  {k:'add',v:'poner',es:'Pon la leche en la olla',en:'Pour the milk into the pot',into:'olla',items:['leche']},
  {k:'chop',v:'partir',es:'Parte el chocolate',en:'Break up the chocolate',items:[It('chocolate',0,{cuts:3})]},
  {k:'add',v:'agregar',es:'Agrega el chocolate y la canela',en:'Add the chocolate and cinnamon',into:'olla',items:[It('chocolate','picado'),'canela']},
  {k:'wait',v:'calentar',es:'Calienta la leche',en:'Warm the milk',in:'olla',secs:5,to:'#86553a',o:1},
  {k:'stir',v:'batir',motion:'rub',tool:'molinillo',es:'Bate con el molinillo',en:'Whisk with the molinillo',in:'olla',n:12,keep:true},
  {k:'pour',v:'servir',es:'Sirve en el jarrito',en:'Pour it into the clay mug',from:'olla',to:'jarrito'},
  {k:'serve',v:'adornar',es:'Adórnalo si quieres',en:'Garnish it if you like',dish:'chocolate'}
]},
{id:'horchata',ch:'bebidas',es:'Horchata',en:'Rice and cinnamon drink',garnish:['canela'],steps:[
  {k:'add',v:'poner',es:'Pon el arroz, la canela y el agua en la licuadora',en:'Put rice, cinnamon and water in the blender',into:'licuadora',items:['arroz','canela','agua']},
  {k:'blend',v:'licuar',es:'Licúa',en:'Blend it',in:'licuadora',secs:3,to:'#ede3cc'},
  {k:'pour',v:'colar',es:'Cuela en la jarra',en:'Strain it into the pitcher',from:'licuadora',to:'jarra',strain:true},
  {k:'add',v:'agregar',es:'Agrega leche, azúcar y vainilla',en:'Add milk, sugar and vanilla',into:'jarra',items:['leche','azucar','vainilla']},
  {k:'stir',v:'mover',es:'Mueve',en:'Stir',in:'jarra',turns:3,to:'#f3ead6',o:1},
  {k:'add',v:'agregar',es:'Agrega hielo',en:'Add ice',into:'jarra',items:['hielo']},
  {k:'pour',v:'servir',es:'Sirve en un vaso',en:'Pour it into a glass',from:'jarra',to:'vaso'},
  {k:'serve',v:'adornar',es:'Adorna tu vaso',en:'Decorate your glass',dish:'horchata'}
]},
/* ===================== sweets ===================== */
{id:'conchas',ch:'dulces',es:'Conchas',en:'Shell sweet bread',garnish:[],steps:[
  {k:'add',v:'poner',es:'Pon la harina, el azúcar, la levadura y la sal',en:'Put in flour, sugar, yeast and salt',into:'tazon',items:['harina','azucar','levadura','sal']},
  {k:'add',v:'agregar',es:'Agrega huevo, leche y mantequilla',en:'Add egg, milk and butter',into:'tazon',items:[It('huevo',0,{crack:true}),'leche','mantequilla']},
  {k:'stir',v:'mezclar',es:'Mezcla',en:'Mix',in:'tazon',turns:3,to:'#efdcb0',o:1},
  {k:'knead',v:'amasar',es:'Amasa la masa',en:'Knead the dough',n:10,c:'#efdcb0'},
  {k:'wait',v:'reposar',es:'Deja reposar la masa',en:'Let the dough rest and rise',rise:true,secs:6,c:'#efdcb0'},
  {k:'shape',v:'hacer',es:'Haz bolitas',en:'Roll little balls',n:4,on:'charola',c:'#efdcb0'},
  {k:'place',v:'poner',es:'Ponles la cubierta',en:'Press on the sweet topping',on:'charola',item:'cubierta',n:4,base:{w:'bun',n:4}},
  {k:'score',v:'marcar',es:'Marca las conchas',en:'Draw the shell lines',on:'charola',n:4,strokes:3},
  {k:'wait',v:'hornear',es:'Hornéalas',en:'Bake them',oven:true,secs:6,base:{w:'concha',n:4}},
  {k:'serve',v:'servir',es:'Sirve las conchas',en:'Serve the conchas',dish:'conchas',drag:true,from:'charola',base:{w:'concha',n:4,baked:true}}
]},
{id:'polvorones',ch:'dulces',es:'Polvorones de nuez',en:'Pecan snowball cookies',garnish:[],steps:[
  {k:'chop',v:'picar',es:'Pica la nuez',en:'Chop the pecans',items:[It('nuez',0,{cuts:4})]},
  {k:'add',v:'poner',es:'Pon la harina, la mantequilla, el azúcar y la nuez',en:'Put in flour, butter, sugar and pecans',into:'tazon',items:['harina','mantequilla','azucar',It('nuez','picado')]},
  {k:'knead',v:'amasar',es:'Amasa la masa',en:'Knead the dough',n:8,c:'#e6c993'},
  {k:'shape',v:'hacer',es:'Haz bolitas',en:'Roll little balls',n:6,on:'charola',c:'#e6c993'},
  {k:'wait',v:'hornear',es:'Hornéalos',en:'Bake them',oven:true,secs:6,base:{w:'polvoron',n:6}},
  {k:'sprinkle',v:'espolvorear',es:'Espolvorea azúcar glass',en:'Dust them with powdered sugar',p:'azucarglass',on:'charola',base:{w:'polvoron',n:6}},
  {k:'serve',v:'servir',es:'Sirve los polvorones',en:'Serve the cookies',dish:'polvorones',drag:true,from:'charola',base:{w:'polvoron',n:6,layers:['azucarglass']}}
]},
{id:'arroz',ch:'dulces',es:'Arroz con leche',en:'Rice pudding',garnish:['canela','pasas'],steps:[
  {k:'add',v:'poner',es:'Pon el arroz, el agua y la canela en la olla',en:'Put rice, water and cinnamon in the pot',into:'olla',items:['arroz','agua','canela']},
  {k:'wait',v:'hervir',es:'Deja que hierva',en:'Let it boil',in:'olla',secs:5,to:'#e7dfca',o:.9},
  {k:'add',v:'agregar',es:'Agrega la leche y el azúcar',en:'Add the milk and sugar',into:'olla',items:['leche','azucar']},
  {k:'stir',v:'mover',es:'Mueve despacio',en:'Stir slowly',in:'olla',turns:4,keep:true,to:'#f2e8cf',o:1},
  {k:'add',v:'agregar',es:'Agrega las pasas',en:'Add the raisins',into:'olla',items:['pasas']},
  {k:'serve',v:'servir',es:'Sirve el arroz con leche',en:'Serve the rice pudding',dish:'arroz',drag:true,from:'olla'}
]}
];
/* the order the cookbook shows them in */
const BOOK=CHAPTERS.map(c=>({...c,recipes:RECIPES.filter(r=>r.ch===c.id)}));
const RECIPE=Object.fromEntries(RECIPES.map(r=>[r.id,r]));
if(typeof module!=='undefined')module.exports={CHAPTERS,RECIPES,RECIPE,BOOK};
