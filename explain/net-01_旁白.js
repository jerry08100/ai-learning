// 由 tools/explain-voice.py 產生，別手改；改旁白請改 net-01_旁白稿.json
export default {
 "unit": "net-01",
 "title": "打開一個網頁時發生了什麼",
 "region": "net",
 "npc": "網路工程師 帆",
 "me": "見習生 小禾",
 "voices": {
  "npc": "zh-TW-HsiaoYuNeural",
  "me": "zh-TW-HsiaoChenNeural"
 },
 "voices_note": "講師原定雲哲 zh-TW-YunJheNeural；2026-12-07 edge-tts 雲哲幾乎每句回 No audio，暫用曉雨。雲哲恢復後把 voices.npc 改回再跑配音腳本即可（只重錄講師句）。",
 "rate": "+15%",
 "note": "唯一來源。事實只能來自 net-notes.json 的 net-01（summary／body／pitfalls／terms）。〔〕包住的是名詞：字幕換色＋名詞卡（說明寫在 terms）；唸的時候括號拿掉。行首 who：npc＝講師、me＝見習生；s＝要唸的字跟字幕不同時才寫。改完跑 py -I tools/explain-voice.py explain/net-01_旁白稿.json",
 "terms": {
  "IP 位址": "網路上每台裝置的地址",
  "網域名稱": "給人記的網站名字",
  "DNS 解析": "把網域名稱換成 IP 位址",
  "快取": "查過的結果先存起來，下次直接用",
  "三向交握": "SYN、SYN-ACK、ACK：確認雙方都能收發",
  "埠": "同一台電腦上區分不同服務的編號",
  "TLS 交握": "只有 https 才有：加密＋驗明正身",
  "請求": "向伺服器要東西的訊息",
  "回應": "伺服器的答覆：狀態碼、標頭、內容",
  "協定": "雙方事先約定好的溝通規則"
 },
 "scenes": [
  {
   "id": "intro",
   "title": "按下 Enter 之後",
   "lines": [
    {
     "who": "me",
     "t": "我按下 Enter，網頁一下就出來了，這中間發生了什麼？",
     "a": "audio/net-01/intro_1_62fe6f47.mp3",
     "d": 4.78
    },
    {
     "who": "npc",
     "t": "其實畫面出現之前，瀏覽器已經做了好幾件事。",
     "a": "audio/net-01/intro_2_17770860.mp3",
     "d": 5.59
    },
    {
     "who": "npc",
     "t": "我們跟著一個網址，一步一步看。",
     "a": "audio/net-01/intro_3_549bd51c.mp3",
     "d": 3.48
    }
   ]
  },
  {
   "id": "letter",
   "title": "先想想寄信",
   "lines": [
    {
     "who": "npc",
     "t": "先想想寄信給朋友。",
     "a": "audio/net-01/letter_1_7937e5d9.mp3",
     "d": 2.86
    },
    {
     "who": "npc",
     "t": "你記得的是朋友的名字，可是郵差要看地址才送得到。",
     "a": "audio/net-01/letter_2_c943a4fa.mp3",
     "d": 5.47
    },
    {
     "who": "me",
     "t": "所以要先翻通訊錄，把名字換成地址！",
     "a": "audio/net-01/letter_3_3215065c.mp3",
     "d": 3.79
    }
   ]
  },
  {
   "id": "dns",
   "title": "第一步：DNS 查地址",
   "lines": [
    {
     "who": "npc",
     "t": "網路也一樣，電腦之間是靠〔IP 位址〕找到彼此。",
     "a": "audio/net-01/dns_1_6d1f8332.mp3",
     "d": 5.3
    },
    {
     "who": "npc",
     "t": "www.example.com 是給人記的名字，叫〔網域名稱〕。",
     "a": "audio/net-01/dns_2_bad1c2b8.mp3",
     "d": 6.43
    },
    {
     "who": "npc",
     "t": "第一步〔DNS 解析〕，就是把它換成像 203.0.113.10 這樣的位址。",
     "a": "audio/net-01/dns_3_13d94127.mp3",
     "d": 8.38
    }
   ]
  },
  {
   "id": "cache",
   "title": "查過就先記著",
   "lines": [
    {
     "who": "me",
     "t": "那每開一次網頁，都要重查一次嗎？",
     "a": "audio/net-01/cache_1_a8376477.mp3",
     "d": 3.46
    },
    {
     "who": "npc",
     "t": "不用。瀏覽器和作業系統會把查過的結果存起來，叫做〔快取〕。",
     "a": "audio/net-01/cache_2_4908be6e.mp3",
     "d": 7.18
    },
    {
     "who": "npc",
     "t": "快取裡有，就直接用，不用再問。",
     "a": "audio/net-01/cache_3_37b9bd2e.mp3",
     "d": 3.94
    }
   ]
  },
  {
   "id": "tcp",
   "title": "第二步：TCP 連線",
   "lines": [
    {
     "who": "me",
     "t": "打電話的時候，我會先問：「聽得到嗎？」",
     "a": "audio/net-01/tcp_1_64144f2a.mp3",
     "d": 3.77
    },
    {
     "who": "npc",
     "t": "對方答：「聽得到，你聽得到我嗎？」你再回：「聽得到。」",
     "a": "audio/net-01/tcp_2_a30bfcc5.mp3",
     "d": 5.16
    },
    {
     "who": "npc",
     "t": "第二步 TCP 連線也是來回三次，叫做〔三向交握〕，確認雙方都能收發。",
     "a": "audio/net-01/tcp_3_e87962ef.mp3",
     "d": 7.73
    },
    {
     "who": "npc",
     "t": "https 預設連到 443〔埠〕，http 則是 80 埠。",
     "a": "audio/net-01/tcp_4_6d49267a.mp3",
     "d": 6.46
    }
   ]
  },
  {
   "id": "tls",
   "title": "第三步：TLS 交握",
   "lines": [
    {
     "who": "npc",
     "t": "第三步是〔TLS 交握〕，只有 https 才有。",
     "a": "audio/net-01/tls_1_d424e5b2.mp3",
     "d": 4.99
    },
    {
     "who": "npc",
     "t": "雙方先協商加密方式，算出金鑰。",
     "a": "audio/net-01/tls_2_220305fc.mp3",
     "d": 4.2
    },
    {
     "who": "npc",
     "t": "伺服器再出示憑證，證明自己真的是 www.example.com。",
     "a": "audio/net-01/tls_3_4bbd98ce.mp3",
     "d": 7.08
    },
    {
     "who": "npc",
     "t": "之後的內容，就都加密傳送。",
     "a": "audio/net-01/tls_4_1038976f.mp3",
     "d": 3.41
    }
   ]
  },
  {
   "id": "http",
   "title": "第四步：才輪到 HTTP",
   "lines": [
    {
     "who": "me",
     "t": "繞了一大圈，終於可以要網頁了吧？",
     "a": "audio/net-01/http_1_644e03d2.mp3",
     "d": 3.31
    },
    {
     "who": "npc",
     "t": "對，第四步才輪到 HTTP：瀏覽器送出「GET /news」這個〔請求〕。",
     "a": "audio/net-01/http_2_2d0ffcb8.mp3",
     "d": 7.1
    },
    {
     "who": "npc",
     "t": "伺服器送回〔回應〕：狀態碼 200 OK、標頭和 HTML。",
     "a": "audio/net-01/http_3_ea35108c.mp3",
     "d": 6.41
    }
   ]
  },
  {
   "id": "more",
   "title": "不只一次請求",
   "lines": [
    {
     "who": "me",
     "t": "拿到 HTML，網頁就完成了嗎？",
     "a": "audio/net-01/more_1_e233c0b2.mp3",
     "d": 3.12
    },
    {
     "who": "npc",
     "t": "還沒。瀏覽器解析 HTML 時，發現還需要 CSS、JavaScript、圖片。",
     "a": "audio/net-01/more_2_e03ea1d1.mp3",
     "d": 8.14
    },
    {
     "who": "npc",
     "t": "於是再對這些資源發出更多請求，最後才把頁面畫出來。",
     "a": "audio/net-01/more_3_880a6d9b.mp3",
     "d": 6.29
    }
   ]
  },
  {
   "id": "compare",
   "title": "http 和 https 差在哪",
   "lines": [
    {
     "who": "me",
     "t": "http 和 https，不就只差一個字母？",
     "a": "audio/net-01/compare_1_a6c05500.mp3",
     "d": 4.06
    },
    {
     "who": "npc",
     "t": "少了那個 s，就少了 TLS 這一步，連的是 80 埠。",
     "a": "audio/net-01/compare_2_eb2b4811.mp3",
     "d": 5.23
    },
    {
     "who": "npc",
     "t": "https 連 443 埠，多了 TLS：內容加密，還會驗證憑證。",
     "a": "audio/net-01/compare_3_c8d3342a.mp3",
     "d": 7.39
    }
   ]
  },
  {
   "id": "layers",
   "title": "分層合作",
   "lines": [
    {
     "who": "npc",
     "t": "這一串是分層合作：每層只管自己的事，下層替上層服務。",
     "a": "audio/net-01/layers_1_592f9feb.mp3",
     "d": 6.36
    },
    {
     "who": "npc",
     "t": "DNS 找地址，IP 把封包送到那台電腦，TCP 負責可靠送達、順序正確。",
     "a": "audio/net-01/layers_2_cba736f0.mp3",
     "d": 8.09
    },
    {
     "who": "npc",
     "t": "TLS 負責加密與驗明正身，HTTP 負責要什麼、回什麼。",
     "a": "audio/net-01/layers_3_2e666e7d.mp3",
     "d": 6.6
    },
    {
     "who": "npc",
     "t": "像 HTTP 這樣，雙方事先約定好的溝通規則，叫做〔協定〕。",
     "a": "audio/net-01/layers_4_4fa9c473.mp3",
     "d": 6.43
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
     "a": "audio/net-01/recap_1_4277cbdc.mp3",
     "d": 2.71
    },
    {
     "who": "npc",
     "t": "一，先用 DNS 把網域名稱換成 IP 位址，快取有就不用問。",
     "a": "audio/net-01/recap_2_65f49b27.mp3",
     "d": 6.89
    },
    {
     "who": "npc",
     "t": "二，再用 TCP 連線；https 還多一步 TLS 加密與驗證。",
     "a": "audio/net-01/recap_3_a802b9e8.mp3",
     "d": 6.84
    },
    {
     "who": "npc",
     "t": "三，最後才送 HTTP 請求，HTML 之後還會再抓更多資源。",
     "a": "audio/net-01/recap_4_22182a88.mp3",
     "d": 7.1
    }
   ]
  },
  {
   "id": "quiz",
   "title": "小測驗",
   "lines": [
    {
     "who": "npc",
     "t": "小測驗：打開一個 https 網頁，哪個順序才對？",
     "a": "audio/net-01/quiz_1_f2b3aceb.mp3",
     "d": 5.71
    }
   ],
   "answers": {
    "ok": {
     "who": "npc",
     "t": "答對了！先查地址、再連線、再加密，最後才送出 HTTP 請求。",
     "a": "audio/net-01/quiz_ok_c398165d.mp3",
     "d": 8.11
    },
    "no": {
     "who": "npc",
     "t": "差一點。瀏覽器不能直接用網域名稱連線，要先透過 DNS 換成 IP 位址。",
     "a": "audio/net-01/quiz_no_1dbec32a.mp3",
     "d": 8.74
    }
   }
  }
 ]
};
