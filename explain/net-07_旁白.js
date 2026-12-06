// 由 tools/explain-voice.py 產生，別手改；改旁白請改 net-07_旁白稿.json
export default {
 "unit": "net-07",
 "title": "TLS 與 HTTPS",
 "region": "net",
 "npc": "網路工程師 帆",
 "me": "見習生 小禾",
 "voices": {
  "npc": "zh-TW-HsiaoYuNeural",
  "me": "zh-TW-HsiaoChenNeural"
 },
 "voices_note": "講師原定雲哲 zh-TW-YunJheNeural；edge-tts 雲哲目前幾乎每句回 No audio，暫用曉雨。雲哲恢復後把 voices.npc 改回再跑配音腳本即可（只重錄講師句）。",
 "rate": "+15%",
 "note": "唯一來源。事實只能來自 net-notes.json 的 net-07（summary／body／pitfalls／terms）與 ai-lessons.json 的 net-07。〔〕包住的是名詞：字幕換色＋名詞卡（說明寫在 terms）；唸的時候括號拿掉。改完跑 py -I tools/explain-voice.py explain/net-07_旁白稿.json",
 "terms": {
  "憑證機構": "查核申請者、簽發數位憑證的單位（CA）",
  "數位憑證": "證明「這把公鑰屬於這個網域」，由 CA 簽章",
  "憑證鏈": "網站憑證→中繼憑證→根憑證，一串信任",
  "交握": "連線前協商參數、確認身分的步驟",
  "公鑰與私鑰": "成對的金鑰：公鑰公開、私鑰自己留著",
  "對稱加密": "加密解密用同一把金鑰，速度快",
  "前向保密": "私鑰日後外洩，過去的連線也解不開"
 },
 "scenes": [
  {
   "id": "intro",
   "title": "有鎖頭就安全？",
   "lines": [
    {
     "who": "me",
     "t": "網址列有鎖頭或網站資訊圖示，就代表這個網站很安全吧？",
     "a": "audio/net-07/intro_1_8382706f.mp3",
     "d": 5.21
    },
    {
     "who": "npc",
     "t": "那個圖示只代表兩件事：連線有加密，而且連到的確實是憑證上那個網域。",
     "a": "audio/net-07/intro_2_2bf6a4ce.mp3",
     "d": 7.92
    },
    {
     "who": "npc",
     "t": "但詐騙網站一樣申請得到憑證，有圖示不保證對方是好人。",
     "a": "audio/net-07/intro_3_cf210e95.mp3",
     "d": 6.29
    }
   ]
  },
  {
   "id": "three",
   "title": "TLS 給的三件事",
   "lines": [
    {
     "who": "npc",
     "t": "HTTPS 就是把 HTTP 放進 TLS，也就是傳輸層安全裡面傳。",
     "a": "audio/net-07/three_1_7de14c0c.mp3",
     "d": 7.46
    },
    {
     "who": "npc",
     "t": "TLS 提供三件事。一是加密，路上的人看不懂內容。",
     "a": "audio/net-07/three_2_b8d7d041.mp3",
     "d": 6.43
    },
    {
     "who": "npc",
     "t": "二是完整性，內容被竄改會被發現。",
     "a": "audio/net-07/three_3_1e54d9ba.mp3",
     "d": 4.27
    },
    {
     "who": "npc",
     "t": "三是身分驗證，確認對面真的是你要連的網站，不是冒牌貨。",
     "a": "audio/net-07/three_4_1ca01ad0.mp3",
     "d": 6.38
    }
   ]
  },
  {
   "id": "cert",
   "title": "向 CA 申請憑證",
   "lines": [
    {
     "who": "npc",
     "t": "網站向〔憑證機構〕，也就是 CA，申請〔數位憑證〕。",
     "a": "audio/net-07/cert_1_1d0accec.mp3",
     "d": 5.33
    },
    {
     "who": "npc",
     "t": "憑證裡有網域名稱、網站的公開金鑰、有效期限，並由 CA 簽章。",
     "a": "audio/net-07/cert_2_7cde190b.mp3",
     "d": 7.06
    }
   ]
  },
  {
   "id": "chain",
   "title": "瀏覽器怎麼檢查",
   "lines": [
    {
     "who": "me",
     "t": "瀏覽器怎麼知道，憑證是真的？",
     "a": "audio/net-07/chain_1_73de2d82.mp3",
     "d": 3.19
    },
    {
     "who": "npc",
     "t": "瀏覽器內建一份信任的根憑證清單。",
     "a": "audio/net-07/chain_2_f5462499.mp3",
     "d": 4.15
    },
    {
     "who": "npc",
     "t": "它檢查簽章能不能一路串到信任的根，這一串叫〔憑證鏈〕。",
     "a": "audio/net-07/chain_3_b46ac377.mp3",
     "d": 5.81
    },
    {
     "who": "npc",
     "t": "還要網域名稱相符、沒有過期；任何一項不對，就跳出警告。",
     "a": "audio/net-07/chain_4_773dd0db.mp3",
     "d": 6.7
    }
   ]
  },
  {
   "id": "hs",
   "title": "TLS 1.3 交握",
   "lines": [
    {
     "who": "npc",
     "t": "TLS 1.3 的〔交握〕：用戶端送出 ClientHello，列出支援的加密方式。",
     "a": "audio/net-07/hs_1_efa58df3.mp3",
     "d": 6.94
    },
    {
     "who": "npc",
     "t": "伺服器回 ServerHello，選定加密方式；雙方也各自附上金鑰交換的參數。",
     "a": "audio/net-07/hs_2_8b3f97b6.mp3",
     "d": 7.58
    },
    {
     "who": "npc",
     "t": "到這裡，雙方已經能各自算出同一組金鑰。",
     "a": "audio/net-07/hs_3_535c949d.mp3",
     "d": 4.73
    },
    {
     "who": "npc",
     "t": "接著送的憑證和簽章都已加密；完整交握只要一次來回，比 TLS 1.2 少一次。",
     "a": "audio/net-07/hs_4_0c254b26.mp3",
     "d": 8.47
    }
   ]
  },
  {
   "id": "keys",
   "title": "兩種加密分工",
   "lines": [
    {
     "who": "me",
     "t": "那整條連線，都用公鑰、私鑰加密嗎？",
     "a": "audio/net-07/keys_1_597409ed.mp3",
     "d": 3.86
    },
    {
     "who": "npc",
     "t": "不是。〔公鑰與私鑰〕只用在交握：驗證身分、交換金鑰。",
     "a": "audio/net-07/keys_2_176ccdca.mp3",
     "d": 6.72
    },
    {
     "who": "npc",
     "t": "伺服器用私鑰簽章，證明它真的握有憑證對應的私鑰。",
     "a": "audio/net-07/keys_3_c3cc7c94.mp3",
     "d": 5.93
    },
    {
     "who": "npc",
     "t": "大量資料改用〔對稱加密〕，雙方用同一把工作階段金鑰，因為快得多。",
     "a": "audio/net-07/keys_4_f19e9f9e.mp3",
     "d": 7.3
    }
   ]
  },
  {
   "id": "fs",
   "title": "前向保密",
   "lines": [
    {
     "who": "npc",
     "t": "TLS 1.3 拿掉了沒有前向保密的舊式 RSA 金鑰交換。",
     "a": "audio/net-07/fs_1_82de49d6.mp3",
     "d": 6.07
    },
    {
     "who": "npc",
     "t": "完整交握都用 DHE 或 ECDHE，具備〔前向保密〕。",
     "a": "audio/net-07/fs_2_907ef21d.mp3",
     "d": 4.94
    },
    {
     "who": "npc",
     "t": "就算伺服器私鑰日後外洩，也解不開以前錄下來的連線內容。",
     "a": "audio/net-07/fs_3_8c806298.mp3",
     "d": 6.53
    },
    {
     "who": "me",
     "t": "今天被錄下來，明年偷到私鑰也沒用！",
     "a": "audio/net-07/fs_4_f2ce022e.mp3",
     "d": 3.77
    }
   ]
  },
  {
   "id": "hidden",
   "title": "什麼被藏起來",
   "lines": [
    {
     "who": "me",
     "t": "用了 HTTPS，別人就不知道我去了哪個網站吧？",
     "a": "audio/net-07/hidden_1_df384366.mp3",
     "d": 4.37
    },
    {
     "who": "npc",
     "t": "不一定。從 DNS 查詢或交握中的伺服器名稱，仍可能看出你連到哪個網域。",
     "a": "audio/net-07/hidden_2_eafe5461.mp3",
     "d": 8.59
    },
    {
     "who": "npc",
     "t": "被加密保護的，是路徑、標頭與內容。",
     "a": "audio/net-07/hidden_3_51475b40.mp3",
     "d": 4.37
    }
   ]
  },
  {
   "id": "trust",
   "title": "鎖頭不等於可信",
   "lines": [
    {
     "who": "npc",
     "t": "所以 HTTPS 保護的是傳輸過程，不代表網站本身可信。",
     "a": "audio/net-07/trust_1_2b725f19.mp3",
     "d": 6.12
    },
    {
     "who": "npc",
     "t": "Chrome 已經把鎖頭換成另一個圖示，意思還是一樣。",
     "a": "audio/net-07/trust_2_6391615e.mp3",
     "d": 5.16
    },
    {
     "who": "npc",
     "t": "它只說明：你連到的確實是這個網域，而且連線有加密。",
     "a": "audio/net-07/trust_3_9ed18427.mp3",
     "d": 6.14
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
     "a": "audio/net-07/recap_1_4277cbdc.mp3",
     "d": 2.71
    },
    {
     "who": "npc",
     "t": "一，TLS 提供加密、防竄改和身分驗證，憑證由 CA 簽章。",
     "a": "audio/net-07/recap_2_c10b1149.mp3",
     "d": 6.89
    },
    {
     "who": "npc",
     "t": "二，交握用公鑰私鑰驗身分、換金鑰；資料用對稱加密，快得多。",
     "a": "audio/net-07/recap_3_65a69b14.mp3",
     "d": 7.27
    },
    {
     "who": "npc",
     "t": "三，鎖頭只代表連線加密、網域相符，不代表網站可信。",
     "a": "audio/net-07/recap_4_f994ff5a.mp3",
     "d": 6.46
    }
   ]
  },
  {
   "id": "quiz",
   "title": "小測驗",
   "lines": [
    {
     "who": "npc",
     "t": "小測驗：TLS 傳大量資料，為什麼用對稱加密，不一直用公鑰、私鑰？",
     "a": "audio/net-07/quiz_1_704ee96a.mp3",
     "d": 7.85
    }
   ],
   "answers": {
    "ok": {
     "who": "npc",
     "t": "答對了！對稱加密快得多，所以公鑰、私鑰只用在交握。",
     "a": "audio/net-07/quiz_ok_f5523877.mp3",
     "d": 6.79
    },
    "no": {
     "who": "npc",
     "t": "差一點。重點是速度：對稱加密快得多，公鑰、私鑰只用在交握。",
     "a": "audio/net-07/quiz_no_c27756b2.mp3",
     "d": 7.73
    }
   }
  }
 ]
};
