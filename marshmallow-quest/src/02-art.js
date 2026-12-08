// ---------- pixel art helpers ----------
const PAL={'.':null,'K':'#1a0d12','W':'#fffaf0','w':'#efe0cc','g':'#d6b08a','b':'#8a5a2a','d':'#4a2a14',
  'X':'#5a0a14','R':'#c41e1e','r':'#ff3b1f','O':'#ff8c1a','Y':'#ffd23f','y':'#fff5a8',
  'S':'#a8a8c4','s':'#6a6a88','z':'#3c3c52','k':'#1e1e2c','M':'#d6a63a','m':'#f4d26a',
  'B':'#3e6fd8','L':'#8fc0ff','I':'#bfefff','i':'#ffffff','P':'#ff5aa5','p':'#ffb6d9','G':'#3fa34d','E':'#246b2e','C':'#7a2a2a','c':'#b03030','T':'#2a1a14'};
function spr(rows,pal=PAL){const h=rows.length,w=Math.max(...rows.map(r=>r.length));const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
  for(let j=0;j<h;j++)for(let i=0;i<rows[j].length;i++){const col=pal[rows[j][i]];if(col){x.fillStyle=col;x.fillRect(i,j,1,1);}}return c;}
function flipX(c){const o=document.createElement('canvas');o.width=c.width;o.height=c.height;const x=o.getContext('2d');x.translate(c.width,0);x.scale(-1,1);x.drawImage(c,0,0);return o;}

