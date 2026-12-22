if (process.argv[2] === 'menu') {
  const rl = require('node:readline').createInterface({input:process.stdin,output:process.stdout});
  console.log('请完全退出 KOOK。输入包含 app-0.113.0 文件夹的安装目录，回车使用默认目录。');
  let dir;
  rl.on('line', line => {
    if (dir === undefined) {
      dir = line.trim().replace(/^"|"$/g, '');
      console.log('1. 安装并保留自动更新\n2. 安装并暂停自动更新（可能错过安全修复）\n3. 检查补丁\n4. 恢复原版\n5. 退出\n输入数字后按回车');
      return;
    }
    const mode = ({1:'install',2:'pause',3:'verify',4:'restore'})[line.trim()];
    if (!/^[1-5]$/.test(line.trim())) return console.log('请输入 1 到 5');
    rl.close();
    if (!mode) process.exit(0);
    const result = require('node:child_process').spawnSync(process.execPath,[__filename,mode,dir],{stdio:'inherit'});
    console.log(result.status===0?'操作成功。':'操作失败，请检查版本、目录和文件权限。');
    process.exit(result.status===0?0:1);
  });
  return;
}
const fs = require('node:fs');
const path = require('node:path');
const hash = buf => require('node:crypto').createHash('sha256').update(buf).digest('hex');
const root = process.argv[3] || path.join(process.env.LOCALAPPDATA || '.', 'KOOK');
const target = path.resolve(root, 'app-0.113.0', 'resources', 'app.asar');
if (!fs.existsSync(target)) throw Error('找不到 KOOK 0.113.0，请指定包含 app-0.113.0 的安装目录');
const backup = target+'.kook-clean.bak';
const expected = 'f45e62c48b3afc2eb93e310632c61938f415862e465505bd92f65554676a3d2c';
const current = fs.readFileSync(target);
const original = fs.existsSync(backup) ? fs.readFileSync(backup) : current;
if (hash(original)!==expected) throw Error('原版文件不匹配，已停止');
const header = JSON.parse(original.subarray(16,16+original.readUInt32LE(12)));
const entry = header.files.webapp.files.build.files['index.htm'];
if(entry.integrity || entry.unpacked) throw Error('不支持此文件格式');
const pos = 8+original.readUInt32LE(4)+Number(entry.offset);
const html = original.subarray(pos,pos+entry.size).toString();
const style = html.match(/<style>([\s\S]*?)<\/style>/)[1];
const css = '/*KOOK-local-ads-0113*/#kook-ads-container,#qihoo360-ad-container,.recording-ctrl-panel-banner,.discover-goods-ad-border,.discover-goods-ad-img,.discover-corner-ad-patch,.mixed-ad-carousel-wrapper,.sdk-ad-container,.audio-center-promotion,.chuanyu-modal-container:has(.modal-body.promotion-dialog){display:none!important}';
const compact = style.replace(/^ +/gm,'')+'\n'+css+'\n';
if(compact.length>style.length || !html.includes('id="kook-ads-container"')) throw Error('页面不匹配');
const patched = Buffer.from(original);
const offset = pos+Buffer.byteLength(html.slice(0,html.indexOf('<style>')+7));
const chunk = Buffer.from(compact.padEnd(style.length));
if(chunk.length!==Buffer.byteLength(style)) throw Error('长度异常');
chunk.copy(patched,offset);
const mode=process.argv[2];
const js=header.files.webapp.files.build.files.static.files.js.files['7478.2e505748.chunk.js'];
if(js.integrity || js.unpacked) throw Error('更新模块格式不匹配');
const begin=8+original.readUInt32LE(4)+Number(js.offset);
const source=original.subarray(begin,begin+js.size);
const key='if(!E.isElectron)return;if(e_.important("[checkUpdate] start"';
const at=source.indexOf(key);
if(at<0 || at!==source.lastIndexOf(key)) throw Error('更新入口不匹配');
const paused=Buffer.from(patched);
const skip='if(!E.isElectron)return;';
paused.write('return;'.padEnd(skip.length),begin+at,'ascii');
new (require('node:vm').Script)(paused.subarray(begin,begin+js.size).toString());
if(!['install','restore','verify','pause','resume'].includes(mode)) throw Error('请选择操作');
const next=mode==='restore'?original:mode==='pause'||(mode==='verify'&&current.equals(paused))?paused:patched;
const priorPaused='be5ae7693cacb7c1905a9323a3325c9ca7c35ca36165620f7f392017aea9ab96';
if (![original,patched,paused].some(data=>current.equals(data)) && !(mode==='pause' && hash(current)===priorPaused)) throw Error('文件已被其他程序更改，停止覆盖');
if(mode==='verify' && !current.equals(next)) throw Error('未安装');
if(!current.equals(next)){
  if(!fs.existsSync(backup)) fs.writeFileSync(backup,original,{flag:'wx'});
  if(hash(fs.readFileSync(backup))!==expected) throw Error('备份验证失败');
  const tmp=target+'.local-'+process.pid;
  fs.writeFileSync(tmp,next,{flag:'wx'});
  try {
    if(!fs.readFileSync(tmp).equals(next)||!fs.readFileSync(target).equals(current)) throw Error('写入前校验失败');
    fs.renameSync(tmp,target);
  } finally { if(fs.existsSync(tmp)) fs.unlinkSync(tmp); }
}
if(!fs.readFileSync(target).equals(next)) throw Error('复查失败');
console.log(mode,hash(next),next.equals(paused)?'主程序自动更新已关闭':'原有更新逻辑已保留');


