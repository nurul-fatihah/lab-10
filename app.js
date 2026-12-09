// app.js
const $ = id => document.getElementById(id);
let client;
function decide(t) {
 if(t >= 80) return ["Critical","red","Request inspection"];
 if(t >= 60) return ["Warning","orange","Inspect cooling"];
 return ["Normal","green","Continue monitoring"];
}
function show(t) {
 if(typeof t !== "number" || !Number.isFinite(t)) return;
 const [state,color,action] = decide(t);
 $("reading").textContent = t+" C | "+state+" | "+action;
 $("motor").setAttribute("color",color);
 $("label").setAttribute("value",t+" C | "+state);
}
function local() {
 if(client) {client.end(true); client=null;}
 $("network").textContent="Local mode";
 $("temp").disabled=false;
 show(Number($("temp").value));
}
$("local").onclick=local;
$("temp").oninput=()=>show(Number($("temp").value));
$("connect").onclick=()=>{
 const g=$("group").value.trim();
 if(!/^[a-zA-Z0-9_-]{6,40}$/.test(g)) {
  $("network").textContent="Invalid group code"; return;
 }
 if(client) client.end(true);
 $("temp").disabled=true;
 $("network").textContent="Connecting...";
 client=mqtt.connect("wss://broker.emqx.io:8084/mqtt",
  {reconnectPeriod:0,connectTimeout:10000});
 client.on("connect",()=>client.subscribe("tec611/motor/"+g,
  err=>$("network").textContent=err?"Subscribe failed":"Subscribed"));
 client.on("message",(topic,msg)=>{
  try {show(JSON.parse(msg.toString()).temperature);} catch(e){}
 });
 client.on("error",()=>{$("network").textContent="MQTT error";});
 client.on("close",()=>{$("network").textContent="Disconnected";});
};
local();
