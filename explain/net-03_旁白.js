// 由 tools/explain-voice.py 產生，別手改；改旁白請改 net-03_旁白稿.json
export default {
 "unit": "net-03",
 "title": "DNS 解析流程",
 "region": "net",
 "npc": "網路工程師 帆",
 "me": "見習生 小禾",
 "voices": {
  "npc": "zh-TW-HsiaoYuNeural",
  "me": "zh-TW-HsiaoChenNeural"
 },
 "voices_note": "講師原定雲哲 zh-TW-YunJheNeural；edge-tts 雲哲目前幾乎每句回 No audio，暫用曉雨。雲哲恢復後把 voices.npc 改回再跑配音腳本即可（只重錄講師句）。",
 "rate": "+15%",
 "note": "唯一來源。事實只能來自 net-notes.json 的 net-03（summary／body／pitfalls／terms）與 ai-lessons.json 的 net-03。〔〕包住的是名詞：字幕換色＋名詞卡（說明寫在 terms）；唸的時候括號拿掉。改完跑 py -I tools/explain-voice.py explain/net-03_旁白稿.json",
 "terms": {
  "根伺服器": "DNS 最上層，知道各頂級網域歸誰管",
  "頂級網域": "網域名稱最右邊那一段，例如 .com",
  "權威名稱伺服器": "保存網域正式記錄、給最終答案",
  "遞迴解析器": "替你把 DNS 問題問到底的伺服器",
  "TTL": "DNS 答案可以被快取多久的秒數",
  "A 記錄": "名字對到 IPv4 位址；IPv6 用 AAAA",
  "明文": "沒加密，誰攔到都看得懂"
 },
 "scenes": [
  {
   "id": "intro",
   "title": "一台超大電腦？",
   "lines": [
    {
     "who": "me",
     "t": "DNS 是不是一台超大電腦，記著全世界的網址？",
     "a": "audio/net-03/intro_1_1c2a4092.mp3",
     "d": 4.3
    },
    {
     "who": "npc",
     "t": "不是。它像一本分散在全世界的電話簿，分成好幾層，各管一段。",
     "a": "audio/net-03/intro_2_3348662f.mp3",
     "d": 7.37
    },
    {
     "who": "npc",
     "t": "它只做一件事：把 www.example.com 這種名字換成 IP 位址。",
     "a": "audio/net-03/intro_3_25048bfe.mp3",
     "d": 7.9
    }
   ]
  },
  {
   "id": "tree",
   "title": "分層的資料庫",
   "lines": [
    {
     "who": "npc",
     "t": "最上層是〔根伺服器〕，知道各頂級網域歸誰管。",
     "a": "audio/net-03/tree_1_79210b73.mp3",
     "d": 5.21
    },
    {
     "who": "npc",
     "t": "下一層是〔頂級網域〕，像 .com、.tw、.org。",
     "s": "下一層是頂級網域，像點 com、點 tw、點 org。",
     "a": "audio/net-03/tree_2_9d43b907.mp3",
     "d": 5.74
    },
    {
     "who": "npc",
     "t": "再下面是各網域自己的〔權威名稱伺服器〕，記著最終答案。",
     "a": "audio/net-03/tree_3_34f137a3.mp3",
     "d": 5.9
    }
   ]
  },
  {
   "id": "resolver",
   "title": "找人替你問到底",
   "lines": [
    {
     "who": "me",
     "t": "那我的電腦要自己一層一層去問嗎？",
     "a": "audio/net-03/resolver_1_a636068f.mp3",
     "d": 3.17
    },
    {
     "who": "npc",
     "t": "通常不用。它把問題交給〔遞迴解析器〕，由它替你問到底。",
     "a": "audio/net-03/resolver_2_1c85c4d5.mp3",
     "d": 6.84
    },
    {
     "who": "npc",
     "t": "解析器多半是電信業者提供，也有 1.1.1.1、8.8.8.8 這類公共服務。",
     "a": "audio/net-03/resolver_3_1786b570.mp3",
     "d": 9.29
    }
   ]
  },
  {
   "id": "walk",
   "title": "一層層往下問",
   "lines": [
    {
     "who": "npc",
     "t": "解析器的快取裡沒答案時，先問根：「.com 歸誰管？」",
     "s": "解析器的快取裡沒答案時，先問根：「點 com 歸誰管？」",
     "a": "audio/net-03/walk_1_92f64b45.mp3",
     "d": 5.59
    },
    {
     "who": "npc",
     "t": "再問 .com 的伺服器：「example.com 歸誰管？」",
     "s": "再問點 com 的伺服器：「example.com 歸誰管？」",
     "a": "audio/net-03/walk_2_a724d2df.mp3",
     "d": 4.61
    },
    {
     "who": "npc",
     "t": "最後問 example.com 的權威伺服器，才拿到 IP。",
     "a": "audio/net-03/walk_3_a5b1ec69.mp3",
     "d": 5.14
    },
    {
     "who": "npc",
     "t": "這種一層層往下、每次換問下一層的方式，叫做反覆查詢。",
     "a": "audio/net-03/walk_4_c8adebea.mp3",
     "d": 6.19
    }
   ]
  },
  {
   "id": "cache",
   "title": "答案會被記住",
   "lines": [
    {
     "who": "me",
     "t": "每次上網都要從根問起，不會很慢嗎？",
     "a": "audio/net-03/cache_1_c72407b4.mp3",
     "d": 3.7
    },
    {
     "who": "npc",
     "t": "每筆答案都帶著〔TTL〕，也就是可以快取多久的秒數。",
     "a": "audio/net-03/cache_2_a1b8aeb9.mp3",
     "d": 5.38
    },
    {
     "who": "npc",
     "t": "TTL 內，解析器和你的電腦都直接用快取，所以大多數查詢很快。",
     "a": "audio/net-03/cache_3_7210f370.mp3",
     "d": 7.2
    }
   ]
  },
  {
   "id": "stale",
   "title": "改了不會馬上生效",
   "lines": [
    {
     "who": "me",
     "t": "那網站改了位址，大家馬上就會知道嗎？",
     "a": "audio/net-03/stale_1_3ffd6491.mp3",
     "d": 3.74
    },
    {
     "who": "npc",
     "t": "不會。舊答案還在快取裡，要等 TTL 到期才會消失。",
     "a": "audio/net-03/stale_2_44c2f18e.mp3",
     "d": 6.67
    },
    {
     "who": "npc",
     "t": "所以改完 DNS 記錄，不會馬上全球生效。",
     "a": "audio/net-03/stale_3_a9a083f0.mp3",
     "d": 4.92
    }
   ]
  },
  {
   "id": "records",
   "title": "記錄有好幾種",
   "lines": [
    {
     "who": "npc",
     "t": "DNS 存的是各種記錄。〔A 記錄〕把名字對到 IPv4 位址。",
     "a": "audio/net-03/records_1_712da75e.mp3",
     "d": 6.79
    },
    {
     "who": "me",
     "t": "那 IPv6 呢？",
     "a": "audio/net-03/records_2_fb42e711.mp3",
     "d": 1.87
    },
    {
     "who": "npc",
     "t": "用 AAAA 記錄。IPv6 位址長度是四倍，所以四個 A。",
     "a": "audio/net-03/records_3_ed681ce8.mp3",
     "d": 6.98
    },
    {
     "who": "npc",
     "t": "另外 CNAME 是別名，MX 指定收信伺服器，NS 指出網域由誰負責。",
     "a": "audio/net-03/records_4_29573f1c.mp3",
     "d": 7.13
    }
   ]
  },
  {
   "id": "plain",
   "title": "查詢是明文",
   "lines": [
    {
     "who": "npc",
     "t": "傳統 DNS 查詢多半走 UDP 53 埠，而且是〔明文〕。",
     "a": "audio/net-03/plain_1_e69a07ab.mp3",
     "d": 6.1
    },
    {
     "who": "npc",
     "t": "路上的人，看得到你查了哪些網站。",
     "a": "audio/net-03/plain_2_091d0792.mp3",
     "d": 3.98
    },
    {
     "who": "me",
     "t": "那可以加密嗎？",
     "a": "audio/net-03/plain_3_4c0b40dc.mp3",
     "d": 1.87
    },
    {
     "who": "npc",
     "t": "可以。DNS over HTTPS、DNS over TLS，都能把查詢加密。",
     "a": "audio/net-03/plain_4_44240004.mp3",
     "d": 7.75
    }
   ]
  },
  {
   "id": "tcp",
   "title": "不是只用 UDP",
   "lines": [
    {
     "who": "npc",
     "t": "不過 DNS 不是只用 UDP。",
     "a": "audio/net-03/tcp_1_5209c141.mp3",
     "d": 3.53
    },
    {
     "who": "npc",
     "t": "回應太大被截斷時，會改用 TCP 重問一次。",
     "a": "audio/net-03/tcp_2_cc79c0af.mp3",
     "d": 5.21
    },
    {
     "who": "npc",
     "t": "現行規範也要求 DNS 一定要支援 TCP。",
     "a": "audio/net-03/tcp_3_bcb47626.mp3",
     "d": 5.11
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
     "a": "audio/net-03/recap_1_4277cbdc.mp3",
     "d": 2.71
    },
    {
     "who": "npc",
     "t": "一，遞迴解析器替你從根、頂級網域，一路問到權威伺服器。",
     "a": "audio/net-03/recap_2_723ea8f0.mp3",
     "d": 6.77
    },
    {
     "who": "npc",
     "t": "二，答案依 TTL 快取，所以多半很快，但改了不會馬上生效。",
     "a": "audio/net-03/recap_3_29dd29c3.mp3",
     "d": 6.53
    },
    {
     "who": "npc",
     "t": "三，A 對 IPv4、AAAA 對 IPv6；傳統查詢是明文，可以加密。",
     "a": "audio/net-03/recap_4_50df9a3f.mp3",
     "d": 7.63
    }
   ]
  },
  {
   "id": "quiz",
   "title": "小測驗",
   "lines": [
    {
     "who": "npc",
     "t": "小測驗：網站剛把 A 記錄改到新主機，你卻還連到舊主機，最可能是？",
     "a": "audio/net-03/quiz_1_f359ac77.mp3",
     "d": 7.75
    }
   ],
   "answers": {
    "ok": {
     "who": "npc",
     "t": "答對了！DNS 答案帶 TTL，期限內大家都用快取，所以修改不會立刻生效。",
     "a": "audio/net-03/quiz_ok_7185dc01.mp3",
     "d": 8.9
    },
    "no": {
     "who": "npc",
     "t": "差一點。根伺服器不管這個；是舊答案還在快取裡，要等 TTL 到期。",
     "a": "audio/net-03/quiz_no_6e4cca0c.mp3",
     "d": 7.8
    }
   }
  }
 ]
};