// Ember: a living flame with a face. Two flicker frames.
const EMBER=[spr([
'.......X........','......XrX.......','.....XrOrX......','....XrOYOrX.....','....XrOYOrX.....','...XrOYYYOrX....','...XrOYyYOrX....','..XrOYKYKYOrX...',
'..XrOYyyyYOrX...','..XrOYYKYYOrX...','..XrrOYYYOrrX...','..XRrrOOOrrRX...','...XRrrrrrRX....','....XXRRRXX.....','......XXX.......','................']),
spr(['........X.......','.....X.XrX......','....XrXrOrX.....','....XrOrYOrX....','...XrOYOYOrX....','...XrOYYYOrX....','...XrOYyYOrX....','..XrOYKYKYOrX...',
'..XrOYyyyYOrX...','..XrOYYKYYOrX...','..XrrOYYYOrrX...','..XRrrOOOrrRX...','...XRrrrrrRX....','....XXRRRXX.....','......XXX.......','................'])];
// Torch Knight: armored soldier with a burning plume, red cape and gold shield.
const KNIGHT=[spr([
'......XrX.......','.....XrOrX......','.....XrYrX......','....kSSSSSk.....','...kSSSSSSSk....','...kSszzzzSk....','...kSsOYYOSk....','...kSszzzzSk....',
'..kkksSSSskkk...','.kCCkSSSSSkMMk..','.kccksSSSskMmk..','.kCCksSSSskMMk..','..kkkzSSSzkkk...','....ksz.zsk.....','....kss.ssk.....','....kkk.kkk.....']),
spr(['.......Xr.......','.....XrOrX......','.....XrYOX......','....kSSSSSk.....','...kSSSSSSSk....','...kSszzzzSk....','...kSsOYYOSk....','...kSszzzzSk....',
'..kkksSSSskkk...','.kCCkSSSSSkMMk..','.kccksSSSskMmk..','.kCCksSSSskMMk..','..kkkzSSSzkkk...','...ksz...zsk....','...kss...ssk....','...kkk...kkk....'])];
// Pyre Lord: 32x32 crowned fire demon in black iron armor.
const BOSS=[spr([
'...........X........X...........','..........XrX......XrX..........','.....X....XrOX....XOrX....X.....','....XrX..XrOYX....XYOrX..XrX....','....XrOX.XrOYOX..XOYOrX.XOrX....',
'.....XrOXXrOYYOXXOYYOrXXOrX.....','.....XrOOrOYYYYOOYYYYOrOOrX.....','......XrOOYYYYYYYYYYYYOOrX......','......XrOYYYyyYYYYyyYYYOrX......','.....XrOYYYyKKyYYyKKyYYYOrX.....',
'.....XrOYYYyKKyYYyKKyYYYOrX.....','.....XrOYYYYyyYYYYyyYYYYOrX.....','.....XrOYYYYYYYYYYYYYYYYOrX.....','......XrOYYYKKKKKKKKYYYOrX......','......XrOYYYYKyKyKyYYYYOrX......',
'.......XrOOYYYYYYYYYYOOrX.......','........XrrOOOOOOOOOOrrX........','.........XXXrrrrrrrrXXX.........','......kkkkkzzzzzzzzzzkkkkk......','....kkzzzzkzzSSSSSSzzkzzzzkk....',
'...kzzzzzzkzSSSSSSSSzkzzzzzzk...','...kzMMzzzkzSSzzzzSSzkzzzMMzk...','...kzMMzzzkzSzzMMzzSzkzzzMMzk...','...kzzzzzzkzSzzMMzzSzkzzzzzzk...','....kkkkkkkzSSzzzzSSzkkkkkkk....',
'.......kzzzzSSSSSSSSzzzzk.......','......kzzzkkzzzzzzzzkkzzzk......','......kzzk..kzzzzzzk..kzzk......','.....kzzzk..kzzzzzzk..kzzzk.....','.....kkkk...kkkkkkkk...kkkk.....',
'................................','................................']),
spr([
'..........X..........X..........','..........XrX.......XrX.........','.....X...XrOX......XOrX..X......','....XrX..XrOYX....XYOrX.XrX.....','....XrOX.XrOYOX..XOYOrXXOrX.....',
'.....XrOXXrOYYOXXOYYOrXXOrX.....','.....XrOOrOYYYYOOYYYYOrOOrX.....','......XrOOYYYYYYYYYYYYOOrX......','......XrOYYYyyYYYYyyYYYOrX......','.....XrOYYYyKKyYYyKKyYYYOrX.....',
'.....XrOYYYyKKyYYyKKyYYYOrX.....','.....XrOYYYYyyYYYYyyYYYYOrX.....','.....XrOYYYYYYYYYYYYYYYYOrX.....','......XrOYYYKKKKKKKKYYYOrX......','......XrOYYYYKyKyKyYYYYOrX......',
'.......XrOOYYYYYYYYYYOOrX.......','........XrrOOOOOOOOOOrrX........','.........XXXrrrrrrrrXXX.........','......kkkkkzzzzzzzzzzkkkkk......','....kkzzzzkzzSSSSSSzzkzzzzkk....',
'...kzzzzzzkzSSSSSSSSzkzzzzzzk...','...kzMMzzzkzSSzzzzSSzkzzzMMzk...','...kzMMzzzkzSzzMMzzSzkzzzMMzk...','...kzzzzzzkzSzzMMzzSzkzzzzzzk...','....kkkkkkkzSSzzzzSSzkkkkkkk....',
'.......kzzzzSSSSSSSSzzzzk.......','......kzzzkkzzzzzzzzkkzzzk......','......kzzk..kzzzzzzk..kzzk......','......kzzk..kzzzzzzk..kzzk......','.....kkkkk..kkkkkkkk..kkkkk.....',
'................................','................................'])];
const CHEST=spr(['................','..KKKKKKKKKKKK..','.KbggggggggggbK.','.KbgggggggggbbK.','.KbbbbbbbbbbbbK.','.KKKKKKKKKKKKKK.','.KbbbbbKMMKbbbK.','.KbbbbbKmMKbbbK.',
'.KbbbbbbKKbbbbK.','.KddbbbbbbbbddK.','.KKKKKKKKKKKKKK.','..KKKKKKKKKKKK..','................','................','................','................']);
const CHEST_OPEN=spr(['................','................','..KKKKKKKKKKKK..','.KddddddddddddK.','.KKKKKKKKKKKKKK.','.KTTTTTTTTTTTTK.','.KTTTTTKMMKTTTK.','.KbbbbbKmMKbbbK.',
'.KbbbbbbKKbbbbK.','.KddbbbbbbbbddK.','.KKKKKKKKKKKKKK.','..KKKKKKKKKKKK..','................','................','................','................']);
const SWORD=spr(['.......K........','......KiK.......','......KiIK......','......KiIK......','......KiIK......','......KiIK......','......KiIK......','......KiIK......','......KiIK......','....KKKKKKKK....','....KMmmmmMK....','.....KKbbKK.....','......KbbK......','......KbbK......','.....KMMMMK.....','......KKKK......']);
const SPEAR=spr(['.......K........','......KLK.......','.....KLIBK......','.....KLIBK......','......KLK.......','.....KMmMK......','......KbK.......','......KbK.......','......KbK.......','......KbK.......','......KbK.......','......KbK.......','......KbK.......','......KbK.......','......KbK.......','.......K........']);
const JAR=spr(['................','.....KKKKKK.....','....KpPPPPpK....','....KPppppPK....','....KKKKKKKK....','...KWwWWWWwWK...','...KwpWWWWpwK...','...KWWWpWWWWK...','...KWWWWWWpWK...','...KwWpWWWWwK...','....KwWWWWwK....','.....KKKKKK.....','................','................','................','................']);
const CAGE_WOOD=spr(['.KKKKKKKKKKKKKK.','.KbggbggbggbggK.','.Kd..d..d..d..K.','.Kd..d..d..d..K.','.KKKKKKKKKKKKKK.','.Kd..d..d..d..K.','.Kd..d..d..d..K.','.Kd..d..d..d..K.',
'.KKKKKKKKKKKKKK.','.Kd..d..d..d..K.','.Kd..d..d..d..K.','.Kd..d..d..d..K.','.KKKKKKKKKKKKKK.','.Kd..d..d..d..K.','.KbbbbbbbbbbbbK.','.KKKKKKKKKKKKKK.']);
const FIREBALL=[spr(['..XX..','.XOrX.','XOYyOX','XOYYOX','.XrOX.','..XX..']),spr(['..XX..','.XrOX.','XOYYOX','XOyYOX','.XOrX.','..XX..'])];
const SIGN=spr(['................','..KKKKKKKKKKKK..','.KggggggggggggK.','.KgbbgbbbgbbggK.','.KggggggggggggK.','.KgbbbgbbgbbggK.','.KggggggggggggK.','..KKKKKKKKKKKK..','......KddK......','......KddK......','......KddK......','......KddK......','................','................','................','................']);
const BUSH=spr(['....KKKKKK......','..KKEGGGGEKK....','.KEGGGGGGGGEK...','.KGGGGGGGGGGK...','KEGGGEGGGGGGEK..','KGGGGGGGEGGGGK..','KEGGGGGGGGGGEK..','.KEGGGGEGGGEK...','..KKEEEEEEKK....','....KKKKKK......']);
const MUSHROOM=spr(['..KKKK..','.KrWrrK.','KrrrWrrK','KKKKKKKK','..KwwK..','..KwwK..','..KKKK..']);
// Fire slime: a bouncing blob of molten jelly.
const SLIME=[spr(['................','................','.....XXXXXX.....','...XXrrOOrrXX...','..XrrOOYYOOrrX..','..XrOYKYYKYOrX..','.XrOOYYYYYYOOrX.','.XrOYYKKKKYYOrX.','.XrrOOYYYYOOrrX.','.XRrrrOOOOrrrRX.','..XRRrrrrrrRRX..','...XXXXXXXXXX...','................','................','................','................']),
  spr(['................','................','................','................','......XXXX......','....XXrOOrXX....','...XrOYKKYOrX...','..XrOYYYYYYOrX..','.XrOOYKKKKYOOrX.','.XrrOOYYYYOOrrX.','XRrrrrOOOOrrrrRX','XRRRrrrrrrrrRRRX','.XXXXXXXXXXXXXX.','................','................','................'])];
// Fire bat: wings of flame, dives when lined up with you.
const BAT=[spr(['................','XX............XX','XrX..........XrX','XrrX...XX...XrrX','XOrrX.XXXX.XrrOX','.XOrrXXKKXXrrOX.','..XOOXrYYrXOOX..','...XXrYKKYrXX...','.....XrYYrX.....','......XrrX......','.......XX.......','................','................','................','................','................']),
  spr(['................','................','................','.......XX.......','......XXXX......','XXXXX.XKKX.XXXXX','XrrrrXrYYrXrrrrX','.XOOrrrYKKYrrOOX','..XXOOOYYYOOOXX.','....XXXrrXXX....','......XrrX......','.......XX.......','................','................','................','................'])];
