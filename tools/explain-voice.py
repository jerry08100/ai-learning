"""講解影片配音：讀旁白稿 JSON → edge-tts 每句一個 mp3 → 寫出 explainer.js 讀的 <unit>_旁白.js（ES module）。
用法（在 01_網站 下）：py -I tools/explain-voice.py explain/net-01_旁白稿.json
- 每句的 who 決定聲音（voices.npc／voices.me）；s 欄位有寫就唸 s，沒寫就唸 t（拿掉〔〕）。
- 檔名帶「聲音＋語速＋要唸的字」雜湊：只重錄改過的句子；0 byte（連線失敗留下的）當成沒錄、重錄；用不到的舊 mp3 刪掉。
- 秒數用 ffprobe 量，寫進旁白 js 的 d。"""
import asyncio, hashlib, json, re, subprocess, sys
from pathlib import Path
import ssl, edge_tts, edge_tts.communicate
sys.stdout.reconfigure(encoding='utf-8')
# 這台電腦的連線要用 Windows 憑證庫才驗得過，edge-tts 內建的 certifi 憑證不認得
edge_tts.communicate._SSL_CTX = ssl.create_default_context()

SITE = Path(__file__).resolve().parent.parent
src = (SITE / sys.argv[1]).resolve()
S = json.loads(src.read_text(encoding='utf-8'))
out = src.parent / 'audio' / S['unit']; out.mkdir(parents=True, exist_ok=True)
speak = lambda l: l.get('s') or re.sub(r'[〔〕]', '', l['t'])

def dur(p):
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(p)], capture_output=True, text=True)
    return round(float(r.stdout.strip()), 2)

made = 0
async def tts(l, key):
    global made
    voice = S['voices'][l.get('who', 'npc')]
    h = hashlib.sha1(f"{voice}|{S['rate']}|{speak(l)}".encode()).hexdigest()[:8]
    p = out / f'{key}_{h}.mp3'
    for tries in range(8):  # edge-tts 偶爾回「No audio」：重試幾次；某個聲音整個壞掉時（2026-12-07 雲哲）就換 voices 裡的聲音
        if p.exists() and p.stat().st_size > 0: break
        try:
            if tries % 3 != 2: await edge_tts.Communicate(speak(l), voice, rate=S['rate']).save(str(p))
            else:  # 雲哲（YunJhe）帶語速常回「No audio was received」：改用原速錄，再用 ffmpeg 加速成同樣語速
                raw = p.with_suffix('.raw.mp3'); await edge_tts.Communicate(speak(l), voice).save(str(raw))
                tempo = 1 + int(S['rate'].strip('+%')) / 100
                subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(raw), '-filter:a', f'atempo={tempo}', '-b:a', '48k', str(p)], check=True); raw.unlink()
            made += 1
        except Exception as e: print('重試', key, tries, e); p.unlink(missing_ok=True); await asyncio.sleep(1 + tries % 4)
    if not p.exists() or p.stat().st_size == 0: sys.exit(f'錄不到：{key}')
    return {**l, 'a': f"audio/{S['unit']}/{p.name}", 'd': dur(p)}

async def main():
    used = set()
    for sc in S['scenes']:
        sc['lines'] = [await tts(l, f"{sc['id']}_{i+1}") for i, l in enumerate(sc['lines'])]
        if 'answers' in sc: sc['answers'] = {k: await tts(l, f"{sc['id']}_{k}") for k, l in sc['answers'].items()}
        used |= {Path(x['a']).name for x in sc['lines'] + list(sc.get('answers', {}).values())}
    for f in out.glob('*.mp3'):
        if f.name not in used: f.unlink()
    js = src.parent / f"{S['unit']}_旁白.js"
    js.write_text(f'// 由 tools/explain-voice.py 產生，別手改；改旁白請改 {src.name}\nexport default ' + json.dumps(S, ensure_ascii=False, indent=1) + ';\n', encoding='utf-8')
    total = sum(l['d'] for sc in S['scenes'] for l in sc['lines'])
    print(f'{len(used)} 句（本次新錄 {made}）、旁白共 {total:.1f} 秒 → {js.name}')

asyncio.run(main())
