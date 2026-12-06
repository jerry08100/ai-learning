// 由 tools/explain-voice.py 產生，別手改；改旁白請改 net-08_旁白稿.json
export default {
 "unit": "net-08",
 "title": "區域網路與 NAT",
 "region": "net",
 "npc": "網路工程師 帆",
 "me": "見習生 小禾",
 "voices": {
  "npc": "zh-TW-HsiaoYuNeural",
  "me": "zh-TW-HsiaoChenNeural"
 },
 "voices_note": "講師原定雲哲 zh-TW-YunJheNeural；edge-tts 雲哲目前幾乎每句回 No audio，暫用曉雨。雲哲恢復後把 voices.npc 改回再跑配音腳本即可（只重錄講師句）。",
 "rate": "+15%",
 "note": "唯一來源。事實只能來自 net-notes.json 的 net-08（summary／body／pitfalls／terms）與 ai-lessons.json 的 net-08。〔〕包住的是名詞：字幕換色＋名詞卡（說明寫在 terms）；唸的時候括號拿掉。改完跑 py -I tools/explain-voice.py explain/net-08_旁白稿.json",
 "terms": {
  "私有位址": "內部網路用、不在網際網路上路由的位址",
  "區域網路": "同一個場所內互相連接的裝置網路（LAN）",
  "DHCP": "自動發 IP 位址與網路設定給裝置",
  "子網路遮罩": "標示位址哪幾位元是網路部分",
  "預設閘道": "目的地不在本地網段時，先交給的路由器",
  "NAT": "在路由器上把私有位址換成公開位址",
  "連接埠轉送": "外面連到某個埠，就轉給內部某台裝置"
 },
 "scenes": [
  {
   "id": "intro",
   "title": "兩台 192.168.1.10",
   "lines": [
    {
     "who": "me",
     "t": "我家筆電是 192.168.1.10，鄰居家也有一台一樣的，不會打架嗎？",
     "a": "audio/net-08/intro_1_0458b696.mp3",
     "d": 6.84
    },
    {
     "who": "npc",
     "t": "不會。那是〔私有位址〕，只在家裡的區域網路有效。",
     "a": "audio/net-08/intro_2_13e6bfca.mp3",
     "d": 5.98
    },
    {
     "who": "npc",
     "t": "網際網路上不會路由它，所以各家可以重複使用。",
     "a": "audio/net-08/intro_3_002ae5dc.mp3",
     "d": 5.54
    }
   ]
  },
  {
   "id": "lan",
   "title": "區域網路",
   "lines": [
    {
     "who": "npc",
     "t": "家裡的手機、筆電、電視都連到同一台路由器，就組成〔區域網路〕。",
     "a": "audio/net-08/lan_1_0c2a7df9.mp3",
     "d": 6.86
    },
    {
     "who": "npc",
     "t": "簡稱 LAN。它們拿到的，通常是私有 IP 位址。",
     "a": "audio/net-08/lan_2_57f6b7d6.mp3",
     "d": 5.83
    },
    {
     "who": "me",
     "t": "咖啡店的 Wi-Fi 也一樣嗎？",
     "a": "audio/net-08/lan_3_6901d1b9.mp3",
     "d": 2.59
    },
    {
     "who": "npc",
     "t": "對，手機一連上，幾秒內就自動拿到位址。",
     "a": "audio/net-08/lan_4_c2badba7.mp3",
     "d": 4.92
    }
   ]
  },
  {
   "id": "ranges",
   "title": "三段私有位址",
   "lines": [
    {
     "who": "npc",
     "t": "RFC 1918 保留了三段私有位址。",
     "a": "audio/net-08/ranges_1_526fcdf7.mp3",
     "d": 4.56
    },
    {
     "who": "npc",
     "t": "10.0.0.0/8、172.16.0.0/12，還有 192.168.0.0/16。",
     "s": "10.0.0.0 斜線 8、172.16.0.0 斜線 12，還有 192.168.0.0 斜線 16。",
     "a": "audio/net-08/ranges_2_1cf6fc63.mp3",
     "d": 11.16
    },
    {
     "who": "me",
     "t": "所以我家和鄰居家，都可能有一台 192.168.1.10！",
     "a": "audio/net-08/ranges_3_2b161c74.mp3",
     "d": 5.62
    }
   ]
  },
  {
   "id": "dhcp",
   "title": "位址誰給的",
   "lines": [
    {
     "who": "me",
     "t": "那裝置的位址，是誰給的？",
     "a": "audio/net-08/dhcp_1_14ac7a29.mp3",
     "d": 2.81
    },
    {
     "who": "npc",
     "t": "通常靠〔DHCP〕。裝置一連上就廣播：「有沒有人能給我位址？」",
     "a": "audio/net-08/dhcp_2_9d1280b6.mp3",
     "d": 7.56
    },
    {
     "who": "npc",
     "t": "這叫 DISCOVER。DHCP 伺服器多半就是路由器，它提供一個位址，叫 OFFER。",
     "a": "audio/net-08/dhcp_3_7d24775e.mp3",
     "d": 8.45
    },
    {
     "who": "npc",
     "t": "裝置提出要求，叫 REQUEST；伺服器確認，叫 ACK。",
     "a": "audio/net-08/dhcp_4_7ef9274c.mp3",
     "d": 5.38
    }
   ]
  },
  {
   "id": "more",
   "title": "不只發 IP",
   "lines": [
    {
     "who": "npc",
     "t": "除了 IP 位址，DHCP 還會一起給子網路遮罩、預設閘道和 DNS 伺服器。",
     "a": "audio/net-08/more_1_4f56ea38.mp3",
     "d": 8.45
    },
    {
     "who": "npc",
     "t": "而且位址是租來的，有租期，到期前要續約。",
     "a": "audio/net-08/more_2_b1f7e067.mp3",
     "d": 5.11
    }
   ]
  },
  {
   "id": "mask",
   "title": "遮罩與閘道",
   "lines": [
    {
     "who": "npc",
     "t": "〔子網路遮罩〕標示位址的哪幾位元，是網路部分。",
     "a": "audio/net-08/mask_1_be5f028a.mp3",
     "d": 5.26
    },
    {
     "who": "npc",
     "t": "例如 255.255.255.0 等於 /24，前三組數字相同，就在同一網段。",
     "s": "例如 255.255.255.0 等於斜線 24，前三組數字相同，就在同一網段。",
     "a": "audio/net-08/mask_2_c830c9af.mp3",
     "d": 10.15
    },
    {
     "who": "npc",
     "t": "目的地不在本地網段，就先交給〔預設閘道〕，常是 192.168.1.1 這台路由器。",
     "a": "audio/net-08/mask_3_b96723e3.mp3",
     "d": 9.12
    }
   ]
  },
  {
   "id": "nat",
   "title": "NAT 換成公開位址",
   "lines": [
    {
     "who": "npc",
     "t": "私有位址不能直接在網際網路上通行，所以要靠路由器上的〔NAT〕。",
     "a": "audio/net-08/nat_1_62e83d9b.mp3",
     "d": 6.82
    },
    {
     "who": "npc",
     "t": "家用路由器常用 NAPT：來源的私有 IP 和埠，換成路由器的公開 IP 和另一個埠。",
     "a": "audio/net-08/nat_2_55f3718a.mp3",
     "d": 8.81
    },
    {
     "who": "npc",
     "t": "這組對應記在轉譯表；回應回來，再照表換回去，交給正確的裝置。",
     "a": "audio/net-08/nat_3_3fd49d68.mp3",
     "d": 6.86
    }
   ]
  },
  {
   "id": "share",
   "title": "全家共用一個",
   "lines": [
    {
     "who": "me",
     "t": "這樣全家只要一個公開位址？",
     "a": "audio/net-08/share_1_c2de6823.mp3",
     "d": 2.86
    },
    {
     "who": "npc",
     "t": "對，全家十台裝置，共用一個公開 IP 上網。",
     "a": "audio/net-08/share_2_b9a82419.mp3",
     "d": 4.94
    },
    {
     "who": "npc",
     "t": "這大幅延緩了 IPv4 位址用完的問題。",
     "a": "audio/net-08/share_3_6ae9afef.mp3",
     "d": 4.49
    }
   ]
  },
  {
   "id": "inbound",
   "title": "外面連不進來",
   "lines": [
    {
     "who": "npc",
     "t": "NAT 有個副作用：外面的人，無法主動連進來。",
     "a": "audio/net-08/inbound_1_1f62c582.mp3",
     "d": 4.87
    },
    {
     "who": "npc",
     "t": "因為轉譯表裡沒有對應記錄，路由器不知道該交給誰。",
     "a": "audio/net-08/inbound_2_9cceb952.mp3",
     "d": 5.86
    },
    {
     "who": "me",
     "t": "那 NAT 不就等於防火牆？",
     "a": "audio/net-08/inbound_3_f93b7256.mp3",
     "d": 2.42
    }
   ]
  },
  {
   "id": "notfw",
   "title": "NAT 不是防火牆",
   "lines": [
    {
     "who": "npc",
     "t": "不是。NAT 只做位址轉譯，順帶擋掉一些外部連線，安全仍要靠防火牆。",
     "a": "audio/net-08/notfw_1_ce537385.mp3",
     "d": 8.18
    },
    {
     "who": "npc",
     "t": "視訊通話、連線遊戲這類點對點應用，要穿透 NAT 得多費功夫。",
     "a": "audio/net-08/notfw_2_35eb01fd.mp3",
     "d": 6.77
    },
    {
     "who": "npc",
     "t": "家裡要對外開服務，就要另外設定〔連接埠轉送〕。",
     "a": "audio/net-08/notfw_3_fa92d4a0.mp3",
     "d": 5.33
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
     "a": "audio/net-08/recap_1_4277cbdc.mp3",
     "d": 2.71
    },
    {
     "who": "npc",
     "t": "一，私有位址各家重複用，網際網路上不會路由。",
     "a": "audio/net-08/recap_2_dcd5c0da.mp3",
     "d": 5.62
    },
    {
     "who": "npc",
     "t": "二，DHCP 發位址，也給子網路遮罩、預設閘道和 DNS 伺服器。",
     "a": "audio/net-08/recap_3_b2113e47.mp3",
     "d": 7.51
    },
    {
     "who": "npc",
     "t": "三，NAT 換成公開位址上網，但它不是防火牆。",
     "a": "audio/net-08/recap_4_0063d469.mp3",
     "d": 5.35
    }
   ]
  },
  {
   "id": "quiz",
   "title": "小測驗",
   "lines": [
    {
     "who": "npc",
     "t": "小測驗：想讓朋友從外面連到你家的 NAS，路由器通常要設定什麼？",
     "a": "audio/net-08/quiz_1_56feeb38.mp3",
     "d": 7.42
    }
   ],
   "answers": {
    "ok": {
     "who": "npc",
     "t": "答對了！連接埠轉送：外面連到某個埠，就轉給家裡那台 NAS。",
     "a": "audio/net-08/quiz_ok_b3af2538.mp3",
     "d": 7.49
    },
    "no": {
     "who": "npc",
     "t": "差一點。外面連不進來是因為轉譯表沒有對應，要設定連接埠轉送。",
     "a": "audio/net-08/quiz_no_d5753943.mp3",
     "d": 7.68
    }
   }
  }
 ]
};