// Lava snail: slow, leaves a burning trail.
const SNAIL=[spr(['................','................','......XXXXX.....','.....XRrrrRX....','....XRrOOOrRX...','...XRrOYYYOrRX..','...XRrOYKYOrRX..','...XRrrOOOrrRX..','..XXRRrrrrrRRXX.','.XzzzXXRRRXXzzzX','XzSSzzzzzzzzzSzX','XzSKzzSSSSzzzKzX','XzzzzzzzzzzzzzzX','.XXXXXXXXXXXXXX.','................','................']),
  spr(['................','................','......XXXXX.....','.....XRrrrRX....','....XRrOOOrRX...','...XRrOYYYOrRX..','...XRrOYKYOrRX..','...XRrrOOOrrRX..','..XXRRrrrrrRRXX.','.XzzzXXRRRXXzzzX','XzzzzzzzzzzzzzzX','XzSKzzSSSSzzzKzX','XzSSzzzzzzzzzSzX','.XXXXXXXXXXXXXX.','................','................'])];
// Magma Toad: cave mid-boss, 24x24. Sword can hurt it.
const TOAD=[spr(['........XXXXXXXX........','......XXRrrrrrrRXX......','.....XRrrOOOOOOrrRX.....','....XRrOOYKYYKYOOrRX....','....XRrOOYyYYyYOOrRX....','...XRrrOOOOOOOOOOrrRX...','...XRrOOOOOOOOOOOOrRX...','..XRrrOOYYYYYYYYOOrrRX..','..XRrOOYYYYYYYYYYOOrRX..','..XRrOOYYKKKKKKYYOOrRX..','..XRrrOOYYYYYYYYOOrrRX..','.XRrrrrOOOOOOOOOOrrrrRX.','.XRrrrrrrrrrrrrrrrrrrRX.','.XRRrrrrrrrrrrrrrrrrRRX.','.XXRRRrrrrrrrrrrrrRRRXX.','..XXRRRRRRRRRRRRRRRRXX..','...XzzXXXXXXXXXXXXzzX...','..XzzzzX........XzzzzX..','..XzSzzzX......XzzzSzX..','..XzzzzzX......XzzzzzX..','...XXXXX........XXXXX...','........................','........................','........................']),
  spr(['........................','........XXXXXXXX........','......XXRrrrrrrRXX......','.....XRrrOOOOOOrrRX.....','....XRrOOYKYYKYOOrRX....','....XRrOOYyYYyYOOrRX....','...XRrrOOOOOOOOOOrrRX...','...XRrOOOOOOOOOOOOrRX...','..XRrrOOYYYYYYYYOOrrRX..','..XRrOOYYYYYYYYYYOOrRX..','..XRrOOYYKKKKKKYYOOrRX..','..XRrrOOYYYYYYYYOOrrRX..','.XRrrrrOOOOOOOOOOrrrrRX.','.XRrrrrrrrrrrrrrrrrrrRX.','.XRRrrrrrrrrrrrrrrrrRRX.','.XXRRRrrrrrrrrrrrrRRRXX.','..XXRRRRRRRRRRRRRRRRXX..','.XzzXXXXXXXXXXXXXXXXzzX.','XzzzzX............XzzzzX','XzSzzzX..........XzzzSzX','XzzzzzX..........XzzzzzX','.XXXXX............XXXXX.','........................','........................'])];
const BLOCK=spr(['KKKKKKKKKKKKKKKK','KSSSSSSSSSSSSSsK','KSssssssssssssskK','KSsSSSSSSSSSSsk','KSsSssssssssSsk','KSsSsKKKKKKsSsk','KSsSsKssssKsSsk','KSsSsKsMMsKsSsk','KSsSsKsMMsKsSsk','KSsSsKssssKsSsk','KSsSsKKKKKKsSsk','KSsSssssssssSsk','KSsSSSSSSSSSSsk','KSsssssssssssskK','KkkkkkkkkkkkkkkK','KKKKKKKKKKKKKKKK'].map(r=>r.padEnd(16,'K')));
const DONUT=spr(['................','................','....KKKKKKKK....','...KMmmmmmmMK...','..KMmPmmmmPmMK..','..KmmmKKKKmmmK..','..KMmPK..KmPMK..','..KmmmK..KmmmK..','..KMmmKKKKmPMK..','..KmPmmmmmmmmK..','...KMmmPmmmMK...','....KKKKKKKK....','................','................','................','................']);
const SPRINKLE=spr(['......KK........','.....KmMK.......','....KmMMK.......','...KmMMK........','..KmMMK.........','..KMMK..........','...KK...........']);
const BRAZIER=spr(['................','................','................','................','................','................','..KKKKKKKKKKKK..','.KzSSSSSSSSSSzK.','.KzzzzzzzzzzzzK.','..KKzzzzzzzzKK..','....KzSSSSzK....','....KzzzzzzK....','...KzzzzzzzzK...','..KzSSSSSSSSzK..','..KKKKKKKKKKKK..','................']);
const VENT=spr(['KKKKKKKKKKKKKKKK','KzzzzzzzzzzzzzzK','KzkkkkkkkkkkkkzK','KzkzzzzzzzzzzkzK','KzkzKKKKKKKKzkzK','KzkzKkkkkkkKzkzK','KzkzKkKKKKkKzkzK','KzkzKkKzzKkKzkzK','KzkzKkKzzKkKzkzK','KzkzKkKKKKkKzkzK','KzkzKkkkkkkKzkzK','KzkzKKKKKKKKzkzK','KzkzzzzzzzzzzkzK','KzkkkkkkkkkkkkzK','KzzzzzzzzzzzzzzK','KKKKKKKKKKKKKKKK']);
const LEAF=[spr(['.GG','GEG','GG.']),spr(['MmM','mM.','...']),spr(['.Yy','Yy.','...'])];

// palette swaps: blue flame and candle knight
const BLUEPAL=Object.assign({},PAL,{X:'#0a1a5a',R:'#1e4ac4',r:'#3e8cff',O:'#7fc8ff',Y:'#cfefff',y:'#ffffff'});
const BLUE=[spr(['.......X........','......XrX.......','.....XrOrX......','....XrOYOrX.....','....XrOYOrX.....','...XrOYYYOrX....','...XrOYyYOrX....','..XrOYKYKYOrX...','..XrOYyyyYOrX...','..XrOYYKYYOrX...','..XrrOYYYOrrX...','..XRrrOOOrrRX...','...XRrrrrrRX....','....XXRRRXX.....','......XXX.......','................'],BLUEPAL),
  spr(['........X.......','.....X.XrX......','....XrXrOrX.....','....XrOrYOrX....','...XrOYOYOrX....','...XrOYYYOrX....','...XrOYyYOrX....','..XrOYKYKYOrX...','..XrOYyyyYOrX...','..XrOYYKYYOrX...','..XrrOYYYOrrX...','..XRrrOOOrrRX...','...XRrrrrrRX....','....XXRRRXX.....','......XXX.......','................'],BLUEPAL)];
