// 由 tools/explain-voice.py 產生，別手改；改旁白請改 net-02_旁白稿.json
export default {
 "unit": "net-02",
 "title": "IP 位址與封包",
 "region": "net",
 "npc": "網路工程師 帆",
 "me": "見習生 小禾",
 "voices": {
  "npc": "zh-TW-HsiaoYuNeural",
  "me": "zh-TW-HsiaoChenNeural"
 },
 "voices_note": "講師原定雲哲 zh-TW-YunJheNeural；edge-tts 雲哲目前幾乎每句回 No audio，暫用曉雨。雲哲恢復後把 voices.npc 改回再跑配音腳本即可（只重錄講師句）。",
 "rate": "+15%",
 "note": "唯一來源。事實只能來自 net-notes.json 的 net-02（summary／body／pitfalls／terms）與 ai-lessons.json 的 net-02。〔〕包住的是名詞：字幕換色＋名詞卡（說明寫在 terms）；唸的時候括號拿掉。改完跑 py -I tools/explain-voice.py explain/net-02_旁白稿.json",
 "terms": {
  "封包": "網路傳送資料的小單位",
  "標頭": "資料前面寫控制資訊的欄位",
  "路由器": "把封包轉送到下一個網路的設備",
  "路由表": "往某個目的地該交給誰的對照表",
  "TTL": "每過一台路由器減 1，歸零就丟棄",
  "十六進位": "用 0～9 和 a～f 記數，ff＝255",
  "網路前綴": "位址前面代表「哪個網路」的位元"
 },
 "scenes": [
  {
   "id": "intro",
   "title": "照片整張飛過去？",
   "lines": [
    {
     "who": "me",
     "t": "我傳一張照片給朋友，是整張一起飛過去嗎？",
     "a": "audio/net-02/intro_1_bce05b8f.mp3",
     "d": 4.06
    },
    {
     "who": "npc",
     "t": "不是。照片會被切成好幾百個小塊，一塊一塊送出去。",
     "a": "audio/net-02/intro_2_263ee35a.mp3",
     "d": 6.43
    },
    {
     "who": "npc",
     "t": "每一小塊叫做〔封包〕，是網路傳送資料的小單位。",
     "a": "audio/net-02/intro_3_ecabe515.mp3",
     "d": 5.02
    }
   ]
  },
  {
   "id": "header",
   "title": "像信封一樣",
   "lines": [
    {
     "who": "npc",
     "t": "每個封包前面都有〔標頭〕，寫著控制資訊。",
     "a": "audio/net-02/header_1_faae6b4f.mp3",
     "d": 4.8
    },
    {
     "who": "npc",
     "t": "裡面有來源 IP 位址和目的 IP 位址，就像信封上的寄件人和收件人。",
     "a": "audio/net-02/header_2_bcd2b203.mp3",
     "d": 7.66
    },
    {
     "who": "me",
     "t": "所以路上每一站，看收件人就知道往哪送？",
     "a": "audio/net-02/header_3_9d31899e.mp3",
     "d": 4.1
    }
   ]
  },
  {
   "id": "route",
   "title": "一站一站接力",
   "lines": [
    {
     "who": "npc",
     "t": "封包從你的電腦出發，先經過家裡的〔路由器〕，再交給電信業者。",
     "a": "audio/net-02/route_1_febc646c.mp3",
     "d": 6.46
    },
    {
     "who": "npc",
     "t": "之後還要一路轉手好幾台路由器，才到目的地。",
     "a": "audio/net-02/route_2_68e21105.mp3",
     "d": 5.21
    },
    {
     "who": "npc",
     "t": "每台路由器查自己的〔路由表〕，只決定下一站交給誰。",
     "a": "audio/net-02/route_3_7736ef31.mp3",
     "d": 5.47
    }
   ]
  },
  {
   "id": "nomap",
   "title": "沒有人知道整條路",
   "lines": [
    {
     "who": "me",
     "t": "那出發之前，整條路線就排好了吧？",
     "a": "audio/net-02/nomap_1_e3820f5d.mp3",
     "d": 3.62
    },
    {
     "who": "npc",
     "t": "沒有。沒有任何一台路由器需要知道完整路徑。",
     "a": "audio/net-02/nomap_2_c35f9d55.mp3",
     "d": 5.86
    },
    {
     "who": "npc",
     "t": "同一個檔案的不同封包，甚至可能走不同的路線。",
     "a": "audio/net-02/nomap_3_55242fa6.mp3",
     "d": 4.92
    }
   ]
  },
  {
   "id": "best",
   "title": "IP 只盡力而為",
   "lines": [
    {
     "who": "npc",
     "t": "IP 只負責「盡力而為」，把封包往目的地送。",
     "a": "audio/net-02/best_1_a5909675.mp3",
     "d": 4.87
    },
    {
     "who": "npc",
     "t": "它不保證一定送到、不保證順序，也不保證不重複。",
     "a": "audio/net-02/best_2_b198a5eb.mp3",
     "d": 5.42
    },
    {
     "who": "me",
     "t": "那掉了、亂了，誰來處理？",
     "a": "audio/net-02/best_3_70154c99.mp3",
     "d": 3.02
    },
    {
     "who": "npc",
     "t": "要靠上層的 TCP 之類的協定處理。",
     "a": "audio/net-02/best_4_29c4b162.mp3",
     "d": 3.94
    }
   ]
  },
  {
   "id": "ttl",
   "title": "TTL：不讓封包繞圈",
   "lines": [
    {
     "who": "me",
     "t": "要是封包在路由器之間繞圈圈，會不會永遠繞不完？",
     "a": "audio/net-02/ttl_1_cd3b87ad.mp3",
     "d": 4.68
    },
    {
     "who": "npc",
     "t": "IPv4 標頭有個〔TTL〕欄位，每經過一台路由器就減 1。",
     "a": "audio/net-02/ttl_2_76abd4d2.mp3",
     "d": 6.38
    },
    {
     "who": "npc",
     "t": "減到 0 就把封包丟掉；IPv6 對應的欄位叫 Hop Limit。",
     "a": "audio/net-02/ttl_3_87a8d1de.mp3",
     "d": 5.71
    }
   ]
  },
  {
   "id": "v4",
   "title": "IPv4：位址不夠用",
   "lines": [
    {
     "who": "npc",
     "t": "IPv4 位址是 32 位元，寫成四組 0 到 255 的數字，例如 192.0.2.1。",
     "a": "audio/net-02/v4_1_f39c43c4.mp3",
     "d": 10.01
    },
    {
     "who": "npc",
     "t": "總數大約 43 億個，早就不夠分配。",
     "a": "audio/net-02/v4_2_e87b4131.mp3",
     "d": 4.39
    }
   ]
  },
  {
   "id": "v6",
   "title": "IPv6：128 位元",
   "lines": [
    {
     "who": "npc",
     "t": "IPv6 位址是 128 位元，用八組〔十六進位〕數字表示。",
     "a": "audio/net-02/v6_1_4a5801fe.mp3",
     "d": 6.67
    },
    {
     "who": "npc",
     "t": "例如 2001:db8::1，連續的 0 可以用兩個冒號省略一次。",
     "s": "例如 2001:db8 雙冒號 1，連續的 0 可以用兩個冒號省略一次。",
     "a": "audio/net-02/v6_2_4c24cc68.mp3",
     "d": 7.37
    },
    {
     "who": "npc",
     "t": "數量多到每台裝置都能有自己的公開位址。",
     "a": "audio/net-02/v6_3_4d9413b5.mp3",
     "d": 4.68
    }
   ]
  },
  {
   "id": "v6more",
   "title": "不只是位址變長",
   "lines": [
    {
     "who": "me",
     "t": "IPv6 就只是位址變長而已嗎？",
     "a": "audio/net-02/v6more_1_bd559c69.mp3",
     "d": 3.26
    },
    {
     "who": "npc",
     "t": "不只。它也簡化了標頭，路由器轉送時不再替封包分段。",
     "a": "audio/net-02/v6more_2_eccb4746.mp3",
     "d": 6.98
    },
    {
     "who": "npc",
     "t": "太大的封包，由來源端自己處理。",
     "a": "audio/net-02/v6more_3_c675661b.mp3",
     "d": 3.84
    },
    {
     "who": "npc",
     "t": "目前 IPv4 和 IPv6 並存，很多網站兩種都支援。",
     "a": "audio/net-02/v6more_4_d68d9498.mp3",
     "d": 6.29
    }
   ]
  },
  {
   "id": "prefix",
   "title": "網路部分與主機部分",
   "lines": [
    {
     "who": "npc",
     "t": "位址分成網路部分和主機部分。",
     "a": "audio/net-02/prefix_1_cb49ac73.mp3",
     "d": 3.86
    },
    {
     "who": "npc",
     "t": "192.0.2.0/24 表示前 24 位元是〔網路前綴〕。",
     "s": "192.0.2.0 斜線 24，表示前 24 位元是網路前綴。",
     "a": "audio/net-02/prefix_2_d34067e9.mp3",
     "d": 8.14
    },
    {
     "who": "npc",
     "t": "同一個網段的裝置共用這段前綴，路由器就看它決定往哪送。",
     "a": "audio/net-02/prefix_3_18e33d99.mp3",
     "d": 6.62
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
     "a": "audio/net-02/recap_1_4277cbdc.mp3",
     "d": 2.71
    },
    {
     "who": "npc",
     "t": "一，資料切成封包，標頭寫著來源和目的 IP 位址。",
     "a": "audio/net-02/recap_2_9e53b79b.mp3",
     "d": 6.0
    },
    {
     "who": "npc",
     "t": "二，路由器一站站轉送，IP 只盡力而為，TTL 歸零就丟掉。",
     "a": "audio/net-02/recap_3_9f60f75d.mp3",
     "d": 6.96
    },
    {
     "who": "npc",
     "t": "三，IPv4 是 32 位元、不夠用；IPv6 是 128 位元，標頭也簡化了。",
     "a": "audio/net-02/recap_4_ddecd161.mp3",
     "d": 9.36
    }
   ]
  },
  {
   "id": "quiz",
   "title": "小測驗",
   "lines": [
    {
     "who": "npc",
     "t": "小測驗：TTL 是 3 的封包，經過 3 台路由器還沒到，會怎樣？",
     "a": "audio/net-02/quiz_1_cb0aff35.mp3",
     "d": 7.08
    }
   ],
   "answers": {
    "ok": {
     "who": "npc",
     "t": "答對了！TTL 每過一台路由器減 1，歸零就丟掉，不會繞個不停。",
     "a": "audio/net-02/quiz_ok_6ce2ff3a.mp3",
     "d": 7.75
    },
    "no": {
     "who": "npc",
     "t": "差一點。IP 不會自己重送，TTL 歸零的封包會被丟棄，補送要靠上層協定。",
     "a": "audio/net-02/quiz_no_bd63db25.mp3",
     "d": 8.59
    }
   }
  }
 ]
};
