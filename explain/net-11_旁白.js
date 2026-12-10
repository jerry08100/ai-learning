// 由 tools/explain-voice.py 產生，別手改；改旁白請改 net-11_旁白稿.json
export default {
 "unit": "net-11",
 "title": "WebSocket 與 WebRTC",
 "region": "net",
 "npc": "網路工程師 帆",
 "me": "見習生 小禾",
 "voices": {
  "npc": "zh-TW-HsiaoYuNeural",
  "me": "zh-TW-HsiaoChenNeural"
 },
 "voices_note": "講師原定雲哲 zh-TW-YunJheNeural；edge-tts 雲哲目前幾乎每句回 No audio，暫用曉雨。雲哲恢復後把 voices.npc 改回再跑配音腳本即可（只重錄講師句）。",
 "rate": "+15%",
 "note": "唯一來源。事實只能來自 net-notes.json 的 net-11（summary／body／pitfalls／terms）與 ai-lessons.json 的 net-11。〔〕包住的是名詞：字幕換色＋名詞卡（說明寫在 terms）；唸的時候括號拿掉。改完跑 py -I tools/explain-voice.py explain/net-11_旁白稿.json",
 "terms": {
  "輪詢": "每隔一段時間就問伺服器有沒有新資料",
  "升級": "HTTP 連線改用另一種協定繼續溝通",
  "點對點": "兩台裝置直接互傳，不經伺服器轉發",
  "信令": "建立 WebRTC 連線前交換連線資訊",
  "STUN": "告訴你從外面看，你的公開位址和埠",
  "TURN": "點對點打不通時，負責中繼轉送",
  "ICE": "逐一嘗試各種路徑，挑出能通的那條"
 },
 "scenes": [
  {
   "id": "intro",
   "title": "訊息自己跳出來",
   "lines": [
    {
     "who": "me",
     "t": "聊天室的新訊息，為什麼會自己跳出來？",
     "a": "audio/net-11/intro_1_e769ba60.mp3",
     "d": 3.84
    },
    {
     "who": "npc",
     "t": "一般 HTTP 是你問、伺服器答，伺服器不會主動找你。",
     "a": "audio/net-11/intro_2_8b66605d.mp3",
     "d": 6.19
    },
    {
     "who": "npc",
     "t": "早期要即時更新，只能一直問，或把請求先掛著等。",
     "a": "audio/net-11/intro_3_efe793fb.mp3",
     "d": 5.71
    }
   ]
  },
  {
   "id": "poll",
   "title": "一直問有沒有新訊息",
   "lines": [
    {
     "who": "npc",
     "t": "每隔一段時間就問「有新訊息嗎」，叫〔輪詢〕，例如每 3 秒問一次。",
     "a": "audio/net-11/poll_1_20e7be38.mp3",
     "d": 6.84
    },
    {
     "who": "npc",
     "t": "長輪詢則是請求先掛著，等有新資料才回。",
     "a": "audio/net-11/poll_2_1254ea59.mp3",
     "d": 5.26
    },
    {
     "who": "me",
     "t": "一直問，又浪費又麻煩。",
     "a": "audio/net-11/poll_3_bccd32e8.mp3",
     "d": 2.71
    },
    {
     "who": "npc",
     "t": "單向推送可用 Server-Sent Events；雙向互傳就用 WebSocket。",
     "a": "audio/net-11/poll_4_4c7df9b2.mp3",
     "d": 5.76
    }
   ]
  },
  {
   "id": "upgrade",
   "title": "從 HTTP 升級",
   "lines": [
    {
     "who": "npc",
     "t": "WebSocket 先送普通的 HTTP 請求，帶著 Upgrade: websocket 標頭，要求〔升級〕。",
     "a": "audio/net-11/upgrade_1_90696744.mp3",
     "d": 7.78
    },
    {
     "who": "npc",
     "t": "伺服器回 101 Switching Protocols，表示同意。",
     "a": "audio/net-11/upgrade_2_f3542085.mp3",
     "d": 4.92
    },
    {
     "who": "npc",
     "t": "之後這條 TCP 連線變成雙向通道，雙方隨時能送訊息，直到一方關閉。",
     "a": "audio/net-11/upgrade_3_4e534529.mp3",
     "d": 8.26
    },
    {
     "who": "npc",
     "t": "這是 HTTP/1.1 的做法；在 HTTP/2 上，改用另一種 CONNECT 請求。",
     "a": "audio/net-11/upgrade_4_b483f98d.mp3",
     "d": 8.59
    }
   ]
  },
  {
   "id": "wss",
   "title": "ws:// 和 wss://",
   "lines": [
    {
     "who": "npc",
     "t": "網址用 ws://；加密版用 wss://，跑在 TLS 上。",
     "a": "audio/net-11/wss_1_285bd7f0.mp3",
     "d": 8.57
    },
    {
     "who": "me",
     "t": "ws:// 也安全吧？",
     "a": "audio/net-11/wss_2_e3daa292.mp3",
     "d": 3.12
    },
    {
     "who": "npc",
     "t": "不，它沒有加密，正式環境應該用 wss://。",
     "a": "audio/net-11/wss_3_ee780feb.mp3",
     "d": 6.41
    },
    {
     "who": "npc",
     "t": "而且它仍是用戶端對伺服器，所有訊息都經過伺服器。",
     "a": "audio/net-11/wss_4_a000b7d4.mp3",
     "d": 6.31
    }
   ]
  },
  {
   "id": "rtc",
   "title": "WebRTC 直接互傳",
   "lines": [
    {
     "who": "npc",
     "t": "視訊通話更進一步：WebRTC 讓瀏覽器即時傳送影音和資料。",
     "a": "audio/net-11/rtc_1_a6dccd97.mp3",
     "d": 7.3
    },
    {
     "who": "npc",
     "t": "一對一時，兩個瀏覽器能〔點對點〕直接互傳，不必由伺服器轉發，延遲更低。",
     "a": "audio/net-11/rtc_2_4cff0d58.mp3",
     "d": 8.18
    },
    {
     "who": "npc",
     "t": "多人視訊會議，通常改由媒體伺服器集中轉發，比較省上傳頻寬。",
     "a": "audio/net-11/rtc_3_9c9979af.mp3",
     "d": 7.25
    }
   ]
  },
  {
   "id": "nat",
   "title": "躲在 NAT 後面",
   "lines": [
    {
     "who": "me",
     "t": "兩個瀏覽器，要怎麼找到對方？",
     "a": "audio/net-11/nat_1_b9036498.mp3",
     "d": 3.12
    },
    {
     "who": "npc",
     "t": "這正是難處：雙方多半躲在 NAT 後面，不知道彼此的位址。",
     "a": "audio/net-11/nat_2_f3cde008.mp3",
     "d": 5.95
    },
    {
     "who": "npc",
     "t": "所以 WebRTC 需要幾個幫手。",
     "a": "audio/net-11/nat_3_b70e5ab6.mp3",
     "d": 3.46
    }
   ]
  },
  {
   "id": "signal",
   "title": "信令：交換連線資訊",
   "lines": [
    {
     "who": "npc",
     "t": "其中一個是〔信令〕：雙方透過某個伺服器，交換連線描述 SDP 和候選位址。",
     "a": "audio/net-11/signal_1_f888c5d2.mp3",
     "d": 8.33
    },
    {
     "who": "npc",
     "t": "常用 WebSocket 來傳；WebRTC 規格本身沒規定信令要怎麼做。",
     "a": "audio/net-11/signal_2_49b0a7aa.mp3",
     "d": 6.46
    }
   ]
  },
  {
   "id": "stun",
   "title": "STUN、TURN、ICE",
   "lines": [
    {
     "who": "npc",
     "t": "〔STUN〕伺服器告訴你：從外面看，你的公開 IP 和埠是什麼。",
     "a": "audio/net-11/stun_1_982ca398.mp3",
     "d": 6.19
    },
    {
     "who": "npc",
     "t": "真的打不通，就改由〔TURN〕伺服器轉送；這是最後手段，很耗頻寬。",
     "a": "audio/net-11/stun_2_302643ed.mp3",
     "d": 6.84
    },
    {
     "who": "npc",
     "t": "〔ICE〕把各種候選路徑都試一遍，挑出能通的那條。",
     "a": "audio/net-11/stun_3_998daafa.mp3",
     "d": 5.21
    },
    {
     "who": "me",
     "t": "所以 WebRTC 也不是完全不需要伺服器！",
     "a": "audio/net-11/stun_4_eac2a5e6.mp3",
     "d": 3.7
    },
    {
     "who": "npc",
     "t": "對。而且 STUN 查到的公開位址，本身就是候選位址，也要靠信令交給對方。",
     "a": "audio/net-11/stun_5_f6dc1831.mp3",
     "d": 8.23
    },
    {
     "who": "npc",
     "t": "所以查位址和交換位址沒有固定先後，常常交錯進行。",
     "a": "audio/net-11/stun_6_ec380ddb.mp3",
     "d": 6.17
    }
   ]
  },
  {
   "id": "media",
   "title": "媒體一律加密",
   "lines": [
    {
     "who": "npc",
     "t": "WebRTC 的媒體一律加密，用 DTLS 與 SRTP。",
     "a": "audio/net-11/media_1_e01910e4.mp3",
     "d": 5.71
    },
    {
     "who": "npc",
     "t": "影音多走 UDP，因為即時比完整重要。",
     "a": "audio/net-11/media_2_557bcabe.mp3",
     "d": 4.73
    }
   ]
  },
  {
   "id": "recap",
   "title": "重點回顧",
   "lines": [
    {
     "who": "npc",
     "t": "最後整理三個重點。",
     "a": "audio/net-11/recap_1_4277cbdc.mp3",
     "d": 2.71
    },
    {
     "who": "npc",
     "t": "一，WebSocket 從 HTTP 升級成雙向通道，正式環境用 wss://。",
     "a": "audio/net-11/recap_2_dc821cc3.mp3",
     "d": 8.59
    },
    {
     "who": "npc",
     "t": "二，WebRTC 一對一能點對點直傳，延遲更低。",
     "a": "audio/net-11/recap_3_9a662c02.mp3",
     "d": 5.35
    },
    {
     "who": "npc",
     "t": "三，信令、STUN、ICE 幫忙牽線，打不通就靠 TURN 轉送。",
     "a": "audio/net-11/recap_4_bb90c6e2.mp3",
     "d": 5.86
    }
   ]
  },
  {
   "id": "quiz",
   "title": "小測驗",
   "lines": [
    {
     "who": "npc",
     "t": "小測驗：正式上線的聊天網站，WebSocket 網址應該用哪個開頭？",
     "a": "audio/net-11/quiz_1_475887e8.mp3",
     "d": 6.77
    }
   ],
   "answers": {
    "ok": {
     "who": "npc",
     "t": "答對了！wss:// 跑在 TLS 上，有加密；ws:// 沒有加密。",
     "a": "audio/net-11/quiz_ok_02d291fc.mp3",
     "d": 10.1
    },
    "no": {
     "who": "npc",
     "t": "差一點。ws:// 沒有加密，正式環境應該用跑在 TLS 上的 wss://。",
     "a": "audio/net-11/quiz_no_a72dc23e.mp3",
     "d": 10.68
    }
   }
  }
 ]
};
