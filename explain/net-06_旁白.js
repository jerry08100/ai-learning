// 由 tools/explain-voice.py 產生，別手改；改旁白請改 net-06_旁白稿.json
export default {
 "unit": "net-06",
 "title": "HTTP 請求與回應",
 "region": "net",
 "npc": "網路工程師 帆",
 "me": "見習生 小禾",
 "voices": {
  "npc": "zh-TW-HsiaoYuNeural",
  "me": "zh-TW-HsiaoChenNeural"
 },
 "voices_note": "講師原定雲哲 zh-TW-YunJheNeural；edge-tts 雲哲目前幾乎每句回 No audio，暫用曉雨。雲哲恢復後把 voices.npc 改回再跑配音腳本即可（只重錄講師句）。",
 "rate": "+15%",
 "note": "唯一來源。事實只能來自 net-notes.json 的 net-06（summary／body／pitfalls／terms）與 ai-lessons.json 的 net-06。〔〕包住的是名詞：字幕換色＋名詞卡（說明寫在 terms）；唸的時候括號拿掉。改完跑 py -I tools/explain-voice.py explain/net-06_旁白稿.json",
 "terms": {
  "方法": "請求開頭說明「要做什麼」的動詞",
  "標頭": "「名稱: 值」格式的附加資訊",
  "冪等": "做一次或很多次，結果都一樣",
  "狀態碼": "回應開頭的三位數，說明請求結果",
  "重新導向": "伺服器說「去另一個網址拿」",
  "無狀態": "伺服器不會自動記住前一個請求",
  "Cookie": "瀏覽器保存、每次請求都帶回去的小段資料"
 },
 "scenes": [
  {
   "id": "intro",
   "title": "瀏覽器在說什麼",
   "lines": [
    {
     "who": "me",
     "t": "瀏覽器跟伺服器，到底在說什麼？",
     "a": "audio/net-06/intro_1_5ad5a6a7.mp3",
     "d": 3.36
    },
    {
     "who": "npc",
     "t": "一問一答。瀏覽器說：「GET /news，我要這一頁。」",
     "a": "audio/net-06/intro_2_8aff045d.mp3",
     "d": 6.14
    },
    {
     "who": "npc",
     "t": "伺服器回：「200 OK，內容是 HTML」，再附上一堆標頭。",
     "a": "audio/net-06/intro_3_84a250b3.mp3",
     "d": 6.67
    }
   ]
  },
  {
   "id": "req",
   "title": "請求長什麼樣",
   "lines": [
    {
     "who": "npc",
     "t": "請求開頭是〔方法〕，說明要做什麼，後面接目標路徑。",
     "a": "audio/net-06/req_1_9d6d7f29.mp3",
     "d": 5.83
    },
    {
     "who": "npc",
     "t": "再來是〔標頭〕，一行行「名稱: 值」的附加資訊。",
     "s": "再來是標頭，一行行名稱冒號值的附加資訊。",
     "a": "audio/net-06/req_2_b66b93e7.mp3",
     "d": 5.04
    },
    {
     "who": "npc",
     "t": "有些方法還會附上內容，例如送出表單的資料。",
     "a": "audio/net-06/req_3_5b2b5e02.mp3",
     "d": 5.26
    }
   ]
  },
  {
   "id": "methods",
   "title": "常見方法",
   "lines": [
    {
     "who": "npc",
     "t": "GET 取得資源；POST 送出資料，讓伺服器處理。",
     "a": "audio/net-06/methods_1_bfbf61ac.mp3",
     "d": 5.18
    },
    {
     "who": "npc",
     "t": "PUT 用請求內容建立或整個取代資源；DELETE 刪除資源。",
     "a": "audio/net-06/methods_2_794c9543.mp3",
     "d": 5.88
    },
    {
     "who": "npc",
     "t": "HEAD 跟 GET 一樣，但只要標頭、不要內容。",
     "a": "audio/net-06/methods_3_a38edfec.mp3",
     "d": 4.34
    }
   ]
  },
  {
   "id": "safe",
   "title": "安全與冪等",
   "lines": [
    {
     "who": "me",
     "t": "那用 GET 也能刪資料嗎？",
     "a": "audio/net-06/safe_1_c1e0d557.mp3",
     "d": 2.35
    },
    {
     "who": "npc",
     "t": "不該。GET、HEAD 是「安全」方法，不應該改變伺服器上的資料。",
     "a": "audio/net-06/safe_2_4e11c949.mp3",
     "d": 6.7
    },
    {
     "who": "npc",
     "t": "安全方法加上 PUT、DELETE 都是〔冪等〕的：送一次或很多次，結果都一樣。",
     "a": "audio/net-06/safe_3_642f5af4.mp3",
     "d": 7.32
    },
    {
     "who": "npc",
     "t": "POST 就不保證，表單重送可能變成重複下單。",
     "a": "audio/net-06/safe_4_9d838135.mp3",
     "d": 5.04
    }
   ]
  },
  {
   "id": "status",
   "title": "狀態碼看第一位",
   "lines": [
    {
     "who": "npc",
     "t": "回應最重要的是三位數的〔狀態碼〕，看第一位就知道大類。",
     "a": "audio/net-06/status_1_5e0b9476.mp3",
     "d": 5.74
    },
    {
     "who": "npc",
     "t": "1 開頭是資訊；2 開頭是成功，例如 200 OK、201 Created。",
     "a": "audio/net-06/status_2_00ac519d.mp3",
     "d": 7.06
    },
    {
     "who": "npc",
     "t": "3 開頭是〔重新導向〕，例如 301 永久搬家、304 沒修改。",
     "a": "audio/net-06/status_3_07bd552f.mp3",
     "d": 7.32
    }
   ]
  },
  {
   "id": "err",
   "title": "4 開頭還是 5 開頭",
   "lines": [
    {
     "who": "me",
     "t": "看到 404，是伺服器壞了嗎？",
     "a": "audio/net-06/err_1_4aea4e94.mp3",
     "d": 3.38
    },
    {
     "who": "npc",
     "t": "不是。4 開頭是用戶端錯誤，請求本身有問題，例如 404 找不到。",
     "a": "audio/net-06/err_2_0469add0.mp3",
     "d": 8.3
    },
    {
     "who": "npc",
     "t": "5 開頭才是伺服器錯誤，例如 500 內部錯誤、503 暫時無法服務。",
     "a": "audio/net-06/err_3_496ee654.mp3",
     "d": 7.73
    }
   ]
  },
  {
   "id": "auth",
   "title": "401 和 403",
   "lines": [
    {
     "who": "me",
     "t": "那 401 和 403 又差在哪？",
     "a": "audio/net-06/auth_1_a1ab2c68.mp3",
     "d": 3.31
    },
    {
     "who": "npc",
     "t": "401 是還沒驗證身分，要你先提供有效的身分驗證。",
     "a": "audio/net-06/auth_2_27e841ce.mp3",
     "d": 6.07
    },
    {
     "who": "npc",
     "t": "403 是伺服器拒絕，例如已登入但權限不夠，重新登入也沒用。",
     "a": "audio/net-06/auth_3_64b6325c.mp3",
     "d": 7.46
    }
   ]
  },
  {
   "id": "headers",
   "title": "標頭寫了什麼",
   "lines": [
    {
     "who": "npc",
     "t": "請求常見 Host，說要找哪個網站，因為一台伺服器可能放很多網站。",
     "a": "audio/net-06/headers_1_8f48d66b.mp3",
     "d": 7.3
    },
    {
     "who": "npc",
     "t": "還有 User-Agent、Accept 和 Cookie。",
     "a": "audio/net-06/headers_2_8fb8e915.mp3",
     "d": 3.36
    },
    {
     "who": "npc",
     "t": "回應常見 Content-Type，說內容是 HTML、JSON 還是圖片。",
     "a": "audio/net-06/headers_3_8e05c6b1.mp3",
     "d": 6.67
    },
    {
     "who": "npc",
     "t": "還有 Cache-Control 說能快取多久，Location 寫重新導向的目的地。",
     "a": "audio/net-06/headers_4_23143036.mp3",
     "d": 6.02
    }
   ]
  },
  {
   "id": "state",
   "title": "伺服器記不得你",
   "lines": [
    {
     "who": "me",
     "t": "那我登入之後，伺服器怎麼知道是我？",
     "a": "audio/net-06/state_1_31ab8c70.mp3",
     "d": 3.55
    },
    {
     "who": "npc",
     "t": "HTTP 是〔無狀態〕的，伺服器不會自動記得你上一個請求。",
     "a": "audio/net-06/state_2_d6c74226.mp3",
     "d": 6.19
    },
    {
     "who": "npc",
     "t": "所以登入狀態要靠〔Cookie〕：伺服器用 Set-Cookie 請瀏覽器保存。",
     "a": "audio/net-06/state_3_84b4948a.mp3",
     "d": 6.43
    },
    {
     "who": "npc",
     "t": "之後每次請求，瀏覽器都把它帶回去，伺服器才知道是你。",
     "a": "audio/net-06/state_4_726e30e0.mp3",
     "d": 6.62
    }
   ]
  },
  {
   "id": "ver",
   "title": "HTTP/1.1 到 HTTP/3",
   "lines": [
    {
     "who": "npc",
     "t": "HTTP/1.1 的訊息，是人看得懂的文字。",
     "a": "audio/net-06/ver_1_81b458da.mp3",
     "d": 5.28
    },
    {
     "who": "npc",
     "t": "HTTP/2、HTTP/3 改用二進位格式傳送。",
     "a": "audio/net-06/ver_2_dfad4835.mp3",
     "d": 6.79
    },
    {
     "who": "npc",
     "t": "但方法、狀態碼、標頭這些語意，完全一樣。",
     "a": "audio/net-06/ver_3_3d0d8d09.mp3",
     "d": 5.23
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
     "a": "audio/net-06/recap_1_4277cbdc.mp3",
     "d": 2.71
    },
    {
     "who": "npc",
     "t": "一，請求有方法、路徑和標頭；GET 安全，PUT、DELETE 冪等。",
     "a": "audio/net-06/recap_2_e4d6ff07.mp3",
     "d": 6.31
    },
    {
     "who": "npc",
     "t": "二，狀態碼看第一位：2 成功、3 導向、4 你的錯、5 伺服器的錯。",
     "a": "audio/net-06/recap_3_3fc6e37d.mp3",
     "d": 7.06
    },
    {
     "who": "npc",
     "t": "三，HTTP 無狀態，登入要靠 Cookie 每次帶著走。",
     "a": "audio/net-06/recap_4_756bdff6.mp3",
     "d": 5.52
    }
   ]
  },
  {
   "id": "quiz",
   "title": "小測驗",
   "lines": [
    {
     "who": "npc",
     "t": "小測驗：沒登入就打開會員頁，伺服器要你先證明身分，該回哪個？",
     "a": "audio/net-06/quiz_1_8b1a0a73.mp3",
     "d": 7.42
    }
   ],
   "answers": {
    "ok": {
     "who": "npc",
     "t": "答對了！401 表示還沒有有效的身分驗證，先登入就好。",
     "a": "audio/net-06/quiz_ok_e629745f.mp3",
     "d": 7.22
    },
    "no": {
     "who": "npc",
     "t": "差一點。403 是伺服器拒絕，重新登入也沒用；還沒驗證身分是 401。",
     "a": "audio/net-06/quiz_no_ff60eed6.mp3",
     "d": 9.24
    }
   }
  }
 ]
};
