// La manette « Zajko Pad » (ODROID-GO) et une manette connue du navigateur, dans Zajko Run et le rallye.
//   node web-games/tests/manette_test.js
const fs=require('fs'),assert=require('assert');let pads=[];
Object.defineProperty(globalThis,'navigator',{value:{getGamepads:()=>pads},configurable:true});
(0,eval)(fs.readFileSync(__dirname + '/../common/input.js','utf8'));const C=ZajkoCommon,s=new C.InputSources();
const pad=(on,ax=[0,0],mapping='',id='Zajko Pad (Vendor: 02e5 Product: 0001)')=>({connected:true,id,mapping,axes:ax,buttons:Array.from({length:16},(_,i)=>({pressed:on.includes(i),value:+on.includes(i)}))});
const t=(p,b)=>{pads=[p];assert.strictEqual(s.read(),b)};
t(pad([0]),C.BTN_A);t(pad([1]),C.BTN_B);t(pad([11]),C.BTN_START);t(pad([10]),C.BTN_SELECT);t(pad([6]),C.BTN_VOLUME);t(pad([],[1,-1]),C.BTN_RIGHT|C.BTN_UP);
t(pad([11,10],[0,0],'standard'),0);t(pad([9,8],[0,0],'standard'),C.BTN_START|C.BTN_SELECT);
const m=fs.readFileSync(__dirname + '/../zajko-rally/js/main.js','utf8'),a=m.indexOf('function input() {'),b=m.indexOf('\n}\n',a);
const f=new Function('keys','touch','auto',m.slice(a,b+2)+';return input();');
const r=(p,k={})=>{pads=[p];return f(k,false,false)};
assert.deepStrictEqual(r(pad([0],[-1,0])),{steer:1,brake:0,hand:0,gas:1});assert.deepStrictEqual(r(pad([0,1],[0,0])),{steer:0,brake:0,hand:1,gas:1});
assert.strictEqual(r(pad([0],[0,1])).gas,0);assert.strictEqual(r(pad([],[0,1])).brake,1);
assert.strictEqual(r(pad([0],[0,0],'standard','Xbox')).hand,1);assert.strictEqual(r(pad([7],[0,0],'standard','Xbox')).gas,1);console.log('manette web : ok');