const CANDLEPAL=Object.assign({},PAL,{S:'#fff6d8',s:'#d9c08a',z:'#8a6a3a',C:'#d6a63a',c:'#f4d26a'});
const CANDLE=[spr(['......XrX.......','.....XrOrX......','.....XrYrX......','....kSSSSSk.....','...kSSSSSSSk....','...kSszzzzSk....','...kSsOYYOSk....','...kSszzzzSk....','..kkksSSSskkk...','.kCCkSSSSSkMMk..','.kccksSSSskMmk..','.kCCksSSSskMMk..','..kkkzSSSzkkk...','....ksz.zsk.....','....kss.ssk.....','....kkk.kkk.....'],CANDLEPAL),
  spr(['.......Xr.......','.....XrOrX......','.....XrYOX......','....kSSSSSk.....','...kSSSSSSSk....','...kSszzzzSk....','...kSsOYYOSk....','...kSszzzzSk....','..kkksSSSskkk...','.kCCkSSSSSkMMk..','.kccksSSSskMmk..','.kCCksSSSskMMk..','..kkkzSSSzkkk...','...ksz...zsk....','...kss...ssk....','...kkk...kkk....'],CANDLEPAL)];
const WISP=[spr(['....XX....','...XLIX...','..XLIiLX..','..XLIiIX..','.XLIKIIKX.','.XLIIIIIX.','.XBLIiILX.','..XBLLLX..','...XBBX...','....XX....'],BLUEPAL),spr(['.....X....','....XLX...','..XXLILX..','..XLIiIX..','.XLIKIIKX.','.XLIIIiIX.','.XBLIIILX.','..XBLLLX..','...XBBX...','....XX....'],BLUEPAL)];
const SNOWPAL=Object.assign({},PAL,{X:'#2a4a7a',R:'#8fc0ff',r:'#bfefff',O:'#e6fbff',Y:'#ffffff',y:'#ffffff'});
const SNOWSLIME=[spr(['................','................','.....XXXXXX.....','...XXrrOOrrXX...','..XrrOOYYOOrrX..','..XrOYKYYKYOrX..','.XrOOYYYYYYOOrX.','.XrOYYKKKKYYOrX.','.XrrOOYYYYOOrrX.','.XRrrrOOOOrrrRX.','..XRRrrrrrrRRX..','...XXXXXXXXXX...','................','................','................','................'],SNOWPAL),
  spr(['................','................','................','................','......XXXX......','....XXrOOrXX....','...XrOYKKYOrX...','..XrOYYYYYYOrX..','.XrOOYKKKKYOOrX.','.XrrOOYYYYOOrrX.','XRrrrrOOOOrrrrRX','XRRRrrrrrrrrRRRX','.XXXXXXXXXXXXXX.','................','................','................'],SNOWPAL)];
const ICEBATPAL=Object.assign({},BLUEPAL,{K:'#1a0d12'});const ICEBAT=[spr(['................','XX............XX','XrX..........XrX','XrrX...XX...XrrX','XOrrX.XXXX.XrrOX','.XOrrXXKKXXrrOX.','..XOOXrYYrXOOX..','...XXrYKKYrXX...','.....XrYYrX.....','......XrrX......','.......XX.......','................','................','................','................','................'],ICEBATPAL),spr(['................','................','................','.......XX.......','......XXXX......','XXXXX.XKKX.XXXXX','XrrrrXrYYrXrrrrX','.XOOrrrYKKYrrOOX','..XXOOOYYYOOOXX.','....XXXrrXXX....','......XrrX......','.......XX.......','................','................','................','................'],ICEBATPAL)];
const MARSHALPAL=Object.assign({},PAL,{X:'#1a2a5a',r:'#8fc0ff',O:'#bfefff',Y:'#ffffff',S:'#e6fbff',s:'#9fc8ff',z:'#3e6fd8',k:'#1a2a5a',C:'#5a8fe6',c:'#8fc0ff',M:'#bfefff',m:'#ffffff'});
const MARSHAL=[spr(['......XrX.......','.....XrOrX......','.....XrYrX......','....kSSSSSk.....','...kSSSSSSSk....','...kSszzzzSk....','...kSsOYYOSk....','...kSszzzzSk....','..kkksSSSskkk...','.kCCkSSSSSkMMk..','.kccksSSSskMmk..','.kCCksSSSskMMk..','..kkkzSSSzkkk...','....ksz.zsk.....','....kss.ssk.....','....kkk.kkk.....'],MARSHALPAL),spr(['.......Xr.......','.....XrOrX......','.....XrYOX......','....kSSSSSk.....','...kSSSSSSSk....','...kSszzzzSk....','...kSsOYYOSk....','...kSszzzzSk....','..kkksSSSskkk...','.kCCkSSSSSkMMk..','.kccksSSSskMmk..','.kCCksSSSskMMk..','..kkkzSSSzkkk...','...ksz...zsk....','...kss...ssk....','...kkk...kkk....'],MARSHALPAL)];const MARSHAL_L=MARSHAL.map(flipX);
const CRAB=[spr(['................','..XX........XX..','.XOOX......XOOX.','XOYYOX....XOYYOX','XOYYOX....XOYYOX','.XOOXXXXXXXXOOX.','..XXOOOOOOOOXX..','..XOOKOOOOKOOX..','.XOOOOOOOOOOOOX.','.XOYOOOOOOOOYOX.','.XOOOOOOOOOOOOX.','..XXOOOOOOOOXX..','..X.XX.XX.XX.X..','..X..X.X..X..X..','................','................'],Object.assign({},PAL,{X:'#5a2a0a',O:'#e07a1a',Y:'#ffb347',K:'#1a0d12'})),
  spr(['................','..XX........XX..','.XOOX......XOOX.','XOYYOX....XOYYOX','.XOOX......XOOX.','.XOOXXXXXXXXOOX.','..XXOOOOOOOOXX..','..XOOKOOOOKOOX..','.XOOOOOOOOOOOOX.','.XOYOOOOOOOOYOX.','.XOOOOOOOOOOOOX.','..XXOOOOOOOOXX..','..XX.XX.XX.XX...','...X.X.X.X.X....','................','................'],Object.assign({},PAL,{X:'#5a2a0a',O:'#e07a1a',Y:'#ffb347',K:'#1a0d12'}))];const CRAB_L=CRAB.map(flipX);
