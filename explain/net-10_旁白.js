// 由 tools/explain-voice.py 產生，別手改；改旁白請改 net-10_旁白稿.json
export default {
 "unit": "net-10",
 "title": "VPN 原理",
 "region": "net",
 "npc": "網路工程師 帆",
 "me": "見習生 小禾",
 "voices": {
  "npc": "zh-TW-HsiaoYuNeural",
  "me": "zh-TW-HsiaoChenNeural"
 },
 "voices_note": "講師原定雲哲 zh-TW-YunJheNeural；edge-tts 雲哲目前幾乎每句回 No audio，暫用曉雨。雲哲恢復後把 voices.npc 改回再跑配音腳本即可（只重錄講師句）。",
 "rate": "+15%",
 "note": "唯一來源。事實只能來自 net-notes.json 的 net-10（summary／body／pitfalls／terms）與 ai-lessons.json 的 net-10。〔〕包住的是名詞：字幕換色＋名詞卡（說明寫在 terms）；唸的時候括號拿掉。改完跑 py -I tools/explain-voice.py explain/net-10_旁白稿.json",
 "terms": {
  "隧道": "把一種流量包在另一種流量裡傳送",
  "封裝": "把原本的封包整個放進另一個封包裡",
  "VPN 閘道": "負責收發、拆封 VPN 流量的設備",
  "遠端存取": "人不在公司，透過網路連回內部系統",
  "IPsec": "在 IP 層加密與驗證，用 IKE 協商金鑰",
  "WireGuard": "設計精簡、走 UDP 的現代 VPN 協定"
 },
 "scenes": [
  {
   "id": "intro",
   "title": "咖啡店開 VPN",
   "lines": [
    {
     "who": "me",
     "t": "在咖啡店連公共 Wi-Fi，開 VPN 有什麼用？",
     "a": "audio/net-10/intro_1_78c29dfa.mp3",
     "d": 3.98
    },
    {
     "who": "npc",
     "t": "VPN 把你的封包加密，再包進一個寄給 VPN 伺服器的新封包。",
     "a": "audio/net-10/intro_2_5cf3655d.mp3",
     "d": 6.67
    },
    {
     "who": "npc",
     "t": "店裡的人只看得到你在跟 VPN 伺服器通訊，看不到內容和真正去哪。",
     "a": "audio/net-10/intro_3_05d59614.mp3",
     "d": 7.06
    }
   ]
  },
  {
   "id": "tunnel",
   "title": "加密的隧道",
   "lines": [
    {
     "who": "npc",
     "t": "VPN 是虛擬私人網路，在不可信的網路上，建立一條加密的〔隧道〕。",
     "a": "audio/net-10/tunnel_1_f8cafa1f.mp3",
     "d": 6.89
    },
    {
     "who": "npc",
     "t": "讓兩端好像直接連在同一個私有網路上。",
     "a": "audio/net-10/tunnel_2_457dae33.mp3",
     "d": 4.78
    },
    {
     "who": "me",
     "t": "像在網際網路裡，開了一條專用通道！",
     "a": "audio/net-10/tunnel_3_c3ecd4b0.mp3",
     "d": 3.72
    }
   ]
  },
  {
   "id": "wrap",
   "title": "封裝：包一層",
   "lines": [
    {
     "who": "npc",
     "t": "原理是〔封裝〕：VPN 軟體把原本的封包整個加密，再包進一個新封包。",
     "a": "audio/net-10/wrap_1_0f6faea6.mp3",
     "d": 7.18
    },
    {
     "who": "npc",
     "t": "外層的目的地是 VPN 伺服器，或公司的〔VPN 閘道〕。",
     "a": "audio/net-10/wrap_2_0eb1c842.mp3",
     "d": 5.74
    },
    {
     "who": "npc",
     "t": "路上的人，看不到裡面要去哪裡、內容是什麼。",
     "a": "audio/net-10/wrap_3_7d2a86d0.mp3",
     "d": 5.04
    }
   ]
  },
  {
   "id": "unwrap",
   "title": "拆開再送",
   "lines": [
    {
     "who": "npc",
     "t": "VPN 伺服器收到後拆開、解密，再把原始封包送往真正的目的地。",
     "a": "audio/net-10/unwrap_1_7e77650a.mp3",
     "d": 7.13
    },
    {
     "who": "npc",
     "t": "回程就反過來。",
     "a": "audio/net-10/unwrap_2_f8b77f22.mp3",
     "d": 2.3
    },
    {
     "who": "me",
     "t": "那網站看到的，是誰的 IP？",
     "a": "audio/net-10/unwrap_3_f601047c.mp3",
     "d": 3.0
    },
    {
     "who": "npc",
     "t": "VPN 伺服器的 IP，連線是從它那裡來的。",
     "a": "audio/net-10/unwrap_4_01fffac4.mp3",
     "d": 4.94
    }
   ]
  },
  {
   "id": "uses",
   "title": "兩種常見用途",
   "lines": [
    {
     "who": "npc",
     "t": "第一種是〔遠端存取〕：在家的員工連回公司內網，像坐在辦公室一樣。",
     "a": "audio/net-10/uses_1_1c88a57f.mp3",
     "d": 6.79
    },
    {
     "who": "me",
     "t": "所以在家，也能開公司的內部報表系統？",
     "a": "audio/net-10/uses_2_9e256bf6.mp3",
     "d": 3.77
    },
    {
     "who": "npc",
     "t": "對，用公司核准的 VPN 就可以。",
     "a": "audio/net-10/uses_3_7158cbd0.mp3",
     "d": 3.96
    },
    {
     "who": "npc",
     "t": "第二種是站對站 VPN，把兩個辦公室的網路接成一個。",
     "a": "audio/net-10/uses_4_e9c8becc.mp3",
     "d": 5.76
    }
   ]
  },
  {
   "id": "proto",
   "title": "常見協定",
   "lines": [
    {
     "who": "npc",
     "t": "〔IPsec〕在 IP 層運作：ESP 負責加密與完整性，搭配 IKE 協商金鑰。",
     "a": "audio/net-10/proto_1_887ee2d3.mp3",
     "d": 7.44
    },
    {
     "who": "npc",
     "t": "它常見於企業的站對站連線。",
     "a": "audio/net-10/proto_2_e6f0c48d.mp3",
     "d": 3.55
    },
    {
     "who": "npc",
     "t": "〔WireGuard〕設計精簡、程式碼少，用一組固定的現代密碼演算法，走 UDP。",
     "a": "audio/net-10/proto_3_ad927efb.mp3",
     "d": 7.51
    },
    {
     "who": "npc",
     "t": "另外也有用 TLS 建立隧道的 VPN，常稱為 SSL VPN。",
     "a": "audio/net-10/proto_4_bf24fbf0.mp3",
     "d": 6.41
    }
   ]
  },
  {
   "id": "seg",
   "title": "只保護一段",
   "lines": [
    {
     "who": "me",
     "t": "那 VPN 會一路加密到網站嗎？",
     "a": "audio/net-10/seg_1_3c2fb0e8.mp3",
     "d": 3.1
    },
    {
     "who": "npc",
     "t": "不會。它保護的是你到 VPN 伺服器這一段。",
     "a": "audio/net-10/seg_2_ed5c098d.mp3",
     "d": 5.42
    },
    {
     "who": "npc",
     "t": "伺服器之後沒有這層保護；網站本身用 HTTPS 的話，那一段仍有 TLS。",
     "a": "audio/net-10/seg_3_8a761f2f.mp3",
     "d": 8.09
    }
   ]
  },
  {
   "id": "anon",
   "title": "不等於匿名",
   "lines": [
    {
     "who": "me",
     "t": "用了 VPN，就完全匿名了吧？",
     "a": "audio/net-10/anon_1_c47caafc.mp3",
     "d": 3.02
    },
    {
     "who": "npc",
     "t": "不是。所有流量都交給 VPN 業者，業者看得到你連去哪裡。",
     "a": "audio/net-10/anon_2_6d0cd0c2.mp3",
     "d": 7.13
    },
    {
     "who": "npc",
     "t": "網站也仍能用登入帳號、Cookie 認出你。",
     "a": "audio/net-10/anon_3_eba3d5e4.mp3",
     "d": 4.32
    }
   ]
  },
  {
   "id": "limits",
   "title": "擋不住的東西",
   "lines": [
    {
     "who": "npc",
     "t": "VPN 也擋不住惡意程式和釣魚網站：它只保護傳輸路徑，不檢查內容好壞。",
     "a": "audio/net-10/limits_1_b5d99c13.mp3",
     "d": 8.33
    },
    {
     "who": "npc",
     "t": "最後，公司設備通常只能用公司核准的 VPN，使用前先確認組織規定。",
     "a": "audio/net-10/limits_2_c84f7ae1.mp3",
     "d": 7.75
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
     "a": "audio/net-10/recap_1_4277cbdc.mp3",
     "d": 2.71
    },
    {
     "who": "npc",
     "t": "一，VPN 把封包加密再封裝，送到 VPN 伺服器，形成隧道。",
     "a": "audio/net-10/recap_2_525e9caf.mp3",
     "d": 7.08
    },
    {
     "who": "npc",
     "t": "二，只保護到 VPN 伺服器那段；業者看得到去向，不等於匿名。",
     "a": "audio/net-10/recap_3_5b0c2c82.mp3",
     "d": 6.6
    },
    {
     "who": "npc",
     "t": "三，VPN 不擋病毒和釣魚；公司設備要用核准的 VPN。",
     "a": "audio/net-10/recap_4_ab9e1a75.mp3",
     "d": 6.29
    }
   ]
  },
  {
   "id": "quiz",
   "title": "小測驗",
   "lines": [
    {
     "who": "npc",
     "t": "小測驗：用了 VPN，誰看得到你的流量連去哪裡？",
     "a": "audio/net-10/quiz_1_ff48829e.mp3",
     "d": 5.62
    }
   ],
   "answers": {
    "ok": {
     "who": "npc",
     "t": "答對了！流量都經過 VPN 伺服器，業者看得到你連去哪裡。",
     "a": "audio/net-10/quiz_ok_94290f1c.mp3",
     "d": 7.08
    },
    "no": {
     "who": "npc",
     "t": "差一點。店裡的人只看得到你在跟 VPN 伺服器通訊；看得到去向的是 VPN 業者。",
     "a": "audio/net-10/quiz_no_2e3ca49e.mp3",
     "d": 8.9
    }
   }
  }
 ]
};
