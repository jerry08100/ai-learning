// 由 tools/explain-voice.py 產生，別手改；改旁白請改 net-09_旁白稿.json
export default {
 "unit": "net-09",
 "title": "HTTP/2 與 HTTP/3（QUIC）",
 "region": "net",
 "npc": "網路工程師 帆",
 "me": "見習生 小禾",
 "voices": {
  "npc": "zh-TW-HsiaoYuNeural",
  "me": "zh-TW-HsiaoChenNeural"
 },
 "voices_note": "講師原定雲哲 zh-TW-YunJheNeural；edge-tts 雲哲目前幾乎每句回 No audio，暫用曉雨。雲哲恢復後把 voices.npc 改回再跑配音腳本即可（只重錄講師句）。",
 "rate": "+15%",
 "note": "唯一來源。事實只能來自 net-notes.json 的 net-09（summary／body／pitfalls／terms）與 ai-lessons.json 的 net-09。〔〕包住的是名詞：字幕換色＋名詞卡（說明寫在 terms）；唸的時候括號拿掉。改完跑 py -I tools/explain-voice.py explain/net-09_旁白稿.json",
 "terms": {
  "多工": "多個請求共用同一條連線、交錯傳送",
  "訊框": "HTTP/2 切出的小資料單位，標著屬於哪條串流",
  "串流": "一組請求與回應專屬的邏輯通道，各有編號",
  "標頭壓縮": "重複出現的標頭，用更短的方式表示",
  "0-RTT": "連過的伺服器，第一個封包就帶上資料",
  "連線 ID": "QUIC 識別連線的編號，不依賴 IP 和埠",
  "Alt-Svc": "告訴瀏覽器「也能用別的協定連」的標頭"
 },
 "scenes": [
  {
   "id": "intro",
   "title": "幾十個檔案排隊？",
   "lines": [
    {
     "who": "me",
     "t": "網頁要抓幾十個檔案，HTTP/1.1 是一個一個排隊嗎？",
     "a": "audio/net-09/intro_1_9a2f04bb.mp3",
     "d": 5.21
    },
    {
     "who": "npc",
     "t": "差不多：回應得照順序一個一個回，前一個卡住，後面全部跟著等。",
     "a": "audio/net-09/intro_2_2fc59cf1.mp3",
     "d": 6.7
    },
    {
     "who": "npc",
     "t": "所以瀏覽器乾脆對同一個網站，同時開好幾條連線來並行。",
     "a": "audio/net-09/intro_3_cdc9a236.mp3",
     "d": 6.6
    }
   ]
  },
  {
   "id": "pipe",
   "title": "pipelining 沒人用",
   "lines": [
    {
     "who": "npc",
     "t": "HTTP/1.1 雖然允許 pipelining，不等回應就連送下一個請求。",
     "a": "audio/net-09/pipe_1_9863f990.mp3",
     "d": 7.56
    },
    {
     "who": "npc",
     "t": "但回應還是得照請求順序回，實務上瀏覽器幾乎不用它。",
     "a": "audio/net-09/pipe_2_d7ee81e8.mp3",
     "d": 6.38
    }
   ]
  },
  {
   "id": "mux",
   "title": "HTTP/2 多工",
   "lines": [
    {
     "who": "npc",
     "t": "HTTP/2 的解法是〔多工〕：很多請求共用同一條連線，交錯傳送。",
     "a": "audio/net-09/mux_1_68de6941.mp3",
     "d": 7.78
    },
    {
     "who": "npc",
     "t": "訊息切成帶編號的小〔訊框〕，每個請求各自是一條〔串流〕。",
     "a": "audio/net-09/mux_2_e175695e.mp3",
     "d": 5.95
    },
    {
     "who": "npc",
     "t": "誰先好誰先回，不必排隊。",
     "a": "audio/net-09/mux_3_bbaaa49c.mp3",
     "d": 3.55
    }
   ]
  },
  {
   "id": "hpack",
   "title": "標頭壓縮",
   "lines": [
    {
     "who": "me",
     "t": "每個請求都帶一長串一樣的標頭，不浪費嗎？",
     "a": "audio/net-09/hpack_1_6fb06574.mp3",
     "d": 3.98
    },
    {
     "who": "npc",
     "t": "所以 HTTP/2 用 HPACK 做〔標頭壓縮〕，重複的只送一個代號。",
     "a": "audio/net-09/hpack_2_d9a267b7.mp3",
     "d": 6.7
    },
    {
     "who": "npc",
     "t": "格式改成二進位，但方法、狀態碼、標頭的語意，跟 HTTP/1.1 一樣。",
     "a": "audio/net-09/hpack_3_454bfd20.mp3",
     "d": 8.35
    }
   ]
  },
  {
   "id": "tcphol",
   "title": "還是卡在 TCP",
   "lines": [
    {
     "who": "npc",
     "t": "可是 HTTP/2 仍然跑在 TCP 上。",
     "a": "audio/net-09/tcphol_1_68e3be5b.mp3",
     "d": 4.9
    },
    {
     "who": "npc",
     "t": "TCP 保證整條位元組串流有序：掉一個封包，所有串流都得等它重傳。",
     "a": "audio/net-09/tcphol_2_fc8c6409.mp3",
     "d": 7.82
    },
    {
     "who": "me",
     "t": "線頭阻塞只是從 HTTP 層，搬到了 TCP 層！",
     "a": "audio/net-09/tcphol_3_6a62488e.mp3",
     "d": 4.51
    }
   ]
  },
  {
   "id": "quic",
   "title": "HTTP/3 改走 QUIC",
   "lines": [
    {
     "who": "npc",
     "t": "HTTP/3 改走 QUIC。QUIC 建在 UDP 上，自己實作可靠傳輸與壅塞控制。",
     "a": "audio/net-09/quic_1_ca5784bf.mp3",
     "d": 9.1
    },
    {
     "who": "npc",
     "t": "而且每條串流各自保持順序：某條掉了封包，只有那條要等。",
     "a": "audio/net-09/quic_2_394b78be.mp3",
     "d": 6.6
    },
    {
     "who": "npc",
     "t": "其他串流照常前進。",
     "a": "audio/net-09/quic_3_37d61511.mp3",
     "d": 2.9
    },
    {
     "who": "me",
     "t": "UDP 不可靠，那 HTTP/3 不就不可靠？",
     "a": "audio/net-09/quic_4_45a69884.mp3",
     "d": 4.3
    },
    {
     "who": "npc",
     "t": "不會。QUIC 在 UDP 上，自己把可靠傳輸補回來了。",
     "a": "audio/net-09/quic_5_a78c96ce.mp3",
     "d": 6.0
    }
   ]
  },
  {
   "id": "fast",
   "title": "交握更快",
   "lines": [
    {
     "who": "npc",
     "t": "QUIC 把 TLS 1.3 整合進傳輸交握，建立加密連線通常只要一次來回。",
     "a": "audio/net-09/fast_1_d1574206.mp3",
     "d": 7.73
    },
    {
     "who": "npc",
     "t": "連過的伺服器還能用〔0-RTT〕，第一個封包就帶上資料。",
     "a": "audio/net-09/fast_2_30aad13f.mp3",
     "d": 6.17
    },
    {
     "who": "npc",
     "t": "但 0-RTT 資料可能被攻擊者重送，只適合不會改變狀態的請求。",
     "a": "audio/net-09/fast_3_2fe134ee.mp3",
     "d": 7.1
    }
   ]
  },
  {
   "id": "cid",
   "title": "換網路不斷線",
   "lines": [
    {
     "who": "me",
     "t": "手機從 Wi-Fi 切到行動網路，連線會斷嗎？",
     "a": "audio/net-09/cid_1_f33ebac3.mp3",
     "d": 4.03
    },
    {
     "who": "npc",
     "t": "QUIC 用〔連線 ID〕識別連線，不綁死 IP 和埠。",
     "a": "audio/net-09/cid_2_6f5154ba.mp3",
     "d": 5.06
    },
    {
     "who": "npc",
     "t": "IP 改了，連線還能延續，不必重來。",
     "a": "audio/net-09/cid_3_373e21c6.mp3",
     "d": 4.46
    },
    {
     "who": "npc",
     "t": "另外，HTTP/3 的標頭壓縮改用 QPACK。",
     "a": "audio/net-09/cid_4_abd8f98f.mp3",
     "d": 5.14
    }
   ]
  },
  {
   "id": "altsvc",
   "title": "怎麼知道能用 HTTP/3",
   "lines": [
    {
     "who": "me",
     "t": "瀏覽器怎麼知道，網站支援 HTTP/3？",
     "a": "audio/net-09/altsvc_1_f93d256b.mp3",
     "d": 4.18
    },
    {
     "who": "npc",
     "t": "常見做法是先用 HTTP/2 或 HTTP/1.1 連上。",
     "a": "audio/net-09/altsvc_2_445daf0a.mp3",
     "d": 7.42
    },
    {
     "who": "npc",
     "t": "伺服器在回應裡用〔Alt-Svc〕標頭告知，之後的連線就走 QUIC。",
     "a": "audio/net-09/altsvc_3_8edf4717.mp3",
     "d": 6.58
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
     "a": "audio/net-09/recap_1_4277cbdc.mp3",
     "d": 2.71
    },
    {
     "who": "npc",
     "t": "一，HTTP/2 在一條 TCP 上多工，訊框交錯，不必排隊。",
     "a": "audio/net-09/recap_2_ce8736ba.mp3",
     "d": 7.2
    },
    {
     "who": "npc",
     "t": "二，但 TCP 掉一個封包，所有串流一起等；HTTP/3 改走 QUIC。",
     "a": "audio/net-09/recap_3_4e85c1df.mp3",
     "d": 7.56
    },
    {
     "who": "npc",
     "t": "三，QUIC 交握更快、有 0-RTT，換網路連線也能延續。",
     "a": "audio/net-09/recap_4_a551a543.mp3",
     "d": 6.7
    }
   ]
  },
  {
   "id": "quiz",
   "title": "小測驗",
   "lines": [
    {
     "who": "npc",
     "t": "小測驗：0-RTT 資料可能被重送，哪種請求最不該放進 0-RTT？",
     "a": "audio/net-09/quiz_1_88fc590c.mp3",
     "d": 8.02
    }
   ],
   "answers": {
    "ok": {
     "who": "npc",
     "t": "答對了！付款會改變狀態；0-RTT 只適合不會改變狀態的請求。",
     "a": "audio/net-09/quiz_ok_09ac9de5.mp3",
     "d": 7.82
    },
    "no": {
     "who": "npc",
     "t": "差一點。讀取首頁不改變狀態，重送也沒關係；送出付款才不該放。",
     "a": "audio/net-09/quiz_no_15c9f58e.mp3",
     "d": 7.87
    }
   }
  }
 ]
};