const GULL=[spr(['................','................','......XXX.......','.....XiiiXXX....','....XiiiiiiiXX..','XX..XiKiiiiiiiOX','.XXXiiiiiiiiiiX.','..XiiiiiiiiiiX..','..XSSSiiiiiiX...','...XSSSiiiiX....','....XXXiiiX.....','.......XXX......','.......X.X......','......XO.XO.....','................','................'],Object.assign({},PAL,{X:'#2a2a3c',i:'#ffffff',S:'#b8bcd0',O:'#ff8c1a',K:'#1a0d12'})),
  spr(['................','................','......XXX.......','.....XiiiXXX....','....XiiiiiiiXX..','....XiKiiiiiiiOX','..XXXiiiiiiiiX..','XXiiiiiiiiiiiX..','.XSSSiiiiiiiX...','..XXSSSiiiiX....','....XXXiiiX.....','.......XXX......','.......X.X......','......XO.XO.....','................','................'],Object.assign({},PAL,{X:'#2a2a3c',i:'#ffffff',S:'#b8bcd0',O:'#ff8c1a',K:'#1a0d12'}))];
const CRUMB=[spr(['................','................','.....XXXXX......','...XXddddXXX....','..XdddOddddddX..','.XddddddddYddX..','.XdOdddddddddX..','.XddddddddddOX..','.XdddYddddddddX.','..XdddddOdddX...','..XXdddddddXX...','....XXXXXXX.....','................','................','................','................'],Object.assign({},PAL,{X:'#1a0d12',d:'#4a2a14',O:'#ff8c1a',Y:'#ffd23f'})),
  spr(['................','................','.....XXXXX......','...XXddddXXX....','..XdddddddddX...','.XdddYdddddOdX..','.XdddddddddddX..','.XdOddddddddddX.','.XdddddddYdddX..','..XddddOddddX...','..XXdddddddXX...','....XXXXXXX.....','................','................','................','................'],Object.assign({},PAL,{X:'#1a0d12',d:'#4a2a14',O:'#ff8c1a',Y:'#ffd23f'}))];
const OVENPAL=Object.assign({},PAL,{z:'#1a0d12',S:'#8a3a2a',s:'#5a2418',h:'#a84a36',K:'#ffd23f',O:'#ff8c1a',Y:'#ffd23f',r:'#ff3b1f'});
const OVENLORD=[spr(['........zzzzzzzz........','.......zSShSSSSSz.......','......zSSSSSSSSSSz......','..zzzzzSSSSSSSSSSzzzzz..','.zSSSSSSSSSSSSSSSSSSSSz.','.zSssKKssSSSSSSssKKssSz.','.zSssKKssSSSSSSssKKssSz.','.zSShSSSSSSSSSSSSSShSSz.','.zSSzzzzzzzzzzzzzzzzSSz.','.zSSzOOOOOOOOOOOOOOzSSz.','.zSSzOYYOOYYOOYYOOOzSSz.','.zSSzOOYYOOYYOOYYOOzSSz.','.zSSzOOOOOOOOOOOOOOzSSz.','.zSSzzzzzzzzzzzzzzzzSSz.','.zSSSSSSSSSSSSSSSSSSSSz.','.zSShSSSSSSSSSSSSSShSSz.','..zzzzzzzzzzzzzzzzzzzz..','...zssz..........zssz...','...zssz..........zssz...','...zzzz..........zzzz...'],OVENPAL),
  spr(['........zzzzzzzz........','.......zSShSSSSSz.......','......zSSSSSSSSSSz......','..zzzzzSSSSSSSSSSzzzzz..','.zSSSSSSSSSSSSSSSSSSSSz.','.zSssKKssSSSSSSssKKssSz.','.zSssKKssSSSSSSssKKssSz.','.zSShSSSSSSSSSSSSSShSSz.','.zSzzzzzzzzzzzzzzzzzzSz.','.zSzrrOOOrrOOOrrOOOrrzSz','.zSzOYYOOYYOOYYOOYYOOzSz','.zSzOOYYrrYYrrYYrrYYOzSz','.zSzrrOOOrrOOOrrOOOrrzSz','.zSzzzzzzzzzzzzzzzzzzSz.','.zSSSSSSSSSSSSSSSSSSSSz.','.zSShSSSSSSSSSSSSSShSSz.','..zzzzzzzzzzzzzzzzzzzz..','...zssz..........zssz...','...zssz..........zssz...','...zzzz..........zzzz...'],OVENPAL)];const OVENLORD_L=OVENLORD.map(flipX);
const JELLY=[spr(['................','.....XXXXXX.....','...XXOOOOOOXX...','..XOOOYYYYOOOX..','..XOOYKYYKYOOX..','..XOOOYYYYOOOX..','..XXOOOOOOOOXX..','...X.X.X.X.X....','...X.X.X.X.X....','....X...X.X.....','................','................','................','................','................','................'],Object.assign({},PAL,{X:'#8a4a1a',O:'#f0a040',Y:'#ffd98a',K:'#1a0d12'})),
  spr(['................','................','.....XXXXXX.....','...XXOOOOOOXX...','..XOOOYYYYOOOX..','..XOOYKYYKYOOX..','..XXOOOOOOOOXX..','....X.X.X.X.....','...X.X.X.X.X....','...X...X...X....','................','................','................','................','................','................'],Object.assign({},PAL,{X:'#8a4a1a',O:'#f0a040',Y:'#ffd98a',K:'#1a0d12'}))];
