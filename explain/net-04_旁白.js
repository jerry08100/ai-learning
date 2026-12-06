// 由 tools/explain-voice.py 產生，別手改；改旁白請改 net-04_旁白稿.json
export default {
 "unit": "net-04",
 "title": "TCP 三向交握與可靠傳輸",
 "region": "net",
 "npc": "網路工程師 帆",
 "me": "見習生 小禾",
 "voices": {
  "npc": "zh-TW-HsiaoYuNeural",
  "me": "zh-TW-HsiaoChenNeural"
 },
 "voices_note": "講師原定雲哲 zh-TW-YunJheNeural；edge-tts 雲哲目前幾乎每句回 No audio，暫用曉雨。雲哲恢復後把 voices.npc 改回再跑配音腳本即可（只重錄講師句）。",
 "rate": "+15%",
 "note": "唯一來源。事實只能來自 net-notes.json 的 net-04（summary／body／pitfalls／terms）與 ai-lessons.json 的 net-04。〔〕包住的是名詞：字幕換色＋名詞卡（說明寫在 terms）；唸的時候括號拿掉。改完跑 py -I tools/explain-voice.py explain/net-04_旁白稿.json",
 "terms": {
  "三向交握": "SYN、SYN-ACK、ACK 三步建立連線",
  "SYN": "要求建立連線、告知起始序號",
  "RTT": "封包送出到收到回覆的來回時間",
  "序號": "替每個位元組編的號碼",
  "ACK": "確認收到，寫著下一個想收的編號",
  "重傳": "等不到確認，就把那段再送一次",
  "流量控制": "收方說還收得下多少，照顧收方",
  "壅塞控制": "依網路擁擠調整速度，照顧網路"
 },
 "scenes": [
  {
   "id": "intro",
   "title": "為什麼要先握手",
   "lines": [
    {
     "who": "me",
     "t": "TCP 為什麼開始傳資料之前，要先握手？",
     "a": "audio/net-04/intro_1_2a9c477a.mp3",
     "d": 4.03
    },
    {
     "who": "npc",
     "t": "因為底下的 IP 只盡力送，會掉包、亂序，也可能重複。",
     "a": "audio/net-04/intro_2_61df75f5.mp3",
     "d": 6.07
    },
    {
     "who": "npc",
     "t": "TCP 在它上面，建立一條可靠、有順序的位元組串流。",
     "a": "audio/net-04/intro_3_1c695f49.mp3",
     "d": 6.1
    }
   ]
  },
  {
   "id": "phone",
   "title": "像打電話",
   "lines": [
    {
     "who": "npc",
     "t": "像打電話，你先問：「喂？」",
     "a": "audio/net-04/phone_1_305a57fc.mp3",
     "d": 3.29
    },
    {
     "who": "npc",
     "t": "對方答：「聽得到，你聽得到我嗎？」你再回：「聽得到。」",
     "a": "audio/net-04/phone_2_a30bfcc5.mp3",
     "d": 5.16
    },
    {
     "who": "me",
     "t": "三句話之後，兩邊都確定對方能收、也能發！",
     "a": "audio/net-04/phone_3_2570654f.mp3",
     "d": 4.49
    }
   ]
  },
  {
   "id": "hs",
   "title": "三向交握",
   "lines": [
    {
     "who": "npc",
     "t": "TCP 也一樣，叫做〔三向交握〕。",
     "a": "audio/net-04/hs_1_7591cae8.mp3",
     "d": 3.98
    },
    {
     "who": "npc",
     "t": "用戶端先送出〔SYN〕，附上自己的初始序號。",
     "a": "audio/net-04/hs_2_eee01659.mp3",
     "d": 4.58
    },
    {
     "who": "npc",
     "t": "伺服器回 SYN-ACK，附上自己的序號並確認對方的；用戶端再回 ACK。",
     "a": "audio/net-04/hs_3_ee5fe878.mp3",
     "d": 6.84
    },
    {
     "who": "npc",
     "t": "所以建立連線，至少要花一次來回時間，叫〔RTT〕。",
     "a": "audio/net-04/hs_4_e4bb56a3.mp3",
     "d": 5.83
    }
   ]
  },
  {
   "id": "why3",
   "title": "兩步不夠嗎",
   "lines": [
    {
     "who": "me",
     "t": "兩步不夠嗎？",
     "a": "audio/net-04/why3_1_40e3e386.mp3",
     "d": 1.87
    },
    {
     "who": "npc",
     "t": "要三步，雙方才都確認對方能收發，也交換到起始序號。",
     "a": "audio/net-04/why3_2_87280876.mp3",
     "d": 6.19
    },
    {
     "who": "npc",
     "t": "也才能認出網路上殘留的舊請求，不會把舊的 SYN 當成新連線。",
     "a": "audio/net-04/why3_3_0ea2fc87.mp3",
     "d": 6.53
    }
   ]
  },
  {
   "id": "seq",
   "title": "法寶一：序號",
   "lines": [
    {
     "who": "npc",
     "t": "可靠傳輸靠三件事。第一是〔序號〕，每個位元組都有編號。",
     "a": "audio/net-04/seq_1_6675b3f7.mp3",
     "d": 6.79
    },
    {
     "who": "npc",
     "t": "第 3 段比第 2 段先到，收方看序號就能排回去，重複的也能丟掉。",
     "a": "audio/net-04/seq_2_7e2210d3.mp3",
     "d": 6.98
    },
    {
     "who": "npc",
     "t": "所以應用程式不必擔心掉包、亂序或重複。",
     "a": "audio/net-04/seq_3_ecd826d4.mp3",
     "d": 5.11
    }
   ]
  },
  {
   "id": "ack",
   "title": "法寶二：確認",
   "lines": [
    {
     "who": "npc",
     "t": "第二是確認，也就是〔ACK〕。",
     "a": "audio/net-04/ack_1_8b7c4e1b.mp3",
     "d": 3.05
    },
    {
     "who": "me",
     "t": "ACK 裡面寫什麼？",
     "a": "audio/net-04/ack_2_629eea2a.mp3",
     "d": 1.87
    },
    {
     "who": "npc",
     "t": "寫下一個想收的編號。回 ACK 1001，表示 1000 號以前都收到了。",
     "a": "audio/net-04/ack_3_6e180c63.mp3",
     "d": 7.37
    }
   ]
  },
  {
   "id": "retx",
   "title": "法寶三：重傳",
   "lines": [
    {
     "who": "npc",
     "t": "第三是〔重傳〕：一段時間等不到確認，就把那段再送一次。",
     "a": "audio/net-04/retx_1_694808bf.mp3",
     "d": 6.12
    },
    {
     "who": "me",
     "t": "所以掉包了，TCP 會自動補送？",
     "a": "audio/net-04/retx_2_88b0c7fd.mp3",
     "d": 3.29
    },
    {
     "who": "npc",
     "t": "對。但後面已經到的資料，要等它補齊才交出去，有時反而變慢。",
     "a": "audio/net-04/retx_3_fa20eb12.mp3",
     "d": 7.46
    }
   ]
  },
  {
   "id": "flow",
   "title": "照顧收方，也照顧網路",
   "lines": [
    {
     "who": "npc",
     "t": "TCP 還會控制速度。〔流量控制〕：收方告訴送方，接收視窗還剩多大。",
     "a": "audio/net-04/flow_1_92eb8c8b.mp3",
     "d": 8.5
    },
    {
     "who": "npc",
     "t": "〔壅塞控制〕：送方看網路狀況，一開始慢慢加大，發現掉包就降速。",
     "a": "audio/net-04/flow_2_79770733.mp3",
     "d": 7.32
    },
    {
     "who": "me",
     "t": "這兩個不是一樣嗎？",
     "a": "audio/net-04/flow_3_efac23cd.mp3",
     "d": 2.14
    },
    {
     "who": "npc",
     "t": "不一樣。前者怕收方來不及處理，後者怕整個網路塞車。",
     "a": "audio/net-04/flow_4_069a6710.mp3",
     "d": 6.77
    }
   ]
  },
  {
   "id": "fin",
   "title": "結束與埠號",
   "lines": [
    {
     "who": "me",
     "t": "那連線要怎麼結束？",
     "a": "audio/net-04/fin_1_a46e1165.mp3",
     "d": 2.18
    },
    {
     "who": "npc",
     "t": "雙方各自送出 FIN 並互相確認，通常是四次交換。",
     "a": "audio/net-04/fin_2_9bd3822e.mp3",
     "d": 5.69
    },
    {
     "who": "npc",
     "t": "一條連線由來源 IP、來源埠、目的 IP、目的埠，四個一起識別。",
     "a": "audio/net-04/fin_3_35d21c5a.mp3",
     "d": 7.37
    },
    {
     "who": "npc",
     "t": "網頁、電子郵件、SSH 這些要資料完整的服務，都建在 TCP 上。",
     "a": "audio/net-04/fin_4_c9e19c50.mp3",
     "d": 7.1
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
     "a": "audio/net-04/recap_1_4277cbdc.mp3",
     "d": 2.71
    },
    {
     "who": "npc",
     "t": "一，SYN、SYN-ACK、ACK 三步建立連線，至少花一次 RTT。",
     "a": "audio/net-04/recap_2_849af4dc.mp3",
     "d": 6.14
    },
    {
     "who": "npc",
     "t": "二，序號排順序、ACK 確認收到、等不到就重傳。",
     "a": "audio/net-04/recap_3_984e1e83.mp3",
     "d": 5.3
    },
    {
     "who": "npc",
     "t": "三，流量控制照顧收方，壅塞控制照顧整個網路。",
     "a": "audio/net-04/recap_4_98709013.mp3",
     "d": 5.69
    }
   ]
  },
  {
   "id": "quiz",
   "title": "小測驗",
   "lines": [
    {
     "who": "npc",
     "t": "小測驗：TCP 遇到掉包時，後面已經到的資料會怎樣？",
     "a": "audio/net-04/quiz_1_f53e10eb.mp3",
     "d": 6.26
    }
   ],
   "answers": {
    "ok": {
     "who": "npc",
     "t": "答對了！TCP 保證完整與順序，要等掉的那段補齊，所以有時會變慢。",
     "a": "audio/net-04/quiz_ok_40c20d21.mp3",
     "d": 8.33
    },
    "no": {
     "who": "npc",
     "t": "差一點。TCP 保證完整與順序，不會跳過；要等掉的那段重傳補齊。",
     "a": "audio/net-04/quiz_no_33cfe2a0.mp3",
     "d": 8.02
    }
   }
  }
 ]
};
