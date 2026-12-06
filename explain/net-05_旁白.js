// 由 tools/explain-voice.py 產生，別手改；改旁白請改 net-05_旁白稿.json
export default {
 "unit": "net-05",
 "title": "UDP 與 TCP 的取捨",
 "region": "net",
 "npc": "網路工程師 帆",
 "me": "見習生 小禾",
 "voices": {
  "npc": "zh-TW-HsiaoYuNeural",
  "me": "zh-TW-HsiaoChenNeural"
 },
 "voices_note": "講師原定雲哲 zh-TW-YunJheNeural；edge-tts 雲哲目前幾乎每句回 No audio，暫用曉雨。雲哲恢復後把 voices.npc 改回再跑配音腳本即可（只重錄講師句）。",
 "rate": "+15%",
 "note": "唯一來源。事實只能來自 net-notes.json 的 net-05（summary／body／pitfalls／terms）與 ai-lessons.json 的 net-05。〔〕包住的是名詞：字幕換色＋名詞卡（說明寫在 terms）；唸的時候括號拿掉。改完跑 py -I tools/explain-voice.py explain/net-05_旁白稿.json",
 "terms": {
  "檢查碼": "檢查資料在路上有沒有出錯的值",
  "資料包": "UDP 傳送的單位，各自獨立",
  "延遲": "資料從送出到抵達要花的時間",
  "即時串流": "邊傳邊播，即時勝過每格都完整",
  "線頭阻塞": "前面卡住，後面到了也得跟著等",
  "QUIC": "建在 UDP 上、內建可靠與加密"
 },
 "scenes": [
  {
   "id": "intro",
   "title": "什麼都不保證？",
   "lines": [
    {
     "who": "me",
     "t": "UDP 什麼都不保證，為什麼還有人用？",
     "a": "audio/net-05/intro_1_6a08ca53.mp3",
     "d": 3.62
    },
    {
     "who": "npc",
     "t": "因為它快：不交握、不重傳，送出去就算數。",
     "a": "audio/net-05/intro_2_abe7e105.mp3",
     "d": 5.21
    },
    {
     "who": "npc",
     "t": "先來看看，它到底少了哪些東西。",
     "a": "audio/net-05/intro_3_fecae4b5.mp3",
     "d": 4.1
    }
   ]
  },
  {
   "id": "bare",
   "title": "IP 加上埠號",
   "lines": [
    {
     "who": "npc",
     "t": "UDP 幾乎就是 IP 加上埠號：不交握、不編序號、不確認、不重傳。",
     "a": "audio/net-05/bare_1_325ffec2.mp3",
     "d": 7.54
    },
    {
     "who": "npc",
     "t": "標頭只有 8 個位元組：來源埠、目的埠、長度、〔檢查碼〕。",
     "a": "audio/net-05/bare_2_b9341b42.mp3",
     "d": 6.34
    },
    {
     "who": "npc",
     "t": "每個〔資料包〕各自獨立，掉了也不會補。",
     "a": "audio/net-05/bare_3_dd7e4036.mp3",
     "d": 4.06
    },
    {
     "who": "me",
     "t": "聽起來好陽春。",
     "a": "audio/net-05/bare_4_407a0b21.mp3",
     "d": 1.92
    }
   ]
  },
  {
   "id": "late",
   "title": "晚到不如不到",
   "lines": [
    {
     "who": "npc",
     "t": "正因為少了這些機制，UDP〔延遲〕低、負擔小。",
     "a": "audio/net-05/late_1_b904328e.mp3",
     "d": 5.21
    },
    {
     "who": "npc",
     "t": "視訊通話晚了一秒才補送的畫面，已經沒用了。",
     "a": "audio/net-05/late_2_580e85d5.mp3",
     "d": 4.92
    },
    {
     "who": "npc",
     "t": "寧可跳過、直接送最新的；線上遊戲的位置更新也一樣。",
     "a": "audio/net-05/late_3_ee6ddd36.mp3",
     "d": 6.19
    }
   ]
  },
  {
   "id": "dns",
   "title": "DNS 也用 UDP",
   "lines": [
    {
     "who": "me",
     "t": "還有誰用 UDP？",
     "a": "audio/net-05/dns_1_42bdb450.mp3",
     "d": 1.94
    },
    {
     "who": "npc",
     "t": "傳統 DNS 查詢。一問一答很短，掉了重問一次就好。",
     "a": "audio/net-05/dns_2_5baa3d83.mp3",
     "d": 6.41
    },
    {
     "who": "npc",
     "t": "不值得先花一次來回去交握。",
     "a": "audio/net-05/dns_3_3019fc21.mp3",
     "d": 3.62
    }
   ]
  },
  {
   "id": "live",
   "title": "直播都用 UDP？",
   "lines": [
    {
     "who": "npc",
     "t": "網路語音、視訊通話、低延遲的互動直播，這類〔即時串流〕常用 UDP。",
     "a": "audio/net-05/live_1_16960312.mp3",
     "d": 7.42
    },
    {
     "who": "me",
     "t": "那一般平台的直播也是嗎？",
     "a": "audio/net-05/live_2_5326237e.mp3",
     "d": 2.66
    },
    {
     "who": "npc",
     "t": "不一定。它們多半用 HTTP 分段傳送，先緩衝幾秒，反而走 TCP。",
     "a": "audio/net-05/live_3_30e8c89e.mp3",
     "d": 8.06
    }
   ]
  },
  {
   "id": "tcp",
   "title": "TCP 的場合",
   "lines": [
    {
     "who": "me",
     "t": "那什麼時候該用 TCP？",
     "a": "audio/net-05/tcp_1_f68624a9.mp3",
     "d": 2.59
    },
    {
     "who": "npc",
     "t": "一個位元組都不能錯的時候。",
     "a": "audio/net-05/tcp_2_e5a88551.mp3",
     "d": 3.24
    },
    {
     "who": "npc",
     "t": "網頁、檔案下載、電子郵件、資料庫連線，都用 TCP。",
     "a": "audio/net-05/tcp_3_b57b13cf.mp3",
     "d": 6.38
    }
   ]
  },
  {
   "id": "hol",
   "title": "即時影音改用 TCP？",
   "lines": [
    {
     "who": "me",
     "t": "即時影音用 TCP，不是比較穩嗎？",
     "a": "audio/net-05/hol_1_c22db639.mp3",
     "d": 3.43
    },
    {
     "who": "npc",
     "t": "TCP 的代價是交握的時間，還有〔線頭阻塞〕。",
     "a": "audio/net-05/hol_2_6b8edae4.mp3",
     "d": 4.92
    },
    {
     "who": "npc",
     "t": "前面一個封包掉了，後面已經到的資料也得等它補齊。",
     "a": "audio/net-05/hol_3_b280a75d.mp3",
     "d": 5.76
    },
    {
     "who": "npc",
     "t": "畫面就卡住了，而晚到的資料其實已經沒用。",
     "a": "audio/net-05/hol_4_b8329d0c.mp3",
     "d": 5.02
    }
   ]
  },
  {
   "id": "compare",
   "title": "兩者對照",
   "lines": [
    {
     "who": "npc",
     "t": "對照一下：TCP 要先建立連線，可靠、有序，標頭至少 20 位元組。",
     "a": "audio/net-05/compare_1_1cdb6445.mp3",
     "d": 7.87
    },
    {
     "who": "npc",
     "t": "UDP 免連線，不保證送達和順序，一個資料包一個單位，標頭 8 位元組。",
     "a": "audio/net-05/compare_2_da3c5aa9.mp3",
     "d": 7.66
    },
    {
     "who": "npc",
     "t": "這不是誰比較差，而是取捨：放棄可靠，換來低延遲。",
     "a": "audio/net-05/compare_3_9b7313a2.mp3",
     "d": 5.98
    }
   ]
  },
  {
   "id": "quic",
   "title": "上層自己補",
   "lines": [
    {
     "who": "npc",
     "t": "UDP 不保證，不代表應用程式不能自己補。",
     "a": "audio/net-05/quic_1_a0954cb3.mp3",
     "d": 4.8
    },
    {
     "who": "npc",
     "t": "最有名的是〔QUIC〕：在 UDP 上做了可靠傳輸、壅塞控制與加密。",
     "a": "audio/net-05/quic_2_d329b96c.mp3",
     "d": 6.84
    },
    {
     "who": "npc",
     "t": "HTTP/3 就建在 QUIC 上。",
     "s": "HTTP 3 就建在 QUIC 上。",
     "a": "audio/net-05/quic_3_d6ac4e32.mp3",
     "d": 3.46
    },
    {
     "who": "npc",
     "t": "另外 UDP 沒有壅塞控制，大量送資料時，應用程式要自己節制。",
     "a": "audio/net-05/quic_4_9b0917e5.mp3",
     "d": 7.3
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
     "a": "audio/net-05/recap_1_4277cbdc.mp3",
     "d": 2.71
    },
    {
     "who": "npc",
     "t": "一，UDP 不交握、不重傳，標頭 8 位元組，延遲低但不保證送達。",
     "a": "audio/net-05/recap_2_40f2a0b1.mp3",
     "d": 7.27
    },
    {
     "who": "npc",
     "t": "二，晚到就沒用的影音、遊戲、DNS 用 UDP；要完整的用 TCP。",
     "a": "audio/net-05/recap_3_77a2cda4.mp3",
     "d": 7.32
    },
    {
     "who": "npc",
     "t": "三，UDP 上也能自己補可靠機制，QUIC 就是例子。",
     "a": "audio/net-05/recap_4_a0b076d1.mp3",
     "d": 5.71
    }
   ]
  },
  {
   "id": "quiz",
   "title": "小測驗",
   "lines": [
    {
     "who": "npc",
     "t": "小測驗：HTTP/3 底下的 QUIC，是建在哪個協定上？",
     "s": "小測驗：HTTP 3 底下的 QUIC，是建在哪個協定上？",
     "a": "audio/net-05/quiz_1_a2cc143e.mp3",
     "d": 5.81
    }
   ],
   "answers": {
    "ok": {
     "who": "npc",
     "t": "答對了！QUIC 建在 UDP 上，自己實作可靠傳輸、壅塞控制與加密。",
     "a": "audio/net-05/quiz_ok_89b9ed3f.mp3",
     "d": 7.99
    },
    "no": {
     "who": "npc",
     "t": "差一點。QUIC 建在 UDP 上；UDP 不保證，不代表上層不能自己補。",
     "a": "audio/net-05/quiz_no_70d02e71.mp3",
     "d": 7.66
    }
   }
  }
 ]
};