const KRAKEN=[spr(['........XXXXXXXX........','......XXOOOOOOOOXX......','.....XOOOOOOOOOOOOX.....','....XOOOOOOOOOOOOOOX....','...XOOOOOOOOOOOOOOOOX...','...XOOOYYYOOOOYYYOOOX...','...XOOYKKYOOOOYKKYOOX...','...XOOYKKYOOOOYKKYOOX...','...XOOOYYYOOOOYYYOOOX...','...XOOOOOOOOOOOOOOOOX...','...XOOOOOOOKKOOOOOOOX...','....XOOOOOKOOKOOOOOX....','....XOOOOOOOOOOOOOOX....','.....XXOOOOOOOOOOXX.....','......XXXXOOOOXXXX......','..XX.....XOOOOX.....XX..','.XOOX...XOOOOOOX...XOOX.','XOOOOX.XOOOOOOOOX.XOOOOX','XOOOOXXOOOOXXOOOOXXOOOOX','.XOOOOOOOOX..XOOOOOOOOX.','..XOOOOOOX....XOOOOOOX..','...XXXXXX......XXXXXX...','........................','........................'],Object.assign({},PAL,{X:'#3a1a4a',O:'#8a4aa0',Y:'#ffd98a',K:'#1a0d12'})),
  spr(['........XXXXXXXX........','......XXOOOOOOOOXX......','.....XOOOOOOOOOOOOX.....','....XOOOOOOOOOOOOOOX....','...XOOOOOOOOOOOOOOOOX...','...XOOOYYYOOOOYYYOOOX...','...XOOYKKYOOOOYKKYOOX...','...XOOYKKYOOOOYKKYOOX...','...XOOOYYYOOOOYYYOOOX...','...XOOOOOOOOOOOOOOOOX...','...XOOOOOOOKKOOOOOOOX...','....XOOOOOKOOKOOOOOX....','....XOOOOOOOOOOOOOOX....','.....XXOOOOOOOOOOXX.....','......XXXXOOOOXXXX......','...XX...XOOOOOOX...XX...','..XOOX.XOOOOOOOOX.XOOX..','.XOOOOXXOOOOXXOOOOXXOOX.','XOOOOOOOOOOX..XOOOOOOOOX','.XOOOOOOOOX....XOOOOOOX.','..XXXXXXXX......XXXXXX..','........................','........................','........................'],Object.assign({},PAL,{X:'#3a1a4a',O:'#8a4aa0',Y:'#ffd98a',K:'#1a0d12'}))];
const TENT=[spr(['................','................','................','................','................','................','......XXX.......','.....XOOOX......','....XOOOOOX.....','....XOYOOOX.....','....XOOOOOX.....','...XOOOOOOOX....','...XOOYOOOOX....','..XOOOOOOOOOX...','..XXXXXXXXXXX...','................'],Object.assign({},PAL,{X:'#3a1a4a',O:'#8a4aa0',Y:'#c98ad8'})),
  spr(['......XXX.......','.....XOOOX......','....XOOOOOX.....','....XOYOOOX.....','....XOOOOOX.....','...XOOOOOOOX....','...XOOYOOOOX....','...XOOOOOOOX....','..XOOOOOOOOOX...','..XOOYOOOOOOX...','..XOOOOOOOOOX...','.XOOOOOOOOOOOX..','.XOOOOYOOOOOOX..','.XOOOOOOOOOOOX..','.XXXXXXXXXXXXX..','................'],Object.assign({},PAL,{X:'#3a1a4a',O:'#8a4aa0',Y:'#c98ad8'}))];
const COMPASS=spr(['................','.....KKKKKK.....','...KKMmmmmMKK...','..KMmWWWWWWmMK..','..KmWWWrWWWWmK..','.KMWWWWrWWWWWMK.','.KmWWWWrWWWWWmK.','.KmWWrrKrrWWWmK.','.KmWWWWBWWWWWmK.','.KMWWWWBWWWWWMK.','..KmWWWBWWWWmK..','..KMmWWWWWWmMK..','...KKMmmmmMKK...','.....KKKKKK.....','................','................']);
const MITTEN=spr(['................','....KKKKK.......','...KPppppK......','..KPppppppK.....','..KPppppppK.....','.KKPppppppK.....','KPpKppppppK.....','KPppppppppK.....','.KKKKKKKKKK.....','..KWWWWWWK......','..KWwwwwWK......','..KKKKKKKK......','................','................','................','................']);
const KNIGHT_L=KNIGHT.map(flipX),CANDLE_L=CANDLE.map(flipX),SNAIL_L=SNAIL.map(flipX),TOAD_L=TOAD.map(flipX);
const COIN=[spr(['..KKKK..','.KmMMmK.','KmMPPMmK','KMPmmPMK','KMPmmPMK','KmMPPMmK','.KmMMmK.','..KKKK..']),spr(['...KK...','..KmMK..','..KMPK..','..KMmK..','..KMmK..','..KMPK..','..KmMK..','...KK...'])];
const FROST=spr(['................','.....KKKKKK.....','....KLIIIILK....','....KIiiiiIK....','....KKKKKKKK....','...KBLLLLLLBK...','...KLBLLLLBLK...','...KLLLiLLLLK...','...KLLLLLLiLK...','...KLBLiLLLBK...','....KLLLLLLK....','.....KKKKKK.....','................','................','................','................']);
const SEAL=spr(['....KKKKKKKK....','...KMmmmmmmMK...','..KMmWWWWWWmMK..','.KMmWwWWWWwWmMK.','.KmWWWKWWKWWWmK.','.KmWWWWWWWWWWmK.','.KmWWWWKKWWWWmK.','.KMmWWWWWWWWmMK.','..KMmWWWWWWmMK..','...KMmmmmmmMK...','....KKKKKKKK....','......KMMK......','.....KMmmMK.....','.....KMmmMK.....','......KKKK......','................']);
const ASH=spr(['................','................','................','................','................','................','.....zz.zz......','...zzkkzkkzz....','..zkkkzkkkkkz...','..zkkkkkkkkkz...','...zzkkkkkzz....','.....zzzzz......','................','................','................','................']);
const CAMPFIRE=spr(['................','................','................','................','................','................','................','................','................','.....dbbdbbd....','..dbbbbbbbbbbd..','.dbbdbbbbbbbbbd.','..d.dbbdbbd.d...','....d..d..d.....','................','................']);
const SHELF=spr(['KKKKKKKKKKKKKKKK','KbggggggggggggbK','KbbbbbbbbbbbbbbK','KKKKKKKKKKKKKKKK','....Kd....dK....','....Kd....dK....','....Kd....dK....','................','................','................','................','................','................','................','................','................']);
const PEDESTAL=spr(['................','................','....KKKKKKKK....','...KSSSSSSSSK...','...KSsssssssK...','...KKKKKKKKKK...','....KssSSssK....','....KssSSssK....','....KssSSssK....','....KssSSssK....','...KsSSSSSSsK...','..KzzzzzzzzzzK..','..KKKKKKKKKKKK..','................','................','................']);
const LAMP=spr(['......KK........','.....KMMK.......','....KKKKKK......','....KyYYyK......','....KYyyYK......','....KyYYyK......','....KKKKKK......','.....KzzK.......','................','................','................','................','................','................','................','................']);
const BED=spr(['KKKKKKKKKKKKKKKK','KbWWWWWWWWWWWWbK','KbWWWWWWWWWWWWbK','KbKKKKKKKKKKKKbK','KbccccccccccccbK','KbCCccccccccCCbK','KbccccccccccccbK','KbccccccccccccbK','KbccccccccccccbK','KbccccccccccccbK','KbCCccccccccCCbK','KbccccccccccccbK','KbccccccccccccbK','KbbbbbbbbbbbbbbK','KKKKKKKKKKKKKKKK','Kd............dK']);
const CRYSTAL=spr(['.......KK.......','......KIiK......','.....KLIiIK.....','.....KLIILK.....','....KBLILIBK....','....KBLLLLBK....','....KBBLLBBK....','.....KBBBBK.....','......KKKK......','................','................','................','................','................','................','................']);

