// داده‌های پایه نمونه؛ برای استفاده از دیتابیس واقعی باید منبع و مجوز جداگانه اضافه شود.
const CLUBS = [
 {id:'bar',name:'Barcelona',short:'BAR',badge:'🔵🔴',budget:85000000,ovr:84},
 {id:'rma',name:'Real Madrid',short:'RMA',badge:'⚪',budget:120000000,ovr:88},
 {id:'mci',name:'Manchester City',short:'MCI',badge:'🔵',budget:95000000,ovr:87},
 {id:'liv',name:'Liverpool',short:'LIV',badge:'🔴',budget:80000000,ovr:85},
 {id:'ars',name:'Arsenal',short:'ARS',badge:'🔴⚪',budget:75000000,ovr:84},
 {id:'bay',name:'Bayern Munich',short:'BAY',badge:'🔴⚪',budget:90000000,ovr:86},
 {id:'psg',name:'Paris Saint-Germain',short:'PSG',badge:'🔵🔴',budget:100000000,ovr:85},
 {id:'int',name:'Inter',short:'INT',badge:'⚫🔵',budget:55000000,ovr:83},
 {id:'juv',name:'Juventus',short:'JUV',badge:'⚪⚫',budget:60000000,ovr:82},
 {id:'che',name:'Chelsea',short:'CHE',badge:'🔵',budget:70000000,ovr:82}
];
const PLAYERS = [
 ['bar','Ter Stegen','GK',87,32,22000000],['bar','Jules Koundé','DF',86,27,55000000],['bar','Ronald Araújo','DF',85,27,48000000],['bar','Pedri','MF',87,23,80000000],['bar','Gavi','MF',83,21,45000000],['bar','Frenkie de Jong','MF',86,28,60000000],['bar','Lamine Yamal','FW',89,18,110000000],['bar','Raphinha','FW',85,29,50000000],['bar','Robert Lewandowski','FW',84,37,18000000],['bar','Ferran Torres','FW',82,26,30000000],['bar','Alejandro Balde','DF',82,22,30000000],
 ['rma','Thibaut Courtois','GK',89,34,35000000],['rma','Antonio Rüdiger','DF',86,33,25000000],['rma','Éder Militão','DF',85,28,45000000],['rma','Federico Valverde','MF',88,27,95000000],['rma','Jude Bellingham','MF',89,22,110000000],['rma','Vinícius Júnior','FW',90,25,120000000],['rma','Kylian Mbappé','FW',91,27,150000000],['rma','Rodrygo','FW',85,25,65000000],
 ['mci','Ederson','GK',87,32,30000000],['mci','Rúben Dias','DF',88,28,70000000],['mci','Rodri','MF',90,29,100000000],['mci','Phil Foden','FW',88,25,95000000],['mci','Erling Haaland','FW',91,25,150000000],
 ['liv','Alisson','GK',88,33,35000000],['liv','Virgil van Dijk','DF',87,34,30000000],['liv','Alexis Mac Allister','MF',85,27,60000000],['liv','Mohamed Salah','FW',89,33,45000000],['liv','Luis Díaz','FW',85,29,60000000],
 ['ars','David Raya','GK',85,30,35000000],['ars','William Saliba','DF',87,25,85000000],['ars','Declan Rice','MF',88,26,100000000],['ars','Bukayo Saka','FW',88,24,100000000],['ars','Martin Ødegaard','MF',87,27,85000000],
 ['bay','Manuel Neuer','GK',86,40,8000000],['bay','Harry Kane','FW',90,32,80000000],['bay','Jamal Musiala','MF',88,23,100000000],['bay','Joshua Kimmich','MF',87,30,55000000],['bay','Dayot Upamecano','DF',85,27,60000000],
 ['psg','Gianluigi Donnarumma','GK',87,26,50000000],['psg','Marquinhos','DF',85,31,30000000],['psg','Vitinha','MF',87,25,85000000],['psg','Ousmane Dembélé','FW',87,28,70000000],['psg','Khvicha Kvaratskhelia','FW',88,24,95000000],
 ['int','Yann Sommer','GK',84,37,8000000],['int','Alessandro Bastoni','DF',87,26,75000000],['int','Nicolò Barella','MF',87,28,80000000],['int','Lautaro Martínez','FW',88,28,90000000],
 ['juv','Michele Di Gregorio','GK',84,28,25000000],['juv','Bremer','DF',86,28,60000000],['juv','Manuel Locatelli','MF',83,27,35000000],['juv','Kenan Yıldız','FW',85,20,65000000],['juv','Dušan Vlahović','FW',85,25,65000000],
 ['che','Robert Sánchez','GK',82,28,20000000],['che','Reece James','DF',83,26,35000000],['che','Enzo Fernández','MF',85,24,75000000],['che','Cole Palmer','FW',88,23,110000000],['che','Nicolas Jackson','FW',82,24,35000000]
].map((p,i)=>({id:'p'+(i+1),clubId:p[0],name:p[1],pos:p[2],ovr:p[3],age:p[4],value:p[5],wage:Math.round(p[5]*.035),contract:3}));
const FREE_AGENTS = [
 {id:'fa1',name:'Marco Reus',pos:'MF',ovr:78,age:37,value:0,wage:2500000,clubId:null,contract:1},
 {id:'fa2',name:'Alex Oxlade-Chamberlain',pos:'MF',ovr:76,age:32,value:0,wage:3000000,clubId:null,contract:1},
 {id:'fa3',name:'Memphis Depay',pos:'FW',ovr:80,age:32,value:0,wage:5000000,clubId:null,contract:1}
];
