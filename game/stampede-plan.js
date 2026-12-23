// Measured Stampede Speedway plan. X/Z positions respect the existing oval.
export const STAMPEDE_SITES=[
  {id:'front-venue',name:'Start / finish grandstands and ticket concourse',kind:'grandstand',bounds:[19,96,-130,130]},
  {id:'bull',name:'Mechanical longhorn monument and public courts',kind:'landmark',bounds:[28,80,-270,-214]},
  {id:'front-parking',name:'Race-day visitor parking and service courts',kind:'parking',bounds:[98,190,-220,145]},
  {id:'ranch',name:'Working ranch, farmhouse and cattle paddocks',kind:'ranch',bounds:[-201,-97,-343,-225]},
  {id:'opening-paddock',name:'Roadside longhorn grazing paddock',kind:'pasture',bounds:[-80,-34,-180,-129]},
  {id:'front-stock-fence',name:'Start straight cattle frontage and loafing shelter',kind:'pasture',bounds:[-73,-27,-89,-13]},
  {id:'ranch-sorting',name:'Near-track ranch sorting and loading paddock',kind:'pasture',bounds:[-107,-64,-264,-203]},
  {id:'north-turn-ranch',name:'Northern turn ranch equipment field',kind:'pasture',bounds:[-205,-159,-401,-354]},
  {id:'return-inner-fields',name:'Return curve working cattle fields',kind:'pasture',bounds:[-295,-193,403,460]},
  {id:'last-straight-grazing',name:'Return straight livestock and feed shade',kind:'pasture',bounds:[-89,-30,109,184]},
  {id:'return-paddock',name:'Return-turn cattle and hay handling shelter',kind:'pasture',bounds:[-177,-127,274,356]},
  {id:'west-paddock',name:'West ranch pasture',kind:'pasture',bounds:[-240,-175,-194,-150]},
  {id:'pond',name:'Ranch pond and shoreline pasture',kind:'water',bounds:[-140,-68,-65,45]},
  {id:'ranch-pasture',name:'Connected cattle grazing pasture',kind:'pasture',bounds:[-188,-132,-145,-70]},
  {id:'oilfield',name:'Working oilfield, derricks and tank yard',kind:'industry',bounds:[-418,-337,100,318]},
  {id:'rear-commerce',name:'Ranch supply, diner, vendors and water tower',kind:'commercial',bounds:[-535,-474,-153,148]},
  {id:'ranch-parts-annex',name:'Ranch supply parts and service annex',kind:'commercial',bounds:[-485,-473,-203,-179]},
  {id:'ranch-annex-parking',name:'Ranch supply annex visitor parking court',kind:'parking',bounds:[-472,-466,-197,-163]},
  {id:'rear-public-verge',name:'Ranch supply public frontage and verge',kind:'landscape',bounds:[-478,-454,-200,155]},
  {id:'oilfield-verge',name:'Open maintained view to the working oilfield',kind:'landscape',bounds:[-429,-416,-30,318]},
  {id:'oilfield-trade-yard',name:'Oilfield service garage and pipe supply',kind:'industry',bounds:[-418,-340,-339,-236]},
  {id:'oilfield-roadside-stop',name:'Prairie truck and oil service roadside stop',kind:'commercial',bounds:[-530,-461,258,322]},
  {id:'north-hillside-terrace',name:'North bank spectator terrace, concessions and parking',kind:'venue',bounds:[-370,-298,-561,-501],grade:15.2},
  {id:'south-hillside-terrace',name:'South bank spectator terrace, concessions and parking',kind:'venue',bounds:[-315,-244,501,561],grade:15.1},
  {id:'infield-midway',name:'Race-day infield midway, tents and fan service court',kind:'venue',bounds:[-63,-25,15,96]}
];
export const STAMPEDE_ACCESS=[
  {id:'front-public-connection',name:'Speedway public access boulevard',width:10,surface:'paved',points:[[105,-145],[105,-223],[153,-286],[226,-322],[325,-322],[450,-290],[700,-225]]},
  {id:'front-return-access',name:'Speedway south visitor connection',width:10,surface:'paved',points:[[103,132],[113,190],[183,226],[290,245],[460,245]]},
  {id:'rear-service-road',name:'Ranch supply and oil service frontage',width:5.5,surface:'paved',points:[[-490,-265],[-490,-175],[-462.5,-155],[-462.5,-70],[-462.5,0],[-462.5,92],[-462.5,148],[-490,175],[-490,263],[-530,317],[-680,363]]},
  {id:'rear-annex-inlet',name:'Ranch parts annex entrance from service road',width:4.6,surface:'paved',points:[[-490,-209],[-469,-209],[-469,-197]]},
  {id:'rear-annex-outlet',name:'Ranch parts annex exit to frontage lane',width:4.6,surface:'paved',points:[[-469,-163],[-466,-158],[-462.5,-155]]},
  {id:'infield-ranch-spine',name:'Ranch and oilfield dirt connector',width:7.2,surface:'dirt',points:[[-143,-145],[-167,-121],[-218,-95],[-247,-20],[-258,60],[-250,150],[-337,150]]},
  {id:'return-pasture-connection',name:'Working infield south pasture branch',width:6,surface:'dirt',points:[[-250,150],[-234,220],[-222,280],[-207,337]]},
  {id:'north-bank-access',name:'North bank spectator access',width:7,surface:'paved',raised:true,points:[[-490,-265],[-511,-375],[-484,-457],[-435,-519],[-378,-545],[-335,-551]]},
  {id:'south-bank-access',name:'South bank spectator access',width:7,surface:'paved',raised:true,points:[[-490,263],[-515,374],[-474,457],[-421,516],[-364,548],[-281,551]]},
  {id:'infield-midway-access',name:'Infield fan and ranch access',width:6,surface:'dirt',points:[[-153,87],[-99,88],[-62,78]]},
  {id:'oil-trade-access',name:'Infield oil service connector',width:6,surface:'dirt',points:[[-218,-95],[-282,-142],[-320,-190],[-346,-240]]}
];
// Independently authored ranch lane meshes use these reserved grading corridors.
export const STAMPEDE_RANCH_LANES=[
 [[-75,-154],[-85,-126],[-77,-98],[-77,-70],[-69,-51]],
 [[-75,-154],[-90,-179],[-110,-205],[-105,-233],[-132,-218]],
 [[-130,-256],[-128,-309],[-123,-344],[-149,-355],[-157,-375],[-161,-375]],
 [[-207,337],[-232,369],[-240,400],[-240,435]],
 [[-214.5,309],[-193,303],[-174,303]],
 [[-193,303],[-184,341],[-162,346]],
 [[-247,-20],[-210,50],[-153,87],[-105,135],[-88,145],[-77,146]]
].map(points=>({width:5,points}));
export const STAMPEDE_BOARDS=[
  {fraction:.047,side:-1,name:'Saddle & Spur',stem:'saddle-spur',tint:0xb53b24},
  {fraction:.137,side:1,name:'Dust Devil Tires',stem:'dust-devil',tint:0xc87930},
  {fraction:.229,side:1,name:'Lone Horn Lager',stem:'lone-horn',tint:0xcd4b2b},
  {fraction:.324,side:1,name:'Mesa Motor Oil',stem:'mesa-oil',tint:0x194c7c},
  {fraction:.413,side:-1,name:'Cowpoke Spark Plugs',stem:'cowpoke',tint:0xc84224},
  {fraction:.512,side:1,name:'Bluebonnet Root Beer',stem:'bluebonnet',tint:0x2a659b},
  {fraction:.586,side:1,name:'Rig Rat Tools',stem:'rig-rat',tint:0xd08727},
  {fraction:.691,side:1,name:'Longhorn Lube',stem:'longhorn-lube',tint:0x213e68},
  {fraction:.803,side:1,name:'High Noon Boots',stem:'high-noon',tint:0xb44b27},
  {fraction:.908,side:-1,name:'Red Jack Motor Oil',stem:'red-jack',tint:0xd13624}
];