// Marshmallow body drawn procedurally so it can toast from white to brown to char.
function toastColor(t){const stops=[[255,250,240],[255,226,186],[222,166,84],[132,74,26],[38,20,16]];
  const s=Math.min(3.999,Math.max(0,t)*4),i=Math.floor(s),f=s-i;const a=stops[i],b=stops[i+1];
  return `rgb(${a[0]+(b[0]-a[0])*f|0},${a[1]+(b[1]-a[1])*f|0},${a[2]+(b[2]-a[2])*f|0})`;}
function shade(c,k){const m=c.match(/\d+/g).map(Number);return `rgb(${Math.min(255,m[0]*k)|0},${Math.min(255,m[1]*k)|0},${Math.min(255,m[2]*k)|0})`;}
// dir: 0 down,1 up,2 left,3 right. frame: walk phase 0..3. mood: 'ok','sad','happy','hurt'. squish: -2..2 vertical breathing offset
// walk cycle: [feet offset, bob] per frame; six frames read as step, pass, step, pass with a bob on the passes
const WALK=[[0,0],[1,1],[2,0],[0,0],[-1,1],[-2,0]];
function drawMallow(x,y,dir,frame,toast,mood='ok',squish=0,tint){
  let col=toastColor(toast);if(tint==='soggy'){const m=col.match(/\d+/g).map(Number);col=`rgb(${m[0]*0.7|0},${m[1]*0.82|0},${Math.min(255,m[2]*1.05+30)|0})`;}
  else if(tint==='frozen'){const m=col.match(/\d+/g).map(Number);col=`rgb(${Math.min(255,m[0]*0.85+20)|0},${Math.min(255,m[1]*0.95+20)|0},255)`;}
  const dark=shade(col,0.78),hi=shade(col,1.08),out=tint==='soggy'?'#2a3050':tint==='frozen'?'#2a4a7a':'#3a2420';
  x=Math.round(x);const wf=WALK[((frame%6)+6)%6];y=Math.round(y)+wf[1];const sq=Math.round(squish);
  const r=(c,i,j,w,h)=>{ctx.fillStyle=c;ctx.fillRect(x+i,y+j,w,h);};
  const fl=wf[0];r(out,4+fl,13,3,2);r(out,9-fl,13,3,2);r('#6b3a22',5+fl,13,1,1);r('#6b3a22',10-fl,13,1,1);
  // body (squish lowers the top edge and widens slightly)
  const top=sq;const ex=sq>0?1:0;
  r(out,4-ex,top,8+ex*2,1);r(out,3-ex,top+1,10+ex*2,1);r(out,2-ex,top+2,12+ex*2,11-top);r(out,3,12,10,1);
  r(col,4-ex,top+1,8+ex*2,1);r(col,3-ex,top+2,10+ex*2,10-top);r(col,4,12,8,1);
  r(dark,11+ex,top+3,2,9-top);r(dark,4,11,8,1);r(dark,10,top+2,2,1);
  r(hi,4-ex,top+2,4,1);r(hi,3-ex,top+3,1,4);r('#ffffff88',5-ex,top+3,2,1);
  if(toast>0.55){r(shade(col,0.6),6,9,2,1);r(shade(col,0.6),9,5,1,2);r(shade(col,0.6),4,7,1,1);}
  const ey=5+Math.max(0,sq);
  if(dir===0){
    if(mood==='hurt'){r(out,5,ey,1,1);r(out,6,ey+1,1,1);r(out,5,ey+2,1,1);r(out,10,ey,1,1);r(out,9,ey+1,1,1);r(out,10,ey+2,1,1);r(out,6,ey+5,4,1);r(out,5,ey+4,1,1);r(out,10,ey+4,1,1);}
    else{r(out,5,ey,2,3);r(out,9,ey,2,3);r('#fff',5,ey,1,1);r('#fff',9,ey,1,1);
      if(mood==='happy'){r(out,6,ey+4,4,1);r(out,5,ey+3,1,1);r(out,10,ey+3,1,1);}
      else if(mood==='sad'){r(out,6,ey+5,4,1);r(out,5,ey+6,1,1);r(out,10,ey+6,1,1);}
      else r(out,7,ey+4,2,1);}
    r('#ff9bb0aa',4,ey+3,1,1);r('#ff9bb0aa',11,ey+3,1,1);}
  else if(dir===2){if(mood==='hurt'){r(out,4,ey,1,1);r(out,5,ey+1,1,1);r(out,4,ey+2,1,1);}else{r(out,4,ey,2,3);r('#fff',4,ey,1,1);}r(out,4,ey+4,2,1);r('#ff9bb0aa',7,ey+3,1,1);}
  else if(dir===3){if(mood==='hurt'){r(out,11,ey,1,1);r(out,10,ey+1,1,1);r(out,11,ey+2,1,1);}else{r(out,10,ey,2,3);r('#fff',11,ey,1,1);}r(out,10,ey+4,2,1);r('#ff9bb0aa',8,ey+3,1,1);}
  else if(dir===4||dir===5){ // three-quarter view facing down-left or down-right: the face slides toward the near edge
    const o=dir===4?-1:1;if(mood==='hurt'){r(out,5+o,ey,1,1);r(out,6+o,ey+1,1,1);r(out,5+o,ey+2,1,1);r(out,10+o,ey,1,1);r(out,9+o,ey+1,1,1);r(out,10+o,ey+2,1,1);r(out,6+o,ey+5,4,1);}
    else{r(out,5+o,ey,2,3);r(out,9+o,ey,2,3);r('#fff',5+o,ey,1,1);r('#fff',9+o,ey,1,1);if(mood==='happy'){r(out,6+o,ey+4,4,1);r(out,5+o,ey+3,1,1);r(out,10+o,ey+3,1,1);}else if(mood==='sad'){r(out,6+o,ey+5,4,1);}else r(out,7+o,ey+4,2,1);}
    r('#ff9bb0aa',dir===4?3:12,ey+3,1,1);}
  else if(dir===6||dir===7){ // three-quarter view facing away: back tuft and a sliver of one eye at the near edge
    r(dark,6+(dir===6?-1:1),top+4,4,1);const ex2=dir===6?3:12;r(out,ex2,ey,1,2);if(mood!=='hurt')r('#fff',ex2,ey,1,1);r('#ff9bb0aa',dir===6?4:11,ey+3,1,1);}
  else{r(dark,6,top+4,4,1);}
}
function drawShadow(x,y,w){ctx.fillStyle='rgba(0,0,0,0.28)';ctx.beginPath();ctx.ellipse(Math.round(x),Math.round(y),w/2,2.5,0,0,7);ctx.fill();}
// Donut house: 48x56 ring house with glaze, drips, sprinkles, arched door and a smoking chimney.
function drawDonutHouse(x,y,style,t){
  const glaze=['#ff7fb0','#8ad7ff','#ffd36b','#c9a0ff'][style],glazeD=['#d9548a','#4fa8e6','#d9a63a','#9a6fd9'][style],ring='#dca45c',ringD='#a8713a',out='#3a2214';
  const sprin=['#fffaf0','#ff3b1f','#3fa34d','#3e6fd8','#ffd23f','#ff5aa5'];x=Math.round(x);y=Math.round(y);
  const ell=(c,cx,cy,rx,ry)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x+cx,y+cy,rx,ry,0,0,7);ctx.fill();};
  ctx.fillStyle='rgba(0,0,0,0.3)';ctx.fillRect(x+3,y+50,42,4);
  ell(out,24,32,25,23);ell(ringD,24,31,24,22);ell(ring,24,27,23,20);
  ell(out,24,21,22,15);ell(glazeD,24,22,21,14);ell(glaze,24,20,21,13);
  for(let i=0;i<10;i++){const h=3+((i*7)%4);ctx.fillStyle=glazeD;ctx.fillRect(x+3+i*4.6|0,y+30,3,h+1);ctx.fillStyle=glaze;ctx.fillRect(x+3+i*4.6|0,y+29,3,h);}
  ctx.fillStyle='#ffffff55';ctx.fillRect(x+8,y+11,8,2);ctx.fillRect(x+6,y+13,3,2);
  const rnd=seeded(style*7+1);for(let i=0;i<16;i++){ctx.fillStyle=sprin[i%6];const a=rnd()*6.28,rr=rnd()*9+3;const sx=x+24+Math.cos(a)*rr*1.9|0,sy=y+19+Math.sin(a)*rr|0;if(i%2)ctx.fillRect(sx,sy,3,1);else ctx.fillRect(sx,sy,1,3);}
  // door
  ctx.fillStyle=out;ctx.fillRect(x+18,y+27,12,25);ctx.fillRect(x+19,y+26,10,1);ctx.fillStyle='#2a1a14';ctx.fillRect(x+19,y+28,10,24);
  ctx.fillStyle='#6b3a22';ctx.fillRect(x+20,y+29,8,22);ctx.fillStyle='#8a5a2a';ctx.fillRect(x+21,y+30,2,20);ctx.fillRect(x+25,y+30,2,20);ctx.fillStyle='#ffd23f';ctx.fillRect(x+26,y+41,1,1);
  // windows
  for(const wx of [8,34]){ctx.fillStyle=out;ctx.fillRect(x+wx-1,y+25,7,7);ctx.fillStyle='#fff3a0';ctx.fillRect(x+wx,y+26,5,5);ctx.fillStyle='#8a5a2a';ctx.fillRect(x+wx+2,y+26,1,5);ctx.fillRect(x+wx,y+28,5,1);}
  // chimney and smoke
  ctx.fillStyle=out;ctx.fillRect(x+32,y+5,6,10);ctx.fillStyle='#8a5a2a';ctx.fillRect(x+33,y+6,4,9);ctx.fillStyle='#6b3a22';ctx.fillRect(x+33,y+6,4,1);
  for(let i=0;i<3;i++){const k=((t||0)/40+i*0.33)%1;ctx.fillStyle='rgba(255,255,255,'+(0.5-k*0.5)+')';ctx.fillRect(x+33+Math.sin(k*6+i)*3|0,y+3-k*12|0,4,3);}
}
function seeded(s){return()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff;};}
// Title logo: pixel letters with a fire gradient, dark outline and flames licking off the top.
let logoCache=null;
function drawLogo(cx,cy,t){if(!logoCache){const c=document.createElement('canvas');c.width=240;c.height=56;const x=c.getContext('2d');x.font='16px "Press Start 2P", monospace';x.textAlign='center';x.textBaseline='top';
    for(const[dx,dy]of[[-2,0],[2,0],[0,-2],[0,2],[-2,-2],[2,2],[-2,2],[2,-2],[0,3],[0,4],[2,4],[-2,4]]){x.fillStyle='#1a0d12';x.fillText('MARSHMALLOW',120+dx,4+dy);x.fillText('QUEST',120+dx,30+dy);}
    const g=x.createLinearGradient(0,4,0,22);g.addColorStop(0,'#fffaf0');g.addColorStop(0.55,'#fff0d0');g.addColorStop(1,'#e9c08a');x.fillStyle=g;x.fillText('MARSHMALLOW',120,4);
    const g2=x.createLinearGradient(0,30,0,48);g2.addColorStop(0,'#fff5a8');g2.addColorStop(0.4,'#ffd23f');g2.addColorStop(1,'#ff5a1f');x.fillStyle=g2;x.fillText('QUEST',120,30);
    x.fillStyle='#8a4a1a';x.fillRect(80,47,80,1);logoCache=c;}
  const f=(t>>3)&1;for(let i=0;i<5;i++){const fx=cx-36+i*18+(f?1:0),fy=cy+26-((t>>2)+i*3)%3;drawFlame(fx,fy-6,6,(f+i)&1,0.9);}
  ctx.drawImage(logoCache,cx-120,cy);}
