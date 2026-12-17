/* 課表＆結業證書產生器 — 主程式
 * 資料在 js/data/ 底下：campuses.js（分校）、holidays.js（休假日）、courses.js（課程與課綱）
 * 這個檔案只放程式邏輯，一般調整課綱或休假日不需要改這裡。
 */
var st={campus:"館前分校",city:"台北市",prog:"退輔會"};
var $=function(i){return document.getElementById(i)};
function tabs(el,list,key){el.innerHTML="";list.forEach(function(v){var b=document.createElement("button");b.textContent=v;if(st[key]===v)b.className="on";b.onclick=function(){st[key]=v;if(key==="campus"){$("campusName").value=CAMPUS[v].name;$("campusAddr").value=CAMPUS[v].addr;$("campusLic").value=CAMPUS[v].lic||"";$("campusFull").value=CAMPUS[v].full||""}init()};el.appendChild(b)})}
function init(){tabs($("cityTabs"),["台北市","新北市"],"city");tabs($("campusTabs"),Object.keys(CAMPUS),"campus");tabs($("progTabs"),["退輔會","二度就業婦女自主訓練"],"prog");showMeta();applyProg()}
function cur(){var ds=[],lb="";"日一二三四五六".split("").forEach(function(n,i){var e=$("d"+i);if(e&&e.checked){ds.push(i);lb+=n}});var t=st.prog==="退輔會",n=parseInt($("csess").value,10);return{name:($("cname").value==="__other"?$("cother").value:$("cname").value).trim(),sessions:n,hours:n*(t?3:2),days:ds,dayLabel:lb,fee:t?40000:0}}
function fillCourses(){if(st._p===st.prog)return;st._p=st.prog;var c=$("cname");c.innerHTML='<option value="">請選擇課程</option>';(st.prog==="退輔會"?COURSE_LIST:COURSE_LIST2).forEach(function(k){var o=document.createElement("option");o.value=k;o.textContent=k;c.appendChild(o)});var oo=document.createElement("option");oo.value="__other";oo.textContent="其他（自行輸入課程名稱）";c.appendChild(oo);$("cother").style.display="none";$("syl").value="";$("out").innerHTML="";if(typeof setPdf==="function")setPdf()}
function applyProg(){fillCourses();var t=st.prog==="退輔會";$("feeLb").style.display=t?"":"none";$("cfee").value=t?"NT$ 40,000":"";$("csess").value=t?"65":"20";$("chrs").value=t?"195":"40"}
function showMeta(){if($("dayBox").innerHTML)return;var h="";"日一二三四五六".split("").forEach(function(n,i){h+='<label style="display:inline-block;margin-right:10px"><input type="checkbox" id="d'+i+'" style="width:auto"'+([1,3,5].indexOf(i)>-1?" checked":"")+'> '+n+'</label>'});$("dayBox").innerHTML=h}
function parseRoc(s){s=String(s||"").replace(/[０-９]/g,function(c){return String.fromCharCode(c.charCodeAt(0)-65248)}).replace(/[年月\/／\-－．。\s]+/g,".").replace(/日/g,"").replace(/[^0-9.]/g,"").replace(/\.+$/,"");var y,m,d,p;if(s.indexOf(".")>-1){p=s.split(".").map(Number);y=p[0];m=p[1];d=p[2]}else if(s.length===6){y=+s.slice(0,2);m=+s.slice(2,4);d=+s.slice(4,6)}else if(s.length===7){y=+s.slice(0,3);m=+s.slice(3,5);d=+s.slice(5,7)}else return null;if(!y||!m||!d)return null;return new Date(y+1911,m-1,d)}
function iso(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function roc(d){return "民國 "+(d.getFullYear()-1911)+" 年 "+(d.getMonth()+1)+" 月 "+d.getDate()+" 日"}
var WM=window.WM_SRC||"assets/watermark.jpg";
function ymd(d){return{y:d.getFullYear()-1911,m:d.getMonth()+1,d:d.getDate()}}
function dtLine(d){
 /* 落款日期：中 華 民 國 1 1 6 年 0 1 月 2 0 日（每個字等距、月日補零，數字粗體） */
 var x=ymd(d),p=function(n){return n<10?"0"+n:""+n};
 var t="中華民國"+x.y+"年"+p(x.m)+"月"+p(x.d)+"日";
 return '<div class="dt">'+t.split("").map(function(ch){return /[0-9]/.test(ch)?'<span><b>'+ch+'</b></span>':'<span>'+ch+'</span>'}).join("")+'</div>';
}
function fitCert(){var l=document.querySelectorAll("#out .cert");for(var i=0;i<l.length;i++)l[i].style.setProperty("--k",(l[i].clientWidth/1067).toFixed(4))}
window.addEventListener("resize",fitCert);
function esc(s){return String(s).replace(/[&<>]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;"}[c]})}
function warn(m){var e=$("err");e.textContent=m;try{e.scrollIntoView({block:"center"})}catch(x){}}
function build(){
 $("err").textContent="";
 var c=cur(),sd=parseRoc($("start").value);
 if(!c.name||!(c.sessions>0)||!c.days.length){warn("請先選擇「課程名稱」，並至少勾選一個上課日");return}
 if(st.prog==="退輔會"&&c.sessions<65){warn("退輔會課程至少需 65 堂（195 小時）");return}
 if(!sd){warn("請輸入正確的「第一堂日期」（民國），例如 115.1.5");return}
 if(!$("name").value.trim()){warn("請輸入「姓名」");return}
 var hol={};$("hol").value.split(/\s+/).forEach(function(x){if(x)hol[x]=1});
 var per=c.hours/c.sessions,list=[],d=new Date(sd),wk="日一二三四五六";
 while(list.length<c.sessions){if(c.days.indexOf(d.getDay())>-1&&!hol[iso(d)])list.push(new Date(d));d.setDate(d.getDate()+1)}
 var end=list[list.length-1],cd=parseRoc($("certDate").value)||end;
 var rows="";list.forEach(function(x,i){rows+="<tr><td>"+(i+1)+"</td><td>"+roc(x)+"</td><td>"+wk[x.getDay()]+"</td><td>"+per+"</td><td style=\"text-align:left\">"+esc(($("syl").value.split("\n")[i]||"").trim())+"</td></tr>"});
 var full=esc($("campusFull").value||$("campusName").value),camp=esc($("campusName").value),addr=esc($("campusAddr").value),tag=st.prog==="退輔會"?(CERT_COURSES.indexOf(c.name)>-1?"證照培訓課程":"電腦AI就職培訓課程"):"";
 var b=parseRoc($("birth").value);
 /* 一、二、三…：二度就業沒有「培訓類別」，編號自動往前 */
 var rows=[];if(tag)rows.push("培訓類別："+tag);
 rows.push("培訓時間：每週"+c.dayLabel.split("").join("、")+"，共 "+c.sessions+" 堂、"+c.hours+" 小時");
 rows.push("培訓地點："+camp+(addr?"（"+addr+"）":""));
 rows.push("開訓日期："+roc(sd));rows.push("結訓日期："+roc(end));
 var cn="一二三四五".split(""),itemsHtml=rows.map(function(t,k){return "<p>"+cn[k]+"、"+t+"</p>"}).join("");
 $("out").innerHTML=
 '<div class="doc"><h2 style="text-align:center;margin-top:0">'+esc(c.name)+'　課程時間表</h2>'+
 '<p>培訓機構：'+full+'<br>申請地區：'+st.city+'｜上課分校：'+camp+'<br>'+(tag?'培訓類別：'+tag+'｜':'')+'課程：'+esc(c.name)+'｜學員：'+esc($("name").value)+'（學號 '+esc($("sid").value)+'）<br>'+(c.fee?'課程費用：NT$ '+c.fee.toLocaleString()+'｜':'')+'共 '+c.sessions+' 堂 '+c.hours+' 小時｜上課日：'+c.dayLabel+'<br>訓練期間：'+roc(sd)+' 至 '+roc(end)+'</p>'+
 '<div class="scroll"><table><tr><th>堂次</th><th>日期</th><th>星期</th><th>時數</th><th>課綱內容</th></tr>'+rows+'</table></div></div>'+
 '<div class="doc"><div class="cert"><img class="wm" src="'+WM+'" alt="">'+
 '<h2>結 訓 證 明</h2><div class="lic">'+esc($("campusLic").value)+'</div>'+
 '<p>茲證明參訓學員 <u>'+esc($("name").value)+'</u> （身分證：<u>'+esc($("pid").value)+'</u>）出生日期：民國 <u>'+(b?ymd(b).y:'')+'</u> 年 <u>'+(b?ymd(b).m:'')+'</u> 月 <u>'+(b?ymd(b).d:'')+'</u> 日</p>'+
 '<p>參加 本中心電腦培訓 <u>'+esc(c.name)+'</u> 課程，茲將詳細之訓練項目說明如下：</p>'+
 itemsHtml+
 '<p>培訓期滿，特核發結訓證明。</p>'+
 '<div class="co">'+full+'</div>'+
 dtLine(cd)+'</div></div>';
 setPdf();fitCert();
 $("out").scrollIntoView({behavior:"smooth"});
}
$("hol").value=HOL;$("campusName").value=CAMPUS[st.campus].name;$("campusAddr").value=CAMPUS[st.campus].addr;$("campusLic").value=CAMPUS[st.campus].lic||"";$("campusFull").value=CAMPUS[st.campus].full||"";

$("cname").onchange=function(){var k=this.value;$("cother").style.display=k==="__other"?"":"none";$("syl").value=SYL[k]?SYL[k].join("\n"):""};
var dl=null,standalone=!(window.claude&&window.claude.use);
function setPdf(){$("pdf").disabled=!((dl||standalone)&&$("out").querySelector(".doc"))}
if(!standalone){try{window.claude.use("downloads").then(function(d){dl=d;if(!d)$("pdfmsg").textContent="此環境無法下載 PDF";setPdf()}).catch(function(){$("pdfmsg").textContent="此環境無法下載 PDF"})}catch(e){}}
function saveBlob(name,blob){
 if(dl)return dl.save({filename:name,data:blob});
 var u=URL.createObjectURL(blob),x=document.createElement("a");x.href=u;x.download=name;document.body.appendChild(x);x.click();
 setTimeout(function(){URL.revokeObjectURL(u);x.remove()},1500);return Promise.resolve();
}
function fname(s){return String(s).replace(/[^\u4e00-\u9fa5A-Za-z0-9_ ().-]+/g,"_").trim()}
async function makePdf(){
 var docs=$("out").querySelectorAll(".doc");if(!docs.length)return null;
 var host=document.createElement("div");host.style.cssText="position:fixed;left:-10000px;top:0;width:794px;background:#fff";
 docs.forEach(function(d){var c=d.cloneNode(true),ls=!!d.querySelector(".cert");c.style.cssText=(ls?"width:1123px;height:794px;":"width:794px;")+"box-sizing:border-box;margin:0;border:0;border-radius:0;page-break-after:auto";var ct=c.querySelector(".cert");if(ct){ct.style.aspectRatio="auto";ct.style.height="100%";ct.style.setProperty("--k","1")}host.appendChild(c)});
 document.body.appendChild(host);
 try{
  if(document.fonts&&document.fonts.ready)await document.fonts.ready;
  var J=window.jspdf.jsPDF,pdf=new J({unit:"mm",format:"a4"}),first=true,S=2,pageH=1040,cl=host.querySelectorAll(".doc");
  for(var i=0;i<cl.length;i++){
   var el=cl[i],H=el.offsetHeight,top=el.getBoundingClientRect().top,land=!!el.querySelector(".cert"),W=land?1123:794;
   var cv=await html2canvas(el,{scale:S,backgroundColor:"#ffffff",logging:false,windowWidth:W});
   var br=[];el.querySelectorAll("tr").forEach(function(tr){br.push(tr.getBoundingClientRect().bottom-top)});
   var start=0;
   while(start<H-1){
    var end=Math.min(H,start+pageH);
    if(end<H){var best=0;br.forEach(function(b){if(b>start+40&&b<=end)best=b});if(best)end=best}
    var sy=Math.round(start*S),sh=Math.min(Math.round((end-start)*S),cv.height-sy);
    if(sh<=0)break;
    var sc=document.createElement("canvas");sc.width=cv.width;sc.height=sh;
    var cx=sc.getContext("2d");cx.fillStyle="#fff";cx.fillRect(0,0,sc.width,sc.height);
    cx.drawImage(cv,0,sy,cv.width,sh,0,0,cv.width,sh);
    if(!first)pdf.addPage("a4",land?"landscape":"portrait");first=false;
    pdf.addImage(sc.toDataURL("image/jpeg",0.92),"JPEG",0,land?0:10,land?297:210,(land?297:210)*sh/cv.width);
    start=end;
   }
  }
  return pdf.output("blob");
 }finally{document.body.removeChild(host)}
}
$("pdf").onclick=async function(){
 if(!dl&&!standalone)return;
 var b=this;b.disabled=true;$("pdfmsg").textContent="PDF 產生中，請稍候…";
 try{
  var blob=await makePdf();
  if(!blob){$("pdfmsg").textContent="請先產生課表與證書";return}
  var nm=fname($("name").value||"學員")+"_"+fname(cur().name||"課程")+"_課表與結業證書.pdf";
  $("pdfmsg").textContent="";
  await saveBlob(nm,blob);
  $("pdfmsg").textContent="已提供下載";
 }catch(e){
  $("pdfmsg").textContent=(e&&e.code==="declined")?"已取消下載":"下載失敗，請再試一次";
 }finally{setPdf()}
};
$("go").onclick=build;
$("reset").onclick=function(){["name","sid","pid","birth","start","certDate"].forEach(function(i){$(i).value=""});$("out").innerHTML="";setPdf()};
init();
