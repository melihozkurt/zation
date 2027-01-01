// index.html içindeki betiği sahte bir sayfayla çalıştırır ve Şerit düzeninin kurallarını dener.
// Kullanım: node dene.js   (tarayıcıya dokunmaz; ağ gerekmez)
const fs=require('fs'),path=require('path');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
const src=html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>'));
const el=()=>({style:{setProperty(){}},set innerHTML(v){this._h=v},get innerHTML(){return this._h||''},hidden:true});
const els={};global.document={getElementById:id=>['app','ctx'].includes(id)?(els[id]||(els[id]=el())):null,addEventListener(){}};global.innerWidth=1200;global.innerHeight=800;
const out=new Function(src+`
const errs=[];let n=0;
const H=()=>document.getElementById('app').innerHTML,ok=(c,m)=>{n++;if(!c)errs.push(m)};
const st=strip(),cur=()=>st.panes.find(p=>p.id===st.act),inStrip=p=>H().includes('<section class="pane w'+p.w+(p.id===st.act?' act':'')+'" data-id="'+p.id+'"');
const solda=()=>st.panes.every((p,i,a)=>!p.pin||a.slice(0,i).every(q=>q.pin));
const bitisik=()=>st.groups.every(g=>{const ix=st.panes.map((p,i)=>p.grp===g.id?i:-1).filter(i=>i>=0);return ix.length&&ix[ix.length-1]-ix[0]===ix.length-1});
try{
 const ks=Object.keys(FIRMS),k0=ks[0],k1=ks[1],f0=FIRMS[k0],f1=FIRMS[k1];
 // ilk çizim: tek çubuk, tek şerit; ilk alanın ilk iki kısayolu açık; varsayılan genişlik geniş (ekranda yaklaşık 1,5 pano)
 ok(H().includes('id="strip"')&&(H().match(/<header class="bar"/g)||[]).length===1&&st.panes.length===Math.min(2,favs(f0).length)&&st.panes.every(p=>p.w==='v'&&p.fm===k0)&&H().includes('class="pane wv act"')&&H().includes('class="sp"'),'ilk çizim');
 ok(st.panes.every(p=>inStrip(p))&&(H().match(/<section class="pane /g)||[]).length===st.panes.length,'her pano şeritte bir kez');
 // "+" pano açmaz, yüzen seçiciyi açar; üç görünümü var ve seçim saklanır
 const c0=st.panes.length;act('new');ok(S.pk&&st.panes.length===c0&&H().includes('id="pk"')&&H().includes('>Kısayollar<')&&H().includes('data-go="web"')&&ks.every(k=>H().includes('data-go="firm:'+k+'"')),'+ seçiciyi açmadı');
 act('pkv:i');ok(S.pk&&AY.pkv==='i'&&H().includes('class="pig"'),'seçici: ikon');act('pkv:d');ok(S.pk&&H().includes('data-go="tt:')&&H().includes('data-go="fav:'),'seçici: düzenle');
 act('pkv:x');ok(AY.pkv==='d','seçici: geçersiz görünüm');act('pkv:l');ok(S.pk&&!H().includes('class="pig"')&&!H().includes('data-go="tt:'),'seçici: liste');
 // alan seçicinin içinde değişir; şerit aynı kalır
 if(k1){act('firm:'+k1);ok(S.pk&&S.firm===k1&&st.panes.length===c0&&strip()===st&&H().includes(f1.n),'alan seçicide değişmedi');act('firm:yok');ok(S.firm===k1,'olmayan alan')}
 act('new');ok(!S.pk&&!H().includes('id="pk"'),'seçici kapanmadı');
 // her alandan araç ve uygulama aynı şeritte pano olarak açılır; açık olan ikinci kez açılmaz
 for(const fk of ks){act('firm:'+fk);const f=FIRMS[fk];
  for(const k of f.tools){act('open:tool:'+k);const p=cur();ok(p&&p.kind==='tool'&&p.ref===k&&p.fm===fk&&inStrip(p),fk+' '+k+': açılmadı');
   T[k].m.forEach((g,i)=>g[1].forEach((x,j)=>{act('sec:'+p.id+':'+i+'.'+j);ok(p.sec[0]===i&&p.sec[1]===j&&H().includes('<h3>'+x.n+'</h3>'),fk+' '+k+' › '+x.n)}));
   const c=st.panes.length;act('open:tool:'+k);ok(st.panes.length===c&&st.act===p.id,k+': ikinci kopya açıldı');act('open:tool:'+k+':new');ok(st.panes.length===c+1,k+': yeni panoda aç');act('close:'+st.act);act('close:'+p.id);ok(!st.panes.includes(p),k+': kapanmadı')}
  for(const d of f.devs){act('open:proj:'+d.id);const p=cur();ok(p&&p.kind==='proj'&&p.ref===d.id&&p.pt===2&&H().includes(d.n),d.n+': açılmadı');ok(!d.board||H().includes('src="'+d.board+'"'),d.n+': Board çerçevesi');
   PT.forEach((t,i)=>{act('pt:'+p.id+':'+i);ok(p.pt===i,d.n+' › '+t[0])});act('pt:'+p.id+':99');ok(p.pt===PT.length-1,d.n+': geçersiz bölüm');act('close:'+p.id)}
  act('open:tool:yok');act('open:proj:yok');ok(!st.panes.some(p=>p.ref==='yok'),fk+': olmayan şey açıldı')}
 // deneme düzeni: ilk alandan üç araç, ikinci alandan bir araç; yeni pano açık olanın sağına gelir
 st.panes.slice().forEach(p=>act('close:'+p.id));ok(st.panes.length===0&&st.act===null&&H().includes('class="empty"'),'boş şerit');
 act('firm:'+k0);act('open:tool:'+f0.tools[0]);const A=cur();act('open:tool:'+f0.tools[1]);const B=cur();act('focus:'+A.id);act('open:tool:'+f0.tools[2]);const C=cur();
 ok(st.panes.indexOf(C)===st.panes.indexOf(A)+1&&st.panes.indexOf(B)===2,'yeni pano açık olanın sağına gelmedi');
 let D=null;if(k1){act('firm:'+k1);act('open:tool:'+f1.tools[0]);D=cur();ok(D.fm===k1&&st.panes.includes(A)&&multi(st)&&H().includes('class="fd"')&&H().includes('--acc:'+f1.c),'iki alandan pano tek şeritte değil')}
 // genişlik: hazır boylar ve serbest boy
 act('ws:'+A.id+':n');ok(A.w==='n'&&H().includes('class="pane wn'),'dar');act('w:'+A.id);ok(A.w==='h','yarım');act('w:'+A.id);ok(A.w==='v','geniş');act('w:'+A.id);ok(A.w==='f','tam');act('w:'+A.id);ok(A.w==='n','boy döngüsü');
 act('ws:'+A.id+':c');act('ws:'+A.id+':x');ok(A.w==='n','geçersiz boy');act('px:'+A.id+':500');ok(A.w==='c'&&A.px===500&&H().includes('width:500px'),'serbest genişlik');
 act('px:'+A.id+':50');ok(A.px===PXMIN,'en dar sınır');act('px:'+A.id+':99999');ok(A.px===PXMAX,'en geniş sınır');act('px:'+A.id+':abc');ok(A.px===PXMAX,'geçersiz genişlik');act('w:'+A.id);ok(A.w==='n','serbest boydan hazır boya');
 // sabitle: sola geçer, kapatılamaz
 act('pin:'+C.id);ok(C.pin&&solda()&&st.panes[0]===C&&!H().includes('data-go="close:'+C.id+'"'),'sabitle');const c1=st.panes.length;act('close:'+C.id);ok(st.panes.length===c1&&st.panes.includes(C),'sabit pano kapandı');
 // küçült: kapanmaz, şeritten çıkar, üstte sağda bekler; basınca geri gelir
 act('focus:'+B.id);act('min:'+B.id);ok(B.min&&st.panes.includes(B)&&!vis(st).includes(B)&&!H().includes('<section class="pane w'+B.w+'" data-id="'+B.id+'"')&&H().includes('class="mth"')&&st.act!==B.id&&shown(st,cur()),'küçült');
 act('focus:'+B.id);ok(!B.min&&st.act===B.id&&inStrip(B)&&!H().includes('class="mth"'),'küçültülen geri gelmedi');
 // sekme klasörü: üyeler yan yana; kapanınca şeritten çıkar; içindeki panoya gidince açılır
 act('grp:'+A.id+':new');const g=st.groups[0];ok(g&&A.grp===g.id&&g.open&&H().includes('class="fg"'),'klasör');
 if(D){act('grp:'+D.id+':'+g.id);ok(D.grp===g.id&&bitisik()&&Math.abs(st.panes.indexOf(A)-st.panes.indexOf(D))===1&&solda(),'klasör üyeleri yan yana değil')}
 act('gt:'+g.id);ok(!g.open&&!vis(st).includes(A)&&!H().includes('data-id="'+A.id+'"')&&cur()&&shown(st,cur()),'klasör kapanmadı');
 act('focus:'+A.id);ok(g.open&&st.act===A.id&&inStrip(A),'kapalı klasördeki pano açılmadı');
 act('pin:'+A.id);ok(A.pin&&A.grp===null&&solda()&&bitisik(),'sabitlenen pano klasörde kaldı');act('pin:'+A.id);ok(!A.pin,'sabiti kaldır');
 if(D){act('grp:'+D.id+':none');ok(D.grp===null&&st.groups.length===0,'boş klasör kalkmadı')}
 act('grp:'+A.id+':new');act('grp:'+B.id+':'+st.groups[0].id);ok(bitisik(),'ikinci klasör');act('gx:'+st.groups[0].id);ok(!A.grp&&!B.grp&&!st.groups.length,'klasör dağılmadı');act('grp:'+A.id+':yok');ok(!A.grp,'olmayan klasör');
 // sıra: yalnız aynı bölümün içinde
 const fr=st.panes.filter(p=>!p.pin&&!p.grp);if(fr.length>1){const X=fr[0],Y=fr[fr.length-1];act('mv:'+X.id+':'+Y.id+':1');ok(st.panes.indexOf(X)===st.panes.indexOf(Y)+1,'sıra değişmedi');act('mv:'+X.id+':'+Y.id+':0');ok(st.panes.indexOf(X)===st.panes.indexOf(Y)-1,'öne alma');
  const was=st.panes.map(p=>p.id).join();act('mv:'+X.id+':'+C.id+':0');ok(st.panes.map(p=>p.id).join()===was&&solda(),'sabitlerle serbestler karıştı')}
 // genel bakış: iki görünüm (saklanır); içinde sabitle ve kapat; seçince kapanır
 act('ov');ok(S.ov&&H().includes('class="ovw"')&&st.panes.every(p=>H().includes('data-ov="'+p.id+'"'))&&H().includes(st.panes.length+' pano'),'genel bakış');
 act('ovm:t');ok(S.ov&&AY.ovm==='t'&&H().includes('class="ovw tek"'),'tek tek');act('ovm:x');ok(AY.ovm==='t','geçersiz görünüm');act('ovm:s');ok(S.ov&&AY.ovm==='s'&&!H().includes('ovw tek'),'sıralı');
 act('pin:'+B.id);ok(S.ov&&B.pin&&solda(),'genel bakışta sabitle');act('pin:'+B.id);const c2=st.panes.length;act('close:'+B.id);ok(S.ov&&st.panes.length===c2-1,'genel bakışta kapat');
 act('focus:'+A.id);ok(!S.ov&&st.act===A.id,'genel bakıştan seçince kapanmadı');
 // web sitesi panosu
 act('web');const W=cur();ok(W.kind==='web'&&W.ref===WEB&&H().includes('data-url="'+W.id+'"')&&H().includes('<iframe class="bf" src="'+WEB+'"'),'web panosu');
 act('url:'+W.id+':example.com');ok(W.ref==='https://example.com'&&info(W).n==='example.com','adres');act('url:'+W.id+':http://a.b:8080/x');ok(W.ref==='http://a.b:8080/x','adres (iki nokta)');act('url:'+W.id+':');ok(W.ref==='http://a.b:8080/x','boş adres');
 // yardımcı ile yeni uygulama: sağa yeni pano
 act('ask');ok(S.ask&&H().includes('id="askin"'),'yardımcı kutusu');const c3=st.panes.length;act('make:');ok(S.ask&&st.panes.length===c3,'boş istek pano açtı');
 const wi=st.panes.indexOf(W);act('make:Sosyal medyamı yönetecek bir şey');const ap=cur();ok(!S.ask&&ap.kind==='ai'&&ap.ai.t==='Sosyal medya yöneticisi'&&st.panes.indexOf(ap)===wi+1&&H().includes('Planlanan paylaşımlar'),'yardımcı panosu');
 act('make:bahçe sulama takibi yap');ok(cur().ai.t==='Bahçe sulama takibi yap'&&H().includes('<h3>Bahçe sulama takibi yap</h3>'),'serbest istek');
 // kısayol yap ya da çıkar; aracı alanda aç ya da kapat (kapatılınca panoları da kapanır)
 act('firm:'+k0);const X2=f0.tools.find(k=>!f0.fav.includes(k));act('fav:'+X2);ok(f0.fav.includes(X2),'kısayol yap');act('new');ok(H().includes('>Kısayollar<')&&S.firm,'seçicide kısayollar');act('new');act('firm:'+k0);act('fav:'+X2);ok(!f0.fav.includes(X2),'kısayoldan çıkar');act('fav:yok');ok(!f0.fav.includes('yok'),'olmayan kısayol');
 act('firm:'+k0);act('open:tool:'+X2);ok(cur().ref===X2,'araç açık');act('firm:'+k0);act('tt:'+X2);ok(!f0.tools.includes(X2)&&!st.panes.some(p=>p.fm===k0&&p.kind==='tool'&&p.ref===X2),'araç kapanınca panosu kaldı');
 const c4=st.panes.length;act('open:tool:'+X2);ok(st.panes.length===c4,'kapalı araç açıldı');act('tt:'+X2);ok(f0.tools.includes(X2),'araç geri açılmadı');
 // komut kutusu
 act('cmd');ok(S.cmd&&H().includes('id="cmdin"')&&cmdItems().length>0,'komut kutusu');S.q='web sit';ok(cmdItems().some(x=>x[0]==='web')&&cmdItems().every(x=>x[2].toLocaleLowerCase('tr').includes('web sit')),'komut süzme');S.q='zzz';ok(cmdItems().length===0,'komut boş sonuç');
 S.q='';ok(cmdItems().some(x=>x[0].startsWith('focus:'))&&(!k1||cmdItems().some(x=>x[0].startsWith('pka:'))),'komutta açık pano ve alan');act(cmdItems()[0][0]);ok(!S.cmd,'komut sonrası kutu kapanmadı');
 if(k1){act('pka:'+k1);ok(S.firm===k1&&S.pk,'komuttan alan');act('new')}
 // hepsi kapanınca boş durum; oradan yine açılır
 st.panes.slice().forEach(p=>{if(p.pin)act('pin:'+p.id);act('close:'+p.id)});ok(st.panes.length===0&&st.act===null&&H().includes('class="empty"')&&H().includes('Açık pano yok'),'boş durum');
 act('ov');ok(S.ov&&H().includes('0 pano'),'boşken genel bakış');act('ov');act('min:yok');act('focus:yok');act('close:yok');act('pin:yok');ok(st.panes.length===0,'olmayan pano');
 act('new');act('open:tool:'+F().tools[0]);ok(st.panes.length===1&&st.act===st.panes[0].id&&!S.pk,'boşken açma')}
catch(e){errs.push(String(e&&e.stack||e).slice(0,700))}
const used=new Set(['circle','x','columns-2','columns-3','square','command','plus','sparkles','heart','building','pin','grip-vertical','minus','rectangle-horizontal','move-horizontal','gallery-horizontal','eye','list-filter','bold','italic','underline','folder','layout-grid','list','sliders-horizontal','globe','rocket']);
Object.values(T).forEach(t=>{used.add(t.i);t.m.forEach(g=>g[1].forEach(x=>used.add(x.i)))});PT.forEach(t=>used.add(t[1]));Object.values(FIRMS).forEach(f=>f.devs.forEach(p=>used.add(p.i)));
return {hata:errs,adim:n,eksikIkon:[...used].filter(i=>!P[i])};`)();
console.log(JSON.stringify(out,null,1));process.exit(out.hata.length||out.eksikIkon.length?1:0);
