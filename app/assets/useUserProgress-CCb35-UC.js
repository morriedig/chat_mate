import{p as en,f as cn,v as Mt}from"./index-CVlaxxx_.js";import{I as Ot}from"./edition-CGkbo7RD.js";const _n=[{level:1,title:"Novice",minXP:0,icon:"🌱"},{level:2,title:"Beginner",minXP:100,icon:"🌿"},{level:3,title:"Learner",minXP:300,icon:"🌳"},{level:4,title:"Speaker",minXP:600,icon:"💬"},{level:5,title:"Conversationalist",minXP:1e3,icon:"🗣️"},{level:6,title:"Fluent",minXP:1500,icon:"📚"},{level:7,title:"Advanced",minXP:2200,icon:"🎓"},{level:8,title:"Expert",minXP:3e3,icon:"⭐"},{level:9,title:"Master",minXP:4e3,icon:"🏆"},{level:10,title:"Legend",minXP:5500,icon:"👑"}],wn={userMessage:5,systemMessage:2,dailyStreak:10,firstMessageOfDay:5},_e=en(null),Te=en(!1),Ae=en(null);let Zn=null;function qt(t,u){const z=cn(()=>{const o=t.value.totalXP;let a=_n[0];for(const j of _n)if(o>=j.minXP)a=j;else break;return a}),d=cn(()=>{const o=z.value.level;return _n.find(a=>a.level===o+1)||null}),s=cn(()=>d.value?d.value.minXP-t.value.totalXP:0),y=cn(()=>{if(!d.value)return 100;const o=z.value,a=d.value,j=t.value.totalXP-o.minXP,_=a.minXP-o.minXP;return Math.min(100,Math.round(j/_*100))});function c(o,a="action"){const j=z.value.level;return t.value.totalXP+=o,_e.value={amount:o,reason:a},z.value.level>j&&(Ae.value=z.value,Te.value=!0),u(),Zn&&clearTimeout(Zn),Zn=setTimeout(()=>{_e.value=null},2e3),o}function p(){Te.value=!1,Ae.value=null}function x(){return _n}return{currentRank:z,nextRank:d,xpToNextRank:s,progressToNextRank:y,addXP:c,dismissLevelUp:p,getAllRanks:x}}const lt=[{days:3,bonus:15,icon:"🔥"},{days:7,bonus:35,icon:"⚡"},{days:14,bonus:70,icon:"💪"},{days:30,bonus:150,icon:"🌟"},{days:60,bonus:300,icon:"💎"},{days:100,bonus:500,icon:"🏆"},{days:365,bonus:1825,icon:"👑"}],Se=en(!1),Ce=en(null);function Lt(t,u,z,d){function s(o){for(const a of lt)if(o===a.days&&!t.value.claimedMilestones.includes(a.days))return t.value.claimedMilestones.push(a.days),z(a.bonus,"streakMilestone"),Ce.value=a,Se.value=!0,!0;return!1}function y(){const o=new Date,a=t.value.lastFreezeReplenish;if(!a){t.value.streakFreezes=Math.min((t.value.streakFreezes||0)+1,2),t.value.lastFreezeReplenish=o.toDateString();return}const j=new Date(a);Math.round((Date.UTC(o.getFullYear(),o.getMonth(),o.getDate())-Date.UTC(j.getFullYear(),j.getMonth(),j.getDate()))/864e5)>=7&&(t.value.streakFreezes=Math.min((t.value.streakFreezes||0)+1,2),t.value.lastFreezeReplenish=o.toDateString())}function c(){return(t.value.streakFreezes||0)>0?(t.value.streakFreezes-=1,!0):!1}function p(){const o=new Date().toDateString(),a=t.value.lastActiveDate;if(y(),a!==o){const j=new Date;if(j.setDate(j.getDate()-1),a===j.toDateString())t.value.currentStreak+=1,t.value.currentStreak>t.value.longestStreak&&(t.value.longestStreak=t.value.currentStreak),z(d.dailyStreak,"streak"),s(t.value.currentStreak);else if(a){const _=new Date(o),C=new Date(a);Math.round((Date.UTC(_.getFullYear(),_.getMonth(),_.getDate())-Date.UTC(C.getFullYear(),C.getMonth(),C.getDate()))/864e5)===2&&c()?(t.value.currentStreak+=1,t.value.currentStreak>t.value.longestStreak&&(t.value.longestStreak=t.value.currentStreak)):t.value.currentStreak=1}else t.value.currentStreak=1;z(d.firstMessageOfDay,"firstOfDay"),t.value.lastActiveDate=o,u()}}function x(){Se.value=!1,Ce.value=null}return{updateStreak:p,dismissStreakMilestone:x}}const Nt=[{id:"first_chat",category:"first_steps",icon:"💬",condition:t=>t.messagesSent>=1},{id:"ice_breaker",category:"first_steps",icon:"🧊",condition:t=>t.messagesSent>=10},{id:"chatterbox",category:"first_steps",icon:"🗣️",condition:t=>t.messagesSent>=100},{id:"streak_3",category:"consistency",icon:"🔥",condition:t=>t.longestStreak>=3},{id:"streak_7",category:"consistency",icon:"⚡",condition:t=>t.longestStreak>=7},{id:"streak_30",category:"consistency",icon:"🌟",condition:t=>t.longestStreak>=30},{id:"word_collector",category:"learning",icon:"📝",condition:t=>t.wordsLearned.length>=10},{id:"bookworm",category:"learning",icon:"📚",condition:t=>t.articlesCompleted.length>=5},{id:"polyglot",category:"learning",icon:"🌍",condition:t=>Object.keys(t.characterStats).length>=3},{id:"diary_first",category:"writing",icon:"📓",condition:t=>t.diaryEntries>=1},{id:"diary_week",category:"writing",icon:"📖",condition:t=>t.diaryEntries>=7},{id:"diary_month",category:"writing",icon:"📘",condition:t=>t.diaryEntries>=30},{id:"diary_vocab_5",category:"writing",icon:"🧵",condition:t=>t.diaryVocabUsed>=5},{id:"diary_vocab_25",category:"writing",icon:"📕",condition:t=>t.diaryVocabUsed>=25},{id:"diary_streak_7",category:"writing",icon:"🖋️",condition:t=>t.longestDiaryStreak>=7},{id:"diary_long",category:"writing",icon:"💭",condition:t=>t.hasWrittenLongEntry===!0},{id:"diary_100",category:"writing",icon:"🏛️",condition:t=>t.diaryEntries>=100},{id:"first_character",category:"learning",icon:"あ",condition:t=>t.preLessonStats?.totalCharactersLearned>=1},{id:"hiragana_10",category:"learning",icon:"📖",condition:t=>t.preLessonStats?.totalCharactersLearned>=10},{id:"hiragana_master",category:"mastery",icon:"🏆",condition:t=>t.preLessonStats?.totalCharactersLearned>=46},{id:"script_scholar",category:"mastery",icon:"📜",condition:t=>t.preLessonStats?.totalPreLessonsCompleted>=5},{id:"level_beginner",category:"mastery",icon:"🌿",condition:t=>t.totalXP>=100},{id:"level_speaker",category:"mastery",icon:"💬",condition:t=>t.totalXP>=600},{id:"level_legend",category:"mastery",icon:"👑",condition:t=>t.totalXP>=5500}],Dt=["polyglot","hiragana_master","script_scholar"];function Yt(t){return t.category==="writing"&&!1||t.id==="bookworm"&&!1||Dt.includes(t.id)&&Ot}const Bn=Nt.filter(t=>!Yt(t)),Pe=en(!1),We=en(null);function Ft(t,u){const z=cn(()=>Bn.filter(c=>t.value.unlockedAchievements.includes(c.id))),d=cn(()=>Bn.filter(c=>!t.value.unlockedAchievements.includes(c.id)));function s(){for(const c of Bn)if(!t.value.unlockedAchievements.includes(c.id)&&c.condition(t.value))return t.value.unlockedAchievements.push(c.id),We.value=c,Pe.value=!0,u(),!0;return!1}function y(){Pe.value=!1,We.value=null,setTimeout(()=>s(),300)}return{unlockedAchievements:z,lockedAchievements:d,checkAchievements:s,dismissAchievementUnlock:y}}const Bt=`# Chapter: Week 7 - City & Transportation
meta:
  id: city-and-transportation
  title:
    en: "City & Transportation"
    ja: "街と交通"
    zh: "城市與交通"
  description:
    en: "Getting around town and asking for directions."
    ja: "街を歩いて道を尋ねましょう。"
    zh: "學習在城市中移動和問路。"
  icon: "🚌"
  order: 7
  level: beginner
  topics: [transport]

words:
  # Day 1: Core Nouns (City Objects)
  - id: city
    word:
      en: City
      ja: 都市
      zh: 城市
    reading: "SIT-ee"
    phonetic: "/ˈsɪti/"
    description:
      en: "Large town with many buildings."
      ja: "多くの建物がある大きな町。"
      zh: "有很多建築物的大城鎮。"
    sentence:
      en: "I am new in this city."
      ja: "この街に来たばかりです。"
      zh: "我剛來這座城市。"

  - id: street
    word:
      en: Street
      ja: 通り
      zh: 街道
    reading: "STREET"
    phonetic: "/striːt/"
    description:
      en: "Where cars drive."
      ja: "車が走る場所。"
      zh: "車子行駛的地方。"
    sentence:
      en: "I walk down the street."
      ja: "通りを歩きます。"
      zh: "我沿著街道走。"

  - id: station
    word:
      en: Station
      ja: 駅
      zh: 車站
    reading: "STAY-shun"
    phonetic: "/ˈsteɪʃən/"
    description:
      en: "Train or bus stop building."
      ja: "電車やバスの停留所の建物。"
      zh: "火車或公車站的建築物。"
    sentence:
      en: "The station is near the bank."
      ja: "駅は銀行の近くにあります。"
      zh: "車站在銀行附近。"

  - id: ticket
    word:
      en: Ticket
      ja: 切符
      zh: 車票
    reading: "TIK-it"
    phonetic: "/ˈtɪkɪt/"
    description:
      en: "Paper to pay for ride."
      ja: "乗車料金を支払うための紙。"
      zh: "付錢搭乘的紙張。"
    sentence:
      en: "I need to buy a ticket for the train."
      ja: "電車の切符を買う必要があります。"
      zh: "我需要買火車票。"

  - id: traffic-light
    word:
      en: Traffic Light
      ja: 信号機
      zh: 紅綠燈
    reading: "TRAF-ik lyt"
    phonetic: "/ˈtræfɪk laɪt/"
    description:
      en: "Red, Yellow, Green signal."
      ja: "赤、黄、緑の信号。"
      zh: "紅、黃、綠的號誌。"
    sentence:
      en: "We wait for the green traffic light."
      ja: "緑の信号を待ちます。"
      zh: "我們等綠燈。"

  - id: map
    word:
      en: Map
      ja: 地図
      zh: 地圖
    reading: "MAP"
    phonetic: "/mæp/"
    description:
      en: "Drawing of the area."
      ja: "地域の図。"
      zh: "區域的圖畫。"
    sentence:
      en: "I have a map on my phone."
      ja: "スマホに地図があります。"
      zh: "我手機上有地圖。"

  - id: corner
    word:
      en: Corner
      ja: 角
      zh: 轉角
    reading: "KOR-ner"
    phonetic: "/ˈkɔːrnər/"
    description:
      en: "Where two streets meet."
      ja: "二つの通りが交わる場所。"
      zh: "兩條街道交會的地方。"
    sentence:
      en: "Please turn left at the corner."
      ja: "角を左に曲がってください。"
      zh: "請在轉角左轉。"

  # Day 2: Core Verbs (Movement)
  - id: drive
    word:
      en: Drive
      ja: 運転する
      zh: 開車
    reading: "DRYV"
    phonetic: "/draɪv/"
    description:
      en: "Control a car."
      ja: "車を運転する。"
      zh: "駕駛汽車。"
    sentence:
      en: "Drive carefully on this road."
      ja: "この道は注意して運転してください。"
      zh: "在這條路上小心開車。"

  - id: ride
    word:
      en: Ride
      ja: 乗る
      zh: 搭乘
    reading: "RYD"
    phonetic: "/raɪd/"
    description:
      en: "Travel on a bike/bus/train."
      ja: "自転車/バス/電車に乗る。"
      zh: "搭乘腳踏車/公車/火車。"
    sentence:
      en: "I ride for ten minutes."
      ja: "10分間乗ります。"
      zh: "我搭乘十分鐘。"

  - id: walk
    word:
      en: Walk
      ja: 歩く
      zh: 走路
    reading: "WAWK"
    phonetic: "/wɔːk/"
    description:
      en: "Go on foot."
      ja: "歩いて行く。"
      zh: "步行。"
    sentence:
      en: "It is a 5-minute walk."
      ja: "歩いて5分です。"
      zh: "走路5分鐘。"

  - id: turn
    word:
      en: Turn
      ja: 曲がる
      zh: 轉彎
    reading: "TURN"
    phonetic: "/tɜːrn/"
    description:
      en: "Change direction - Left/Right."
      ja: "方向を変える - 左/右。"
      zh: "改變方向 - 左/右。"
    sentence:
      en: "Turn right at the traffic light."
      ja: "信号を右に曲がってください。"
      zh: "在紅綠燈右轉。"

  - id: stop
    word:
      en: Stop
      ja: 止まる
      zh: 停止
    reading: "STOP"
    phonetic: "/stɑːp/"
    description:
      en: "Do not move."
      ja: "動かない。"
      zh: "不要移動。"
    sentence:
      en: "Get off at the next stop."
      ja: "次の停留所で降りてください。"
      zh: "在下一站下車。"

  - id: cross
    word:
      en: Cross
      ja: 渡る
      zh: 穿越
    reading: "KROSS"
    phonetic: "/krɔːs/"
    description:
      en: "Go to the other side of the street."
      ja: "通りの反対側に行く。"
      zh: "走到街道的另一邊。"
    sentence:
      en: "Let's cross the street here."
      ja: "ここで通りを渡りましょう。"
      zh: "我們在這裡過馬路吧。"

  - id: get-off
    word:
      en: Get off
      ja: 降りる
      zh: 下車
    reading: "GET off"
    phonetic: "/ɡet ɔːf/"
    description:
      en: "Leave a bus/train."
      ja: "バス/電車から降りる。"
      zh: "離開公車/火車。"
    sentence:
      en: "I get off at the big corner."
      ja: "大きな角で降ります。"
      zh: "我在大轉角下車。"

chat:
  conversations:
    - id: scenario-1-new-in-city
      title:
        en: "New in the City"
        ja: "街に来たばかり"
        zh: "初來城市"
      messages:
        - role: partner
          text:
            en: "How do you get around in this city?"
            ja: "この街ではどうやって移動しますか？"
            zh: "你在這座城市怎麼移動？"
        - role: user
          text:
            en: "I am new in this city. I have a map on my phone."
            ja: "この街に来たばかりです。スマホに地図があります。"
            zh: "我剛來這座城市。我手機上有地圖。"
        - role: partner
          text:
            en: "Where do you want to go?"
            ja: "どこに行きたいですか？"
            zh: "你想去哪裡？"
        - role: user
          text:
            en: "I want to go to the museum."
            ja: "博物館に行きたいです。"
            zh: "我想去博物館。"
        - role: partner
          text:
            en: "How will you get there?"
            ja: "どうやって行きますか？"
            zh: "你怎麼去那裡？"
        - role: user
          text:
            en: "I walk to the bus stop and wait. When the bus comes, I pay for a ticket."
            ja: "バス停まで歩いて待ちます。バスが来たら、切符を買います。"
            zh: "我走到公車站等待。公車來了，我買票。"
        - role: partner
          text:
            en: "How long is the ride?"
            ja: "どのくらい乗りますか？"
            zh: "要搭多久？"
        - role: user
          text:
            en: "I ride for ten minutes. I get off at the big corner."
            ja: "10分間乗ります。大きな角で降ります。"
            zh: "我搭十分鐘。我在大轉角下車。"
        - role: partner
          text:
            en: "And then?"
            ja: "それから？"
            zh: "然後呢？"
        - role: user
          text:
            en: "I cross the street and I see the building."
            ja: "通りを渡ると、建物が見えます。"
            zh: "我過馬路，就看到那棟建築物。"

    - id: scenario-2-asking-directions
      title:
        en: "Asking for Directions"
        ja: "道を尋ねる"
        zh: "問路"
      messages:
        - role: partner
          text:
            en: "Excuse me. I am lost."
            ja: "すみません。道に迷いました。"
            zh: "不好意思。我迷路了。"
        - role: user
          text:
            en: "Where do you want to go?"
            ja: "どこに行きたいですか？"
            zh: "你想去哪裡？"
        - role: partner
          text:
            en: "I am looking for the Central Station."
            ja: "中央駅を探しています。"
            zh: "我在找中央車站。"
        - role: user
          text:
            en: "It is very close. Go straight on this street."
            ja: "とても近いですよ。この通りをまっすぐ行ってください。"
            zh: "很近。沿著這條街直走。"
        - role: partner
          text:
            en: "Do I turn anywhere?"
            ja: "どこかで曲がりますか？"
            zh: "我需要轉彎嗎？"
        - role: user
          text:
            en: "Yes, turn right at the traffic light. You will see it."
            ja: "はい、信号を右に曲がってください。見えますよ。"
            zh: "是的，在紅綠燈右轉。你就會看到了。"
        - role: partner
          text:
            en: "Is it far?"
            ja: "遠いですか？"
            zh: "遠嗎？"
        - role: user
          text:
            en: "No, it is a 5-minute walk."
            ja: "いいえ、歩いて5分です。"
            zh: "不遠，走路5分鐘。"

    - id: scenario-3-questions-answers
      title:
        en: "Direction Questions"
        ja: "道案内の質問"
        zh: "方向問答"
      messages:
        - role: partner
          text:
            en: "Where is the station?"
            ja: "駅はどこですか？"
            zh: "車站在哪裡？"
        - role: user
          text:
            en: "Go straight and turn right."
            ja: "まっすぐ行って右に曲がってください。"
            zh: "直走然後右轉。"
        - role: partner
          text:
            en: "How do I get to the park?"
            ja: "公園にはどうやって行きますか？"
            zh: "我怎麼去公園？"
        - role: user
          text:
            en: "You can take the number 5 bus."
            ja: "5番のバスに乗れます。"
            zh: "你可以搭5號公車。"
        - role: partner
          text:
            en: "Where do I get off?"
            ja: "どこで降りますか？"
            zh: "我在哪裡下車？"
        - role: user
          text:
            en: "Get off at the next stop."
            ja: "次の停留所で降りてください。"
            zh: "在下一站下車。"
        - role: partner
          text:
            en: "Should I take the bus or the train?"
            ja: "バスと電車、どちらに乗ればいいですか？"
            zh: "我該搭公車還是火車？"
        - role: user
          text:
            en: "Take the subway. It is faster."
            ja: "地下鉄に乗ってください。そっちの方が速いです。"
            zh: "搭地鐵。比較快。"
        - role: partner
          text:
            en: "Thank you! Go straight, right?"
            ja: "ありがとうございます！まっすぐですね？"
            zh: "謝謝！直走對嗎？"
        - role: user
          text:
            en: "Yes, go straight, then go left at the corner."
            ja: "はい、まっすぐ行って、角を左に曲がってください。"
            zh: "是的，直走，然後在轉角左轉。"

quiz:
  questionsPerRound: 5
  xpReward: 20
`,Kt=`# Chapter: Week 5 - Clothes & Shopping
meta:
  id: clothes-and-shopping
  title:
    en: "Clothes & Shopping"
    ja: "服とショッピング"
    zh: "服裝與購物"
  description:
    en: "Describing what you wear and buying new things."
    ja: "着ているものを説明し、新しいものを買いましょう。"
    zh: "學習描述你穿什麼以及購買新東西。"
  icon: "👕"
  order: 5
  level: beginner
  topics: [shopping]

words:
  # Day 1: Core Nouns (Clothing & Money)
  - id: shirt
    word:
      en: Shirt
      ja: シャツ
      zh: 襯衫
    reading: "SHURT"
    phonetic: "/ʃɜːrt/"
    description:
      en: "Top clothing."
      ja: "上半身の服。"
      zh: "上衣。"
    sentence:
      en: "I wear a blue shirt to work."
      ja: "私は仕事に青いシャツを着ていきます。"
      zh: "我穿藍色襯衫去上班。"

  - id: pants
    word:
      en: Pants
      ja: ズボン
      zh: 褲子
    reading: "PANTS"
    phonetic: "/pænts/"
    description:
      en: "Leg clothing."
      ja: "脚を覆う服。"
      zh: "腿部的衣服。"
    sentence:
      en: "Can I try on these pants?"
      ja: "このズボンを試着してもいいですか？"
      zh: "我可以試穿這條褲子嗎？"

  - id: shoes
    word:
      en: Shoes
      ja: 靴
      zh: 鞋子
    reading: "SHOOZ"
    phonetic: "/ʃuːz/"
    description:
      en: "Footwear."
      ja: "足に履くもの。"
      zh: "穿在腳上的。"
    sentence:
      en: "I need new shoes."
      ja: "新しい靴が必要です。"
      zh: "我需要新鞋子。"

  - id: jacket
    word:
      en: Jacket
      ja: ジャケット
      zh: 夾克
    reading: "JAK-it"
    phonetic: "/ˈdʒækɪt/"
    description:
      en: "Outerwear for cold."
      ja: "寒い時の上着。"
      zh: "寒冷時穿的外套。"
    sentence:
      en: "I want to buy this jacket."
      ja: "このジャケットを買いたいです。"
      zh: "我想買這件夾克。"

  - id: size
    word:
      en: Size
      ja: サイズ
      zh: 尺寸
    reading: "SYZ"
    phonetic: "/saɪz/"
    description:
      en: "Small, Medium, Large."
      ja: "S、M、L。"
      zh: "小、中、大。"
    sentence:
      en: "What size do you have?"
      ja: "どのサイズがありますか？"
      zh: "你們有什麼尺寸？"

  - id: price
    word:
      en: Price
      ja: 価格
      zh: 價格
    reading: "PRYS"
    phonetic: "/praɪs/"
    description:
      en: "How much money."
      ja: "いくらか。"
      zh: "多少錢。"
    sentence:
      en: "I look at the tag, the price is good."
      ja: "タグを見ると、価格がいいです。"
      zh: "我看了標籤，價格不錯。"

  - id: cash
    word:
      en: Cash
      ja: 現金
      zh: 現金
    reading: "KASH"
    phonetic: "/kæʃ/"
    description:
      en: "Paper money and coins."
      ja: "紙幣と硬貨。"
      zh: "紙鈔和硬幣。"
    sentence:
      en: "I pay with cash."
      ja: "現金で払います。"
      zh: "我用現金付款。"

  # Day 2: Core Verbs (Shopping Actions)
  - id: wear
    word:
      en: Wear
      ja: 着る
      zh: 穿
    reading: "WAIR"
    phonetic: "/wer/"
    description:
      en: "Have clothes on body."
      ja: "体に服をつける。"
      zh: "把衣服穿在身上。"
    sentence:
      en: "I am wearing a white T-shirt and jeans."
      ja: "白いTシャツとジーンズを着ています。"
      zh: "我穿著白色T恤和牛仔褲。"

  - id: buy
    word:
      en: Buy
      ja: 買う
      zh: 買
    reading: "BY"
    phonetic: "/baɪ/"
    description:
      en: "Exchange money for item."
      ja: "お金と品物を交換する。"
      zh: "用錢換取物品。"
    sentence:
      en: "I will buy them."
      ja: "それらを買います。"
      zh: "我要買它們。"

  - id: try-on
    word:
      en: Try on
      ja: 試着する
      zh: 試穿
    reading: "TRY on"
    phonetic: "/traɪ ɒn/"
    description:
      en: "Test if clothes fit."
      ja: "服が合うか試す。"
      zh: "試試衣服合不合身。"
    sentence:
      en: "I take it to the fitting room to try on."
      ja: "試着室に持っていって試着します。"
      zh: "我拿到試衣間試穿。"

  - id: look-for
    word:
      en: Look for
      ja: 探す
      zh: 尋找
    reading: "LOOK for"
    phonetic: "/lʊk fɔːr/"
    description:
      en: "Search."
      ja: "探す。"
      zh: "搜尋。"
    sentence:
      en: "I am looking for a new jacket."
      ja: "新しいジャケットを探しています。"
      zh: "我在找一件新夾克。"

  - id: cost
    word:
      en: Cost
      ja: 値段がする
      zh: 花費
    reading: "KAWST"
    phonetic: "/kɔːst/"
    description:
      en: "Have a price."
      ja: "値段がある。"
      zh: "有價格。"
    sentence:
      en: "It costs fifty dollars."
      ja: "50ドルします。"
      zh: "它要五十美元。"

  - id: fit
    word:
      en: Fit
      ja: 合う
      zh: 合身
    reading: "FIT"
    phonetic: "/fɪt/"
    description:
      en: "Is the right size."
      ja: "サイズが合う。"
      zh: "尺寸剛好。"
    sentence:
      en: "It fits perfectly."
      ja: "ぴったり合います。"
      zh: "非常合身。"

  - id: need
    word:
      en: Need
      ja: 必要とする
      zh: 需要
    reading: "NEED"
    phonetic: "/niːd/"
    description:
      en: "Must have."
      ja: "必要がある。"
      zh: "必須有。"
    sentence:
      en: "I need new shoes."
      ja: "新しい靴が必要です。"
      zh: "我需要新鞋子。"

chat:
  conversations:
    - id: scenario-1-shopping-story
      title:
        en: "Going Shopping"
        ja: "買い物に行く"
        zh: "去購物"
      messages:
        - role: partner
          text:
            en: "What are you doing today?"
            ja: "今日は何をしますか？"
            zh: "你今天要做什麼？"
        - role: user
          text:
            en: "Today I go shopping. I am looking for a new jacket."
            ja: "今日は買い物に行きます。新しいジャケットを探しています。"
            zh: "今天我去購物。我在找一件新夾克。"
        - role: partner
          text:
            en: "Did you find something you like?"
            ja: "気に入ったものは見つかりましたか？"
            zh: "你找到喜歡的東西了嗎？"
        - role: user
          text:
            en: "Yes, I enter a store and see a nice one. It is blue."
            ja: "はい、お店に入って素敵なのを見つけました。青いです。"
            zh: "是的，我進了一家店，看到一件不錯的。是藍色的。"
        - role: partner
          text:
            en: "Did you try it on?"
            ja: "試着しましたか？"
            zh: "你試穿了嗎？"
        - role: user
          text:
            en: "Yes, I take it to the fitting room to try on. It fits perfectly."
            ja: "はい、試着室で試着しました。ぴったり合います。"
            zh: "是的，我拿到試衣間試穿。非常合身。"
        - role: partner
          text:
            en: "How much does it cost?"
            ja: "いくらですか？"
            zh: "多少錢？"
        - role: user
          text:
            en: "I look at the tag, the price is good. I go to the cashier and pay with cash."
            ja: "タグを見ると、価格がいいです。レジに行って現金で払います。"
            zh: "我看了標籤，價格不錯。我去收銀台用現金付款。"

    - id: scenario-2-at-shoe-store
      title:
        en: "At the Shoe Store"
        ja: "靴屋で"
        zh: "在鞋店"
      messages:
        - role: partner
          text:
            en: "Can I help you?"
            ja: "何かお探しですか？"
            zh: "需要幫忙嗎？"
        - role: user
          text:
            en: "Yes, I am looking for shoes."
            ja: "はい、靴を探しています。"
            zh: "是的，我在找鞋子。"
        - role: partner
          text:
            en: "What size are you?"
            ja: "サイズはいくつですか？"
            zh: "你穿幾號？"
        - role: user
          text:
            en: "I am size 42."
            ja: "42です。"
            zh: "我穿42號。"
        - role: partner
          text:
            en: "Here, try on these."
            ja: "こちら、試着してみてください。"
            zh: "這裡，試試這雙。"
        - role: user
          text:
            en: "They are comfortable. How much do they cost?"
            ja: "履き心地がいいです。いくらですか？"
            zh: "很舒適。多少錢？"
        - role: partner
          text:
            en: "They cost $80."
            ja: "80ドルです。"
            zh: "80美元。"
        - role: user
          text:
            en: "I will buy them. Can I pay with card?"
            ja: "買います。カードで払えますか？"
            zh: "我要買。可以刷卡嗎？"

    - id: scenario-3-questions-answers
      title:
        en: "Shopping Questions"
        ja: "買い物の質問"
        zh: "購物問答"
      messages:
        - role: partner
          text:
            en: "What are you wearing?"
            ja: "何を着ていますか？"
            zh: "你穿什麼？"
        - role: user
          text:
            en: "I am wearing a white T-shirt and jeans."
            ja: "白いTシャツとジーンズを着ています。"
            zh: "我穿著白色T恤和牛仔褲。"
        - role: partner
          text:
            en: "How much is this?"
            ja: "これはいくらですか？"
            zh: "這個多少錢？"
        - role: user
          text:
            en: "It is $20."
            ja: "20ドルです。"
            zh: "20美元。"
        - role: partner
          text:
            en: "Do you like this color?"
            ja: "この色は好きですか？"
            zh: "你喜歡這個顏色嗎？"
        - role: user
          text:
            en: "No, I prefer black."
            ja: "いいえ、黒の方が好きです。"
            zh: "不，我比較喜歡黑色。"
        - role: partner
          text:
            en: "Does it fit?"
            ja: "サイズは合いますか？"
            zh: "合身嗎？"
        - role: user
          text:
            en: "No, it is too small."
            ja: "いいえ、小さすぎます。"
            zh: "不，太小了。"
        - role: partner
          text:
            en: "How about this one? Is it too big?"
            ja: "これはどうですか？大きすぎますか？"
            zh: "這件呢？太大了嗎？"
        - role: user
          text:
            en: "No, it fits perfectly!"
            ja: "いいえ、ぴったりです！"
            zh: "不，非常合身！"

quiz:
  questionsPerRound: 5
  xpReward: 20
`,Ut=`# Chapter: Week 4 - Family & Friends
meta:
  id: family-and-friends
  title:
    en: "Family & Friends"
    ja: "家族と友達"
    zh: "家人與朋友"
  description:
    en: "Describing people around you."
    ja: "周りの人を説明しましょう。"
    zh: "學習描述你身邊的人。"
  icon: "👨‍👩‍👧‍👦"
  order: 4
  level: beginner
  topics: [people]

words:
  # Day 1: Core Nouns (People)
  - id: parents
    word:
      en: Parents
      ja: 両親
      zh: 父母
    reading: "PAIR-uhnts"
    phonetic: "/ˈperənts/"
    description:
      en: "Mother and Father."
      ja: "母親と父親。"
      zh: "母親和父親。"
    sentence:
      en: "I live with my parents."
      ja: "私は両親と一緒に住んでいます。"
      zh: "我和父母住在一起。"

  - id: father
    word:
      en: Father
      ja: 父
      zh: 父親
    reading: "FAH-ther"
    phonetic: "/ˈfɑːðər/"
    description:
      en: "Male parent."
      ja: "男性の親。"
      zh: "男性家長。"
    sentence:
      en: "My father is busy at work."
      ja: "父は仕事で忙しいです。"
      zh: "我父親工作很忙。"

  - id: mother
    word:
      en: Mother
      ja: 母
      zh: 母親
    reading: "MUHTH-er"
    phonetic: "/ˈmʌðər/"
    description:
      en: "Female parent."
      ja: "女性の親。"
      zh: "女性家長。"
    sentence:
      en: "My mother is very kind."
      ja: "母はとても優しいです。"
      zh: "我母親非常和藹。"

  - id: sister
    word:
      en: Sister
      ja: 姉妹
      zh: 姐妹
    reading: "SIS-ter"
    phonetic: "/ˈsɪstər/"
    description:
      en: "Female sibling."
      ja: "女性のきょうだい。"
      zh: "女性兄弟姐妹。"
    sentence:
      en: "I have two sisters."
      ja: "私には姉妹が2人います。"
      zh: "我有兩個姐妹。"

  - id: brother
    word:
      en: Brother
      ja: 兄弟
      zh: 兄弟
    reading: "BRUHTH-er"
    phonetic: "/ˈbrʌðər/"
    description:
      en: "Male sibling."
      ja: "男性のきょうだい。"
      zh: "男性兄弟姐妹。"
    sentence:
      en: "My brother is tall."
      ja: "私の兄弟は背が高いです。"
      zh: "我的兄弟很高。"

  - id: friend
    word:
      en: Friend
      ja: 友達
      zh: 朋友
    reading: "FREND"
    phonetic: "/frend/"
    description:
      en: "Person you like, not family."
      ja: "好きな人、家族ではない。"
      zh: "你喜歡的人，不是家人。"
    sentence:
      en: "She is my best friend."
      ja: "彼女は私の親友です。"
      zh: "她是我最好的朋友。"

  - id: family
    word:
      en: Family
      ja: 家族
      zh: 家庭
    reading: "FAM-uh-lee"
    phonetic: "/ˈfæməli/"
    description:
      en: "All your relatives group."
      ja: "親戚全員のグループ。"
      zh: "你所有親戚的群體。"
    sentence:
      en: "This is my family."
      ja: "これが私の家族です。"
      zh: "這是我的家人。"

  # Day 2: Adjectives (Describing People)
  - id: kind
    word:
      en: Kind
      ja: 優しい
      zh: 和藹
    reading: "KYND"
    phonetic: "/kaɪnd/"
    description:
      en: "Nice, helpful."
      ja: "親切で、助けになる。"
      zh: "友善、樂於助人。"
    sentence:
      en: "My mother is very kind."
      ja: "母はとても優しいです。"
      zh: "我母親非常和藹。"

  - id: funny
    word:
      en: Funny
      ja: 面白い
      zh: 有趣
    reading: "FUHN-ee"
    phonetic: "/ˈfʌni/"
    description:
      en: "Makes you laugh."
      ja: "笑わせてくれる。"
      zh: "讓你笑。"
    sentence:
      en: "My sister is funny, she always makes me laugh."
      ja: "姉妹は面白くて、いつも笑わせてくれます。"
      zh: "我姐妹很有趣，她總是讓我笑。"

  - id: tall
    word:
      en: Tall
      ja: 背が高い
      zh: 高
    reading: "TAWL"
    phonetic: "/tɔːl/"
    description:
      en: "High height."
      ja: "身長が高い。"
      zh: "身高很高。"
    sentence:
      en: "My dad is tall."
      ja: "父は背が高いです。"
      zh: "我爸爸很高。"

  - id: short
    word:
      en: Short
      ja: 背が低い
      zh: 矮
    reading: "SHORT"
    phonetic: "/ʃɔːrt/"
    description:
      en: "Low height."
      ja: "身長が低い。"
      zh: "身高很矮。"
    sentence:
      en: "No, he is short."
      ja: "いいえ、彼は背が低いです。"
      zh: "不，他很矮。"

  - id: old
    word:
      en: Old
      ja: 年をとった
      zh: 老
    reading: "OHLD"
    phonetic: "/oʊld/"
    description:
      en: "Many years."
      ja: "年齢が高い。"
      zh: "年紀大。"
    sentence:
      en: "My grandfather is old, but strong."
      ja: "祖父は年をとっていますが、元気です。"
      zh: "我爺爺年紀大了，但很強壯。"

  - id: young
    word:
      en: Young
      ja: 若い
      zh: 年輕
    reading: "YUHNG"
    phonetic: "/jʌŋ/"
    description:
      en: "Few years."
      ja: "年齢が若い。"
      zh: "年紀小。"
    sentence:
      en: "My little brother is very young."
      ja: "弟はとても若いです。"
      zh: "我弟弟很年輕。"

  - id: busy
    word:
      en: Busy
      ja: 忙しい
      zh: 忙碌
    reading: "BIZ-ee"
    phonetic: "/ˈbɪzi/"
    description:
      en: "Has lots of work."
      ja: "たくさんの仕事がある。"
      zh: "有很多工作。"
    sentence:
      en: "We are very busy during the week."
      ja: "私たちは平日とても忙しいです。"
      zh: "我們平日非常忙碌。"

chat:
  conversations:
    - id: scenario-1-my-family
      title:
        en: "My Family"
        ja: "私の家族"
        zh: "我的家人"
      messages:
        - role: partner
          text:
            en: "Tell me about your family."
            ja: "あなたの家族について教えてください。"
            zh: "跟我說說你的家人。"
        - role: user
          text:
            en: "I have a big family."
            ja: "私は大家族です。"
            zh: "我有一個大家庭。"
        - role: partner
          text:
            en: "Who do you live with?"
            ja: "誰と一緒に住んでいますか？"
            zh: "你和誰住在一起？"
        - role: user
          text:
            en: "I live with my parents and my sister."
            ja: "両親と姉妹と一緒に住んでいます。"
            zh: "我和父母還有姐妹住在一起。"
        - role: partner
          text:
            en: "What does your mother do?"
            ja: "お母さんは何をしていますか？"
            zh: "你媽媽做什麼工作？"
        - role: user
          text:
            en: "My mother is a teacher, she is very kind."
            ja: "母は先生で、とても優しいです。"
            zh: "我媽媽是老師，她非常和藹。"
        - role: partner
          text:
            en: "What about your sister?"
            ja: "お姉さんはどうですか？"
            zh: "你姐妹呢？"
        - role: user
          text:
            en: "My sister is funny, she always makes me laugh."
            ja: "姉妹は面白くて、いつも笑わせてくれます。"
            zh: "我姐妹很有趣，她總是讓我笑。"
        - role: partner
          text:
            en: "Do you meet your friends on weekends?"
            ja: "週末に友達に会いますか？"
            zh: "你週末會見朋友嗎？"
        - role: user
          text:
            en: "Yes, on weekends I meet my best friend."
            ja: "はい、週末に親友に会います。"
            zh: "是的，週末我會見我最好的朋友。"

    - id: scenario-2-family-photo
      title:
        en: "Family Photo"
        ja: "家族写真"
        zh: "家庭照片"
      messages:
        - role: partner
          text:
            en: "Is that a photo of your family?"
            ja: "それはあなたの家族の写真ですか？"
            zh: "那是你的家庭照片嗎？"
        - role: user
          text:
            en: "Yes. This is my father and this is my mother."
            ja: "はい。これが父で、これが母です。"
            zh: "是的。這是我爸爸，這是我媽媽。"
        - role: partner
          text:
            en: "Who is the young boy?"
            ja: "この若い男の子は誰ですか？"
            zh: "那個小男孩是誰？"
        - role: user
          text:
            en: "That is my little brother. He is 5 years old."
            ja: "それは弟です。5歳です。"
            zh: "那是我弟弟。他5歲。"
        - role: partner
          text:
            en: "He looks very funny."
            ja: "彼はとても面白そうですね。"
            zh: "他看起來很有趣。"
        - role: user
          text:
            en: "Yes, he always makes everyone laugh."
            ja: "はい、みんなをいつも笑わせます。"
            zh: "是的，他總是讓大家笑。"
        - role: partner
          text:
            en: "Is your father tall?"
            ja: "お父さんは背が高いですか？"
            zh: "你爸爸高嗎？"
        - role: user
          text:
            en: "No, he is short, but my brother is tall."
            ja: "いいえ、背が低いですが、兄弟は背が高いです。"
            zh: "不，他很矮，但我兄弟很高。"

    - id: scenario-3-questions-answers
      title:
        en: "Family Questions"
        ja: "家族についての質問"
        zh: "關於家人的問答"
      messages:
        - role: partner
          text:
            en: "Do you have any brothers?"
            ja: "兄弟はいますか？"
            zh: "你有兄弟嗎？"
        - role: user
          text:
            en: "Yes, I have one brother."
            ja: "はい、兄弟が1人います。"
            zh: "是的，我有一個兄弟。"
        - role: partner
          text:
            en: "Who is she?"
            ja: "彼女は誰ですか？"
            zh: "她是誰？"
        - role: user
          text:
            en: "She is my sister."
            ja: "彼女は私の姉妹です。"
            zh: "她是我姐妹。"
        - role: partner
          text:
            en: "Is your father tall?"
            ja: "お父さんは背が高いですか？"
            zh: "你爸爸高嗎？"
        - role: user
          text:
            en: "No, he is short."
            ja: "いいえ、背が低いです。"
            zh: "不，他很矮。"
        - role: partner
          text:
            en: "How are your parents?"
            ja: "ご両親はお元気ですか？"
            zh: "你父母好嗎？"
        - role: user
          text:
            en: "They are very good, thank you."
            ja: "とても元気です、ありがとうございます。"
            zh: "他們很好，謝謝。"
        - role: partner
          text:
            en: "How many friends do you have?"
            ja: "友達は何人いますか？"
            zh: "你有多少朋友？"
        - role: user
          text:
            en: "I have many friends."
            ja: "たくさん友達がいます。"
            zh: "我有很多朋友。"

quiz:
  questionsPerRound: 5
  xpReward: 20
`,Gt=`# Chapter: Week 2 - Food & Eating
meta:
  id: food-and-eating
  title:
    en: "Food & Eating"
    ja: "食べ物と食事"
    zh: "食物與用餐"
  description:
    en: "Satisfying hunger and ordering at restaurants."
    ja: "空腹を満たし、レストランで注文する方法を学びましょう。"
    zh: "學習如何滿足飢餓感和在餐廳點餐。"
  icon: "🍽️"
  order: 2
  level: beginner
  topics: [food]

words:
  # Day 1: Core Nouns (Food & Places)
  - id: menu
    word:
      en: Menu
      ja: メニュー
      zh: 菜單
    reading: "MEN-yoo"
    phonetic: "/ˈmenjuː/"
    description:
      en: "List of food options."
      ja: "食べ物の選択肢のリスト。"
      zh: "食物選項的列表。"
    sentence:
      en: "Let's look at the menu."
      ja: "メニューを見ましょう。"
      zh: "我們看一下菜單吧。"

  - id: waiter
    word:
      en: Waiter
      ja: ウェイター
      zh: 服務生
    reading: "WAY-ter"
    phonetic: "/ˈweɪtər/"
    description:
      en: "Person serving food."
      ja: "食べ物を運ぶ人。"
      zh: "提供食物的人。"
    sentence:
      en: "The waiter brings the food."
      ja: "ウェイターが食べ物を運んできます。"
      zh: "服務生送來食物。"

  - id: water
    word:
      en: Water
      ja: 水
      zh: 水
    reading: "WAW-ter"
    phonetic: "/ˈwɔːtər/"
    description:
      en: "Clear drink."
      ja: "透明な飲み物。"
      zh: "透明的飲料。"
    sentence:
      en: "I am thirsty, I need water."
      ja: "喉が渇いています、水が必要です。"
      zh: "我很渴，我需要水。"

  - id: bread
    word:
      en: Bread
      ja: パン
      zh: 麵包
    reading: "BRED"
    phonetic: "/bred/"
    description:
      en: "Basic food made of flour."
      ja: "小麦粉で作った基本的な食べ物。"
      zh: "用麵粉做的基本食物。"
    sentence:
      en: "I eat bread with butter."
      ja: "私はバターをつけてパンを食べます。"
      zh: "我吃麵包配奶油。"

  - id: meat
    word:
      en: Meat
      ja: 肉
      zh: 肉
    reading: "MEET"
    phonetic: "/miːt/"
    description:
      en: "Chicken, beef, pork."
      ja: "鶏肉、牛肉、豚肉。"
      zh: "雞肉、牛肉、豬肉。"
    sentence:
      en: "This meat tastes delicious."
      ja: "この肉はとても美味しいです。"
      zh: "這肉嚐起來很美味。"

  - id: vegetables
    word:
      en: Vegetables
      ja: 野菜
      zh: 蔬菜
    reading: "VEJ-tuh-buhlz"
    phonetic: "/ˈvedʒtəbəlz/"
    description:
      en: "Salad, carrots, greens."
      ja: "サラダ、人参、葉物野菜。"
      zh: "沙拉、胡蘿蔔、蔬菜。"
    sentence:
      en: "I order chicken and vegetables."
      ja: "私は鶏肉と野菜を注文します。"
      zh: "我點雞肉和蔬菜。"

  - id: bill
    word:
      en: Bill
      ja: 請求書
      zh: 帳單
    reading: "BIL"
    phonetic: "/bɪl/"
    description:
      en: "Paper saying the price."
      ja: "値段が書かれた紙。"
      zh: "寫著價格的紙。"
    sentence:
      en: "I will pay the bill."
      ja: "私が請求書を払います。"
      zh: "我來付帳單。"

  # Day 2: Core Verbs (Eating Actions)
  - id: hungry
    word:
      en: Hungry
      ja: お腹が空いた
      zh: 餓
    reading: "HUHNG-gree"
    phonetic: "/ˈhʌŋɡri/"
    description:
      en: "Feeling: need food."
      ja: "食べ物が必要な感覚。"
      zh: "感覺：需要食物。"
    sentence:
      en: "I am very hungry right now."
      ja: "今とてもお腹が空いています。"
      zh: "我現在很餓。"

  - id: thirsty
    word:
      en: Thirsty
      ja: 喉が渇いた
      zh: 渴
    reading: "THUR-stee"
    phonetic: "/ˈθɜːrsti/"
    description:
      en: "Feeling: need drink."
      ja: "飲み物が必要な感覚。"
      zh: "感覺：需要喝水。"
    sentence:
      en: "I am thirsty, I need water."
      ja: "喉が渇いています、水が必要です。"
      zh: "我很渴，我需要水。"

  - id: order
    word:
      en: Order
      ja: 注文する
      zh: 點餐
    reading: "OR-der"
    phonetic: "/ˈɔːrdər/"
    description:
      en: "Ask for food."
      ja: "食べ物を頼む。"
      zh: "要求食物。"
    sentence:
      en: "I want to order chicken and vegetables."
      ja: "鶏肉と野菜を注文したいです。"
      zh: "我想點雞肉和蔬菜。"

  - id: cook
    word:
      en: Cook
      ja: 料理する
      zh: 烹飪
    reading: "KOOK"
    phonetic: "/kʊk/"
    description:
      en: "Make food."
      ja: "食べ物を作る。"
      zh: "做食物。"
    sentence:
      en: "The chef cooks the steak."
      ja: "シェフがステーキを料理します。"
      zh: "主廚烹調牛排。"

  - id: taste
    word:
      en: Taste
      ja: 味わう
      zh: 品嚐
    reading: "TAYST"
    phonetic: "/teɪst/"
    description:
      en: "Sense flavor."
      ja: "味を感じる。"
      zh: "感受味道。"
    sentence:
      en: "This meat tastes delicious."
      ja: "この肉はとても美味しいです。"
      zh: "這肉嚐起來很美味。"

  - id: pay
    word:
      en: Pay
      ja: 払う
      zh: 付錢
    reading: "PAY"
    phonetic: "/peɪ/"
    description:
      en: "Give money."
      ja: "お金を渡す。"
      zh: "給錢。"
    sentence:
      en: "I ask for the bill and pay."
      ja: "請求書をもらって払います。"
      zh: "我要帳單然後付錢。"

  - id: enjoy
    word:
      en: Enjoy
      ja: 楽しむ
      zh: 享受
    reading: "en-JOY"
    phonetic: "/ɪnˈdʒɔɪ/"
    description:
      en: "Like the experience."
      ja: "経験を楽しむ。"
      zh: "喜歡這個體驗。"
    sentence:
      en: "We enjoy the food very much."
      ja: "私たちは食事をとても楽しんでいます。"
      zh: "我們非常享受這頓飯。"

chat:
  conversations:
    - id: scenario-1-restaurant-story
      title:
        en: "Lunchtime at Restaurant"
        ja: "レストランでのランチタイム"
        zh: "餐廳午餐時間"
      messages:
        - role: partner
          text:
            en: "It is lunchtime. Are you hungry?"
            ja: "ランチタイムです。お腹空いていますか？"
            zh: "午餐時間到了。你餓嗎？"
        - role: user
          text:
            en: "Yes, I am starving. Let's go to a restaurant."
            ja: "はい、とてもお腹が空いています。レストランに行きましょう。"
            zh: "是的，我餓壞了。我們去餐廳吧。"
        - role: partner
          text:
            en: "Good idea. We sit down and the waiter gives us the menu."
            ja: "いいですね。座って、ウェイターがメニューをくれます。"
            zh: "好主意。我們坐下，服務生給我們菜單。"
        - role: user
          text:
            en: "I order a steak and a salad."
            ja: "私はステーキとサラダを注文します。"
            zh: "我點一份牛排和沙拉。"
        - role: partner
          text:
            en: "I will order fish. What do you want to drink?"
            ja: "私は魚を注文します。何を飲みたいですか？"
            zh: "我點魚。你想喝什麼？"
        - role: user
          text:
            en: "I am thirsty, I need cold water."
            ja: "喉が渇いています、冷たい水が必要です。"
            zh: "我很渴，我需要冰水。"
        - role: partner
          text:
            en: "The food is here. How does it taste?"
            ja: "食べ物が来ました。味はどうですか？"
            zh: "食物來了。味道怎麼樣？"
        - role: user
          text:
            en: "It is very good. I enjoy it very much."
            ja: "とても美味しいです。とても楽しんでいます。"
            zh: "非常好吃。我很享受。"
        - role: partner
          text:
            en: "After eating, let's ask for the bill."
            ja: "食べ終わったら、請求書をもらいましょう。"
            zh: "吃完後，我們要帳單吧。"
        - role: user
          text:
            en: "Yes, I will pay the bill."
            ja: "はい、私が請求書を払います。"
            zh: "好的，我來付帳。"

    - id: scenario-2-ordering-food
      title:
        en: "Ordering at a Restaurant"
        ja: "レストランで注文する"
        zh: "在餐廳點餐"
      messages:
        - role: partner
          text:
            en: "Hello, are you ready to order?"
            ja: "こんにちは、ご注文はお決まりですか？"
            zh: "你好，準備好點餐了嗎？"
        - role: user
          text:
            en: "Yes. I will have the burger, please."
            ja: "はい。バーガーをお願いします。"
            zh: "是的。我要漢堡，謝謝。"
        - role: partner
          text:
            en: "Anything to drink?"
            ja: "お飲み物はいかがですか？"
            zh: "要喝什麼嗎？"
        - role: user
          text:
            en: "Just water, please."
            ja: "水だけでお願いします。"
            zh: "請給我水就好。"
        - role: partner
          text:
            en: "Here is your food. Enjoy your meal."
            ja: "こちらがお料理です。ごゆっくりどうぞ。"
            zh: "這是您的餐點。請慢用。"
        - role: user
          text:
            en: "Thank you. This tastes delicious!"
            ja: "ありがとうございます。とても美味しいです！"
            zh: "謝謝。這很好吃！"
        - role: partner
          text:
            en: "I'm glad you like it. Anything else?"
            ja: "気に入っていただけて嬉しいです。他にご注文は？"
            zh: "很高興你喜歡。還需要什麼嗎？"
        - role: user
          text:
            en: "Can I have the bill now?"
            ja: "今、請求書をいただけますか？"
            zh: "可以給我帳單嗎？"

    - id: scenario-3-questions-answers
      title:
        en: "Food Questions"
        ja: "食べ物の質問"
        zh: "食物問答"
      messages:
        - role: partner
          text:
            en: "Are you hungry?"
            ja: "お腹空いていますか？"
            zh: "你餓嗎？"
        - role: user
          text:
            en: "Yes, I am starving."
            ja: "はい、とてもお腹が空いています。"
            zh: "是的，我餓壞了。"
        - role: partner
          text:
            en: "What do you want to eat?"
            ja: "何を食べたいですか？"
            zh: "你想吃什麼？"
        - role: user
          text:
            en: "I want to eat pasta."
            ja: "パスタを食べたいです。"
            zh: "我想吃義大利麵。"
        - role: partner
          text:
            en: "Can I have the menu, please?"
            ja: "メニューをいただけますか？"
            zh: "可以給我菜單嗎？"
        - role: user
          text:
            en: "Here you go."
            ja: "はい、どうぞ。"
            zh: "給你。"
        - role: partner
          text:
            en: "How is the food?"
            ja: "料理はどうですか？"
            zh: "食物怎麼樣？"
        - role: user
          text:
            en: "It is very good."
            ja: "とても美味しいです。"
            zh: "非常好吃。"
        - role: partner
          text:
            en: "Can I have a fork, please?"
            ja: "フォークをいただけますか？"
            zh: "可以給我一支叉子嗎？"
        - role: user
          text:
            en: "Of course, here you go."
            ja: "もちろん、どうぞ。"
            zh: "當然，給你。"

quiz:
  questionsPerRound: 5
  xpReward: 20
`,Vt=`# Chapter: Week 10 - Health & Body
meta:
  id: health-and-body
  title:
    en: "Health & Body"
    ja: "健康と体"
    zh: "健康與身體"
  description:
    en: "Talking about your body and feeling unwell."
    ja: "体のことや体調不良について話しましょう。"
    zh: "學習談論身體和身體不適。"
  icon: "🏥"
  order: 10
  level: beginner
  topics: [health]

words:
  # Day 1: Core Nouns (Body Parts)
  - id: head
    word:
      en: Head
      ja: 頭
      zh: 頭
    reading: "HED"
    phonetic: "/hed/"
    description:
      en: "Top of body."
      ja: "体の一番上。"
      zh: "身體的最上方。"
    sentence:
      en: "My head hurts."
      ja: "頭が痛いです。"
      zh: "我頭痛。"

  - id: stomach
    word:
      en: Stomach
      ja: お腹
      zh: 肚子
    reading: "STUHM-uhk"
    phonetic: "/ˈstʌmək/"
    description:
      en: "Belly, where food goes."
      ja: "お腹、食べ物が行く場所。"
      zh: "腹部，食物去的地方。"
    sentence:
      en: "I have a pain in my stomach."
      ja: "お腹が痛いです。"
      zh: "我肚子痛。"

  - id: hand
    word:
      en: Hand
      ja: 手
      zh: 手
    reading: "HAND"
    phonetic: "/hænd/"
    description:
      en: "End of arm."
      ja: "腕の先。"
      zh: "手臂的末端。"
    sentence:
      en: "I use my hand to write."
      ja: "手を使って書きます。"
      zh: "我用手寫字。"

  - id: leg
    word:
      en: Leg
      ja: 脚
      zh: 腿
    reading: "LEG"
    phonetic: "/leɡ/"
    description:
      en: "Part for walking."
      ja: "歩くための部分。"
      zh: "用來走路的部位。"
    sentence:
      en: "He broke his leg playing soccer."
      ja: "彼はサッカーをして脚を骨折しました。"
      zh: "他踢足球時摔斷了腿。"

  - id: eye
    word:
      en: Eye
      ja: 目
      zh: 眼睛
    reading: "AY"
    phonetic: "/aɪ/"
    description:
      en: "Part for seeing."
      ja: "見るための部分。"
      zh: "用來看東西的部位。"
    sentence:
      en: "My eyes are tired from the computer."
      ja: "コンピューターで目が疲れました。"
      zh: "我的眼睛因為看電腦很累。"

  - id: medicine
    word:
      en: Medicine
      ja: 薬
      zh: 藥
    reading: "MED-uh-sin"
    phonetic: "/ˈmedɪsɪn/"
    description:
      en: "Drug to fix sickness."
      ja: "病気を治すための薬。"
      zh: "治療疾病的藥物。"
    sentence:
      en: "The doctor gave me medicine."
      ja: "医者が薬をくれました。"
      zh: "醫生給了我藥。"

  - id: doctor
    word:
      en: Doctor
      ja: 医者
      zh: 醫生
    reading: "DOK-ter"
    phonetic: "/ˈdɑːktər/"
    description:
      en: "Person who fixes health."
      ja: "健康を治す人。"
      zh: "治療健康的人。"
    sentence:
      en: "I called the doctor."
      ja: "医者に電話しました。"
      zh: "我打電話給醫生。"

  # Day 2: Verbs & Adjectives (Feeling)
  - id: sick
    word:
      en: Sick
      ja: 病気
      zh: 生病
    reading: "SIK"
    phonetic: "/sɪk/"
    description:
      en: "Not healthy, feeling bad."
      ja: "健康でない、気分が悪い。"
      zh: "不健康，感覺不舒服。"
    sentence:
      en: "I feel sick today."
      ja: "今日は気分が悪いです。"
      zh: "我今天感覺不舒服。"

  - id: hurt
    word:
      en: Hurt
      ja: 痛い
      zh: 痛
    reading: "HURT"
    phonetic: "/hɜːrt/"
    description:
      en: "Feel pain."
      ja: "痛みを感じる。"
      zh: "感到疼痛。"
    sentence:
      en: "My stomach hurts."
      ja: "お腹が痛いです。"
      zh: "我肚子痛。"

  - id: tired
    word:
      en: Tired
      ja: 疲れた
      zh: 累
    reading: "TY-erd"
    phonetic: "/ˈtaɪərd/"
    description:
      en: "No energy."
      ja: "エネルギーがない。"
      zh: "沒有精力。"
    sentence:
      en: "You look tired, go to sleep."
      ja: "疲れているようです、寝てください。"
      zh: "你看起來很累，去睡覺吧。"

  - id: healthy
    word:
      en: Healthy
      ja: 健康な
      zh: 健康
    reading: "HEL-thee"
    phonetic: "/ˈhelθi/"
    description:
      en: "Body is good."
      ja: "体が良い状態。"
      zh: "身體狀況良好。"
    sentence:
      en: "Now I feel a little more healthy."
      ja: "今は少し健康になりました。"
      zh: "現在我感覺健康多了。"

  - id: pain
    word:
      en: Pain
      ja: 痛み
      zh: 疼痛
    reading: "PAYN"
    phonetic: "/peɪn/"
    description:
      en: "Bad feeling."
      ja: "悪い感覚。"
      zh: "不好的感覺。"
    sentence:
      en: "I have a bad pain in my leg."
      ja: "脚がひどく痛いです。"
      zh: "我的腿很痛。"

  - id: rest
    word:
      en: Rest
      ja: 休む
      zh: 休息
    reading: "REST"
    phonetic: "/rest/"
    description:
      en: "Sleep or relax to get better."
      ja: "良くなるために寝たりリラックスする。"
      zh: "睡覺或放鬆來恢復。"
    sentence:
      en: "I stayed in bed all day to rest."
      ja: "休むために一日中ベッドにいました。"
      zh: "我整天都躺在床上休息。"

  - id: broken
    word:
      en: Broken
      ja: 骨折した
      zh: 斷掉
    reading: "BROH-ken"
    phonetic: "/ˈbroʊkən/"
    description:
      en: "Bone is snapped."
      ja: "骨が折れている。"
      zh: "骨頭斷裂。"
    sentence:
      en: "It is not broken, but it is hurt."
      ja: "骨折はしていませんが、痛いです。"
      zh: "沒有斷，但是很痛。"

chat:
  conversations:
    - id: scenario-1-feeling-sick
      title:
        en: "Feeling Sick"
        ja: "気分が悪い"
        zh: "感覺不舒服"
      messages:
        - role: partner
          text:
            en: "Good morning. How are you feeling?"
            ja: "おはようございます。気分はどうですか？"
            zh: "早安。你感覺怎麼樣？"
        - role: user
          text:
            en: "I woke up feeling terrible. My head was hot and my body was tired."
            ja: "ひどい気分で起きました。頭が熱くて体が疲れています。"
            zh: "我醒來感覺很糟。頭很熱，身體很累。"
        - role: partner
          text:
            en: "Did you go to work?"
            ja: "仕事に行きましたか？"
            zh: "你去上班了嗎？"
        - role: user
          text:
            en: "No, I did not go to work. I called the doctor."
            ja: "いいえ、仕事に行きませんでした。医者に電話しました。"
            zh: "不，我沒去上班。我打電話給醫生。"
        - role: partner
          text:
            en: "What did the doctor say?"
            ja: "医者は何と言いましたか？"
            zh: "醫生怎麼說？"
        - role: user
          text:
            en: "She said, 'You are sick. Take this medicine and rest.'"
            ja: "「病気です。この薬を飲んで休んでください」と言いました。"
            zh: "她說：「你生病了。吃這個藥然後休息。」"
        - role: partner
          text:
            en: "Are you feeling better now?"
            ja: "今は良くなりましたか？"
            zh: "你現在好點了嗎？"
        - role: user
          text:
            en: "I stayed in bed all day. Now I feel a little more healthy."
            ja: "一日中ベッドにいました。今は少し健康になりました。"
            zh: "我整天都躺在床上。現在我感覺健康多了。"

    - id: scenario-2-at-doctor
      title:
        en: "At the Doctor"
        ja: "医者で"
        zh: "看醫生"
      messages:
        - role: partner
          text:
            en: "Good morning. What is the problem?"
            ja: "おはようございます。どうされましたか？"
            zh: "早安。有什麼問題？"
        - role: user
          text:
            en: "I have a bad pain in my leg."
            ja: "脚がひどく痛いです。"
            zh: "我的腿很痛。"
        - role: partner
          text:
            en: "Did you fall?"
            ja: "転びましたか？"
            zh: "你摔倒了嗎？"
        - role: user
          text:
            en: "Yes, I fell yesterday."
            ja: "はい、昨日転びました。"
            zh: "是的，我昨天摔倒了。"
        - role: partner
          text:
            en: "Let me look. It is not broken, but it is hurt."
            ja: "見せてください。骨折はしていませんが、痛いですね。"
            zh: "讓我看看。沒有斷，但是有受傷。"
        - role: user
          text:
            en: "Do I need medicine?"
            ja: "薬が必要ですか？"
            zh: "我需要吃藥嗎？"
        - role: partner
          text:
            en: "No, just rest your leg."
            ja: "いいえ、脚を休めてください。"
            zh: "不用，只要讓腿休息。"
        - role: user
          text:
            en: "Thank you, doctor."
            ja: "ありがとうございます、先生。"
            zh: "謝謝醫生。"

    - id: scenario-3-questions-answers
      title:
        en: "Health Questions"
        ja: "健康の質問"
        zh: "健康問答"
      messages:
        - role: partner
          text:
            en: "Are you okay?"
            ja: "大丈夫ですか？"
            zh: "你還好嗎？"
        - role: user
          text:
            en: "No, I feel sick."
            ja: "いいえ、気分が悪いです。"
            zh: "不好，我感覺不舒服。"
        - role: partner
          text:
            en: "What is wrong?"
            ja: "どうしましたか？"
            zh: "怎麼了？"
        - role: user
          text:
            en: "My stomach hurts."
            ja: "お腹が痛いです。"
            zh: "我肚子痛。"
        - role: partner
          text:
            en: "Do you need a doctor?"
            ja: "医者が必要ですか？"
            zh: "你需要看醫生嗎？"
        - role: user
          text:
            en: "No, I just need rest."
            ja: "いいえ、休むだけで大丈夫です。"
            zh: "不用，我只需要休息。"
        - role: partner
          text:
            en: "Where is the pain?"
            ja: "どこが痛いですか？"
            zh: "哪裡痛？"
        - role: user
          text:
            en: "It is in my back."
            ja: "背中です。"
            zh: "在我的背。"
        - role: partner
          text:
            en: "Do you have a fever?"
            ja: "熱はありますか？"
            zh: "你有發燒嗎？"
        - role: user
          text:
            en: "Yes, I have a fever and a headache."
            ja: "はい、熱と頭痛があります。"
            zh: "是的，我發燒還頭痛。"

quiz:
  questionsPerRound: 5
  xpReward: 20
`,Jt=`# Chapter: Week 8 - Hobbies & Free Time
meta:
  id: hobbies-and-free-time
  title:
    en: "Hobbies & Free Time"
    ja: "趣味と自由時間"
    zh: "嗜好與休閒"
  description:
    en: "What you do for fun when you are not working."
    ja: "仕事以外の楽しみを学びましょう。"
    zh: "學習工作之外你做什麼來娛樂。"
  icon: "🎮"
  order: 8
  level: beginner
  topics: [leisure]

words:
  # Day 1: Core Nouns (Activities)
  - id: music
    word:
      en: Music
      ja: 音楽
      zh: 音樂
    reading: "MYOO-zik"
    phonetic: "/ˈmjuːzɪk/"
    description:
      en: "Songs, instruments."
      ja: "歌、楽器。"
      zh: "歌曲、樂器。"
    sentence:
      en: "I like to listen to music."
      ja: "私は音楽を聴くのが好きです。"
      zh: "我喜歡聽音樂。"

  - id: movie
    word:
      en: Movie
      ja: 映画
      zh: 電影
    reading: "MOO-vee"
    phonetic: "/ˈmuːvi/"
    description:
      en: "Film at cinema or TV."
      ja: "映画館やテレビで見る映像作品。"
      zh: "在電影院或電視上看的影片。"
    sentence:
      en: "They watch a movie every Friday."
      ja: "彼らは毎週金曜日に映画を見ます。"
      zh: "他們每個星期五看電影。"

  - id: book
    word:
      en: Book
      ja: 本
      zh: 書
    reading: "BOOK"
    phonetic: "/bʊk/"
    description:
      en: "Reading material."
      ja: "読み物。"
      zh: "閱讀材料。"
    sentence:
      en: "I read a good book before bed."
      ja: "寝る前に良い本を読みます。"
      zh: "我睡前讀一本好書。"

  - id: game
    word:
      en: Game
      ja: ゲーム
      zh: 遊戲
    reading: "GAYM"
    phonetic: "/ɡeɪm/"
    description:
      en: "Video game, board game."
      ja: "ビデオゲーム、ボードゲーム。"
      zh: "電子遊戲、桌遊。"
    sentence:
      en: "I play video games for fun."
      ja: "楽しみにビデオゲームをします。"
      zh: "我玩電子遊戲來娛樂。"

  - id: sport
    word:
      en: Sport
      ja: スポーツ
      zh: 運動
    reading: "SPORT"
    phonetic: "/spɔːrt/"
    description:
      en: "Physical exercise game."
      ja: "体を動かす競技。"
      zh: "身體運動的比賽。"
    sentence:
      en: "My favorite sport is basketball."
      ja: "私の好きなスポーツはバスケットボールです。"
      zh: "我最喜歡的運動是籃球。"

  - id: park
    word:
      en: Park
      ja: 公園
      zh: 公園
    reading: "PARK"
    phonetic: "/pɑːrk/"
    description:
      en: "Green place outside."
      ja: "外にある緑の場所。"
      zh: "戶外有草木的地方。"
    sentence:
      en: "Let's go to the park to run."
      ja: "公園に走りに行きましょう。"
      zh: "我們去公園跑步吧。"

  - id: hobby
    word:
      en: Hobby
      ja: 趣味
      zh: 嗜好
    reading: "HOB-ee"
    phonetic: "/ˈhɑːbi/"
    description:
      en: "Activity you like."
      ja: "好きな活動。"
      zh: "你喜歡的活動。"
    sentence:
      en: "My favorite hobby is cooking."
      ja: "私の好きな趣味は料理です。"
      zh: "我最喜歡的嗜好是烹飪。"

  # Day 2: Core Verbs (Doing things)
  - id: play
    word:
      en: Play
      ja: 遊ぶ
      zh: 玩
    reading: "PLAY"
    phonetic: "/pleɪ/"
    description:
      en: "Do a sport or game."
      ja: "スポーツやゲームをする。"
      zh: "做運動或玩遊戲。"
    sentence:
      en: "We play soccer on Saturdays."
      ja: "土曜日にサッカーをします。"
      zh: "我們星期六踢足球。"

  - id: watch
    word:
      en: Watch
      ja: 見る
      zh: 觀看
    reading: "WOCH"
    phonetic: "/wɑːtʃ/"
    description:
      en: "Look at a screen/show."
      ja: "画面やショーを見る。"
      zh: "看螢幕或表演。"
    sentence:
      en: "I usually watch a movie with my friends."
      ja: "普段は友達と映画を見ます。"
      zh: "我通常和朋友一起看電影。"

  - id: listen
    word:
      en: Listen
      ja: 聴く
      zh: 聽
    reading: "LIS-en"
    phonetic: "/ˈlɪsən/"
    description:
      en: "Hear music."
      ja: "音楽を聴く。"
      zh: "聽音樂。"
    sentence:
      en: "I listen to loud music while I clean."
      ja: "掃除をしながら大きな音楽を聴きます。"
      zh: "我打掃時聽大聲的音樂。"

  - id: read
    word:
      en: Read
      ja: 読む
      zh: 閱讀
    reading: "REED"
    phonetic: "/riːd/"
    description:
      en: "Look at words."
      ja: "文字を見る。"
      zh: "看文字。"
    sentence:
      en: "I prefer reading books."
      ja: "私は本を読むのが好きです。"
      zh: "我比較喜歡看書。"

  - id: run
    word:
      en: Run
      ja: 走る
      zh: 跑步
    reading: "RUHN"
    phonetic: "/rʌn/"
    description:
      en: "Move fast on feet."
      ja: "足で速く動く。"
      zh: "用腳快速移動。"
    sentence:
      en: "On Saturday morning, I go to the park to run."
      ja: "土曜日の朝、公園に走りに行きます。"
      zh: "星期六早上，我去公園跑步。"

  - id: swim
    word:
      en: Swim
      ja: 泳ぐ
      zh: 游泳
    reading: "SWIM"
    phonetic: "/swɪm/"
    description:
      en: "Move in water."
      ja: "水の中で動く。"
      zh: "在水中移動。"
    sentence:
      en: "I like to swim in the summer."
      ja: "夏に泳ぐのが好きです。"
      zh: "我喜歡在夏天游泳。"

  - id: relax
    word:
      en: Relax
      ja: リラックスする
      zh: 放鬆
    reading: "ri-LAKS"
    phonetic: "/rɪˈlæks/"
    description:
      en: "Rest."
      ja: "休む。"
      zh: "休息。"
    sentence:
      en: "I want to relax this weekend."
      ja: "今週末はリラックスしたいです。"
      zh: "這個週末我想放鬆。"

chat:
  conversations:
    - id: scenario-1-weekend-story
      title:
        en: "My Weekend"
        ja: "私の週末"
        zh: "我的週末"
      messages:
        - role: partner
          text:
            en: "What do you do on weekends?"
            ja: "週末は何をしますか？"
            zh: "你週末做什麼？"
        - role: user
          text:
            en: "On weekends, I have free time."
            ja: "週末は自由な時間があります。"
            zh: "週末我有空閒時間。"
        - role: partner
          text:
            en: "What do you do on Saturday morning?"
            ja: "土曜日の朝は何をしますか？"
            zh: "星期六早上你做什麼？"
        - role: user
          text:
            en: "On Saturday morning, I go to the park to run. It is good exercise."
            ja: "土曜日の朝、公園に走りに行きます。いい運動です。"
            zh: "星期六早上，我去公園跑步。這是很好的運動。"
        - role: partner
          text:
            en: "And in the afternoon?"
            ja: "午後はどうですか？"
            zh: "下午呢？"
        - role: user
          text:
            en: "In the afternoon, I relax at home. I listen to loud music while I clean."
            ja: "午後は家でリラックスします。掃除をしながら大きな音楽を聴きます。"
            zh: "下午我在家放鬆。我打掃時聽大聲的音樂。"
        - role: partner
          text:
            en: "What about Sunday?"
            ja: "日曜日はどうですか？"
            zh: "星期天呢？"
        - role: user
          text:
            en: "On Sunday, I usually watch a movie with my friends. We eat popcorn and laugh."
            ja: "日曜日は普段、友達と映画を見ます。ポップコーンを食べて笑います。"
            zh: "星期天，我通常和朋友一起看電影。我們吃爆米花和大笑。"

    - id: scenario-2-hobbies-talk
      title:
        en: "Talking About Hobbies"
        ja: "趣味について話す"
        zh: "談論嗜好"
      messages:
        - role: partner
          text:
            en: "Do you like sports?"
            ja: "スポーツは好きですか？"
            zh: "你喜歡運動嗎？"
        - role: user
          text:
            en: "Not really. I prefer reading books."
            ja: "あまり。本を読む方が好きです。"
            zh: "不太喜歡。我比較喜歡看書。"
        - role: partner
          text:
            en: "I love soccer. I play every week."
            ja: "私はサッカーが大好きです。毎週やります。"
            zh: "我喜歡足球。我每週都踢。"
        - role: user
          text:
            en: "That is good. I like to swim in the summer."
            ja: "いいですね。私は夏に泳ぐのが好きです。"
            zh: "很好。我喜歡在夏天游泳。"
        - role: partner
          text:
            en: "We should go to the pool together."
            ja: "一緒にプールに行きましょう。"
            zh: "我們應該一起去游泳池。"
        - role: user
          text:
            en: "Yes, let's do that."
            ja: "はい、そうしましょう。"
            zh: "好，我們這樣做吧。"
        - role: partner
          text:
            en: "What is your favorite movie?"
            ja: "好きな映画は何ですか？"
            zh: "你最喜歡的電影是什麼？"
        - role: user
          text:
            en: "My favorite movie is Star Wars."
            ja: "私の好きな映画はスターウォーズです。"
            zh: "我最喜歡的電影是星際大戰。"

    - id: scenario-3-questions-answers
      title:
        en: "Hobby Questions"
        ja: "趣味の質問"
        zh: "嗜好問答"
      messages:
        - role: partner
          text:
            en: "What is your hobby?"
            ja: "趣味は何ですか？"
            zh: "你的嗜好是什麼？"
        - role: user
          text:
            en: "I like painting."
            ja: "絵を描くのが好きです。"
            zh: "我喜歡畫畫。"
        - role: partner
          text:
            en: "Do you play sports?"
            ja: "スポーツをしますか？"
            zh: "你做運動嗎？"
        - role: user
          text:
            en: "Yes, I play tennis."
            ja: "はい、テニスをします。"
            zh: "是的，我打網球。"
        - role: partner
          text:
            en: "Do you want to watch a movie?"
            ja: "映画を見ませんか？"
            zh: "你想看電影嗎？"
        - role: user
          text:
            en: "Sure, I love movies."
            ja: "もちろん、映画が大好きです。"
            zh: "當然，我喜歡電影。"
        - role: partner
          text:
            en: "What do you do for fun?"
            ja: "楽しみに何をしますか？"
            zh: "你做什麼來娛樂？"
        - role: user
          text:
            en: "I play video games."
            ja: "ビデオゲームをします。"
            zh: "我玩電子遊戲。"
        - role: partner
          text:
            en: "What do you like to do?"
            ja: "何をするのが好きですか？"
            zh: "你喜歡做什麼？"
        - role: user
          text:
            en: "I like to dance and sing."
            ja: "踊ったり歌ったりするのが好きです。"
            zh: "我喜歡跳舞和唱歌。"

quiz:
  questionsPerRound: 5
  xpReward: 20
`,Xt=`# Chapter: Week 3 - Home & Living
meta:
  id: home-and-living
  title:
    en: "Home & Living"
    ja: "家と生活"
    zh: "家與居住"
  description:
    en: "Describing where you live."
    ja: "自分の住んでいる場所を説明しましょう。"
    zh: "學習描述你住的地方。"
  icon: "🏠"
  order: 3
  level: beginner
  topics: [home]

words:
  # Day 1: Core Nouns (Objects/Rooms)
  - id: kitchen
    word:
      en: Kitchen
      ja: キッチン
      zh: 廚房
    reading: "KICH-en"
    phonetic: "/ˈkɪtʃɪn/"
    description:
      en: "Room for cooking."
      ja: "料理をする部屋。"
      zh: "做飯的房間。"
    sentence:
      en: "I cook dinner in the kitchen."
      ja: "私はキッチンで夕食を作ります。"
      zh: "我在廚房做晚餐。"

  - id: bedroom
    word:
      en: Bedroom
      ja: 寝室
      zh: 臥室
    reading: "BED-room"
    phonetic: "/ˈbedruːm/"
    description:
      en: "Room for sleeping."
      ja: "寝るための部屋。"
      zh: "睡覺的房間。"
    sentence:
      en: "I sleep in the bedroom."
      ja: "私は寝室で寝ます。"
      zh: "我在臥室睡覺。"

  - id: bathroom
    word:
      en: Bathroom
      ja: バスルーム
      zh: 浴室
    reading: "BATH-room"
    phonetic: "/ˈbæθruːm/"
    description:
      en: "Room for shower/toilet."
      ja: "シャワーやトイレのある部屋。"
      zh: "淋浴和上廁所的房間。"
    sentence:
      en: "I need to clean the bathroom."
      ja: "バスルームを掃除する必要があります。"
      zh: "我需要打掃浴室。"

  - id: living-room
    word:
      en: Living Room
      ja: リビングルーム
      zh: 客廳
    reading: "LIV-ing room"
    phonetic: "/ˈlɪvɪŋ ruːm/"
    description:
      en: "Room for relaxing."
      ja: "くつろぐための部屋。"
      zh: "放鬆的房間。"
    sentence:
      en: "We watch TV in the living room."
      ja: "私たちはリビングルームでテレビを見ます。"
      zh: "我們在客廳看電視。"

  - id: sofa
    word:
      en: Sofa
      ja: ソファ
      zh: 沙發
    reading: "SOH-fuh"
    phonetic: "/ˈsoʊfə/"
    description:
      en: "Soft seat for multiple people."
      ja: "複数人が座れる柔らかい椅子。"
      zh: "可以坐多人的軟座椅。"
    sentence:
      en: "The sofa is very soft."
      ja: "ソファはとても柔らかいです。"
      zh: "沙發很軟。"

  - id: bed
    word:
      en: Bed
      ja: ベッド
      zh: 床
    reading: "BED"
    phonetic: "/bed/"
    description:
      en: "Furniture for sleeping."
      ja: "寝るための家具。"
      zh: "睡覺用的家具。"
    sentence:
      en: "I sleep in my comfortable bed."
      ja: "私は快適なベッドで寝ます。"
      zh: "我睡在舒適的床上。"

  - id: door
    word:
      en: Door
      ja: ドア
      zh: 門
    reading: "DOR"
    phonetic: "/dɔːr/"
    description:
      en: "Entrance."
      ja: "入り口。"
      zh: "入口。"
    sentence:
      en: "Please close the door."
      ja: "ドアを閉めてください。"
      zh: "請關門。"

  - id: window
    word:
      en: Window
      ja: 窓
      zh: 窗戶
    reading: "WIN-doh"
    phonetic: "/ˈwɪndoʊ/"
    description:
      en: "Glass to see outside."
      ja: "外を見るためのガラス。"
      zh: "可以看到外面的玻璃。"
    sentence:
      en: "The living room has a bright window."
      ja: "リビングルームには明るい窓があります。"
      zh: "客廳有一扇明亮的窗戶。"

  # Day 2: Core Verbs (Actions at Home)
  - id: live
    word:
      en: Live
      ja: 住む
      zh: 住
    reading: "LIV"
    phonetic: "/lɪv/"
    description:
      en: "Reside/stay long term."
      ja: "長期間住む。"
      zh: "長期居住。"
    sentence:
      en: "I live in an apartment."
      ja: "私はアパートに住んでいます。"
      zh: "我住在公寓裡。"

  - id: clean
    word:
      en: Clean
      ja: 掃除する
      zh: 打掃
    reading: "KLEEN"
    phonetic: "/kliːn/"
    description:
      en: "Make things tidy/wash."
      ja: "整理する、洗う。"
      zh: "整理乾淨、清洗。"
    sentence:
      en: "Every Saturday, I clean the whole house."
      ja: "毎週土曜日、家全体を掃除します。"
      zh: "每個星期六，我打掃整個房子。"

  - id: sleep
    word:
      en: Sleep
      ja: 寝る
      zh: 睡覺
    reading: "SLEEP"
    phonetic: "/sliːp/"
    description:
      en: "Rest at night."
      ja: "夜に休む。"
      zh: "晚上休息。"
    sentence:
      en: "I sleep in the bedroom."
      ja: "私は寝室で寝ます。"
      zh: "我在臥室睡覺。"

  - id: watch
    word:
      en: Watch
      ja: 見る
      zh: 看
    reading: "WOCH"
    phonetic: "/wɑːtʃ/"
    description:
      en: "Look at TV."
      ja: "テレビを見る。"
      zh: "看電視。"
    sentence:
      en: "We watch TV in the living room."
      ja: "私たちはリビングルームでテレビを見ます。"
      zh: "我們在客廳看電視。"

  - id: open
    word:
      en: Open
      ja: 開ける
      zh: 打開
    reading: "OH-pen"
    phonetic: "/ˈoʊpən/"
    description:
      en: "Unlock door/window."
      ja: "ドアや窓を開ける。"
      zh: "打開門或窗戶。"
    sentence:
      en: "Please open the window."
      ja: "窓を開けてください。"
      zh: "請打開窗戶。"

  - id: close
    word:
      en: Close
      ja: 閉める
      zh: 關閉
    reading: "KLOHZ"
    phonetic: "/kloʊz/"
    description:
      en: "Shut door/window."
      ja: "ドアや窓を閉める。"
      zh: "關上門或窗戶。"
    sentence:
      en: "Please close the door."
      ja: "ドアを閉めてください。"
      zh: "請關門。"

  - id: sit
    word:
      en: Sit
      ja: 座る
      zh: 坐
    reading: "SIT"
    phonetic: "/sɪt/"
    description:
      en: "Rest on a chair/sofa."
      ja: "椅子やソファに座る。"
      zh: "坐在椅子或沙發上。"
    sentence:
      en: "Please sit on the sofa."
      ja: "ソファに座ってください。"
      zh: "請坐在沙發上。"

chat:
  conversations:
    - id: scenario-1-my-house
      title:
        en: "My House"
        ja: "私の家"
        zh: "我的家"
      messages:
        - role: partner
          text:
            en: "Where do you live?"
            ja: "どこに住んでいますか？"
            zh: "你住在哪裡？"
        - role: user
          text:
            en: "I live in a small house."
            ja: "私は小さな家に住んでいます。"
            zh: "我住在一間小房子裡。"
        - role: partner
          text:
            en: "How many rooms does it have?"
            ja: "いくつ部屋がありますか？"
            zh: "有幾個房間？"
        - role: user
          text:
            en: "It has two bedrooms and one bathroom."
            ja: "寝室が2つとバスルームが1つあります。"
            zh: "有兩間臥室和一間浴室。"
        - role: partner
          text:
            en: "What is your favorite room?"
            ja: "一番好きな部屋はどこですか？"
            zh: "你最喜歡哪個房間？"
        - role: user
          text:
            en: "My favorite room is the living room."
            ja: "一番好きな部屋はリビングルームです。"
            zh: "我最喜歡客廳。"
        - role: partner
          text:
            en: "Why do you like it?"
            ja: "なぜ好きですか？"
            zh: "為什麼喜歡？"
        - role: user
          text:
            en: "It has a big sofa and a bright window."
            ja: "大きなソファと明るい窓があります。"
            zh: "有一張大沙發和一扇明亮的窗戶。"
        - role: partner
          text:
            en: "Do you clean your house often?"
            ja: "よく家を掃除しますか？"
            zh: "你常打掃房子嗎？"
        - role: user
          text:
            en: "Yes, every Saturday I clean the whole house."
            ja: "はい、毎週土曜日に家全体を掃除します。"
            zh: "是的，每個星期六我打掃整個房子。"

    - id: scenario-2-welcome-home
      title:
        en: "Welcome to My Home"
        ja: "我が家へようこそ"
        zh: "歡迎來我家"
      messages:
        - role: partner
          text:
            en: "Welcome! Please come in."
            ja: "ようこそ！どうぞお入りください。"
            zh: "歡迎！請進。"
        - role: user
          text:
            en: "Thank you for inviting me."
            ja: "招待してくれてありがとうございます。"
            zh: "謝謝你邀請我。"
        - role: partner
          text:
            en: "Your house is beautiful. The living room is so big!"
            ja: "あなたの家は素敵ですね。リビングルームがとても広い！"
            zh: "你的房子很漂亮。客廳好大！"
        - role: user
          text:
            en: "Thank you. Please sit on the sofa."
            ja: "ありがとうございます。ソファにどうぞ座ってください。"
            zh: "謝謝。請坐在沙發上。"
        - role: partner
          text:
            en: "Where is the bathroom?"
            ja: "バスルームはどこですか？"
            zh: "浴室在哪裡？"
        - role: user
          text:
            en: "It is next to the kitchen, on the left."
            ja: "キッチンの隣、左側にあります。"
            zh: "在廚房旁邊，左邊。"
        - role: partner
          text:
            en: "Is the window open? It feels nice."
            ja: "窓は開いていますか？気持ちいいですね。"
            zh: "窗戶開著嗎？感覺很舒服。"
        - role: user
          text:
            en: "Yes, I like fresh air. Should I close it?"
            ja: "はい、新鮮な空気が好きです。閉めましょうか？"
            zh: "是的，我喜歡新鮮空氣。需要關上嗎？"

    - id: scenario-3-questions-answers
      title:
        en: "Home Questions"
        ja: "家についての質問"
        zh: "關於家的問答"
      messages:
        - role: partner
          text:
            en: "Where do you live?"
            ja: "どこに住んでいますか？"
            zh: "你住在哪裡？"
        - role: user
          text:
            en: "I live in a house."
            ja: "私は家に住んでいます。"
            zh: "我住在房子裡。"
        - role: partner
          text:
            en: "Is the window open?"
            ja: "窓は開いていますか？"
            zh: "窗戶開著嗎？"
        - role: user
          text:
            en: "No, the window is closed."
            ja: "いいえ、窓は閉まっています。"
            zh: "不，窗戶是關著的。"
        - role: partner
          text:
            en: "Where are you now?"
            ja: "今どこにいますか？"
            zh: "你現在在哪裡？"
        - role: user
          text:
            en: "I am in the kitchen."
            ja: "キッチンにいます。"
            zh: "我在廚房。"
        - role: partner
          text:
            en: "Do you like your house?"
            ja: "あなたの家は好きですか？"
            zh: "你喜歡你的房子嗎？"
        - role: user
          text:
            en: "Yes, it is very comfortable."
            ja: "はい、とても快適です。"
            zh: "是的，非常舒適。"
        - role: partner
          text:
            en: "Please open the window."
            ja: "窓を開けてください。"
            zh: "請打開窗戶。"
        - role: user
          text:
            en: "Okay, I will open it now."
            ja: "わかりました、今開けます。"
            zh: "好的，我現在打開。"

quiz:
  questionsPerRound: 5
  xpReward: 20
`,Zt=`# Chapter: Week 1 - The Morning Routine
meta:
  id: morning-routine
  title:
    en: "The Morning Routine"
    ja: "朝のルーティン"
    zh: "早晨日常"
  description:
    en: "Things you do every day when you start the day."
    ja: "毎日朝にすることを学びましょう。"
    zh: "學習每天早上起床後做的事情。"
  icon: "☀️"
  order: 1
  level: beginner
  topics: [weather-daily]

words:
  # Day 1: Core Nouns (Things)
  - id: alarm
    word:
      en: Alarm
      ja: 目覚まし時計
      zh: 鬧鐘
    reading: "uh-LARM"
    phonetic: "/əˈlɑːrm/"
    description:
      en: "Clock that makes noise to wake you."
      ja: "あなたを起こすために音を鳴らす時計。"
      zh: "發出聲音叫醒你的時鐘。"
    sentence:
      en: "The alarm rings at 7 AM."
      ja: "目覚まし時計は朝7時に鳴ります。"
      zh: "鬧鐘在早上7點響。"

  - id: coffee
    word:
      en: Coffee
      ja: コーヒー
      zh: 咖啡
    reading: "KAW-fee"
    phonetic: "/ˈkɔːfi/"
    description:
      en: "Hot black drink."
      ja: "熱い黒い飲み物。"
      zh: "熱的黑色飲料。"
    sentence:
      en: "I drink a cup of coffee."
      ja: "私はコーヒーを一杯飲みます。"
      zh: "我喝一杯咖啡。"

  - id: breakfast
    word:
      en: Breakfast
      ja: 朝食
      zh: 早餐
    reading: "BREK-fuhst"
    phonetic: "/ˈbrekfəst/"
    description:
      en: "First meal of the day."
      ja: "一日の最初の食事。"
      zh: "一天的第一餐。"
    sentence:
      en: "I eat breakfast every morning."
      ja: "私は毎朝朝食を食べます。"
      zh: "我每天早上吃早餐。"

  - id: shower
    word:
      en: Shower
      ja: シャワー
      zh: 淋浴
    reading: "SHOW-er"
    phonetic: "/ˈʃaʊər/"
    description:
      en: "Washing body with water."
      ja: "水で体を洗うこと。"
      zh: "用水沖洗身體。"
    sentence:
      en: "I take a hot shower to feel fresh."
      ja: "私は爽快になるために熱いシャワーを浴びます。"
      zh: "我洗個熱水澡讓自己清爽。"

  - id: clothes
    word:
      en: Clothes
      ja: 服
      zh: 衣服
    reading: "KLOHZ"
    phonetic: "/kloʊðz/"
    description:
      en: "What you wear."
      ja: "着るもの。"
      zh: "你穿的東西。"
    sentence:
      en: "I put on my clothes."
      ja: "私は服を着ます。"
      zh: "我穿上衣服。"

  - id: bus
    word:
      en: Bus
      ja: バス
      zh: 公車
    reading: "BUHS"
    phonetic: "/bʌs/"
    description:
      en: "Public transport vehicle."
      ja: "公共交通機関の車両。"
      zh: "公共交通工具。"
    sentence:
      en: "I go to work by bus."
      ja: "私はバスで仕事に行きます。"
      zh: "我搭公車去上班。"

  - id: train
    word:
      en: Train
      ja: 電車
      zh: 火車
    reading: "TRAYN"
    phonetic: "/treɪn/"
    description:
      en: "Public transport on rails."
      ja: "線路を走る公共交通機関。"
      zh: "在軌道上行駛的交通工具。"
    sentence:
      en: "I take the train to my office."
      ja: "私は電車でオフィスに行きます。"
      zh: "我搭火車去辦公室。"

  - id: office
    word:
      en: Office
      ja: オフィス
      zh: 辦公室
    reading: "AW-fis"
    phonetic: "/ˈɔːfɪs/"
    description:
      en: "Place of work."
      ja: "仕事をする場所。"
      zh: "工作的地方。"
    sentence:
      en: "I arrive at the office at 9 AM."
      ja: "私は朝9時にオフィスに着きます。"
      zh: "我早上9點到達辦公室。"

  # Day 2: Core Verbs (Actions)
  - id: wake-up
    word:
      en: Wake up
      ja: 起きる
      zh: 醒來
    reading: "WAYK uhp"
    phonetic: "/weɪk ʌp/"
    description:
      en: "Stop sleeping."
      ja: "眠りから覚める。"
      zh: "停止睡眠。"
    sentence:
      en: "I wake up at 7 AM."
      ja: "私は朝7時に起きます。"
      zh: "我早上7點醒來。"

  - id: get-up
    word:
      en: Get up
      ja: 起き上がる
      zh: 起床
    reading: "GET uhp"
    phonetic: "/ɡet ʌp/"
    description:
      en: "Leave the bed."
      ja: "ベッドから出る。"
      zh: "離開床鋪。"
    sentence:
      en: "I get up at 7:30."
      ja: "私は7時半に起き上がります。"
      zh: "我7點半起床。"

  - id: brush
    word:
      en: Brush
      ja: 磨く
      zh: 刷
    reading: "BRUHSH"
    phonetic: "/brʌʃ/"
    description:
      en: "Clean teeth."
      ja: "歯を磨く。"
      zh: "刷牙。"
    sentence:
      en: "I brush my teeth in the bathroom."
      ja: "私は浴室で歯を磨きます。"
      zh: "我在浴室刷牙。"

  - id: drink
    word:
      en: Drink
      ja: 飲む
      zh: 喝
    reading: "DRINGK"
    phonetic: "/drɪŋk/"
    description:
      en: "Swallow liquid."
      ja: "液体を飲み込む。"
      zh: "吞嚥液體。"
    sentence:
      en: "I drink tea every morning."
      ja: "私は毎朝お茶を飲みます。"
      zh: "我每天早上喝茶。"

  - id: eat
    word:
      en: Eat
      ja: 食べる
      zh: 吃
    reading: "EET"
    phonetic: "/iːt/"
    description:
      en: "Consume food."
      ja: "食べ物を食べる。"
      zh: "吃食物。"
    sentence:
      en: "I eat toast and eggs."
      ja: "私はトーストと卵を食べます。"
      zh: "我吃吐司和蛋。"

  - id: go
    word:
      en: Go
      ja: 行く
      zh: 去
    reading: "GOH"
    phonetic: "/ɡoʊ/"
    description:
      en: "Move to a place."
      ja: "場所に移動する。"
      zh: "移動到某個地方。"
    sentence:
      en: "I go to work at 8 AM."
      ja: "私は朝8時に仕事に行きます。"
      zh: "我早上8點去上班。"

  - id: work
    word:
      en: Work
      ja: 働く
      zh: 工作
    reading: "WURK"
    phonetic: "/wɜːrk/"
    description:
      en: "Do your job."
      ja: "仕事をする。"
      zh: "做你的工作。"
    sentence:
      en: "I start to work at 9 AM."
      ja: "私は朝9時に仕事を始めます。"
      zh: "我早上9點開始工作。"

chat:
  conversations:
    - id: scenario-1-morning-story
      title:
        en: "My Morning Routine"
        ja: "私の朝のルーティン"
        zh: "我的早晨日常"
      messages:
        - role: partner
          text:
            en: "Good morning! What time do you wake up?"
            ja: "おはようございます！何時に起きますか？"
            zh: "早安！你幾點起床？"
        - role: user
          text:
            en: "I wake up at 7 AM. The alarm rings every day."
            ja: "朝7時に起きます。毎日目覚ましが鳴ります。"
            zh: "我早上7點起床。鬧鐘每天都會響。"
        - role: partner
          text:
            en: "What do you do first in the morning?"
            ja: "朝一番に何をしますか？"
            zh: "你早上第一件事做什麼？"
        - role: user
          text:
            en: "First, I take a hot shower to feel fresh."
            ja: "まず、爽快になるために熱いシャワーを浴びます。"
            zh: "首先，我洗個熱水澡讓自己清爽。"
        - role: partner
          text:
            en: "Do you eat breakfast?"
            ja: "朝食を食べますか？"
            zh: "你吃早餐嗎？"
        - role: user
          text:
            en: "Yes, I eat toast and eggs. I also drink coffee."
            ja: "はい、トーストと卵を食べます。コーヒーも飲みます。"
            zh: "是的，我吃吐司和蛋。我也喝咖啡。"
        - role: partner
          text:
            en: "How do you go to work?"
            ja: "どうやって仕事に行きますか？"
            zh: "你怎麼去上班？"
        - role: user
          text:
            en: "I go by train. I arrive at the office at 9 AM."
            ja: "電車で行きます。朝9時にオフィスに着きます。"
            zh: "我搭火車去。我早上9點到達辦公室。"

    - id: scenario-2-questions-answers
      title:
        en: "Morning Questions"
        ja: "朝の質問"
        zh: "早晨問答"
      messages:
        - role: partner
          text:
            en: "What time do you get up?"
            ja: "何時に起き上がりますか？"
            zh: "你幾點起床？"
        - role: user
          text:
            en: "I get up at 7:30."
            ja: "7時半に起き上がります。"
            zh: "我7點半起床。"
        - role: partner
          text:
            en: "Do you drink coffee?"
            ja: "コーヒーを飲みますか？"
            zh: "你喝咖啡嗎？"
        - role: user
          text:
            en: "No, I drink tea."
            ja: "いいえ、お茶を飲みます。"
            zh: "不，我喝茶。"
        - role: partner
          text:
            en: "Do you brush your teeth before breakfast?"
            ja: "朝食前に歯を磨きますか？"
            zh: "你在早餐前刷牙嗎？"
        - role: user
          text:
            en: "Yes, I brush my teeth in the bathroom."
            ja: "はい、浴室で歯を磨きます。"
            zh: "是的，我在浴室刷牙。"
        - role: partner
          text:
            en: "What clothes do you wear to work?"
            ja: "仕事に何の服を着ますか？"
            zh: "你穿什麼衣服去上班？"
        - role: user
          text:
            en: "I put on a shirt and pants."
            ja: "シャツとズボンを着ます。"
            zh: "我穿襯衫和褲子。"

    - id: scenario-3-tired-morning
      title:
        en: "Tired Morning"
        ja: "疲れた朝"
        zh: "疲憊的早晨"
      messages:
        - role: partner
          text:
            en: "Good morning! You look tired."
            ja: "おはよう！疲れているように見えるね。"
            zh: "早安！你看起來很累。"
        - role: user
          text:
            en: "Yes, I woke up very early today."
            ja: "はい、今日はとても早く起きました。"
            zh: "是的，我今天很早就醒了。"
        - role: partner
          text:
            en: "Did you have coffee?"
            ja: "コーヒーは飲みましたか？"
            zh: "你喝咖啡了嗎？"
        - role: user
          text:
            en: "Not yet. I need a cup right now."
            ja: "まだです。今すぐ一杯必要です。"
            zh: "還沒。我現在需要一杯。"
        - role: partner
          text:
            en: "Let's go to the cafe before we work."
            ja: "仕事の前にカフェに行こう。"
            zh: "我們上班前去咖啡廳吧。"
        - role: user
          text:
            en: "Good idea. I also want some breakfast."
            ja: "いいね。朝食も食べたいです。"
            zh: "好主意。我也想吃點早餐。"
        - role: partner
          text:
            en: "Every morning is the same for you?"
            ja: "毎朝同じですか？"
            zh: "你每天早上都一樣嗎？"
        - role: user
          text:
            en: "Yes, it is a busy morning every day."
            ja: "はい、毎日忙しい朝です。"
            zh: "是的，每天都是忙碌的早晨。"

quiz:
  questionsPerRound: 5
  xpReward: 20
`,Qt=`# Chapter: Week 6 - Time & Schedules
meta:
  id: time-and-schedules
  title:
    en: "Time & Schedules"
    ja: "時間とスケジュール"
    zh: "時間與行程"
  description:
    en: "Making plans and understanding the clock."
    ja: "予定を立てて、時計を理解しましょう。"
    zh: "學習安排計畫和看懂時鐘。"
  icon: "⏰"
  order: 6
  level: beginner
  topics: [time-plans]

words:
  # Day 1: Core Nouns (Time Units)
  - id: hour
    word:
      en: Hour
      ja: 時間
      zh: 小時
    reading: "OW-er"
    phonetic: "/ˈaʊər/"
    description:
      en: "60 minutes."
      ja: "60分。"
      zh: "60分鐘。"
    sentence:
      en: "We talk for two hours."
      ja: "私たちは2時間話します。"
      zh: "我們聊了兩個小時。"

  - id: minute
    word:
      en: Minute
      ja: 分
      zh: 分鐘
    reading: "MIN-it"
    phonetic: "/ˈmɪnɪt/"
    description:
      en: "Small time unit."
      ja: "小さな時間の単位。"
      zh: "小的時間單位。"
    sentence:
      en: "We start in 10 minutes."
      ja: "10分後に始めます。"
      zh: "我們10分鐘後開始。"

  - id: morning
    word:
      en: Morning
      ja: 朝
      zh: 早上
    reading: "MOR-ning"
    phonetic: "/ˈmɔːrnɪŋ/"
    description:
      en: "Start of day."
      ja: "一日の始まり。"
      zh: "一天的開始。"
    sentence:
      en: "On Monday morning, I start work at 9."
      ja: "月曜日の朝、9時に仕事を始めます。"
      zh: "星期一早上，我9點開始工作。"

  - id: afternoon
    word:
      en: Afternoon
      ja: 午後
      zh: 下午
    reading: "af-ter-NOON"
    phonetic: "/ˌæftərˈnuːn/"
    description:
      en: "Middle of day."
      ja: "一日の真ん中。"
      zh: "一天的中間。"
    sentence:
      en: "I have a meeting in the afternoon."
      ja: "午後に会議があります。"
      zh: "我下午有個會議。"

  - id: evening
    word:
      en: Evening
      ja: 夕方
      zh: 傍晚
    reading: "EEV-ning"
    phonetic: "/ˈiːvnɪŋ/"
    description:
      en: "End of day."
      ja: "一日の終わり。"
      zh: "一天的結束。"
    sentence:
      en: "I finish work in the evening."
      ja: "夕方に仕事を終えます。"
      zh: "我傍晚下班。"

  - id: week
    word:
      en: Week
      ja: 週
      zh: 週
    reading: "WEEK"
    phonetic: "/wiːk/"
    description:
      en: "Monday to Sunday."
      ja: "月曜日から日曜日まで。"
      zh: "星期一到星期日。"
    sentence:
      en: "I have a busy week."
      ja: "忙しい週です。"
      zh: "我這週很忙。"

  - id: weekend
    word:
      en: Weekend
      ja: 週末
      zh: 週末
    reading: "WEEK-end"
    phonetic: "/ˈwiːkend/"
    description:
      en: "Saturday and Sunday."
      ja: "土曜日と日曜日。"
      zh: "星期六和星期日。"
    sentence:
      en: "On the weekend, I sleep late."
      ja: "週末は遅くまで寝ます。"
      zh: "週末我睡得很晚。"

  # Day 2: Core Verbs (Time Actions)
  - id: start
    word:
      en: Start
      ja: 始める
      zh: 開始
    reading: "START"
    phonetic: "/stɑːrt/"
    description:
      en: "Begin."
      ja: "始まる。"
      zh: "開始。"
    sentence:
      en: "The movie starts at 8 PM."
      ja: "映画は夜8時に始まります。"
      zh: "電影晚上8點開始。"

  - id: finish
    word:
      en: Finish
      ja: 終わる
      zh: 結束
    reading: "FIN-ish"
    phonetic: "/ˈfɪnɪʃ/"
    description:
      en: "Stop."
      ja: "終わる。"
      zh: "停止。"
    sentence:
      en: "I finish at 6 PM."
      ja: "夕方6時に終わります。"
      zh: "我下午6點結束。"

  - id: meet
    word:
      en: Meet
      ja: 会う
      zh: 見面
    reading: "MEET"
    phonetic: "/miːt/"
    description:
      en: "See a person."
      ja: "人に会う。"
      zh: "見某個人。"
    sentence:
      en: "Let's meet at the cafe."
      ja: "カフェで会いましょう。"
      zh: "我們在咖啡廳見面吧。"

  - id: wait
    word:
      en: Wait
      ja: 待つ
      zh: 等待
    reading: "WAYT"
    phonetic: "/weɪt/"
    description:
      en: "Stay until something happens."
      ja: "何かが起きるまでいる。"
      zh: "停留直到某事發生。"
    sentence:
      en: "I have to wait for the bus."
      ja: "バスを待たなければなりません。"
      zh: "我必須等公車。"

  - id: arrive
    word:
      en: Arrive
      ja: 到着する
      zh: 到達
    reading: "uh-RYV"
    phonetic: "/əˈraɪv/"
    description:
      en: "Come to a place."
      ja: "場所に来る。"
      zh: "來到某個地方。"
    sentence:
      en: "She arrives at 10:30."
      ja: "彼女は10時30分に到着します。"
      zh: "她10點30分到達。"

  - id: leave
    word:
      en: Leave
      ja: 出発する
      zh: 離開
    reading: "LEEV"
    phonetic: "/liːv/"
    description:
      en: "Go away."
      ja: "去る。"
      zh: "離開。"
    sentence:
      en: "We are going away for the weekend."
      ja: "週末に出かけます。"
      zh: "我們週末要出門。"

  - id: late
    word:
      en: Late
      ja: 遅い
      zh: 遲到
    reading: "LAYT"
    phonetic: "/leɪt/"
    description:
      en: "After the correct time."
      ja: "正しい時間の後。"
      zh: "在正確時間之後。"
    sentence:
      en: "Don't be late."
      ja: "遅れないでください。"
      zh: "不要遲到。"

chat:
  conversations:
    - id: scenario-1-busy-week
      title:
        en: "My Busy Week"
        ja: "忙しい週"
        zh: "我忙碌的一週"
      messages:
        - role: partner
          text:
            en: "How is your week going?"
            ja: "今週はどうですか？"
            zh: "這週過得怎麼樣？"
        - role: user
          text:
            en: "I have a busy week."
            ja: "忙しい週です。"
            zh: "我這週很忙。"
        - role: partner
          text:
            en: "What time do you start work on Monday?"
            ja: "月曜日は何時に仕事を始めますか？"
            zh: "星期一你幾點開始工作？"
        - role: user
          text:
            en: "On Monday morning, I start work at 9."
            ja: "月曜日の朝、9時に仕事を始めます。"
            zh: "星期一早上，我9點開始工作。"
        - role: partner
          text:
            en: "Do you have any meetings?"
            ja: "会議はありますか？"
            zh: "你有會議嗎？"
        - role: user
          text:
            en: "Yes, I have a meeting in the afternoon. I finish at 6 PM."
            ja: "はい、午後に会議があります。夕方6時に終わります。"
            zh: "是的，我下午有個會議。我下午6點結束。"
        - role: partner
          text:
            en: "What about Friday?"
            ja: "金曜日はどうですか？"
            zh: "星期五呢？"
        - role: user
          text:
            en: "On Friday evening, I meet my friends for dinner. We talk for two hours."
            ja: "金曜日の夕方、友達と夕食を食べます。2時間話します。"
            zh: "星期五晚上，我和朋友吃晚餐。我們聊了兩個小時。"
        - role: partner
          text:
            en: "And on the weekend?"
            ja: "週末はどうですか？"
            zh: "週末呢？"
        - role: user
          text:
            en: "On the weekend, I sleep late."
            ja: "週末は遅くまで寝ます。"
            zh: "週末我睡得很晚。"

    - id: scenario-2-making-plans
      title:
        en: "Making Lunch Plans"
        ja: "ランチの予定を立てる"
        zh: "安排午餐計畫"
      messages:
        - role: partner
          text:
            en: "Do you want to have lunch?"
            ja: "ランチを食べませんか？"
            zh: "你想吃午餐嗎？"
        - role: user
          text:
            en: "Sure. What time?"
            ja: "いいですね。何時ですか？"
            zh: "好啊。幾點？"
        - role: partner
          text:
            en: "Is 12:30 okay?"
            ja: "12時30分でいいですか？"
            zh: "12點30分可以嗎？"
        - role: user
          text:
            en: "No, I am busy then. Can we meet at 1:00?"
            ja: "いいえ、その時間は忙しいです。1時に会えますか？"
            zh: "不行，我那時候在忙。我們可以1點見面嗎？"
        - role: partner
          text:
            en: "That is fine. Where should we meet?"
            ja: "いいですよ。どこで会いましょうか？"
            zh: "可以。我們在哪裡見面？"
        - role: user
          text:
            en: "Let's meet at the cafe."
            ja: "カフェで会いましょう。"
            zh: "我們在咖啡廳見面吧。"
        - role: partner
          text:
            en: "Great! Don't be late!"
            ja: "いいですね！遅れないでね！"
            zh: "太好了！不要遲到！"
        - role: user
          text:
            en: "I will be there on time."
            ja: "時間通りに着きます。"
            zh: "我會準時到。"

    - id: scenario-3-questions-answers
      title:
        en: "Time Questions"
        ja: "時間の質問"
        zh: "時間問答"
      messages:
        - role: partner
          text:
            en: "What time is it?"
            ja: "今何時ですか？"
            zh: "現在幾點？"
        - role: user
          text:
            en: "It is three o'clock."
            ja: "3時です。"
            zh: "3點。"
        - role: partner
          text:
            en: "When do we start?"
            ja: "いつ始めますか？"
            zh: "我們什麼時候開始？"
        - role: user
          text:
            en: "We start in 10 minutes."
            ja: "10分後に始めます。"
            zh: "我們10分鐘後開始。"
        - role: partner
          text:
            en: "Are you busy today?"
            ja: "今日は忙しいですか？"
            zh: "你今天忙嗎？"
        - role: user
          text:
            en: "Yes, I have no time."
            ja: "はい、時間がありません。"
            zh: "是的，我沒有時間。"
        - role: partner
          text:
            en: "Can we meet on Monday?"
            ja: "月曜日に会えますか？"
            zh: "我們星期一可以見面嗎？"
        - role: user
          text:
            en: "Yes, Monday is fine. See you next week."
            ja: "はい、月曜日でいいです。来週会いましょう。"
            zh: "好，星期一可以。下週見。"
        - role: partner
          text:
            en: "See you tomorrow!"
            ja: "また明日！"
            zh: "明天見！"
        - role: user
          text:
            en: "See you tonight!"
            ja: "今夜会いましょう！"
            zh: "今晚見！"

quiz:
  questionsPerRound: 5
  xpReward: 20
`,$t=`# Chapter: Week 9 - Weather & Seasons
meta:
  id: weather-and-seasons
  title:
    en: "Weather & Seasons"
    ja: "天気と季節"
    zh: "天氣與季節"
  description:
    en: "Describing the outside world and temperature."
    ja: "外の世界と気温を説明しましょう。"
    zh: "學習描述戶外環境和溫度。"
  icon: "🌤️"
  order: 9
  level: beginner
  topics: [weather-daily]

words:
  # Day 1: Core Nouns (Nature)
  - id: sun
    word:
      en: Sun
      ja: 太陽
      zh: 太陽
    reading: "SUHN"
    phonetic: "/sʌn/"
    description:
      en: "Bright star in sky."
      ja: "空にある明るい星。"
      zh: "天空中明亮的星星。"
    sentence:
      en: "The sun is very bright today."
      ja: "今日は太陽がとても明るいです。"
      zh: "今天太陽很亮。"

  - id: rain
    word:
      en: Rain
      ja: 雨
      zh: 雨
    reading: "RAYN"
    phonetic: "/reɪn/"
    description:
      en: "Water falling from sky."
      ja: "空から落ちてくる水。"
      zh: "從天空落下的水。"
    sentence:
      en: "Take your umbrella, it is raining."
      ja: "傘を持って、雨が降っています。"
      zh: "帶上雨傘，正在下雨。"

  - id: snow
    word:
      en: Snow
      ja: 雪
      zh: 雪
    reading: "SNOH"
    phonetic: "/snoʊ/"
    description:
      en: "White ice falling from sky."
      ja: "空から落ちてくる白い氷。"
      zh: "從天空落下的白色冰晶。"
    sentence:
      en: "Look at the white snow on the ground."
      ja: "地面の白い雪を見てください。"
      zh: "看地上的白雪。"

  - id: wind
    word:
      en: Wind
      ja: 風
      zh: 風
    reading: "WIND"
    phonetic: "/wɪnd/"
    description:
      en: "Moving air."
      ja: "動いている空気。"
      zh: "移動的空氣。"
    sentence:
      en: "It is cold and windy outside."
      ja: "外は寒くて風が強いです。"
      zh: "外面又冷又有風。"

  - id: cloud
    word:
      en: Cloud
      ja: 雲
      zh: 雲
    reading: "KLOWD"
    phonetic: "/klaʊd/"
    description:
      en: "White fluff in sky."
      ja: "空にある白いふわふわ。"
      zh: "天空中白色的棉絮。"
    sentence:
      en: "The clouds cover the sky."
      ja: "雲が空を覆っています。"
      zh: "雲遮住了天空。"

  - id: umbrella
    word:
      en: Umbrella
      ja: 傘
      zh: 雨傘
    reading: "uhm-BREL-uh"
    phonetic: "/ʌmˈbrelə/"
    description:
      en: "Tool to stay dry."
      ja: "濡れないための道具。"
      zh: "保持乾燥的工具。"
    sentence:
      en: "I used my umbrella, but my shoes got wet."
      ja: "傘を使いましたが、靴が濡れました。"
      zh: "我用了雨傘，但鞋子還是濕了。"

  - id: temperature
    word:
      en: Temperature
      ja: 温度
      zh: 溫度
    reading: "TEM-per-uh-chur"
    phonetic: "/ˈtemprətʃər/"
    description:
      en: "Hot or Cold degree."
      ja: "暑さや寒さの度合い。"
      zh: "熱或冷的程度。"
    sentence:
      en: "The temperature is high, it is hot."
      ja: "気温が高くて、暑いです。"
      zh: "溫度很高，很熱。"

  # Day 2: Adjectives & Verbs (Conditions)
  - id: hot
    word:
      en: Hot
      ja: 暑い
      zh: 熱
    reading: "HOT"
    phonetic: "/hɑːt/"
    description:
      en: "High temperature, like fire."
      ja: "火のように高い温度。"
      zh: "像火一樣的高溫。"
    sentence:
      en: "It is so hot today!"
      ja: "今日はとても暑いです！"
      zh: "今天好熱！"

  - id: cold
    word:
      en: Cold
      ja: 寒い
      zh: 冷
    reading: "KOHLD"
    phonetic: "/koʊld/"
    description:
      en: "Low temperature, like ice."
      ja: "氷のように低い温度。"
      zh: "像冰一樣的低溫。"
    sentence:
      en: "Yes, you need a coat. It is cold outside."
      ja: "はい、コートが必要です。外は寒いです。"
      zh: "是的，你需要外套。外面很冷。"

  - id: sunny
    word:
      en: Sunny
      ja: 晴れ
      zh: 晴天
    reading: "SUHN-ee"
    phonetic: "/ˈsʌni/"
    description:
      en: "Sun is shining."
      ja: "太陽が輝いている。"
      zh: "太陽正在照耀。"
    sentence:
      en: "I like dry and sunny days."
      ja: "乾燥した晴れた日が好きです。"
      zh: "我喜歡乾燥晴朗的日子。"

  - id: wet
    word:
      en: Wet
      ja: 濡れた
      zh: 濕
    reading: "WET"
    phonetic: "/wet/"
    description:
      en: "Covered in water."
      ja: "水で覆われている。"
      zh: "被水覆蓋。"
    sentence:
      en: "My shoes got wet."
      ja: "靴が濡れました。"
      zh: "我的鞋子濕了。"

  - id: dry
    word:
      en: Dry
      ja: 乾いた
      zh: 乾
    reading: "DRY"
    phonetic: "/draɪ/"
    description:
      en: "No water."
      ja: "水がない。"
      zh: "沒有水。"
    sentence:
      en: "I like dry and sunny days."
      ja: "乾燥した晴れた日が好きです。"
      zh: "我喜歡乾燥晴朗的日子。"

  - id: shine
    word:
      en: Shine
      ja: 輝く
      zh: 照耀
    reading: "SHYN"
    phonetic: "/ʃaɪn/"
    description:
      en: "Give light."
      ja: "光を放つ。"
      zh: "發出光芒。"
    sentence:
      en: "The sun is shining."
      ja: "太陽が輝いています。"
      zh: "太陽正在照耀。"

  - id: blow
    word:
      en: Blow
      ja: 吹く
      zh: 吹
    reading: "BLOH"
    phonetic: "/bloʊ/"
    description:
      en: "Air moving hard."
      ja: "空気が強く動く。"
      zh: "空氣用力移動。"
    sentence:
      en: "The wind is blowing hard."
      ja: "風が強く吹いています。"
      zh: "風吹得很大。"

chat:
  conversations:
    - id: scenario-1-weather-story
      title:
        en: "Yesterday and Today"
        ja: "昨日と今日"
        zh: "昨天和今天"
      messages:
        - role: partner
          text:
            en: "How was the weather yesterday?"
            ja: "昨日の天気はどうでしたか？"
            zh: "昨天天氣怎麼樣？"
        - role: user
          text:
            en: "Yesterday the weather was bad. It was very windy and cold."
            ja: "昨日は天気が悪かったです。とても風が強くて寒かったです。"
            zh: "昨天天氣很差。又風又冷。"
        - role: partner
          text:
            en: "Did it rain?"
            ja: "雨は降りましたか？"
            zh: "有下雨嗎？"
        - role: user
          text:
            en: "Yes, dark clouds filled the sky. Then, the rain started."
            ja: "はい、暗い雲が空を覆いました。そして、雨が降り始めました。"
            zh: "是的，烏雲佈滿天空。然後開始下雨。"
        - role: partner
          text:
            en: "Did you get wet?"
            ja: "濡れましたか？"
            zh: "你有淋濕嗎？"
        - role: user
          text:
            en: "I used my umbrella, but my shoes got wet."
            ja: "傘を使いましたが、靴が濡れました。"
            zh: "我用了雨傘，但鞋子還是濕了。"
        - role: partner
          text:
            en: "How is the weather today?"
            ja: "今日の天気はどうですか？"
            zh: "今天天氣怎麼樣？"
        - role: user
          text:
            en: "Today is different. The sun is out and it is warm. It is a beautiful sunny day."
            ja: "今日は違います。太陽が出ていて暖かいです。美しい晴れた日です。"
            zh: "今天不一樣。太陽出來了，很暖和。是美麗的晴天。"

    - id: scenario-2-hot-day
      title:
        en: "A Hot Day"
        ja: "暑い日"
        zh: "炎熱的一天"
      messages:
        - role: partner
          text:
            en: "It is so hot today!"
            ja: "今日はとても暑いですね！"
            zh: "今天好熱！"
        - role: user
          text:
            en: "Yes, the temperature is 35 degrees."
            ja: "はい、気温は35度です。"
            zh: "是啊，溫度35度。"
        - role: partner
          text:
            en: "I want to go swimming."
            ja: "泳ぎに行きたいです。"
            zh: "我想去游泳。"
        - role: user
          text:
            en: "Good idea. The sun is shining."
            ja: "いいですね。太陽が輝いています。"
            zh: "好主意。太陽正在照耀。"
        - role: partner
          text:
            en: "Wait, look at that cloud."
            ja: "待って、あの雲を見て。"
            zh: "等等，看那朵雲。"
        - role: user
          text:
            en: "Oh no. I think it will rain soon."
            ja: "ああ。すぐ雨が降りそうです。"
            zh: "糟糕。我想快要下雨了。"
        - role: partner
          text:
            en: "Should we bring an umbrella?"
            ja: "傘を持って行きましょうか？"
            zh: "我們要帶雨傘嗎？"
        - role: user
          text:
            en: "Yes, just in case."
            ja: "はい、念のため。"
            zh: "是的，以防萬一。"

    - id: scenario-3-questions-answers
      title:
        en: "Weather Questions"
        ja: "天気の質問"
        zh: "天氣問答"
      messages:
        - role: partner
          text:
            en: "How is the weather?"
            ja: "天気はどうですか？"
            zh: "天氣怎麼樣？"
        - role: user
          text:
            en: "It is raining hard."
            ja: "激しく雨が降っています。"
            zh: "雨下得很大。"
        - role: partner
          text:
            en: "Is it cold outside?"
            ja: "外は寒いですか？"
            zh: "外面冷嗎？"
        - role: user
          text:
            en: "Yes, you need a coat."
            ja: "はい、コートが必要です。"
            zh: "是的，你需要外套。"
        - role: partner
          text:
            en: "Do you like snow?"
            ja: "雪は好きですか？"
            zh: "你喜歡雪嗎？"
        - role: user
          text:
            en: "Yes, it is beautiful."
            ja: "はい、きれいです。"
            zh: "是的，很美。"
        - role: partner
          text:
            en: "Is it sunny?"
            ja: "晴れていますか？"
            zh: "是晴天嗎？"
        - role: user
          text:
            en: "No, it is cloudy."
            ja: "いいえ、曇っています。"
            zh: "不，是陰天。"
        - role: partner
          text:
            en: "How do you feel?"
            ja: "どう感じますか？"
            zh: "你感覺怎麼樣？"
        - role: user
          text:
            en: "I feel warm. It is a nice day."
            ja: "暖かいです。いい日ですね。"
            zh: "我覺得很暖和。天氣很好。"

quiz:
  questionsPerRound: 5
  xpReward: 20
`,no=`# Chapter: Week 3 - Future & Plans
meta:
  id: future-and-plans
  title:
    en: "Future & Plans"
    ja: "未来と計画"
    zh: "未來與計劃"
  description:
    en: "Talk about your goals, schedule, and predictions using Will, Going to, and Present Continuous correctly."
    ja: "Will、Going to、現在進行形を正しく使って、目標、予定、予測について話しましょう。"
    zh: "學習正確使用 Will、Going to 和現在進行式來談論目標、行程和預測。"
  icon: "🔮"
  order: 3
  level: intermediate
  topics: [time-plans]

words:
  # Core Vocabulary (Day 1 - Technology Predictions)
  - id: likely
    word:
      en: Likely
      ja: おそらく
      zh: 可能
    reading: "LYK-lee"
    phonetic: "/ˈlaɪkli/"
    description:
      en: "Probable, expected to happen."
      ja: "起こる可能性が高い。"
      zh: "有可能發生的。"
    sentence:
      en: "Electric cars are likely to become more affordable in the next decade."
      ja: "電気自動車は今後10年でより手頃になる可能性が高いです。"
      zh: "電動車在未來十年內可能會變得更實惠。"

  - id: projected-to
    word:
      en: Projected to
      ja: 〜と予測されている
      zh: 預計會
    reading: "proh-JEK-tid too"
    phonetic: "/prəˈdʒektɪd tuː/"
    description:
      en: "Officially estimated or forecasted."
      ja: "公式に推定または予測されている。"
      zh: "正式估計或預測的。"
    sentence:
      en: "The global population is projected to reach 10 billion by 2050."
      ja: "世界人口は2050年までに100億人に達すると予測されています。"
      zh: "全球人口預計到2050年將達到100億。"

  - id: trend
    word:
      en: Trend
      ja: 傾向・トレンド
      zh: 趨勢
    reading: "trend"
    phonetic: "/trend/"
    description:
      en: "A general direction of change or development."
      ja: "変化や発展の一般的な方向性。"
      zh: "變化或發展的大致方向。"
    sentence:
      en: "Remote work is a trend that will continue to grow."
      ja: "リモートワークは成長し続けるトレンドです。"
      zh: "遠端工作是一個將持續增長的趨勢。"

  - id: prediction
    word:
      en: Prediction
      ja: 予測
      zh: 預測
    reading: "pri-DIK-shuhn"
    phonetic: "/prɪˈdɪkʃən/"
    description:
      en: "A statement about what will happen in the future."
      ja: "将来起こることについての声明。"
      zh: "關於未來會發生什麼的陳述。"
    sentence:
      en: "My prediction is that AI will change education completely."
      ja: "私の予測は、AIが教育を完全に変えるということです。"
      zh: "我的預測是人工智慧將徹底改變教育。"

  # Grammar Patterns (Day 2 - Will vs. Going to vs. Present Continuous)
  - id: will-instant
    word:
      en: Will (instant decision)
      ja: 〜します（即座の決定）
      zh: 會（即時決定）
    reading: "wil"
    phonetic: "/wɪl/"
    description:
      en: "Used for decisions made at the moment of speaking."
      ja: "話す瞬間に決めたことに使う。"
      zh: "用於說話當下做出的決定。"
    sentence:
      en: "Someone's at the door. I'll open it."
      ja: "誰か玄関にいます。開けます。"
      zh: "有人在門口。我去開門。"

  - id: going-to-plan
    word:
      en: Going to (plan)
      ja: 〜する予定です
      zh: 打算要
    reading: "GOH-ing too"
    phonetic: "/ˈɡoʊɪŋ tuː/"
    description:
      en: "Used for plans decided before the moment of speaking."
      ja: "話す前にすでに決めた計画に使う。"
      zh: "用於說話之前已經決定好的計劃。"
    sentence:
      en: "I'm going to fly to Japan next month. I already bought the ticket."
      ja: "来月日本に行く予定です。もうチケットを買いました。"
      zh: "我下個月打算飛去日本。我已經買好機票了。"

  - id: present-continuous-fixed
    word:
      en: Present Continuous (fixed)
      ja: 〜する予定です（確定）
      zh: 正在安排（確定的）
    reading: "PREZ-uhnt kuhn-TIN-yoo-uhs"
    phonetic: "/ˈprezənt kənˈtɪnjuəs/"
    description:
      en: "Used for fixed arrangements with specific time/place."
      ja: "具体的な時間や場所が決まった予定に使う。"
      zh: "用於有具體時間/地點的確定安排。"
    sentence:
      en: "I'm meeting him at 5 PM tomorrow at the coffee shop."
      ja: "明日午後5時にコーヒーショップで彼と会います。"
      zh: "我明天下午五點要在咖啡店跟他見面。"

  # Writing Phrases (Day 4 - The 5-Year Plan)
  - id: hope-to
    word:
      en: I hope to...
      ja: 〜したいと思っています
      zh: 我希望能...
    reading: "ay hohp too"
    phonetic: "/aɪ hoʊp tuː/"
    description:
      en: "Express a wish for the future (not certain)."
      ja: "将来の願望を表す（確実ではない）。"
      zh: "表達對未來的願望（不確定）。"
    sentence:
      en: "I hope to travel more and see different cultures."
      ja: "もっと旅行して、様々な文化を見たいと思っています。"
      zh: "我希望能多旅行，看看不同的文化。"

  - id: plan-on
    word:
      en: I plan on...
      ja: 〜するつもりです
      zh: 我計劃要...
    reading: "ay plan on"
    phonetic: "/aɪ plæn ɒn/"
    description:
      en: "Express intention to do something."
      ja: "何かをする意図を表す。"
      zh: "表達做某事的意圖。"
    sentence:
      en: "I plan on learning a new language this year."
      ja: "今年は新しい言語を学ぶつもりです。"
      zh: "我計劃今年學習一門新語言。"

  - id: my-goal-is
    word:
      en: My goal is to...
      ja: 私の目標は〜です
      zh: 我的目標是...
    reading: "my gohl iz too"
    phonetic: "/maɪ ɡoʊl ɪz tuː/"
    description:
      en: "State a specific objective."
      ja: "具体的な目標を述べる。"
      zh: "陳述一個具體的目標。"
    sentence:
      en: "My goal is to get promoted within two years."
      ja: "私の目標は2年以内に昇進することです。"
      zh: "我的目標是在兩年內升職。"

  # Phrasal Verbs (Day 5 - Planning)
  - id: look-forward-to
    word:
      en: Look forward to
      ja: 〜を楽しみにする
      zh: 期待
    reading: "look FOR-werd too"
    phonetic: "/lʊk ˈfɔːrwərd tuː/"
    description:
      en: "Feel excited about something in the future."
      ja: "将来のことにワクワクする。"
      zh: "對未來的事情感到興奮。"
    sentence:
      en: "I'm looking forward to the weekend. I need a break!"
      ja: "週末を楽しみにしています。休憩が必要です！"
      zh: "我很期待週末。我需要休息！"

  - id: put-off
    word:
      en: Put off
      ja: 延期する・先延ばしにする
      zh: 延後、拖延
    reading: "put awf"
    phonetic: "/pʊt ɒf/"
    description:
      en: "Delay or postpone something."
      ja: "何かを遅らせる、先延ばしにする。"
      zh: "推遲或延後某事。"
    sentence:
      en: "I've been putting off going to the gym. I really need to start."
      ja: "ジムに行くのを先延ばしにしています。本当に始めないと。"
      zh: "我一直在拖延去健身房這件事。我真的需要開始了。"

  - id: get-around-to
    word:
      en: Get around to
      ja: ようやく〜する
      zh: 終於去做
    reading: "get uh-ROWND too"
    phonetic: "/ɡet əˈraʊnd tuː/"
    description:
      en: "Finally do something after delay."
      ja: "延期した後でようやく何かをする。"
      zh: "拖延之後終於去做某事。"
    sentence:
      en: "I never get around to cleaning my room. It's always messy."
      ja: "部屋の掃除をする暇がありません。いつも散らかっています。"
      zh: "我總是沒時間打掃房間。它總是很亂。"

chat:
  conversations:
    - id: scenario-1-five-year-plan
      title:
        en: "The 5-Year Plan"
        ja: "5年計画"
        zh: "五年計劃"
      messages:
        - role: partner
          text:
            en: "So, do you have any big plans for the future?"
            ja: "それで、将来の大きな計画はありますか？"
            zh: "那麼，你對未來有什麼大計劃嗎？"
        - role: user
          text:
            en: "Yes, actually. My goal is to get promoted within two years."
            ja: "はい、実は。私の目標は2年以内に昇進することです。"
            zh: "有的，其實。我的目標是在兩年內升職。"
        - role: partner
          text:
            en: "That's ambitious! What else do you hope to achieve?"
            ja: "野心的ですね！他に達成したいことは何ですか？"
            zh: "很有抱負！你還希望達成什麼？"
        - role: user
          text:
            en: "I hope to travel more. I plan on visiting at least three new countries."
            ja: "もっと旅行したいと思っています。少なくとも3つの新しい国を訪れるつもりです。"
            zh: "我希望能多旅行。我計劃至少去三個新的國家。"
        - role: partner
          text:
            en: "Nice! Any specific destinations you're looking forward to?"
            ja: "いいですね！楽しみにしている具体的な目的地はありますか？"
            zh: "不錯！有什麼特別期待的目的地嗎？"
        - role: user
          text:
            en: "I'm looking forward to visiting Japan. I'm going to start saving money this month."
            ja: "日本を訪れるのを楽しみにしています。今月から貯金を始める予定です。"
            zh: "我很期待去日本。我這個月打算開始存錢。"
        - role: partner
          text:
            en: "Have you been putting off any plans recently?"
            ja: "最近先延ばしにしている計画はありますか？"
            zh: "你最近有拖延什麼計劃嗎？"
        - role: user
          text:
            en: "Honestly, yes. I've been putting off learning a new language. But I plan on starting next month."
            ja: "正直に言うと、はい。新しい言語を学ぶのを先延ばしにしています。でも来月から始めるつもりです。"
            zh: "老實說，有的。我一直在拖延學習新語言。但我計劃下個月開始。"

    - id: scenario-2-making-weekend-plans
      title:
        en: "Making Weekend Plans"
        ja: "週末の予定を立てる"
        zh: "規劃週末"
      messages:
        - role: partner
          text:
            en: "Hey, what are you doing this weekend?"
            ja: "ねえ、今週末は何をするの？"
            zh: "嘿，你這週末要做什麼？"
        - role: user
          text:
            en: "I'm meeting my sister at 2 PM on Saturday. We're having lunch together."
            ja: "土曜日の午後2時に姉と会います。一緒にランチをします。"
            zh: "我星期六下午兩點要跟我姐見面。我們要一起吃午餐。"
        - role: partner
          text:
            en: "Nice! What about Sunday? Do you have any plans?"
            ja: "いいね！日曜日は？何か予定ある？"
            zh: "不錯！星期天呢？你有什麼計劃嗎？"
        - role: user
          text:
            en: "I'm going to clean my apartment. I've been putting it off for weeks."
            ja: "アパートを掃除する予定です。何週間も先延ばしにしていました。"
            zh: "我打算打掃公寓。我已經拖延好幾週了。"
        - role: partner
          text:
            en: "Ha! I know that feeling. Want to grab coffee after you finish?"
            ja: "わかる！終わったらコーヒー飲まない？"
            zh: "哈！我懂那種感覺。你忙完後要不要去喝杯咖啡？"
        - role: user
          text:
            en: "Sure, I'll text you when I'm done. Oh wait, I just remembered - the weather forecast said it will be rainy on Sunday."
            ja: "いいよ、終わったらメッセージするね。あ、待って、思い出した - 天気予報で日曜日は雨だって。"
            zh: "好啊，我忙完傳訊息給你。哦等等，我剛想起來 - 天氣預報說星期天會下雨。"
        - role: partner
          text:
            en: "Perfect weather for staying home then! What time works for you?"
            ja: "じゃあ家にいるのにぴったりの天気だね！何時がいい？"
            zh: "那正好是待在家的好天氣！你幾點方便？"
        - role: user
          text:
            en: "I'll be free around 4 PM. I'll come to the cafe near your place."
            ja: "4時頃には空くと思う。あなたの家の近くのカフェに行くよ。"
            zh: "我大概下午四點會有空。我會去你家附近的咖啡廳。"

    - id: scenario-3-predictions-and-schedules
      title:
        en: "Predictions and Schedules"
        ja: "予測とスケジュール"
        zh: "預測和行程"
      messages:
        - role: partner
          text:
            en: "What do you think the future of work will look like?"
            ja: "仕事の未来はどうなると思いますか？"
            zh: "你認為工作的未來會是什麼樣子？"
        - role: user
          text:
            en: "Remote work is likely to become even more common. It's a growing trend."
            ja: "リモートワークはさらに一般的になる可能性が高いです。成長しているトレンドです。"
            zh: "遠端工作可能會變得更加普遍。這是一個增長中的趨勢。"
        - role: partner
          text:
            en: "What's your prediction for AI and jobs?"
            ja: "AIと仕事についての予測は何ですか？"
            zh: "你對人工智慧和工作有什麼預測？"
        - role: user
          text:
            en: "My prediction is that AI will change many industries. Some jobs are projected to disappear."
            ja: "私の予測は、AIが多くの産業を変えるということです。いくつかの仕事は消えると予測されています。"
            zh: "我的預測是人工智慧將改變許多產業。有些工作預計會消失。"
        - role: partner
          text:
            en: "Are you doing anything to prepare for these changes?"
            ja: "これらの変化に備えて何かしていますか？"
            zh: "你有在為這些變化做準備嗎？"
        - role: user
          text:
            en: "Yes, I'm taking an online course next month. The classes start on the 15th."
            ja: "はい、来月オンラインコースを受講します。授業は15日に始まります。"
            zh: "有的，我下個月要上一個線上課程。課程十五號開始。"
        - role: partner
          text:
            en: "That's smart! How long is the course?"
            ja: "賢いですね！コースはどのくらいの長さですか？"
            zh: "很聰明！課程有多長？"
        - role: user
          text:
            en: "It's three months. I'm looking forward to learning new skills. I've been putting off upgrading my skills for too long."
            ja: "3ヶ月です。新しいスキルを学ぶのを楽しみにしています。スキルアップを長い間先延ばしにしていました。"
            zh: "三個月。我很期待學習新技能。我拖延提升技能太久了。"
        - role: partner
          text:
            en: "When do you think you'll finally get around to using those new skills?"
            ja: "いつ頃その新しいスキルを使えるようになると思いますか？"
            zh: "你覺得你什麼時候會終於開始使用那些新技能？"
        - role: user
          text:
            en: "Hopefully by next year. My goal is to switch to a more tech-focused role."
            ja: "来年までにはできると思います。私の目標は、より技術に特化した役職に移ることです。"
            zh: "希望明年之前。我的目標是轉到一個更專注於科技的職位。"

quiz:
  questionsPerRound: 5
  xpReward: 25
`,eo=`# Chapter: Week 4 - Experiences & Achievements
meta:
  id: experiences-and-achievements
  title:
    en: "Experiences & Achievements"
    ja: "経験と達成"
    zh: "經歷與成就"
  description:
    en: "Discuss life achievements and travel experiences using Present Perfect. Learn when time matters and when it doesn't."
    ja: "現在完了形を使って人生の達成や旅行経験について話しましょう。時間が重要な場合とそうでない場合を学びます。"
    zh: "用現在完成式討論人生成就和旅行經歷。學習何時時間重要，何時不重要。"
  icon: "🏆"
  order: 4
  level: intermediate
  topics: [work-career, story]

words:
  # Present Perfect Structures (Day 1-2)
  - id: have-done
    word:
      en: I have done...
      ja: 〜したことがある
      zh: 我做過...
    reading: "ay hav duhn"
    phonetic: "/aɪ hæv dʌn/"
    description:
      en: "Present Perfect for life experiences (time not specified)."
      ja: "人生経験を表す現在完了形（時間は指定しない）。"
      zh: "用現在完成式表達人生經歷（不指定時間）。"
    sentence:
      en: "I have seen that movie three times. It's my favorite."
      ja: "その映画を3回見たことがあります。私のお気に入りです。"
      zh: "那部電影我看過三次了。是我的最愛。"

  - id: have-you-ever
    word:
      en: Have you ever...?
      ja: 〜したことがありますか？
      zh: 你曾經...嗎？
    reading: "hav yoo EV-er"
    phonetic: "/hæv juː ˈevər/"
    description:
      en: "Ask about someone's life experiences."
      ja: "誰かの人生経験について尋ねる。"
      zh: "詢問某人的人生經歷。"
    sentence:
      en: "Have you ever been to Japan? I'd love to visit someday."
      ja: "日本に行ったことはありますか？いつか訪れたいです。"
      zh: "你去過日本嗎？我很想有一天去看看。"

  - id: have-never
    word:
      en: I have never...
      ja: 一度も〜したことがない
      zh: 我從未...
    reading: "ay hav NEV-er"
    phonetic: "/aɪ hæv ˈnevər/"
    description:
      en: "Express something you haven't experienced in your life."
      ja: "人生で経験したことがないことを表す。"
      zh: "表達你人生中從未經歷過的事。"
    sentence:
      en: "I have never tried skydiving. It looks terrifying!"
      ja: "スカイダイビングをしたことがありません。恐ろしそうです！"
      zh: "我從沒試過跳傘。看起來太可怕了！"

  - id: havent-yet
    word:
      en: I haven't... yet
      ja: まだ〜していない
      zh: 我還沒...
    reading: "ay HAV-uhnt yet"
    phonetic: "/aɪ ˈhævənt jet/"
    description:
      en: "Something not done but expected or planned."
      ja: "まだしていないが、予定していることや期待していること。"
      zh: "尚未完成但預期或計劃要做的事。"
    sentence:
      en: "I haven't learned to ski yet, but it's on my bucket list."
      ja: "まだスキーを習っていませんが、やりたいことリストに入っています。"
      zh: "我還沒學會滑雪，但它在我的願望清單上。"

  - id: already
    word:
      en: Already
      ja: すでに・もう
      zh: 已經
    reading: "awl-RED-ee"
    phonetic: "/ɔːlˈredi/"
    description:
      en: "Something completed sooner than expected."
      ja: "予想より早く完了したこと。"
      zh: "比預期更早完成的事。"
    sentence:
      en: "I've already finished the report. I can help you now."
      ja: "すでにレポートを終えました。今あなたを手伝えます。"
      zh: "我已經完成報告了。現在可以幫你。"

  # Strong Adjectives (Day 5)
  - id: breath-taking
    word:
      en: Breath-taking
      ja: 息を呑むほど美しい
      zh: 令人嘆為觀止的
    reading: "BRETH-tay-king"
    phonetic: "/ˈbreθˌteɪkɪŋ/"
    description:
      en: "Extremely beautiful or impressive (stronger than 'beautiful')."
      ja: "極めて美しい、印象的（'beautiful'より強い）。"
      zh: "極其美麗或令人印象深刻（比 'beautiful' 更強烈）。"
    sentence:
      en: "The view from the mountain was breath-taking. I'll never forget it."
      ja: "山からの景色は息を呑むほど美しかったです。決して忘れません。"
      zh: "山上的景色令人嘆為觀止。我永遠不會忘記。"

  - id: exhausting
    word:
      en: Exhausting
      ja: 疲れ果てる
      zh: 令人精疲力竭的
    reading: "ig-ZAWS-ting"
    phonetic: "/ɪɡˈzɔːstɪŋ/"
    description:
      en: "Extremely tiring (stronger than 'tiring')."
      ja: "極めて疲れる（'tiring'より強い）。"
      zh: "極度疲累的（比 'tiring' 更強烈）。"
    sentence:
      en: "The hike was exhausting but totally worth it."
      ja: "ハイキングは疲れ果てましたが、完全にその価値がありました。"
      zh: "那次健行令人精疲力竭，但完全值得。"

  - id: terrifying
    word:
      en: Terrifying
      ja: 恐ろしい
      zh: 令人恐懼的
    reading: "TER-uh-fy-ing"
    phonetic: "/ˈterɪfaɪɪŋ/"
    description:
      en: "Extremely scary (stronger than 'scary')."
      ja: "極めて怖い（'scary'より強い）。"
      zh: "極度可怕的（比 'scary' 更強烈）。"
    sentence:
      en: "The experience was terrifying. My hands were shaking the whole time."
      ja: "その経験は恐ろしかったです。ずっと手が震えていました。"
      zh: "那次經歷令人恐懼。我的手全程都在發抖。"

  - id: overwhelming
    word:
      en: Overwhelming
      ja: 圧倒的な
      zh: 令人難以承受的
    reading: "oh-ver-WELM-ing"
    phonetic: "/ˌoʊvərˈwelmɪŋ/"
    description:
      en: "Too much emotion or information to handle."
      ja: "処理しきれないほどの感情や情報。"
      zh: "情緒或資訊多到難以處理。"
    sentence:
      en: "Starting a new job can be overwhelming at first."
      ja: "新しい仕事を始めるのは最初は圧倒的です。"
      zh: "剛開始新工作可能會讓人難以承受。"

  - id: life-changing
    word:
      en: Life-changing
      ja: 人生を変える
      zh: 改變人生的
    reading: "LYFE-chayn-jing"
    phonetic: "/ˈlaɪfˌtʃeɪndʒɪŋ/"
    description:
      en: "Changes your perspective or life completely."
      ja: "視点や人生を完全に変える。"
      zh: "徹底改變你的觀點或人生。"
    sentence:
      en: "Traveling alone was a life-changing experience for me."
      ja: "一人旅は私にとって人生を変える経験でした。"
      zh: "獨自旅行對我來說是一次改變人生的經歷。"

  # Achievement Vocabulary (Day 3)
  - id: managed-to
    word:
      en: I have managed to...
      ja: なんとか〜できた
      zh: 我設法做到了...
    reading: "ay hav MAN-ijd too"
    phonetic: "/aɪ hæv ˈmænɪdʒd tuː/"
    description:
      en: "Successfully accomplished something difficult."
      ja: "難しいことを首尾よく成し遂げた。"
      zh: "成功完成了困難的事情。"
    sentence:
      en: "I have managed a team of 10 people for two years."
      ja: "2年間10人のチームを管理してきました。"
      zh: "我已經管理一個十人團隊兩年了。"

  - id: achievement
    word:
      en: Achievement
      ja: 達成・業績
      zh: 成就
    reading: "uh-CHEEV-muhnt"
    phonetic: "/əˈtʃiːvmənt/"
    description:
      en: "Something accomplished through effort or skill."
      ja: "努力やスキルによって達成したこと。"
      zh: "通過努力或技能完成的事情。"
    sentence:
      en: "What is your biggest achievement so far?"
      ja: "これまでで一番の達成は何ですか？"
      zh: "到目前為止你最大的成就是什麼？"

  - id: bucket-list
    word:
      en: Bucket list
      ja: やりたいことリスト
      zh: 願望清單
    reading: "BUH-kit list"
    phonetic: "/ˈbʌkɪt lɪst/"
    description:
      en: "List of things you want to do before you die."
      ja: "死ぬまでにやりたいことのリスト。"
      zh: "死前想做的事情清單。"
    sentence:
      en: "Visiting the Northern Lights is on my bucket list."
      ja: "オーロラを見ることがやりたいことリストに入っています。"
      zh: "看北極光在我的願望清單上。"

  - id: paid-my-dues
    word:
      en: Paid my dues
      ja: 苦労を重ねてきた
      zh: 付出了代價
    reading: "payd my dooz"
    phonetic: "/peɪd maɪ duːz/"
    description:
      en: "Worked hard and earned your position through experience."
      ja: "一生懸命働き、経験を通じて地位を得た。"
      zh: "努力工作並通過經驗贏得了你的地位。"
    sentence:
      en: "I've paid my dues in this industry for over ten years."
      ja: "この業界で10年以上苦労を重ねてきました。"
      zh: "我在這個行業付出了十多年的代價。"

chat:
  conversations:
    - id: scenario-1-job-interview
      title:
        en: "The Job Interview"
        ja: "就職面接"
        zh: "工作面試"
      messages:
        - role: partner
          text:
            en: "Thank you for coming in today. Let's start - what is your biggest achievement?"
            ja: "今日はお越しいただきありがとうございます。始めましょう - あなたの一番の達成は何ですか？"
            zh: "感謝你今天過來。我們開始吧 - 你最大的成就是什麼？"
        - role: user
          text:
            en: "I have managed a team of 10 people for two years. We increased sales by 30%."
            ja: "2年間10人のチームを管理してきました。売上を30%増加させました。"
            zh: "我管理了一個十人團隊兩年。我們讓銷售額增加了30%。"
        - role: partner
          text:
            en: "Impressive! Have you ever worked under pressure with tight deadlines?"
            ja: "素晴らしい！厳しい締め切りのプレッシャーの下で働いたことはありますか？"
            zh: "令人印象深刻！你曾經在緊迫的截止日期壓力下工作過嗎？"
        - role: user
          text:
            en: "Yes, I have. It was overwhelming at first, but I've learned to prioritize tasks effectively."
            ja: "はい、あります。最初は圧倒的でしたが、タスクを効果的に優先することを学びました。"
            zh: "是的，有過。一開始讓人難以承受，但我學會了有效地排定任務優先順序。"
        - role: partner
          text:
            en: "Have you ever had to deal with a difficult client?"
            ja: "難しいクライアントに対処しなければならなかったことはありますか？"
            zh: "你曾經處理過難搞的客戶嗎？"
        - role: user
          text:
            en: "I have. Last year, I managed to turn an unhappy customer into our biggest supporter."
            ja: "あります。去年、不満を持っていた顧客を最大のサポーターに変えることができました。"
            zh: "有過。去年，我設法把一個不滿意的客戶變成我們最大的支持者。"
        - role: partner
          text:
            en: "That's a life-changing skill in this industry. Is there anything you haven't done yet?"
            ja: "それはこの業界で人生を変えるスキルですね。まだやっていないことはありますか？"
            zh: "那在這個行業是改變人生的技能。有什麼你還沒做過的事嗎？"
        - role: user
          text:
            en: "I haven't led an international team yet, but it's definitely on my list. I'm excited about the opportunity."
            ja: "まだ国際チームを率いたことはありませんが、それは確実にリストにあります。この機会にワクワクしています。"
            zh: "我還沒有領導過國際團隊，但這絕對在我的清單上。我對這個機會感到興奮。"

    - id: scenario-2-travel-stories
      title:
        en: "Travel Stories"
        ja: "旅行の話"
        zh: "旅行故事"
      messages:
        - role: partner
          text:
            en: "I heard you've traveled a lot! What's the most breath-taking place you've been to?"
            ja: "たくさん旅行したと聞きました！一番息を呑むような場所はどこでしたか？"
            zh: "我聽說你旅行過很多地方！你去過最令人嘆為觀止的地方是哪裡？"
        - role: user
          text:
            en: "I've been to the Grand Canyon. The view was absolutely breath-taking. I'll never forget it."
            ja: "グランドキャニオンに行ったことがあります。景色は本当に息を呑むほどでした。決して忘れません。"
            zh: "我去過大峽谷。那裡的景色絕對令人嘆為觀止。我永遠不會忘記。"
        - role: partner
          text:
            en: "Have you ever had a terrifying travel experience?"
            ja: "恐ろしい旅行経験はありましたか？"
            zh: "你有過令人恐懼的旅行經歷嗎？"
        - role: user
          text:
            en: "Yes! I've gone bungee jumping in New Zealand. It was terrifying but also life-changing."
            ja: "はい！ニュージーランドでバンジージャンプをしたことがあります。恐ろしかったですが、人生を変える体験でした。"
            zh: "有！我在紐西蘭跳過高空彈跳。很恐怖但也是改變人生的經歷。"
        - role: partner
          text:
            en: "What about physically challenging trips? Have you done any exhausting hikes?"
            ja: "体力的に大変な旅行はどうですか？疲れ果てるようなハイキングをしたことはありますか？"
            zh: "那體力挑戰型的旅行呢？你有做過令人精疲力竭的健行嗎？"
        - role: user
          text:
            en: "I've hiked Mount Fuji. It was exhausting but totally worth it. The sunrise was incredible."
            ja: "富士山に登ったことがあります。疲れ果てましたが、完全にその価値がありました。日の出は信じられないほどでした。"
            zh: "我爬過富士山。非常累人但完全值得。日出太驚人了。"
        - role: partner
          text:
            en: "Is there anywhere you haven't been yet but really want to visit?"
            ja: "まだ行ったことがないけど、本当に行きたい場所はありますか？"
            zh: "有什麼你還沒去過但真的很想去的地方嗎？"
        - role: user
          text:
            en: "I haven't visited the Northern Lights yet. It's been on my bucket list for years."
            ja: "まだオーロラを見たことがありません。何年もやりたいことリストに入っています。"
            zh: "我還沒看過北極光。它在我的願望清單上好幾年了。"
        - role: partner
          text:
            en: "I've already been there twice! The experience was overwhelming - I actually cried."
            ja: "私はすでに2回行きました！その経験は圧倒的で、実際に泣きました。"
            zh: "我已經去過兩次了！那種體驗讓人難以承受 - 我真的哭了。"
        - role: user
          text:
            en: "Now I want to go even more! I've paid my dues saving money. This year is the year!"
            ja: "今はもっと行きたくなりました！お金を貯めるために苦労を重ねてきました。今年こそは！"
            zh: "現在我更想去了！我存錢存了很久。今年就是那一年！"

    - id: scenario-3-never-have-i-ever
      title:
        en: "Never Have I Ever"
        ja: "やったことがないゲーム"
        zh: "我從來沒有"
      messages:
        - role: partner
          text:
            en: "Let's play a game! Have you ever eaten something really unusual?"
            ja: "ゲームをしよう！本当に変わったものを食べたことがありますか？"
            zh: "來玩個遊戲吧！你曾經吃過什麼真的很特別的東西嗎？"
        - role: user
          text:
            en: "Yes, I have! I've eaten sushi with raw horse meat in Japan. Have you ever tried it?"
            ja: "はい、あります！日本で馬刺しの寿司を食べたことがあります。試したことはありますか？"
            zh: "有啊！我在日本吃過生馬肉壽司。你試過嗎？"
        - role: partner
          text:
            en: "No, I haven't tried that yet! Have you ever sung karaoke in public?"
            ja: "いいえ、まだ試したことがありません！公衆の前でカラオケを歌ったことはありますか？"
            zh: "沒有，我還沒試過那個！你曾經在公開場合唱過卡拉OK嗎？"
        - role: user
          text:
            en: "I have never sung karaoke. The idea is terrifying to me! How about you?"
            ja: "カラオケを歌ったことがありません。私には恐ろしいアイデアです！あなたはどうですか？"
            zh: "我從來沒唱過卡拉OK。這個想法對我來說很可怕！你呢？"
        - role: partner
          text:
            en: "I've already done it many times! It's fun. Have you ever run a marathon?"
            ja: "すでに何度もやりました！楽しいですよ。マラソンを走ったことはありますか？"
            zh: "我已經唱過很多次了！很好玩。你跑過馬拉松嗎？"
        - role: user
          text:
            en: "I haven't run a marathon yet, but it's on my bucket list. It sounds exhausting!"
            ja: "まだマラソンを走ったことはありませんが、やりたいことリストに入っています。疲れそうですね！"
            zh: "我還沒跑過馬拉松，但它在我的願望清單上。聽起來超累的！"
        - role: partner
          text:
            en: "Trust me, it's exhausting but life-changing. Have you ever learned a new language?"
            ja: "信じて、疲れますが人生を変えますよ。新しい言語を学んだことはありますか？"
            zh: "相信我，很累但會改變人生。你學過新語言嗎？"
        - role: user
          text:
            en: "Yes! I've studied English for years. It was overwhelming at first but I've managed to improve a lot."
            ja: "はい！何年も英語を勉強してきました。最初は圧倒的でしたが、かなり上達することができました。"
            zh: "有！我學英語學了好幾年。一開始讓人難以承受，但我設法進步了很多。"
        - role: partner
          text:
            en: "That's an amazing achievement! What haven't you done yet that you really want to try?"
            ja: "それは素晴らしい達成ですね！まだやっていないけど本当にやりたいことは何ですか？"
            zh: "那是很棒的成就！有什麼你還沒做過但真的很想嘗試的？"
        - role: user
          text:
            en: "I've never tried skydiving. It looks terrifying, but maybe one day I'll be brave enough!"
            ja: "スカイダイビングをしたことがありません。恐ろしそうですが、いつか勇気が出るかもしれません！"
            zh: "我從沒試過跳傘。看起來很可怕，但也許有一天我會夠勇敢！"

quiz:
  questionsPerRound: 5
  xpReward: 25
`,to=`# Chapter: Week 5 - Travel Problems & Complaints
meta:
  id: travel-problems-and-complaints
  title:
    en: "Travel Problems & Complaints"
    ja: "旅行のトラブルと苦情"
    zh: "旅行問題與投訴"
  description:
    en: "Handle travel problems politely using modal verbs. Learn to make complaints, describe lost items, and give balanced feedback."
    ja: "丁寧な表現を使って旅行のトラブルに対処しましょう。苦情の伝え方、紛失物の説明、バランスの取れたフィードバックを学びます。"
    zh: "學習用禮貌的情態動詞處理旅行問題。學會投訴、描述遺失物品，以及給予平衡的反饋。"
  icon: "🧳"
  order: 5
  level: intermediate
  topics: [travel]

words:
  # Complaint Adjectives (Day 1)
  - id: filthy
    word:
      en: Filthy
      ja: 不潔な
      zh: 骯髒的
    reading: "FIL-thee"
    phonetic: "/ˈfɪlθi/"
    description:
      en: "Extremely dirty (stronger than 'dirty')."
      ja: "極めて汚い（'dirty'より強い）。"
      zh: "極度髒的（比 'dirty' 更強烈）。"
    sentence:
      en: "The bathroom was filthy. There was mold everywhere."
      ja: "バスルームは不潔でした。至る所にカビがありました。"
      zh: "浴室非常髒。到處都是霉菌。"

  - id: rude
    word:
      en: Rude
      ja: 失礼な
      zh: 粗魯的
    reading: "rood"
    phonetic: "/ruːd/"
    description:
      en: "Not polite or respectful in behavior."
      ja: "礼儀正しくない、無礼な行動。"
      zh: "行為不禮貌或不尊重人的。"
    sentence:
      en: "The staff was rude and unhelpful when I asked for assistance."
      ja: "スタッフは私が助けを求めた時、失礼で役に立ちませんでした。"
      zh: "當我尋求幫助時，員工很粗魯且不願意幫忙。"

  - id: unacceptable
    word:
      en: Unacceptable
      ja: 受け入れられない
      zh: 無法接受的
    reading: "uhn-ak-SEP-tuh-buhl"
    phonetic: "/ˌʌnəkˈseptəbl/"
    description:
      en: "Not good enough to be accepted or allowed."
      ja: "受け入れたり許可したりするには不十分。"
      zh: "不夠好，無法被接受或允許。"
    sentence:
      en: "The service was unacceptable. We waited two hours for our food."
      ja: "サービスは受け入れられませんでした。食事を2時間待ちました。"
      zh: "服務無法接受。我們等了兩個小時才上菜。"

  - id: disappointing
    word:
      en: Disappointing
      ja: がっかりする
      zh: 令人失望的
    reading: "dis-uh-POIN-ting"
    phonetic: "/ˌdɪsəˈpɔɪntɪŋ/"
    description:
      en: "Not as good as you hoped or expected."
      ja: "期待や希望ほど良くない。"
      zh: "不如你期望或希望的那麼好。"
    sentence:
      en: "The view was disappointing. It was nothing like the photos online."
      ja: "景色はがっかりでした。オンラインの写真とは全く違いました。"
      zh: "景色令人失望。跟網上的照片完全不一樣。"

  - id: overpriced
    word:
      en: Overpriced
      ja: 高すぎる
      zh: 定價過高的
    reading: "oh-ver-PRYST"
    phonetic: "/ˌoʊvərˈpraɪst/"
    description:
      en: "Costing more than it is worth."
      ja: "価値より高い値段。"
      zh: "價格超過其實際價值。"
    sentence:
      en: "The hotel was overpriced for what you get. Not worth the money."
      ja: "そのホテルは内容に対して高すぎました。お金の価値がありません。"
      zh: "這間飯店以提供的內容來說定價過高。不值那個錢。"

  # Polite Modal Verbs (Day 2)
  - id: would-like
    word:
      en: I would like...
      ja: 〜をお願いしたいのですが
      zh: 我想要...
    reading: "ay wuud lyk"
    phonetic: "/aɪ wʊd laɪk/"
    description:
      en: "Polite way to say 'I want' (formal requests)."
      ja: "'I want'の丁寧な言い方（正式な依頼）。"
      zh: "'I want' 的禮貌說法（正式請求）。"
    sentence:
      en: "I would like a refund, please. The product was defective."
      ja: "返金をお願いしたいのですが。製品に欠陥がありました。"
      zh: "我想要退款。產品有瑕疵。"

  - id: could-you-please
    word:
      en: Could you please...?
      ja: 〜していただけますか？
      zh: 能否請您...？
    reading: "kuud yoo pleez"
    phonetic: "/kʊd juː pliːz/"
    description:
      en: "Very polite way to ask someone to do something."
      ja: "誰かに何かをしてもらうとても丁寧な方法。"
      zh: "非常禮貌地請求某人做某事的方式。"
    sentence:
      en: "Could you please look into this? There seems to be a mistake."
      ja: "これを確認していただけますか？間違いがあるようです。"
      zh: "能否請您查看一下？似乎有個錯誤。"

  - id: would-you-mind
    word:
      en: Would you mind...?
      ja: 〜していただいても構いませんか？
      zh: 您介意...嗎？
    reading: "wuud yoo mynd"
    phonetic: "/wʊd juː maɪnd/"
    description:
      en: "Extremely polite way to make a request."
      ja: "極めて丁寧な依頼の方法。"
      zh: "極其禮貌的請求方式。"
    sentence:
      en: "Would you mind checking again? I'm sure I made a reservation."
      ja: "もう一度確認していただいても構いませんか？予約したはずです。"
      zh: "您介意再查一次嗎？我確定我有訂位。"

  - id: would-appreciate
    word:
      en: I would appreciate it if...
      ja: 〜していただけると幸いです
      zh: 如果...我會很感激
    reading: "ay wuud uh-PREE-shee-ayt"
    phonetic: "/aɪ wʊd əˈpriːʃieɪt/"
    description:
      en: "Formal, polite way to express a strong request."
      ja: "強い依頼を表す正式で丁寧な方法。"
      zh: "表達強烈請求的正式、禮貌方式。"
    sentence:
      en: "I would appreciate it if you could move me to a quieter room."
      ja: "静かな部屋に移していただけると幸いです。"
      zh: "如果您能幫我換到安靜一點的房間，我會很感激。"

  # Travel Phrasal Verbs (Day 5)
  - id: check-in
    word:
      en: Check in
      ja: チェックインする
      zh: 辦理入住/報到
    reading: "chek in"
    phonetic: "/tʃek ɪn/"
    description:
      en: "Register arrival at a hotel or airport."
      ja: "ホテルや空港で到着を登録する。"
      zh: "在飯店或機場登記到達。"
    sentence:
      en: "What time can we check in? We arrived early."
      ja: "何時にチェックインできますか？早く着きました。"
      zh: "我們幾點可以辦理入住？我們提早到了。"

  - id: check-out
    word:
      en: Check out
      ja: チェックアウトする
      zh: 辦理退房
    reading: "chek out"
    phonetic: "/tʃek aʊt/"
    description:
      en: "Leave a hotel and pay the bill."
      ja: "ホテルを出て精算する。"
      zh: "離開飯店並結帳。"
    sentence:
      en: "What time is check out? I need to catch an early flight."
      ja: "チェックアウトは何時ですか？早い便に乗らなければなりません。"
      zh: "退房時間是幾點？我需要趕早班飛機。"

  - id: drop-off
    word:
      en: Drop off
      ja: 降ろす・届ける
      zh: 送達/放下
    reading: "drop awf"
    phonetic: "/drɑːp ɔːf/"
    description:
      en: "Take someone or something to a place and leave them there."
      ja: "誰かや何かを場所に連れて行き、そこに残す。"
      zh: "把某人或某物送到某處並離開。"
    sentence:
      en: "Could you drop me off at the airport, please?"
      ja: "空港で降ろしていただけますか？"
      zh: "能否請您送我到機場？"

  - id: get-around
    word:
      en: Get around
      ja: 移動する
      zh: 四處走動
    reading: "get uh-ROUND"
    phonetic: "/ɡet əˈraʊnd/"
    description:
      en: "Move from place to place within an area."
      ja: "ある地域内で場所から場所へ移動する。"
      zh: "在一個區域內從一個地方移動到另一個地方。"
    sentence:
      en: "It's easy to get around Taipei by MRT. Very convenient!"
      ja: "台北はMRTで移動するのが簡単です。とても便利！"
      zh: "在台北搭捷運四處走動很方便！"

  # Balanced Feedback (Day 4)
  - id: however
    word:
      en: However
      ja: しかしながら
      zh: 然而
    reading: "how-EV-er"
    phonetic: "/haʊˈevər/"
    description:
      en: "Used to introduce a contrasting point (formal 'but')."
      ja: "対照的なポイントを導入する（正式な'but'）。"
      zh: "用來引入對比觀點（正式的 'but'）。"
    sentence:
      en: "The room was lovely. However, it was quite noisy at night."
      ja: "部屋は素敵でした。しかしながら、夜はかなりうるさかったです。"
      zh: "房間很漂亮。然而，晚上相當吵。"

chat:
  conversations:
    - id: scenario-1-lost-luggage
      title:
        en: "Lost Luggage"
        ja: "紛失した荷物"
        zh: "行李遺失"
      messages:
        - role: partner
          text:
            en: "Good afternoon. Welcome to the baggage claim counter. How can I help you?"
            ja: "こんにちは。手荷物カウンターへようこそ。どうされましたか？"
            zh: "午安。歡迎來到行李提領櫃檯。有什麼我能幫您的嗎？"
        - role: user
          text:
            en: "Hello. My luggage hasn't arrived. I've been waiting for over an hour."
            ja: "こんにちは。荷物が届いていません。1時間以上待っています。"
            zh: "你好。我的行李還沒到。我已經等了一個多小時了。"
        - role: partner
          text:
            en: "I'm sorry to hear that. May I have your flight number and baggage tag?"
            ja: "申し訳ございません。フライト番号と手荷物タグをいただけますか？"
            zh: "很抱歉聽到這個消息。可以給我您的航班號和行李標籤嗎？"
        - role: user
          text:
            en: "Yes, here's my tag. I was on flight BA287 from London."
            ja: "はい、これがタグです。ロンドンからのBA287便でした。"
            zh: "好的，這是我的標籤。我搭的是從倫敦來的BA287航班。"
        - role: partner
          text:
            en: "Could you please describe your luggage for me?"
            ja: "荷物の特徴を教えていただけますか？"
            zh: "能否請您描述一下您的行李？"
        - role: user
          text:
            en: "It's a large black suitcase with a red ribbon on the handle. The brand is Samsonite."
            ja: "大きな黒いスーツケースで、取っ手に赤いリボンが付いています。ブランドはサムソナイトです。"
            zh: "是一個大型黑色行李箱，把手上有紅色緞帶。品牌是新秀麗。"
        - role: partner
          text:
            en: "Thank you. I can see your bag was put on the wrong connecting flight. It should arrive tomorrow morning."
            ja: "ありがとうございます。お荷物が間違った乗り継ぎ便に載せられたようです。明日の朝届く予定です。"
            zh: "謝謝。我看到您的行李被放到錯誤的轉機航班了。應該明天早上會到。"
        - role: user
          text:
            en: "I see. I would appreciate it if you could deliver it to my hotel when it arrives."
            ja: "わかりました。届いたらホテルに届けていただけると幸いです。"
            zh: "我明白了。如果行李到了能送到我的飯店，我會很感激。"
        - role: partner
          text:
            en: "Of course. We'll arrange delivery. Here's a toiletry kit for tonight. We apologize for the inconvenience."
            ja: "もちろんです。配送を手配します。今夜用のアメニティキットをどうぞ。ご不便をおかけして申し訳ございません。"
            zh: "當然可以。我們會安排送達。這是今晚用的盥洗包。造成您的不便，我們深感抱歉。"
        - role: user
          text:
            en: "Thank you. What can you do if my bag doesn't arrive by tomorrow?"
            ja: "ありがとうございます。明日までに届かなかったらどうなりますか？"
            zh: "謝謝。如果我的行李明天還沒到，你們能怎麼處理？"
        - role: partner
          text:
            en: "If it doesn't arrive within 24 hours, you can claim up to $200 for essential items. Keep your receipts."
            ja: "24時間以内に届かない場合、必需品に対して最大200ドルまで請求できます。レシートを保管してください。"
            zh: "如果24小時內沒到，您可以申請最高200美元的必需品補償。請保留收據。"

    - id: scenario-2-hotel-complaint
      title:
        en: "Hotel Complaint"
        ja: "ホテルへの苦情"
        zh: "飯店投訴"
      messages:
        - role: partner
          text:
            en: "Front desk, how may I assist you this evening?"
            ja: "フロントです。今夜はどのようなご用件でしょうか？"
            zh: "這裡是櫃檯，今晚有什麼我能為您效勞的嗎？"
        - role: user
          text:
            en: "Hello. I'm calling from room 412. I'm afraid there's a problem with my room."
            ja: "もしもし。412号室から電話しています。部屋に問題があるようです。"
            zh: "你好。我從412號房打來。恐怕我的房間有問題。"
        - role: partner
          text:
            en: "I'm sorry to hear that. What seems to be the issue?"
            ja: "申し訳ございません。どのような問題でしょうか？"
            zh: "很抱歉聽到這個消息。請問是什麼問題？"
        - role: user
          text:
            en: "The air conditioning is broken. It's been making a loud noise and the room is getting very hot."
            ja: "エアコンが壊れています。大きな音がして、部屋がとても暑くなっています。"
            zh: "空調壞了。一直發出很大的噪音，房間也變得很熱。"
        - role: partner
          text:
            en: "I apologize for the inconvenience. Would you like me to send maintenance up right away?"
            ja: "ご不便をおかけして申し訳ございません。すぐにメンテナンスを送りましょうか？"
            zh: "造成您的不便，我深感抱歉。需要我立刻派維修人員上去嗎？"
        - role: user
          text:
            en: "Actually, I would appreciate it if you could move me to a quieter room instead. It's already quite late."
            ja: "実は、静かな部屋に移していただけると幸いです。もうかなり遅いので。"
            zh: "其實，如果能幫我換到安靜一點的房間，我會很感激。已經很晚了。"
        - role: partner
          text:
            en: "Let me check our availability. Yes, we have a room on the 8th floor. Would that work?"
            ja: "空室を確認いたします。はい、8階にお部屋がございます。いかがでしょうか？"
            zh: "讓我查看一下空房。是的，我們8樓有房間。可以嗎？"
        - role: user
          text:
            en: "That would be great. Could you please send someone to help me move my things?"
            ja: "それで結構です。荷物を運ぶのを手伝う人を送っていただけますか？"
            zh: "那太好了。能否請您派人幫我搬東西？"
        - role: partner
          text:
            en: "Of course. A bellhop will be there in five minutes. We'll also offer you a complimentary breakfast for the trouble."
            ja: "もちろんです。5分以内にベルボーイが参ります。ご迷惑をおかけしたお詫びに、朝食を無料でご提供します。"
            zh: "當然可以。服務生五分鐘內就到。為了補償您的困擾，我們也會提供免費早餐。"
        - role: user
          text:
            en: "Thank you very much. I appreciate your help in resolving this so quickly."
            ja: "どうもありがとうございます。迅速に対応していただき感謝します。"
            zh: "非常感謝。感謝您這麼快速地幫我解決問題。"

    - id: scenario-3-writing-review
      title:
        en: "Writing a Review"
        ja: "レビューを書く"
        zh: "撰寫評論"
      messages:
        - role: partner
          text:
            en: "How was your hotel in Tokyo? Are you going to write a review?"
            ja: "東京のホテルはどうでしたか？レビューを書く予定ですか？"
            zh: "你在東京的飯店怎麼樣？你打算寫評論嗎？"
        - role: user
          text:
            en: "Yes, but I'm not sure how to write it. It was a mixed experience."
            ja: "はい、でもどう書けばいいかわかりません。良いところと悪いところがありました。"
            zh: "是的，但我不太確定怎麼寫。體驗好壞參半。"
        - role: partner
          text:
            en: "Start with something positive. What did you like about it?"
            ja: "まず良いところから始めましょう。何が良かったですか？"
            zh: "從正面的部分開始。你喜歡什麼地方？"
        - role: user
          text:
            en: "The location was excellent. It was easy to get around the city by train from there."
            ja: "立地は最高でした。そこから電車で街中を移動するのが簡単でした。"
            zh: "位置非常好。從那裡搭火車在市區四處走動很方便。"
        - role: partner
          text:
            en: "Great! Now use 'however' to introduce the negative part."
            ja: "いいですね！では'however'を使って否定的な部分を導入しましょう。"
            zh: "很好！現在用 'however' 來引入負面的部分。"
        - role: user
          text:
            en: "The location was excellent. However, the room was quite noisy at night due to street traffic."
            ja: "立地は最高でした。しかしながら、夜は交通騒音で部屋がかなりうるさかったです。"
            zh: "位置非常好。然而，由於街上的交通，房間晚上相當吵。"
        - role: partner
          text:
            en: "Perfect structure! What about the staff and service?"
            ja: "完璧な構成！スタッフやサービスはどうでしたか？"
            zh: "結構完美！員工和服務怎麼樣？"
        - role: user
          text:
            en: "The staff at check in was friendly. However, the restaurant service was disappointing and slow."
            ja: "チェックイン時のスタッフはフレンドリーでした。しかしながら、レストランのサービスはがっかりで遅かったです。"
            zh: "辦理入住時的員工很友善。然而，餐廳服務令人失望又慢。"
        - role: partner
          text:
            en: "And what about value for money? Was it overpriced?"
            ja: "コスパはどうでしたか？高すぎましたか？"
            zh: "那性價比呢？定價過高嗎？"
        - role: user
          text:
            en: "The breakfast was overpriced for what you get. I would recommend eating outside the hotel."
            ja: "朝食は内容に対して高すぎました。ホテル外で食べることをお勧めします。"
            zh: "早餐以提供的內容來說定價過高。我建議在飯店外面吃。"
        - role: partner
          text:
            en: "Excellent balanced review! Would you stay there again?"
            ja: "素晴らしいバランスの取れたレビュー！また泊まりますか？"
            zh: "很棒的平衡評論！你會再住那裡嗎？"
        - role: user
          text:
            en: "Maybe. I would appreciate it if they fixed the noise issue. Overall, three out of five stars."
            ja: "多分。騒音の問題を解決してくれると嬉しいです。総合的には5つ星中3つです。"
            zh: "也許吧。如果他們能解決噪音問題，我會很感激。總體來說，五顆星給三顆。"

quiz:
  questionsPerRound: 5
  xpReward: 25
`,oo=`# Chapter: Week 6 - Opinions & Disagreement
meta:
  id: opinions-and-disagreement
  title:
    en: "Opinions & Disagreement"
    ja: "意見と反論"
    zh: "意見與異議"
  description:
    en: "Learn to disagree politely using softeners. Express opinions without sounding aggressive by saying 'I see your point, but...' instead of 'You are wrong.'"
    ja: "緩和表現を使って丁寧に反論する方法を学びましょう。「あなたは間違っている」ではなく「おっしゃることはわかりますが...」と言って、攻撃的にならずに意見を述べましょう。"
    zh: "學習使用緩和語禮貌地表達不同意見。用「我理解你的觀點，但是...」而不是「你錯了」來表達意見，避免聽起來具有攻擊性。"
  icon: "💬"
  order: 6
  level: intermediate
  topics: [opinion, disagree]

words:
  # Core Opinion Phrases (Day 1)
  - id: personally
    word:
      en: Personally
      ja: 個人的には
      zh: 就個人而言
    reading: "PER-suh-nuh-lee"
    phonetic: "/ˈpɜːrsənəli/"
    description:
      en: "Used to express your own opinion (not a universal truth)."
      ja: "自分自身の意見を表すときに使う（普遍的な真実ではない）。"
      zh: "用於表達自己的意見（而非普遍真理）。"
    sentence:
      en: "Personally, I believe that pineapple belongs on pizza."
      ja: "個人的には、ピザにパイナップルはありだと思います。"
      zh: "就個人而言，我認為披薩上可以放鳳梨。"

  - id: i-believe
    word:
      en: I believe
      ja: 私は〜と思う
      zh: 我相信
    reading: "ay bi-LEEV"
    phonetic: "/aɪ bɪˈliːv/"
    description:
      en: "Soft way to state an opinion (less aggressive than 'I think')."
      ja: "意見を述べる柔らかい方法（'I think'より攻撃的でない）。"
      zh: "表達意見的柔和方式（比 'I think' 更委婉）。"
    sentence:
      en: "I believe that working from home increases productivity."
      ja: "在宅勤務は生産性を上げると思います。"
      zh: "我相信在家工作可以提高生產力。"

  - id: the-reason-is
    word:
      en: The reason is...
      ja: その理由は...
      zh: 原因是...
    reading: "thuh REE-zuhn iz"
    phonetic: "/ðə ˈriːzən ɪz/"
    description:
      en: "Used to explain why you hold an opinion."
      ja: "なぜその意見を持っているかを説明するときに使う。"
      zh: "用於解釋你持有某種意見的原因。"
    sentence:
      en: "The reason is that I've tried both and I prefer this one."
      ja: "その理由は、両方試してこちらの方が好きだからです。"
      zh: "原因是我兩種都試過，我比較喜歡這個。"

  # Softeners (Day 2)
  - id: seems
    word:
      en: Seems
      ja: 〜のようだ
      zh: 似乎
    reading: "seemz"
    phonetic: "/siːmz/"
    description:
      en: "Makes statements less direct and more tentative."
      ja: "発言をより間接的で暫定的にする。"
      zh: "使陳述變得不那麼直接，更加試探性。"
    sentence:
      en: "That seems like it might be a bit risky."
      ja: "それは少しリスクがあるように見えます。"
      zh: "這似乎有點風險。"

  - id: might
    word:
      en: Might
      ja: 〜かもしれない
      zh: 可能
    reading: "myt"
    phonetic: "/maɪt/"
    description:
      en: "Shows possibility, not certainty. Softens opinions."
      ja: "確実性ではなく可能性を示す。意見を和らげる。"
      zh: "表示可能性而非確定性。使意見變得委婉。"
    sentence:
      en: "That might not be the best approach for this situation."
      ja: "この状況には最適なアプローチではないかもしれません。"
      zh: "這可能不是這種情況的最佳方法。"

  - id: tend-to
    word:
      en: Tend to
      ja: 〜する傾向がある
      zh: 傾向於
    reading: "tend too"
    phonetic: "/tend tuː/"
    description:
      en: "Express general patterns, not absolute rules."
      ja: "絶対的なルールではなく、一般的なパターンを表す。"
      zh: "表達一般模式，而非絕對規則。"
    sentence:
      en: "I tend to think that experience matters more than degrees."
      ja: "私は学歴より経験の方が重要だと思う傾向があります。"
      zh: "我傾向於認為經驗比學歷更重要。"

  - id: kind-of
    word:
      en: Kind of
      ja: ちょっと・やや
      zh: 有點
    reading: "KYND uhv"
    phonetic: "/kaɪnd əv/"
    description:
      en: "Informal softener to make statements less harsh."
      ja: "発言を和らげる非公式な緩和語。"
      zh: "非正式的緩和語，使陳述不那麼尖銳。"
    sentence:
      en: "I kind of disagree with that approach."
      ja: "そのアプローチにはちょっと同意できません。"
      zh: "我有點不同意那個方法。"

  # Debate Idioms (Day 5)
  - id: play-devils-advocate
    word:
      en: Play devil's advocate
      ja: あえて反対意見を述べる
      zh: 唱反調
    reading: "play DEV-uhlz AD-vuh-kuht"
    phonetic: "/pleɪ ˈdevəlz ˈædvəkət/"
    description:
      en: "Argue the opposite side to test an argument, not because you believe it."
      ja: "信じているからではなく、議論をテストするために反対側を主張する。"
      zh: "為了測試論點而提出相反意見，並非因為你相信它。"
    sentence:
      en: "Let me play devil's advocate here - what if AI actually creates more jobs?"
      ja: "ここであえて反対意見を述べますが、もしAIが実際にはもっと多くの仕事を生み出すとしたら？"
      zh: "讓我唱個反調——如果 AI 實際上創造了更多工作呢？"

  - id: sit-on-the-fence
    word:
      en: Sit on the fence
      ja: どっちつかずでいる
      zh: 保持中立
    reading: "sit on thuh fens"
    phonetic: "/sɪt ɒn ðə fens/"
    description:
      en: "Be undecided, not taking either side in a debate."
      ja: "決められない、議論でどちらの側にもつかない。"
      zh: "猶豫不決，不站在辯論的任何一方。"
    sentence:
      en: "I'm still sitting on the fence about this issue."
      ja: "この問題についてはまだどっちつかずです。"
      zh: "關於這個問題，我還在保持中立。"

  - id: see-eye-to-eye
    word:
      en: See eye to eye
      ja: 意見が一致する
      zh: 看法一致
    reading: "see ay too ay"
    phonetic: "/siː aɪ tuː aɪ/"
    description:
      en: "Agree with someone completely on an issue."
      ja: "ある問題について誰かと完全に同意する。"
      zh: "在某個問題上與某人完全一致。"
    sentence:
      en: "We don't really see eye to eye on this topic."
      ja: "この話題については私たちはあまり意見が一致しません。"
      zh: "我們在這個話題上看法不太一致。"

  - id: have-a-point
    word:
      en: Have a point
      ja: 一理ある
      zh: 有道理
    reading: "hav uh poynt"
    phonetic: "/hæv ə pɔɪnt/"
    description:
      en: "Acknowledge that someone's argument is valid."
      ja: "誰かの議論が正当であることを認める。"
      zh: "承認某人的論點是有效的。"
    sentence:
      en: "You have a point, but I still think there are other factors to consider."
      ja: "一理ありますが、まだ考慮すべき他の要因があると思います。"
      zh: "你有道理，但我仍然認為還有其他因素需要考慮。"

  - id: beg-to-differ
    word:
      en: Beg to differ
      ja: 失礼ながら異論がある
      zh: 恕我不同意
    reading: "beg too DIF-er"
    phonetic: "/beɡ tuː ˈdɪfər/"
    description:
      en: "Politely disagree with someone (formal)."
      ja: "丁寧に誰かに反対する（フォーマル）。"
      zh: "禮貌地表示不同意（正式用語）。"
    sentence:
      en: "I beg to differ. The data suggests otherwise."
      ja: "失礼ながら異論があります。データは別のことを示唆しています。"
      zh: "恕我不同意。數據顯示的是另一回事。"

  # Polite Interjections (Day 6)
  - id: if-i-may
    word:
      en: If I may...
      ja: よろしければ...
      zh: 如果可以的話...
    reading: "if ay may"
    phonetic: "/ɪf aɪ meɪ/"
    description:
      en: "Polite way to interrupt or add to a conversation."
      ja: "会話を中断したり付け加えたりする丁寧な方法。"
      zh: "禮貌地打斷或加入對話的方式。"
    sentence:
      en: "If I may, I'd like to add a different perspective."
      ja: "よろしければ、別の視点を加えさせてください。"
      zh: "如果可以的話，我想補充一個不同的觀點。"

  - id: thats-a-good-point-but
    word:
      en: That's a good point, but...
      ja: いい指摘ですが...
      zh: 這是個好觀點，但是...
    reading: "thats uh guud poynt but"
    phonetic: "/ðæts ə ɡʊd pɔɪnt bʌt/"
    description:
      en: "Acknowledge before disagreeing (sandwich technique)."
      ja: "反対する前に認める（サンドイッチ技法）。"
      zh: "在表達不同意之前先肯定對方（三明治技巧）。"
    sentence:
      en: "That's a good point, but I think we need to consider the costs as well."
      ja: "いい指摘ですが、コストも考慮する必要があると思います。"
      zh: "這是個好觀點，但我認為我們也需要考慮成本。"

chat:
  conversations:
    - id: scenario-1-pineapple-debate
      title:
        en: "The Pineapple Debate"
        ja: "パイナップル論争"
        zh: "鳳梨之爭"
      messages:
        - role: partner
          text:
            en: "Okay, I have an unpopular opinion. I think pineapple absolutely belongs on pizza. Fight me!"
            ja: "じゃあ、世間に逆らった意見を言うね。パイナップルは絶対にピザに合うと思う。反論して！"
            zh: "好吧，我有個不受歡迎的觀點。我認為鳳梨絕對可以放在披薩上。來辯論吧！"
        - role: user
          text:
            en: "Hmm, I tend to think that sweet fruits don't belong on savory dishes."
            ja: "うーん、私は甘いフルーツは塩味の料理には合わないと思う傾向があるな。"
            zh: "嗯，我傾向於認為甜的水果不適合放在鹹味料理上。"
        - role: partner
          text:
            en: "But have you actually tried it? The combination of sweet and salty is amazing!"
            ja: "でも実際に食べたことある？甘いのとしょっぱいの組み合わせは最高だよ！"
            zh: "但你實際試過嗎？甜和鹹的組合超棒的！"
        - role: user
          text:
            en: "You have a point. Personally, I believe the texture is the problem - it gets too soggy."
            ja: "一理あるね。個人的には、食感が問題だと思う - ベチャベチャになりすぎる。"
            zh: "你有道理。就個人而言，我認為口感是問題——它變得太濕軟了。"
        - role: partner
          text:
            en: "That seems like it might be a cooking problem, not a pineapple problem!"
            ja: "それはパイナップルの問題じゃなくて、調理の問題のように見えるけど！"
            zh: "這似乎可能是烹飪問題，不是鳳梨的問題！"
        - role: user
          text:
            en: "I beg to differ. The reason is that pineapple releases juice when heated. It's just how it works."
            ja: "失礼ながら異論があるな。その理由は、パイナップルは加熱すると果汁が出るから。そういうものなんだ。"
            zh: "恕我不同意。原因是鳳梨加熱時會釋放汁液。就是這樣運作的。"
        - role: partner
          text:
            en: "Okay, okay. I guess we don't really see eye to eye on this one!"
            ja: "わかった、わかった。この件では私たち意見が一致しないね！"
            zh: "好吧好吧。我想我們在這件事上看法不太一致！"
        - role: user
          text:
            en: "That's a good point, but at least we can agree that pizza itself is delicious!"
            ja: "いい指摘だけど、少なくともピザ自体は美味しいってことには同意できるよね！"
            zh: "這是個好觀點，但至少我們可以同意披薩本身很美味！"

    - id: scenario-2-ai-in-education
      title:
        en: "AI in Education"
        ja: "教育におけるAI"
        zh: "教育中的 AI"
      messages:
        - role: partner
          text:
            en: "I read an article saying AI will replace teachers within 10 years. What do you think?"
            ja: "AIが10年以内に教師に取って代わるという記事を読んだんだ。どう思う？"
            zh: "我讀到一篇文章說 AI 將在10年內取代教師。你怎麼看？"
        - role: user
          text:
            en: "I see your point, but I think that might be an exaggeration. Teachers do more than just deliver information."
            ja: "おっしゃることはわかりますが、それは誇張かもしれないと思います。教師は情報を伝えるだけではありません。"
            zh: "我理解你的觀點，但我認為這可能有點誇張。教師做的不僅僅是傳遞資訊。"
        - role: partner
          text:
            en: "Let me play devil's advocate here. AI can already grade essays and answer student questions 24/7."
            ja: "ここであえて反対意見を述べるね。AIはすでにエッセイを採点したり、24時間学生の質問に答えたりできる。"
            zh: "讓我唱個反調。AI 已經可以批改作文，全天候回答學生問題。"
        - role: user
          text:
            en: "That's an interesting perspective, however, teaching involves emotional support and motivation too."
            ja: "興味深い視点ですが、しかしながら、教えることには感情的なサポートとモチベーションも含まれます。"
            zh: "這是個有趣的觀點，然而，教學也涉及情感支持和激勵。"
        - role: partner
          text:
            en: "I'm not sure I agree with that. Some students might actually prefer learning from AI without judgment."
            ja: "それには同意できないかな。一部の学生は実際には判断されずにAIから学ぶことを好むかもしれない。"
            zh: "我不太同意。有些學生可能實際上更喜歡從 AI 學習，不會被評判。"
        - role: user
          text:
            en: "You have a point, but I tend to think that human connection is essential for learning."
            ja: "一理ありますが、私は人とのつながりが学習には不可欠だと思う傾向があります。"
            zh: "你有道理，但我傾向於認為人際連結對學習至關重要。"
        - role: partner
          text:
            en: "If I may, I think the future might be a hybrid - AI for content, humans for mentorship."
            ja: "よろしければ、未来はハイブリッドかもしれないと思う - コンテンツはAI、メンタリングは人間。"
            zh: "如果可以的話，我認為未來可能是混合模式——AI 負責內容，人類負責指導。"
        - role: user
          text:
            en: "Now that's something I can agree with. I believe that's the most likely outcome."
            ja: "それなら同意できるね。私はそれが最も可能性の高い結果だと思う。"
            zh: "這我可以同意。我相信那是最可能的結果。"
        - role: partner
          text:
            en: "Great! So we finally see eye to eye on something!"
            ja: "やった！ついに何かで意見が一致したね！"
            zh: "太好了！我們終於在某件事上看法一致了！"

    - id: scenario-3-polite-disagreement
      title:
        en: "Polite Disagreement Practice"
        ja: "丁寧な反論練習"
        zh: "禮貌地表達不同意見練習"
      messages:
        - role: partner
          text:
            en: "Let's practice softening statements. How would you politely disagree with 'That's a terrible idea'?"
            ja: "発言を和らげる練習をしよう。「それはひどいアイデアだ」に丁寧に反対するにはどう言う？"
            zh: "我們來練習緩和語氣。你會怎麼禮貌地不同意「那是個糟糕的主意」？"
        - role: user
          text:
            en: "I'm not sure I agree with that. It seems like it might have some challenges."
            ja: "それには同意できるかわかりません。いくつかの課題があるように見えます。"
            zh: "我不太確定我同意。這似乎可能有一些挑戰。"
        - role: partner
          text:
            en: "Perfect! Now how would you soften 'You're completely wrong about this'?"
            ja: "完璧！では「あなたはこれについて完全に間違っている」を和らげるとどうなる？"
            zh: "完美！那你會怎麼緩和「你在這件事上完全錯了」？"
        - role: user
          text:
            en: "I see your point, but I believe there might be another way to look at it."
            ja: "おっしゃることはわかりますが、別の見方があるかもしれないと思います。"
            zh: "我理解你的觀點，但我相信可能有另一種看法。"
        - role: partner
          text:
            en: "Excellent! What if someone says something you really disagree with at work?"
            ja: "素晴らしい！職場で本当に同意できないことを誰かが言ったらどうする？"
            zh: "太棒了！如果在工作中有人說了你真的不同意的話，你會怎麼說？"
        - role: user
          text:
            en: "That's a good point, but if I may, I'd like to suggest an alternative approach."
            ja: "いい指摘ですが、よろしければ、別のアプローチを提案させてください。"
            zh: "這是個好觀點，但如果可以的話，我想建議一個替代方案。"
        - role: partner
          text:
            en: "Now imagine you're sitting on the fence about an issue. How would you express that?"
            ja: "今度はある問題についてどっちつかずだと想像して。どう表現する？"
            zh: "現在想像你對某個問題保持中立。你會怎麼表達？"
        - role: user
          text:
            en: "Honestly, I'm still sitting on the fence about this. I can see both sides of the argument."
            ja: "正直、この件についてはまだどっちつかずです。両方の主張が理解できます。"
            zh: "老實說，關於這件事我還在保持中立。我能理解雙方的論點。"
        - role: partner
          text:
            en: "Great! And finally, how do you politely disagree while acknowledging the other person?"
            ja: "いいね！最後に、相手を認めながら丁寧に反対するにはどうする？"
            zh: "很好！最後，你怎麼在肯定對方的同時禮貌地表示不同意？"
        - role: user
          text:
            en: "You have a point there, but I beg to differ on the conclusion. The reason is that the data shows something different."
            ja: "一理ありますが、結論については失礼ながら異論があります。その理由は、データが別のことを示しているからです。"
            zh: "你說得有道理，但結論我不太同意，因為數據顯示的結果不一樣。"

quiz:
  questionsPerRound: 5
  xpReward: 25
`,io=`# Chapter: Week 7 - Describing Personality
meta:
  id: describing-personality
  title:
    en: "Describing Personality"
    ja: "性格を描写する"
    zh: "描述個性"
  description:
    en: "Go beyond 'He is nice.' Learn to describe character, habits, and relationships using relative clauses (who/which/that) and precise personality vocabulary."
    ja: "「彼は優しい」を超えて。関係代名詞（who/which/that）と正確な性格語彙を使って、性格、習慣、人間関係を描写する方法を学びましょう。"
    zh: "超越「他很好」。學習使用關係子句（who/which/that）和精確的個性詞彙來描述性格、習慣和人際關係。"
  icon: "🎭"
  order: 7
  level: intermediate
  topics: [people]

words:
  # Positive Personality Adjectives (Day 1 & 4)
  - id: punctual
    word:
      en: Punctual
      ja: 時間厳守の
      zh: 準時的
    reading: "PUHNK-choo-uhl"
    phonetic: "/ˈpʌŋktʃuəl/"
    description:
      en: "Always arriving or doing things at the expected time."
      ja: "常に予定通りの時間に到着したり物事を行う。"
      zh: "總是準時到達或做事。"
    sentence:
      en: "She's very punctual - she never arrives late to meetings."
      ja: "彼女はとても時間厳守で、会議に遅刻することは決してありません。"
      zh: "她非常準時——從不遲到開會。"

  - id: reliable
    word:
      en: Reliable
      ja: 信頼できる
      zh: 可靠的
    reading: "ri-LY-uh-buhl"
    phonetic: "/rɪˈlaɪəbəl/"
    description:
      en: "Someone you can trust and depend on."
      ja: "信頼して頼りにできる人。"
      zh: "你可以信任和依賴的人。"
    sentence:
      en: "He's the most reliable person I know - he always keeps his promises."
      ja: "彼は私が知っている中で最も信頼できる人です。いつも約束を守ります。"
      zh: "他是我認識的最可靠的人——總是信守承諾。"

  - id: ambitious
    word:
      en: Ambitious
      ja: 野心的な
      zh: 有野心的
    reading: "am-BISH-uhs"
    phonetic: "/æmˈbɪʃəs/"
    description:
      en: "Having a strong desire to succeed or achieve goals."
      ja: "成功したり目標を達成したりする強い願望を持っている。"
      zh: "有強烈的成功或實現目標的願望。"
    sentence:
      en: "She's incredibly ambitious - she wants to become CEO before 40."
      ja: "彼女は非常に野心的で、40歳前にCEOになりたいと思っています。"
      zh: "她非常有野心——想在40歲前成為CEO。"

  - id: easy-going
    word:
      en: Easy-going
      ja: のんびりした
      zh: 隨和的
    reading: "EE-zee-GOH-ing"
    phonetic: "/ˈiːzi ˈɡoʊɪŋ/"
    description:
      en: "Relaxed, not easily worried or stressed."
      ja: "リラックスしていて、心配やストレスを感じにくい。"
      zh: "放鬆的，不容易擔心或緊張。"
    sentence:
      en: "He's quite easy-going - he doesn't stress about small things."
      ja: "彼はかなりのんびりしていて、小さなことでストレスを感じません。"
      zh: "他很隨和——不會為小事煩惱。"

  - id: outgoing
    word:
      en: Outgoing
      ja: 社交的な
      zh: 外向的
    reading: "OWT-goh-ing"
    phonetic: "/ˈaʊtˌɡoʊɪŋ/"
    description:
      en: "Friendly and enjoys meeting new people."
      ja: "フレンドリーで新しい人に会うのを楽しむ。"
      zh: "友善且喜歡認識新朋友。"
    sentence:
      en: "My sister is very outgoing - she can make friends anywhere."
      ja: "私の妹はとても社交的で、どこでも友達を作れます。"
      zh: "我妹妹很外向——她在哪裡都能交到朋友。"

  - id: thoughtful
    word:
      en: Thoughtful
      ja: 思いやりのある
      zh: 體貼的
    reading: "THAWT-fuhl"
    phonetic: "/ˈθɔːtfəl/"
    description:
      en: "Considerate of others' feelings and needs."
      ja: "他人の気持ちやニーズに配慮する。"
      zh: "考慮他人的感受和需求。"
    sentence:
      en: "She's the type of person who remembers everyone's birthday."
      ja: "彼女は皆の誕生日を覚えているタイプの人です。"
      zh: "她是那種記得每個人生日的人。"

  - id: organized
    word:
      en: Organized
      ja: 整理整頓された
      zh: 有條理的
    reading: "OR-guh-nyzd"
    phonetic: "/ˈɔːrɡənaɪzd/"
    description:
      en: "Keeping things in order, planning well."
      ja: "物事を整理し、上手に計画する。"
      zh: "保持事物井井有條，善於規劃。"
    sentence:
      en: "He's extremely organized - his desk is always perfectly tidy."
      ja: "彼は非常に整理整頓されていて、机はいつも完璧に整頓されています。"
      zh: "他非常有條理——他的桌子總是完美整齊。"

  # Negative Personality Adjectives (Day 4)
  - id: messy
    word:
      en: Messy
      ja: だらしない
      zh: 凌亂的
    reading: "MES-ee"
    phonetic: "/ˈmesi/"
    description:
      en: "Untidy, not keeping things in order."
      ja: "散らかっていて、物を整理しない。"
      zh: "不整潔，不保持東西井然有序。"
    sentence:
      en: "I have a friend who is incredibly messy - you can't see his floor!"
      ja: "私には信じられないほどだらしない友達がいます。床が見えないんです！"
      zh: "我有個朋友非常凌亂——你看不到他的地板！"

  - id: moody
    word:
      en: Moody
      ja: 気分屋の
      zh: 喜怒無常的
    reading: "MOO-dee"
    phonetic: "/ˈmuːdi/"
    description:
      en: "Having unpredictable changes in emotions."
      ja: "感情の変化が予測できない。"
      zh: "情緒變化難以預測。"
    sentence:
      en: "He can be quite moody - happy one minute, angry the next."
      ja: "彼はかなり気分屋になることがある。1分前は幸せで、次の瞬間は怒っている。"
      zh: "他有時很喜怒無常——前一分鐘開心，下一分鐘就生氣。"

  - id: stubborn
    word:
      en: Stubborn
      ja: 頑固な
      zh: 固執的
    reading: "STUHB-urn"
    phonetic: "/ˈstʌbərn/"
    description:
      en: "Unwilling to change opinion or behavior."
      ja: "意見や行動を変えたがらない。"
      zh: "不願改變意見或行為。"
    sentence:
      en: "She's so stubborn - once she decides something, you can't change her mind."
      ja: "彼女はとても頑固で、一度決めたら考えを変えられません。"
      zh: "她很固執——一旦她決定了什麼，你就無法改變她的想法。"

  - id: strict
    word:
      en: Strict
      ja: 厳格な
      zh: 嚴格的
    reading: "strikt"
    phonetic: "/strɪkt/"
    description:
      en: "Demanding that rules be followed exactly."
      ja: "ルールを正確に守ることを要求する。"
      zh: "要求嚴格遵守規則。"
    sentence:
      en: "My boss is strict about deadlines - no extensions allowed."
      ja: "私の上司は締め切りに厳格で、延長は認められません。"
      zh: "我的老闆對截止日期很嚴格——不允許延期。"

  # Neutral Personality Adjectives
  - id: introverted
    word:
      en: Introverted
      ja: 内向的な
      zh: 內向的
    reading: "IN-troh-vur-tid"
    phonetic: "/ˈɪntrəvɜːrtɪd/"
    description:
      en: "Preferring quiet time alone rather than social activities."
      ja: "社交活動よりも一人の静かな時間を好む。"
      zh: "喜歡獨處的安靜時間而不是社交活動。"
    sentence:
      en: "I'm quite introverted - I need alone time to recharge."
      ja: "私はかなり内向的で、エネルギーを充電するには一人の時間が必要です。"
      zh: "我很內向——我需要獨處時間來充電。"

  - id: reserved
    word:
      en: Reserved
      ja: 控えめな
      zh: 矜持的
    reading: "ri-ZURVD"
    phonetic: "/rɪˈzɜːrvd/"
    description:
      en: "Quiet and not showing feelings openly."
      ja: "静かで感情をオープンに表さない。"
      zh: "安靜且不公開表露感情。"
    sentence:
      en: "He seems reserved at first, but he opens up once you know him."
      ja: "彼は最初は控えめに見えますが、知り合うと打ち解けます。"
      zh: "他一開始看起來很矜持，但熟了就會敞開心扉。"

  # Personality Idioms (Day 5)
  - id: social-butterfly
    word:
      en: Social butterfly
      ja: 社交的な人
      zh: 社交達人
    reading: "SOH-shuhl BUHT-er-fly"
    phonetic: "/ˈsoʊʃəl ˈbʌtərflaɪ/"
    description:
      en: "Someone who loves parties and is very sociable."
      ja: "パーティーが大好きでとても社交的な人。"
      zh: "喜歡派對且非常善於社交的人。"
    sentence:
      en: "My sister is a total social butterfly - she knows everyone in town."
      ja: "私の妹は完全に社交的な人で、町の誰もが知っています。"
      zh: "我妹妹是個徹底的社交達人——她認識鎮上的每個人。"

  - id: couch-potato
    word:
      en: Couch potato
      ja: カウチポテト
      zh: 沙發馬鈴薯
    reading: "KOWCH puh-TAY-toh"
    phonetic: "/kaʊtʃ pəˈteɪtoʊ/"
    description:
      en: "Someone lazy who watches TV all day."
      ja: "一日中テレビを見ている怠け者。"
      zh: "整天看電視的懶人。"
    sentence:
      en: "My brother is a bit of a couch potato - he binge-watches shows all weekend."
      ja: "私の兄はちょっとしたカウチポテトで、週末中ずっとドラマを一気見します。"
      zh: "我哥哥有點像沙發馬鈴薯——他整個週末都在追劇。"

  - id: down-to-earth
    word:
      en: Down to earth
      ja: 現実的な
      zh: 腳踏實地的
    reading: "down too urth"
    phonetic: "/daʊn tuː ɜːrθ/"
    description:
      en: "Practical, humble, and realistic."
      ja: "実用的で謙虚で現実的。"
      zh: "務實、謙遜、實際。"
    sentence:
      en: "She's really down to earth despite being successful and famous."
      ja: "彼女は成功して有名にもかかわらず、本当に現実的です。"
      zh: "儘管她成功又出名，她真的很腳踏實地。"

  - id: people-person
    word:
      en: People person
      ja: 人付き合いが上手な人
      zh: 善於交際的人
    reading: "PEE-puhl PUR-suhn"
    phonetic: "/ˈpiːpəl ˈpɜːrsən/"
    description:
      en: "Someone who enjoys being around others."
      ja: "他の人と一緒にいることを楽しむ人。"
      zh: "喜歡與他人相處的人。"
    sentence:
      en: "He's a people person - he can talk to anyone about anything."
      ja: "彼は人付き合いが上手な人で、誰とでも何でも話せます。"
      zh: "他善於交際——他可以和任何人聊任何事。"

  - id: old-soul
    word:
      en: Old soul
      ja: 大人びた人
      zh: 老靈魂
    reading: "ohld sohl"
    phonetic: "/oʊld soʊl/"
    description:
      en: "Someone wise beyond their years."
      ja: "年齢以上に賢い人。"
      zh: "智慧超越年齡的人。"
    sentence:
      en: "Even as a child, she was an old soul who preferred reading to playing."
      ja: "子供の頃から、彼女は遊ぶより読書を好む大人びた子でした。"
      zh: "即使是孩子時，她也是個老靈魂，喜歡閱讀勝過玩耍。"

  # Relative Clause Patterns (Day 2 & 3)
  - id: the-kind-of-person-who
    word:
      en: The kind of person who...
      ja: ～するタイプの人
      zh: 那種...的人
    reading: "thuh kynd uhv PUR-suhn hoo"
    phonetic: "/ðə kaɪnd əv ˈpɜːrsən huː/"
    description:
      en: "Pattern to describe someone's typical behavior."
      ja: "誰かの典型的な行動を説明するパターン。"
      zh: "用於描述某人典型行為的句型。"
    sentence:
      en: "He is the kind of person who always wakes up early."
      ja: "彼はいつも早起きするタイプの人です。"
      zh: "他是那種總是早起的人。"

  - id: the-type-of-person-who
    word:
      en: The type of person who...
      ja: ～するような人
      zh: 那類...的人
    reading: "thuh typ uhv PUR-suhn hoo"
    phonetic: "/ðə taɪp əv ˈpɜːrsən huː/"
    description:
      en: "Alternative pattern to describe typical behavior."
      ja: "典型的な行動を説明する別のパターン。"
      zh: "描述典型行為的另一種句型。"
    sentence:
      en: "She's the type of person who always brings homemade cookies to work."
      ja: "彼女は職場にいつも手作りクッキーを持ってくるような人です。"
      zh: "她是那類總是帶自製餅乾去上班的人。"

chat:
  conversations:
    - id: scenario-1-describing-a-friend
      title:
        en: "Describing a Friend"
        ja: "友達を描写する"
        zh: "描述朋友"
      messages:
        - role: partner
          text:
            en: "I heard you're meeting my friend Sarah this weekend. What kind of people do you usually get along with?"
            ja: "今週末、私の友達のサラに会うって聞いたよ。普段どんな人とうまくいくの？"
            zh: "聽說你這週末要見我朋友 Sarah。你通常跟什麼樣的人合得來？"
        - role: user
          text:
            en: "I tend to get along with people who are easy-going and don't take themselves too seriously."
            ja: "私はのんびりしていて、自分をあまり深刻に考えない人とうまくいく傾向があります。"
            zh: "我通常和隨和、不把自己看得太重的人合得來。"
        - role: partner
          text:
            en: "Oh, you'll love Sarah then! She's the kind of person who can laugh at anything."
            ja: "じゃあサラのこと気に入るよ！彼女は何でも笑えるタイプの人なんだ。"
            zh: "那你會喜歡 Sarah 的！她是那種什麼都能笑的人。"
        - role: user
          text:
            en: "That sounds great! I have a friend who loves coffee - does Sarah like cafes?"
            ja: "それはいいね！私にはコーヒー好きの友達がいるんだけど、サラはカフェが好き？"
            zh: "聽起來很棒！我有個喜歡咖啡的朋友——Sarah 喜歡咖啡廳嗎？"
        - role: partner
          text:
            en: "Absolutely! She's a total social butterfly. She knows the best cafes in town."
            ja: "もちろん！彼女は完全に社交的な人で、町で一番いいカフェを知ってるよ。"
            zh: "當然！她是個徹底的社交達人。她知道鎮上最棒的咖啡廳。"
        - role: user
          text:
            en: "Is she outgoing then? I'm quite introverted, so I hope we balance each other out."
            ja: "じゃあ彼女は社交的なの？私はかなり内向的だから、お互いにバランスが取れるといいな。"
            zh: "那她是外向的嗎？我很內向，希望我們能互相平衡。"
        - role: partner
          text:
            en: "Don't worry! She's also very thoughtful. She's the type of person who notices when someone needs space."
            ja: "心配しないで！彼女はとても思いやりもあるよ。誰かがスペースを必要としている時に気づくタイプの人なんだ。"
            zh: "別擔心！她也很體貼。她是那種會注意到別人需要空間的人。"
        - role: user
          text:
            en: "She sounds really down to earth. I bought a gift which I hope she'll like."
            ja: "彼女は本当に現実的そうだね。彼女が気に入ってくれるといいなと思うプレゼントを買ったんだ。"
            zh: "她聽起來很腳踏實地。我買了個禮物希望她會喜歡。"
        - role: partner
          text:
            en: "That's so sweet! She's definitely not the type who cares about expensive things. It's the thought that counts."
            ja: "優しいね！彼女は絶対に高価なものを気にするタイプじゃないよ。気持ちが大切だから。"
            zh: "真貼心！她絕對不是那種在意貴重東西的人。重要的是心意。"

    - id: scenario-2-the-new-colleague
      title:
        en: "The New Colleague"
        ja: "新しい同僚"
        zh: "新同事"
      messages:
        - role: partner
          text:
            en: "Did you meet the new colleague who joined our team last week? What's your impression?"
            ja: "先週チームに加わった新しい同僚に会った？どんな印象？"
            zh: "你見到上週加入我們團隊的新同事了嗎？你的印象如何？"
        - role: user
          text:
            en: "Yes! That's the colleague who sits next to me now. She seems very organized."
            ja: "うん！今私の隣に座っている同僚だよ。彼女はとても整理整頓されているみたい。"
            zh: "見到了！就是現在坐我旁邊的同事。她看起來很有條理。"
        - role: partner
          text:
            en: "Really? How can you tell? I only talked to her briefly."
            ja: "本当？どうしてわかるの？私は少ししか話してないんだ。"
            zh: "真的嗎？你怎麼看出來的？我只跟她簡短聊過。"
        - role: user
          text:
            en: "She's very punctual - she arrives exactly at 9 every day. And her desk is immaculate."
            ja: "彼女はとても時間厳守で、毎日ちょうど9時に到着する。そして机がピカピカなんだ。"
            zh: "她很準時——每天剛好9點到。而且她的桌子一塵不染。"
        - role: partner
          text:
            en: "Sounds like the opposite of Tom! He's so messy - you can never find anything on his desk."
            ja: "トムの正反対みたいだね！彼はすごくだらしなくて、机の上で何も見つからないんだ。"
            zh: "聽起來跟 Tom 完全相反！他很凌亂——你永遠在他桌上找不到東西。"
        - role: user
          text:
            en: "Ha! Tom is reliable though - he's the kind of person who always meets deadlines."
            ja: "はは！でもトムは信頼できるよ。彼はいつも締め切りを守るタイプの人なんだ。"
            zh: "哈！不過 Tom 很可靠——他是那種總是趕上截止日期的人。"
        - role: partner
          text:
            en: "True. What about the new colleague's personality? Is she easy-going or more strict?"
            ja: "確かに。新しい同僚の性格はどう？のんびりしてる、それとも厳格？"
            zh: "對。那新同事的個性呢？她是隨和還是比較嚴格？"
        - role: user
          text:
            en: "She seems ambitious but also down to earth. She mentioned wanting to lead a project someday."
            ja: "彼女は野心的だけど現実的にも見える。いつかプロジェクトをリードしたいって言ってたよ。"
            zh: "她看起來有野心但也很腳踏實地。她提到有一天想帶領一個專案。"
        - role: partner
          text:
            en: "That's great! We need more people who are ambitious. Is she a people person?"
            ja: "いいね！野心的な人がもっと必要だよ。彼女は人付き合いが上手なタイプ？"
            zh: "太好了！我們需要更多有野心的人。她善於交際嗎？"
        - role: user
          text:
            en: "I think she's a bit reserved at first, but she opens up quickly. She's not moody at all."
            ja: "最初は少し控えめだと思うけど、すぐに打ち解けるよ。全然気分屋じゃない。"
            zh: "我覺得她一開始有點矜持，但很快就會敞開心扉。她一點都不喜怒無常。"

    - id: scenario-3-personality-quiz
      title:
        en: "Personality Quiz"
        ja: "性格クイズ"
        zh: "個性測驗"
      messages:
        - role: partner
          text:
            en: "Let's do a fun personality quiz! First question: Would you call yourself a social butterfly or a couch potato?"
            ja: "楽しい性格クイズをしよう！最初の質問：自分のことを社交的な人とカウチポテト、どっちだと思う？"
            zh: "我們來做個有趣的個性測驗！第一題：你會說自己是社交達人還是沙發馬鈴薯？"
        - role: user
          text:
            en: "Honestly, I'm probably more of a couch potato on weekends, but I can be outgoing when I need to be."
            ja: "正直、週末はカウチポテト寄りだと思うけど、必要な時は社交的になれるよ。"
            zh: "老實說，我週末可能比較像沙發馬鈴薯，但需要的時候我也可以很外向。"
        - role: partner
          text:
            en: "Interesting! Next: Are you the kind of person who plans everything, or do you prefer being spontaneous?"
            ja: "面白い！次：あなたは全部計画するタイプの人？それとも自然に任せる方が好き？"
            zh: "有趣！下一題：你是那種計劃好一切的人，還是比較喜歡隨興？"
        - role: user
          text:
            en: "I'm quite organized when it comes to work, but with friends, I'm pretty easy-going."
            ja: "仕事に関してはかなり整理整頓されてるけど、友達といる時はかなりのんびりしてるよ。"
            zh: "工作上我很有條理，但和朋友在一起時我很隨和。"
        - role: partner
          text:
            en: "What about being stubborn? Do people ever say you're the type of person who never changes their mind?"
            ja: "頑固さについては？考えを絶対変えないタイプの人だって言われたことある？"
            zh: "固執呢？有人說過你是那種永遠不改變想法的人嗎？"
        - role: user
          text:
            en: "Ha! My family says I can be stubborn about small things, but I'm open to new ideas at work."
            ja: "はは！家族は小さいことには頑固になれるって言うけど、仕事では新しいアイデアに開かれてるよ。"
            zh: "哈！我家人說我對小事可能會固執，但在工作上我對新想法很開放。"
        - role: partner
          text:
            en: "Would you describe yourself as an old soul? Someone who is wise beyond their years?"
            ja: "自分のことを大人びた人だと思う？年齢以上に賢い人？"
            zh: "你會形容自己是老靈魂嗎？就是智慧超越年齡的人？"
        - role: user
          text:
            en: "Not really. I'm more of a people person who enjoys being around others and having fun."
            ja: "あまりそうじゃないかな。私はむしろ人付き合いが好きで、楽しむことが好きな人だよ。"
            zh: "不太算。我比較是善於交際的人，喜歡和別人在一起玩樂。"
        - role: partner
          text:
            en: "Last question: Are you reliable? The type who always keeps promises?"
            ja: "最後の質問：あなたは信頼できる？いつも約束を守るタイプ？"
            zh: "最後一題：你可靠嗎？那種總是信守承諾的人？"
        - role: user
          text:
            en: "I try to be! I'm the kind of person who hates being late or breaking commitments."
            ja: "そうなるよう努力してる！私は遅刻したり約束を破ったりするのが嫌いなタイプの人なんだ。"
            zh: "我努力做到！我是那種討厭遲到或違背承諾的人。"
        - role: partner
          text:
            en: "Perfect! Based on your answers, you seem like a reliable, easy-going people person with some couch potato tendencies!"
            ja: "完璧！回答から見ると、あなたはちょっとカウチポテト傾向のある、信頼できる、のんびりした、人付き合いが上手な人みたいだね！"
            zh: "完美！根據你的回答，你似乎是個可靠、隨和、善於交際的人，帶有一點沙發馬鈴薯傾向！"

quiz:
  questionsPerRound: 5
  xpReward: 25
`,ao=`# Chapter: Week 8 - Entertainment & Reviews
meta:
  id: entertainment-and-reviews
  title:
    en: "Entertainment & Reviews"
    ja: "エンターテインメントとレビュー"
    zh: "娛樂與評論"
  description:
    en: "Talk about movies, books, and shows like a pro! Master the -ED vs -ING adjective distinction and learn to give recommendations and reviews."
    ja: "映画、本、番組についてプロのように話そう！-EDと-ING形容詞の違いをマスターし、おすすめやレビューの仕方を学びましょう。"
    zh: "像專家一樣談論電影、書籍和節目！掌握 -ED 與 -ING 形容詞的區別，學會給予推薦和評論。"
  icon: "🎬"
  order: 8
  level: intermediate
  topics: [leisure]

words:
  # Review Vocabulary (Day 1 - Nouns/Adjectives)
  - id: masterpiece
    word:
      en: Masterpiece
      ja: 傑作
      zh: 傑作
    reading: "MAS-ter-pees"
    phonetic: "/ˈmæstərpiːs/"
    description:
      en: "A work of outstanding quality or skill."
      ja: "卓越した品質や技術の作品。"
      zh: "品質或技術出眾的作品。"
    sentence:
      en: "It's a masterpiece - absolutely gripping from start to finish."
      ja: "それは傑作です。最初から最後まで完全に引き込まれます。"
      zh: "這是一部傑作——從頭到尾都扣人心弦。"

  - id: gripping
    word:
      en: Gripping
      ja: 引き込まれる
      zh: 扣人心弦的
    reading: "GRIP-ing"
    phonetic: "/ˈɡrɪpɪŋ/"
    description:
      en: "So exciting that it holds your attention completely."
      ja: "とてもエキサイティングで、完全に注意を引きつける。"
      zh: "非常刺激，完全吸引你的注意力。"
    sentence:
      en: "The thriller was so gripping that I couldn't stop watching."
      ja: "そのスリラーはとても引き込まれて、見るのをやめられませんでした。"
      zh: "那部驚悚片太扣人心弦了，我停不下來。"

  - id: hilarious
    word:
      en: Hilarious
      ja: 爆笑の
      zh: 爆笑的
    reading: "hih-LAIR-ee-uhs"
    phonetic: "/hɪˈleriəs/"
    description:
      en: "Extremely funny."
      ja: "非常に面白い。"
      zh: "極度好笑。"
    sentence:
      en: "That comedy was hilarious - I laughed until I cried."
      ja: "そのコメディは爆笑でした。泣くまで笑いました。"
      zh: "那部喜劇太爆笑了——我笑到哭。"

  - id: thought-provoking
    word:
      en: Thought-provoking
      ja: 考えさせられる
      zh: 發人深省的
    reading: "THAWT-pruh-voh-king"
    phonetic: "/ˈθɔːt prəˌvoʊkɪŋ/"
    description:
      en: "Making you think deeply about something."
      ja: "何かについて深く考えさせる。"
      zh: "讓你對某事深思。"
    sentence:
      en: "That documentary was really thought-provoking - I'm still thinking about it."
      ja: "そのドキュメンタリーは本当に考えさせられました。まだ考えています。"
      zh: "那部紀錄片真的發人深省——我還在想著它。"

  - id: overrated
    word:
      en: Overrated
      ja: 過大評価された
      zh: 被高估的
    reading: "oh-ver-RAY-tid"
    phonetic: "/ˌoʊvərˈreɪtɪd/"
    description:
      en: "Given more praise than deserved."
      ja: "実際よりも高く評価されている。"
      zh: "得到比應得的更多讚揚。"
    sentence:
      en: "I found it a bit overrated, to be honest."
      ja: "正直なところ、ちょっと過大評価されていると思いました。"
      zh: "老實說，我覺得它有點被高估了。"

  - id: underwhelming
    word:
      en: Underwhelming
      ja: 期待外れの
      zh: 令人失望的
    reading: "uhn-der-WELM-ing"
    phonetic: "/ˌʌndərˈwelmɪŋ/"
    description:
      en: "Failing to impress or meet expectations."
      ja: "印象を与えられない、期待に応えられない。"
      zh: "未能給人留下深刻印象或達到期望。"
    sentence:
      en: "The sequel was pretty underwhelming compared to the original."
      ja: "続編はオリジナルに比べてかなり期待外れでした。"
      zh: "續集與原作相比相當令人失望。"

  # -ED/-ING Adjective Pairs (Day 2 - Verbs/Adjectives)
  - id: bored-boring
    word:
      en: Bored / Boring
      ja: 退屈している / 退屈な
      zh: 感到無聊的 / 無聊的
    reading: "bord / BOR-ing"
    phonetic: "/bɔːrd/ /ˈbɔːrɪŋ/"
    description:
      en: "Bored = how you feel; Boring = describes the thing."
      ja: "Bored = あなたの気持ち；Boring = 物事を描写する。"
      zh: "Bored = 你的感受；Boring = 描述事物。"
    sentence:
      en: "The movie was boring, so I was bored."
      ja: "映画が退屈だったので、私は退屈でした。"
      zh: "電影很無聊，所以我感到無聊。"

  - id: excited-exciting
    word:
      en: Excited / Exciting
      ja: ワクワクしている / ワクワクする
      zh: 興奮的 / 令人興奮的
    reading: "ik-SY-tid / ik-SY-ting"
    phonetic: "/ɪkˈsaɪtɪd/ /ɪkˈsaɪtɪŋ/"
    description:
      en: "Excited = how you feel; Exciting = describes the thing."
      ja: "Excited = あなたの気持ち；Exciting = 物事を描写する。"
      zh: "Excited = 你的感受；Exciting = 描述事物。"
    sentence:
      en: "I was so excited because the game was exciting."
      ja: "ゲームがワクワクするものだったので、とてもワクワクしました。"
      zh: "我非常興奮因為這場比賽很刺激。"

  - id: interested-interesting
    word:
      en: Interested / Interesting
      ja: 興味がある / 興味深い
      zh: 感興趣的 / 有趣的
    reading: "IN-ter-es-tid / IN-ter-es-ting"
    phonetic: "/ˈɪntrəstɪd/ /ˈɪntrəstɪŋ/"
    description:
      en: "Interested = how you feel; Interesting = describes the thing."
      ja: "Interested = あなたの気持ち；Interesting = 物事を描写する。"
      zh: "Interested = 你的感受；Interesting = 描述事物。"
    sentence:
      en: "I'm interested in sci-fi movies because they're so interesting."
      ja: "SF映画はとても興味深いので、興味があります。"
      zh: "我對科幻電影感興趣因為它們很有趣。"

  - id: fascinated-fascinating
    word:
      en: Fascinated / Fascinating
      ja: 魅了された / 魅力的な
      zh: 著迷的 / 迷人的
    reading: "FAS-ih-nay-tid / FAS-ih-nay-ting"
    phonetic: "/ˈfæsɪneɪtɪd/ /ˈfæsɪneɪtɪŋ/"
    description:
      en: "Fascinated = how you feel; Fascinating = describes the thing."
      ja: "Fascinated = あなたの気持ち；Fascinating = 物事を描写する。"
      zh: "Fascinated = 你的感受；Fascinating = 描述事物。"
    sentence:
      en: "That documentary was fascinating - I was completely fascinated."
      ja: "そのドキュメンタリーは魅力的で、完全に魅了されました。"
      zh: "那部紀錄片很迷人——我完全著迷了。"

  - id: disappointed-disappointing
    word:
      en: Disappointed / Disappointing
      ja: がっかりした / がっかりさせる
      zh: 失望的 / 令人失望的
    reading: "dis-uh-POIN-tid / dis-uh-POIN-ting"
    phonetic: "/ˌdɪsəˈpɔɪntɪd/ /ˌdɪsəˈpɔɪntɪŋ/"
    description:
      en: "Disappointed = how you feel; Disappointing = describes the thing."
      ja: "Disappointed = あなたの気持ち；Disappointing = 物事を描写する。"
      zh: "Disappointed = 你的感受；Disappointing = 描述事物。"
    sentence:
      en: "The ending was disappointing - I felt so disappointed."
      ja: "結末はがっかりさせるもので、とてもがっかりしました。"
      zh: "結局令人失望——我感到非常失望。"

  # Media Verbs (Day 5)
  - id: binge-watch
    word:
      en: Binge-watch
      ja: 一気見する
      zh: 追劇
    reading: "BINJ-woch"
    phonetic: "/bɪndʒ wɑːtʃ/"
    description:
      en: "Watch many episodes or a whole series in one sitting."
      ja: "一度に多くのエピソードや全シリーズを見る。"
      zh: "一次看很多集或整部劇。"
    sentence:
      en: "I binge-watched the entire season last weekend."
      ja: "先週末、シーズン全部を一気見しました。"
      zh: "我上週末追完了整季。"

  - id: spoil
    word:
      en: Spoil
      ja: ネタバレする
      zh: 劇透
    reading: "spoyl"
    phonetic: "/spɔɪl/"
    description:
      en: "Reveal important plot details, ruining the surprise."
      ja: "重要なプロット詳細を明かして驚きを台無しにする。"
      zh: "透露重要劇情細節，破壞驚喜。"
    sentence:
      en: "Don't spoil it for me! I haven't seen the finale yet."
      ja: "ネタバレしないで！まだ最終話見てないんだ。"
      zh: "別劇透！我還沒看完結篇。"

  - id: stream
    word:
      en: Stream
      ja: ストリーミングする
      zh: 串流
    reading: "streem"
    phonetic: "/striːm/"
    description:
      en: "Watch content online without downloading."
      ja: "ダウンロードせずにオンラインでコンテンツを見る。"
      zh: "不下載而在線上觀看內容。"
    sentence:
      en: "You can stream it on Netflix - no need to download."
      ja: "Netflixでストリーミングできるよ。ダウンロード不要だよ。"
      zh: "你可以在 Netflix 上串流——不用下載。"

  - id: subtitles
    word:
      en: Subtitles
      ja: 字幕
      zh: 字幕
    reading: "SUHB-ty-tuhlz"
    phonetic: "/ˈsʌbˌtaɪtəlz/"
    description:
      en: "Text at the bottom of the screen showing dialogue."
      ja: "セリフを表示する画面下部のテキスト。"
      zh: "螢幕底部顯示對話的文字。"
    sentence:
      en: "I prefer watching with subtitles - it helps me understand better."
      ja: "字幕付きで見る方が好きです。理解しやすくなります。"
      zh: "我比較喜歡看有字幕的——幫助我更好理解。"

  # Recommendation Phrases (Day 4)
  - id: must-watch
    word:
      en: Must-watch
      ja: 必見
      zh: 必看
    reading: "muhst-woch"
    phonetic: "/mʌst wɑːtʃ/"
    description:
      en: "Something so good that everyone should see it."
      ja: "みんなが見るべきほど良いもの。"
      zh: "好到每個人都應該看的東西。"
    sentence:
      en: "This documentary is a must-watch for anyone interested in history."
      ja: "このドキュメンタリーは歴史に興味がある人は必見です。"
      zh: "這部紀錄片是對歷史感興趣的人必看的。"

  - id: right-up-your-alley
    word:
      en: Right up your alley
      ja: あなた好み
      zh: 正合你的胃口
    reading: "ryt uhp yor AL-ee"
    phonetic: "/raɪt ʌp jɔːr ˈæli/"
    description:
      en: "Perfect for someone's taste or interests."
      ja: "誰かの趣味や興味にぴったり。"
      zh: "完全符合某人的口味或興趣。"
    sentence:
      en: "It's right up your alley - you would love it!"
      ja: "あなた好みだよ。きっと気に入るよ！"
      zh: "正合你的胃口——你會喜歡的！"

chat:
  conversations:
    - id: scenario-1-movie-night-discussion
      title:
        en: "Movie Night Discussion"
        ja: "映画鑑賞後の感想"
        zh: "電影之夜討論"
      messages:
        - role: partner
          text:
            en: "So, what did you think of the movie? I heard it's supposed to be a masterpiece."
            ja: "で、映画どうだった？傑作らしいって聞いたんだけど。"
            zh: "那麼，你覺得這部電影怎麼樣？我聽說它應該是部傑作。"
        - role: user
          text:
            en: "Honestly, the first half was boring, so I was quite bored. But then it got really exciting!"
            ja: "正直、前半は退屈で、かなり退屈だった。でもその後、本当にワクワクしたよ！"
            zh: "老實說，前半部很無聊，所以我蠻無聊的。但後來變得很刺激！"
        - role: partner
          text:
            en: "I know what you mean! I was so excited during the final scene. Did you find the plot confusing at all?"
            ja: "わかる！最後のシーンですごくワクワクした。プロットは混乱した？"
            zh: "我懂你意思！最後一幕我超興奮的。你覺得劇情有讓你困惑嗎？"
        - role: user
          text:
            en: "A little bit. Some parts were confusing, so I was confused about who the villain was at first."
            ja: "ちょっとね。いくつかの部分が混乱させるものだったから、最初は誰が悪役かわからなかった。"
            zh: "有一點。有些地方很讓人困惑，所以我一開始搞不清誰是反派。"
        - role: partner
          text:
            en: "That's the twist though! What about the documentary part? I found it fascinating."
            ja: "でもそれがどんでん返しだよ！ドキュメンタリーの部分は？私は魅力的だと思った。"
            zh: "那就是轉折啊！那紀錄片的部分呢？我覺得很迷人。"
        - role: user
          text:
            en: "That documentary was fascinating - I was completely fascinated by the historical details."
            ja: "そのドキュメンタリーは魅力的だった。歴史的な詳細に完全に魅了されたよ。"
            zh: "那部紀錄片很迷人——我完全被歷史細節迷住了。"
        - role: partner
          text:
            en: "Me too! Although some critics say the movie is overrated. What do you think?"
            ja: "私も！でも一部の批評家は映画が過大評価されてるって言ってるけど。どう思う？"
            zh: "我也是！雖然有些評論家說這電影被高估了。你怎麼想？"
        - role: user
          text:
            en: "I don't think it's overrated. It's gripping and thought-provoking. The ending left me amazed!"
            ja: "過大評価されてるとは思わない。引き込まれるし、考えさせられる。結末には驚いたよ！"
            zh: "我不覺得它被高估。它扣人心弦又發人深省。結局讓我驚嘆！"
        - role: partner
          text:
            en: "I felt the same way - the ending was amazing! So overall, worth watching?"
            ja: "同感！結末は素晴らしかった！全体的に、見る価値ある？"
            zh: "我也有同感——結局很精彩！所以整體來說，值得看嗎？"
        - role: user
          text:
            en: "Definitely! It's a must-watch. I wasn't disappointed at all - I was actually really impressed."
            ja: "絶対に！必見だよ。全然がっかりしなかった。むしろ本当に感動した。"
            zh: "絕對！必看的。我一點都不失望——我其實印象深刻。"

    - id: scenario-2-the-recommendation
      title:
        en: "The Recommendation"
        ja: "おすすめ"
        zh: "推薦"
      messages:
        - role: partner
          text:
            en: "I'm looking for something new to watch this weekend. Any recommendations?"
            ja: "今週末何か新しいもの見たいんだけど。何かおすすめある？"
            zh: "我在找這週末看的新東西。有什麼推薦嗎？"
        - role: user
          text:
            en: "You have to check out this new series on Netflix! I binge-watched the entire season last weekend."
            ja: "Netflixの新しいシリーズを見て！先週末、シーズン全部を一気見したんだ。"
            zh: "你一定要看看 Netflix 上這部新劇！我上週末追完了整季。"
        - role: partner
          text:
            en: "Really? What's it about? I'm interested in sci-fi and mystery shows."
            ja: "本当？何の話？私はSFとミステリー番組に興味があるんだ。"
            zh: "真的嗎？是關於什麼的？我對科幻和懸疑劇感興趣。"
        - role: user
          text:
            en: "It's right up your alley then! It's a sci-fi thriller - super gripping and thought-provoking."
            ja: "じゃああなた好みだよ！SFスリラーで、すごく引き込まれて考えさせられるよ。"
            zh: "那正合你的胃口！是部科幻驚悚片——超扣人心弦又發人深省。"
        - role: partner
          text:
            en: "Sounds interesting! Can I stream it easily? I don't want to download anything."
            ja: "面白そう！簡単にストリーミングできる？何もダウンロードしたくないんだ。"
            zh: "聽起來很有趣！可以輕鬆串流嗎？我不想下載任何東西。"
        - role: user
          text:
            en: "Yes, you can stream it on Netflix. I prefer watching with subtitles - it helps catch all the details."
            ja: "うん、Netflixでストリーミングできるよ。字幕付きで見るのが好きなんだ。詳細を全部把握できるから。"
            zh: "可以，你可以在 Netflix 上串流。我喜歡看有字幕的——幫助抓住所有細節。"
        - role: partner
          text:
            en: "Good tip! Don't spoil anything for me though! I hate knowing the ending in advance."
            ja: "いいヒント！でもネタバレしないでね！事前に結末を知るのは嫌なんだ。"
            zh: "好建議！不過別劇透給我！我討厭提前知道結局。"
        - role: user
          text:
            en: "Don't worry, I won't spoil it for you! Just trust me - you would love it. It's a must-watch."
            ja: "心配しないで、ネタバレしないよ！信じて。きっと気に入るよ。必見だから。"
            zh: "別擔心，我不會劇透的！相信我——你會喜歡的。必看的。"
        - role: partner
          text:
            en: "What about the acting? Is it convincing?"
            ja: "演技はどう？説得力ある？"
            zh: "演技呢？有說服力嗎？"
        - role: user
          text:
            en: "The acting is amazing! The lead actress was nominated for an award. You won't be disappointed."
            ja: "演技は素晴らしい！主演女優は賞にノミネートされたんだ。がっかりしないよ。"
            zh: "演技很精彩！女主角還被提名獎項。你不會失望的。"

    - id: scenario-3-the-critic
      title:
        en: "The Critic"
        ja: "批評家"
        zh: "評論家"
      messages:
        - role: partner
          text:
            en: "What kind of movies are you interested in? I'm curious about your taste."
            ja: "どんな映画に興味がある？あなたの好みが気になるんだ。"
            zh: "你對什麼類型的電影感興趣？我很好奇你的品味。"
        - role: user
          text:
            en: "I'm interested in sci-fi movies and documentaries. Action films can be entertaining but often feel predictable."
            ja: "SF映画とドキュメンタリーに興味があるよ。アクション映画は楽しめるけど、よく予測可能に感じる。"
            zh: "我對科幻電影和紀錄片感興趣。動作片可以很有娛樂性但常常感覺可預測。"
        - role: partner
          text:
            en: "Have you seen any good documentaries recently? I want something thought-provoking."
            ja: "最近いいドキュメンタリー見た？考えさせられるものが見たいんだ。"
            zh: "你最近有看到什麼好的紀錄片嗎？我想要發人深省的。"
        - role: user
          text:
            en: "Yes! There's one about climate change that was fascinating. I was fascinated by the research they showed."
            ja: "うん！気候変動についてのがあって、魅力的だったよ。見せてくれた研究に魅了されたんだ。"
            zh: "有！有一部關於氣候變遷的很迷人。我被他們展示的研究迷住了。"
        - role: partner
          text:
            en: "What makes a movie disappointing for you? When do you feel disappointed?"
            ja: "何が映画をがっかりさせる？いつがっかりする？"
            zh: "什麼讓一部電影令人失望？你什麼時候感到失望？"
        - role: user
          text:
            en: "I feel disappointed when the ending is underwhelming after a great build-up. That's so disappointing!"
            ja: "素晴らしい盛り上がりの後に結末が期待外れだとがっかりする。それはすごくがっかりするんだ！"
            zh: "當精彩的鋪陳後結局卻令人失望時我會感到失望。那真的很令人失望！"
        - role: partner
          text:
            en: "I totally agree. What about horror movies? Are you terrified easily?"
            ja: "完全に同意。ホラー映画は？簡単に怖がる？"
            zh: "我完全同意。恐怖片呢？你容易被嚇到嗎？"
        - role: user
          text:
            en: "Horror movies are terrifying! I get terrified during jump scares, but I find psychological horror more interesting."
            ja: "ホラー映画は恐ろしい！ジャンプスケアでは怖くなるけど、サイコホラーの方が興味深いと思う。"
            zh: "恐怖片很可怕！驚嚇畫面會嚇到我，但我覺得心理恐怖更有趣。"
        - role: partner
          text:
            en: "Do you think most blockbusters are overrated these days?"
            ja: "最近のほとんどの大作映画は過大評価されてると思う？"
            zh: "你覺得現在大部分大片都被高估了嗎？"
        - role: user
          text:
            en: "Some are overrated, yes. I find sequels underwhelming compared to originals. But there are still some hilarious comedies!"
            ja: "いくつかは過大評価されてる、うん。続編はオリジナルに比べて期待外れだと思う。でもまだ爆笑コメディもあるよ！"
            zh: "有些是被高估了，對。我覺得續集比原作令人失望。但還是有一些爆笑的喜劇！"
        - role: partner
          text:
            en: "What's the last movie that left you amazed?"
            ja: "最後に驚かされた映画は何？"
            zh: "最後一部讓你驚嘆的電影是什麼？"
        - role: user
          text:
            en: "A Korean thriller last month - it was amazing! The plot twists were incredible. Definitely a masterpiece."
            ja: "先月の韓国スリラー。素晴らしかった！どんでん返しが信じられなかった。間違いなく傑作だよ。"
            zh: "上個月的一部韓國驚悚片——太精彩了！劇情轉折令人難以置信。絕對是傑作。"

quiz:
  questionsPerRound: 5
  xpReward: 25
`,ro=`# Chapter: Week 9 - Giving Reasons
# Connectors for explaining the "why" behind an opinion.
# Structure: state your view -> give a reason -> wrap up or ask back.
meta:
  id: giving-reasons
  title:
    en: "Giving Reasons"
    ja: "理由を伝える"
    zh: "說出你的理由"
  description:
    en: "Back up your opinions with clear reasons using connectors like because, since, due to, so that and on top of that."
    ja: "because、since、due to、so that、on top of that などのつなぎ言葉で、意見に理由を添えて伝えましょう。"
    zh: "用 because、since、due to、so that、on top of that 等連接詞，讓你的看法有理由、有條理。"
  icon: "💡"
  order: 9
  level: intermediate
  topics: [opinion]

words:
  # Structure
  - id: opinion-reason-wrap-up
    word:
      en: "Opinion → Reason → Wrap-up"
      ja: "意見 → 理由 → まとめ"
      zh: "看法 → 理由 → 收尾"
    reading: "uh-PIN-yuhn, REE-zuhn, RAP-uhp"
    phonetic: "/əˈpɪnjən ˈriːzən ˈræpʌp/"
    description:
      en: "A simple three-step structure: state your view, explain why, then wrap up or ask the other person."
      ja: "3ステップの型：意見を言う → 理由を説明する → まとめるか相手に聞き返す。"
      zh: "三步驟：先講看法，再說理由，最後收尾或反問對方。"
    sentence:
      en: "I think we should move the launch to May, because the testing isn't finished yet. What do you think?"
      ja: "テストがまだ終わっていないので、リリースは5月にずらすべきだと思います。どう思いますか？"
      zh: "我覺得上線應該延到五月，因為測試還沒做完。你覺得呢？"

  # Cause
  - id: because
    word:
      en: because
      ja: なぜなら・〜だから
      zh: 因為
    reading: "bih-KAWZ"
    phonetic: "/bɪˈkɔːz/"
    description:
      en: "The most common way to give a reason. Followed by a full clause (subject + verb)."
      ja: "理由を言う最も一般的な言い方。後ろには文（主語＋動詞）が続く。"
      zh: "最常用的理由連接詞。後面接完整句子（主詞＋動詞）。"
    sentence:
      en: "I prefer working from home because I can focus better."
      ja: "集中しやすいので、在宅勤務のほうが好きです。"
      zh: "我比較喜歡在家工作，因為比較能專心。"

  - id: since
    word:
      en: since
      ja: 〜なので（明らかな理由）
      zh: 既然・由於（理由很明顯）
    reading: "sins"
    phonetic: "/sɪns/"
    description:
      en: "Gives a reason that is already clear or known to everyone. Often starts the sentence."
      ja: "誰もがすでにわかっている理由を言うときに使う。文頭に来ることが多い。"
      zh: "用在大家都已經知道、很明顯的理由。常放在句首。"
    sentence:
      en: "Since everyone is here, let's start the meeting."
      ja: "全員そろったので、会議を始めましょう。"
      zh: "既然大家都到了，我們開始開會吧。"

  - id: due-to
    word:
      en: due to
      ja: 〜が原因で（フォーマル）
      zh: 由於（較正式）
    reading: "DOO too"
    phonetic: "/ˈduː tuː/"
    description:
      en: "Formal. Must be followed by a noun, not a clause. ✗ due to it rained → ✓ due to the rain."
      ja: "フォーマル。後ろは名詞のみで、文は続かない。✗ due to it rained → ✓ due to the rain"
      zh: "較正式。後面只能接名詞，不能接句子。✗ due to it rained → ✓ due to the rain"
    sentence:
      en: "The flight was delayed due to bad weather."
      ja: "悪天候のため、フライトが遅れました。"
      zh: "班機因為天候不佳而延誤。"

  - id: because-of
    word:
      en: because of
      ja: 〜のせいで・〜のおかげで
      zh: 因為（後接名詞）
    reading: "bih-KAWZ uhv"
    phonetic: "/bɪˈkɔːz əv/"
    description:
      en: "Same grammar as due to (noun after it), but more casual. ✗ because of I was tired → ✓ because I was tired."
      ja: "due to と同じく後ろは名詞。より口語的。✗ because of I was tired → ✓ because I was tired"
      zh: "跟 due to 一樣後面接名詞，但比較口語。✗ because of I was tired → ✓ because I was tired"
    sentence:
      en: "We stayed inside because of the typhoon."
      ja: "台風のせいで家の中にいました。"
      zh: "因為颱風，我們待在室內。"

  - id: as
    word:
      en: as
      ja: 〜なので
      zh: 由於・因為
    reading: "az"
    phonetic: "/æz/"
    description:
      en: "A slightly formal way to give a reason, usually at the start of the sentence, with the result after it."
      ja: "やや改まった理由の言い方。文頭に置き、後ろに結果が来ることが多い。"
      zh: "稍微正式的說理由方式，通常放句首，後面接結果。"
    sentence:
      en: "As the office is closed on Friday, we'll meet online."
      ja: "金曜日はオフィスが閉まっているので、オンラインで会いましょう。"
      zh: "由於週五辦公室不開，我們改成線上開會。"

  # Result
  - id: so
    word:
      en: so
      ja: だから・それで
      zh: 所以
    reading: "soh"
    phonetic: "/soʊ/"
    description:
      en: "Shows the result. Reason first, then 'so', then what happened."
      ja: "結果を示す。理由 → so → 起きたこと、の順。"
      zh: "帶出結果。先講原因，再用 so 接結果。"
    sentence:
      en: "The client loved the demo, so we got the contract."
      ja: "クライアントがデモを気に入ったので、契約が取れました。"
      zh: "客戶很喜歡展示，所以我們拿到合約了。"

  - id: which-is-why
    word:
      en: which is why
      ja: だからこそ
      zh: 這就是為什麼
    reading: "wich iz wy"
    phonetic: "/wɪtʃ ɪz waɪ/"
    description:
      en: "Links a fact to its result in one smooth sentence. Sounds natural in meetings."
      ja: "事実とその結果を一文でなめらかにつなぐ。会議でも自然。"
      zh: "把一件事和它的結果接成一句，開會時聽起來很自然。"
    sentence:
      en: "Our users are mostly on phones, which is why we redesigned the mobile app first."
      ja: "ユーザーのほとんどがスマホなので、まずモバイルアプリを作り直しました。"
      zh: "我們的使用者大多用手機，這就是為什麼我們先重新設計手機版。"

  # Purpose
  - id: in-order-to
    word:
      en: in order to
      ja: 〜するために（フォーマル）
      zh: 為了（較正式）
    reading: "in OR-der too"
    phonetic: "/ɪn ˈɔːrdər tuː/"
    description:
      en: "Formal way to show your purpose. Followed by a base verb."
      ja: "目的を表すフォーマルな言い方。後ろは動詞の原形。"
      zh: "表達目的的正式說法，後面接原形動詞。"
    sentence:
      en: "We cut the meeting to 30 minutes in order to save time."
      ja: "時間を節約するために、会議を30分に短縮しました。"
      zh: "為了節省時間，我們把會議縮短成 30 分鐘。"

  - id: to-purpose
    word:
      en: to (purpose)
      ja: 〜するために（口語）
      zh: 為了（口語）
    reading: "too"
    phonetic: "/tuː/"
    description:
      en: "The everyday version of 'in order to'. Same meaning, shorter."
      ja: "in order to の日常会話版。意味は同じで短い。"
      zh: "in order to 的口語版，意思一樣，比較短。"
    sentence:
      en: "I joined a running club to meet new people."
      ja: "新しい人と知り合うためにランニングクラブに入りました。"
      zh: "我加入跑步社是為了認識新朋友。"

  - id: so-that
    word:
      en: so that
      ja: 〜できるように
      zh: 為了能夠・以便
    reading: "soh that"
    phonetic: "/soʊ ðæt/"
    description:
      en: "Shows the goal you intended. Compare: 'so that' = what you planned; 'so' = what happened as a result."
      ja: "意図した目的を表す。so that ＝意図、so ＝結果として起きたこと。"
      zh: "表達原本想達成的目的。比較：so that＝本來的打算；so＝事後的結果。"
    sentence:
      en: "I sent the slides early so that everyone could prepare questions."
      ja: "みんなが質問を準備できるように、スライドを早めに送りました。"
      zh: "我提早寄出簡報，好讓大家可以先準備問題。"

  # Adding reasons
  - id: another-reason-is
    word:
      en: another reason is
      ja: もう一つの理由は
      zh: 另一個原因是
    reading: "uh-NUH-ther REE-zuhn iz"
    phonetic: "/əˈnʌðər ˈriːzən ɪz/"
    description:
      en: "Adds a second, separate reason. Use it at the start of a sentence."
      ja: "別の理由を追加する。文頭で使う。"
      zh: "加上第二個理由。放在句首。"
    sentence:
      en: "I like this neighborhood because it's quiet. Another reason is that the rent is reasonable."
      ja: "静かなのでこの地域が好きです。もう一つの理由は家賃が手頃なことです。"
      zh: "我喜歡這一區，因為很安靜。另一個原因是房租還算合理。"

  - id: plus
    word:
      en: plus
      ja: それに
      zh: 而且・再加上
    reading: "pluhs"
    phonetic: "/plʌs/"
    description:
      en: "A casual way to add one more point."
      ja: "もう一つ付け加えるカジュアルな言い方。"
      zh: "口語地再補一個理由。"
    sentence:
      en: "This café is great. The coffee is strong, plus the Wi-Fi is fast."
      ja: "このカフェはいいよ。コーヒーが濃いし、それにWi-Fiも速い。"
      zh: "這家咖啡廳很棒，咖啡很濃，而且 Wi-Fi 很快。"

  - id: also
    word:
      en: also
      ja: また
      zh: 也・另外
    reading: "AWL-soh"
    phonetic: "/ˈɔːlsoʊ/"
    description:
      en: "Neutral and very common. Works in both casual and work conversations."
      ja: "中立的でよく使う。日常でも仕事でも使える。"
      zh: "中性、最常用，聊天和工作都適合。"
    sentence:
      en: "The new schedule is more flexible. Also, it reduces overtime."
      ja: "新しいスケジュールはより柔軟です。また、残業も減ります。"
      zh: "新的排班比較有彈性，另外也能減少加班。"

  - id: on-top-of-that
    word:
      en: on top of that
      ja: その上
      zh: 更棒的是・除此之外
    reading: "on TOP uhv that"
    phonetic: "/ɑːn ˈtɑːp əv ðæt/"
    description:
      en: "Adds an extra point with emphasis, often something surprising. Use it at the start of a sentence."
      ja: "強調して追加する。意外な点によく使う。文頭で使う。"
      zh: "加強語氣再補一點，常用來帶出令人意外的好處。放在句首。"
    sentence:
      en: "The hotel was close to the station. On top of that, they upgraded our room for free."
      ja: "ホテルは駅に近かった。その上、部屋を無料でアップグレードしてくれた。"
      zh: "飯店離車站很近，更棒的是還免費幫我們升級房間。"

  # Wrap-up
  - id: whats-your-take
    word:
      en: "What's your take?"
      ja: あなたの意見は？
      zh: 你怎麼看？
    reading: "wuts yor TAYK"
    phonetic: "/wʌts jɔːr teɪk/"
    description:
      en: "Invites the other person to share their view after you give yours. Keeps the conversation going."
      ja: "自分の意見を言った後、相手に意見を求める。会話が続く。"
      zh: "講完自己的看法後，邀請對方分享，讓對話繼續。"
    sentence:
      en: "I'd keep the current design, since users already know it. What's your take?"
      ja: "ユーザーがもう慣れているので、今のデザインを残したいです。あなたはどう思いますか？"
      zh: "我會保留現在的設計，因為使用者已經習慣了。你怎麼看？"

chat:
  conversations:
    - id: reasons-1-team-meeting
      title:
        en: "Team Meeting: Moving a Deadline"
        ja: "チーム会議：締め切りの変更"
        zh: "團隊會議：要不要延後期限"
      messages:
        - role: partner
          text:
            en: "We're planning to release the new feature next Friday. Any concerns?"
            ja: "来週の金曜日に新機能をリリースする予定です。何か懸念はありますか？"
            zh: "我們打算下週五上線新功能。有什麼顧慮嗎？"
        - role: user
          text:
            en: "I think we should move it to the following week, because we haven't finished testing on older phones."
            ja: "古いスマホでのテストが終わっていないので、翌週にずらすべきだと思います。"
            zh: "我覺得應該延到下一週，因為舊手機的測試還沒做完。"
        - role: partner
          text:
            en: "Hmm, but marketing has already announced the date."
            ja: "うーん、でもマーケティングがもう日付を発表しているんだ。"
            zh: "嗯，但行銷已經公布日期了。"
        - role: user
          text:
            en: "I understand. Another reason is that support is short-staffed next week due to the holiday."
            ja: "わかります。もう一つの理由は、祝日のせいで来週はサポートの人手が足りないことです。"
            zh: "我了解。另一個原因是下週因為連假，客服人力不足。"
        - role: partner
          text:
            en: "That's a fair point. So what would you suggest?"
            ja: "それはもっともだね。じゃあ、どうすればいいと思う？"
            zh: "有道理。那你建議怎麼做？"
        - role: user
          text:
            en: "We could release it to 10% of users first so that we can catch problems early. What's your take?"
            ja: "問題を早く見つけられるように、まず10%のユーザーに公開するのはどうでしょう。どう思いますか？"
            zh: "我們可以先開放給 10% 的使用者，這樣才能及早發現問題。你怎麼看？"

    - id: reasons-2-movie-night
      title:
        en: "Chatting About a Movie"
        ja: "映画について話す"
        zh: "跟朋友聊電影"
      messages:
        - role: partner
          text:
            en: "So, did you like the movie? I couldn't tell during the ending!"
            ja: "で、映画はどうだった？ラストのとき、表情からわからなかったよ！"
            zh: "所以你喜歡那部電影嗎？結局的時候我看不出你的反應！"
        - role: user
          text:
            en: "I really liked it, because the main character felt so real."
            ja: "すごく良かった。主人公がとてもリアルに感じられたから。"
            zh: "我很喜歡，因為主角感覺很真實。"
        - role: partner
          text:
            en: "Really? I thought the story was a bit slow."
            ja: "本当？ストーリーがちょっと遅いと思ったけど。"
            zh: "真的嗎？我覺得劇情有點慢。"
        - role: user
          text:
            en: "Maybe, but the music was amazing. Plus, the last scene was filmed in my hometown!"
            ja: "そうかもね。でも音楽が最高だった。それに、ラストシーンは私の地元で撮影されたんだよ！"
            zh: "可能吧，但配樂超棒。而且最後一幕是在我家鄉拍的！"
        - role: partner
          text:
            en: "No way! That's why you were smiling at the end."
            ja: "うそ！だから最後に笑ってたんだ。"
            zh: "真的假的！難怪你最後在笑。"
        - role: user
          text:
            en: "Exactly. I'd watch it again. What did you think of the music?"
            ja: "そうなの。もう一回観たいな。音楽はどう思った？"
            zh: "沒錯。我會想再看一次。你覺得配樂怎麼樣？"

    - id: reasons-3-why-english
      title:
        en: "Why Are You Learning English?"
        ja: "なぜ英語を学んでいるの？"
        zh: "你為什麼學英文？"
      messages:
        - role: partner
          text:
            en: "I'm curious — why did you start learning English?"
            ja: "気になるんだけど、なんで英語を勉強し始めたの？"
            zh: "我很好奇，你為什麼開始學英文？"
        - role: user
          text:
            en: "Mostly for work. I started taking lessons so that I could speak up more in meetings."
            ja: "主に仕事のため。会議でもっと発言できるように、レッスンを受け始めたんだ。"
            zh: "主要是為了工作。我開始上課，是為了在開會時能多發言。"
        - role: partner
          text:
            en: "That makes sense. Is it working?"
            ja: "なるほど。効果はある？"
            zh: "有道理。有效果嗎？"
        - role: user
          text:
            en: "Slowly! Since my team is international now, I practice every day. On top of that, I watch shows without subtitles."
            ja: "少しずつね！チームが国際的になったので、毎日練習してる。その上、字幕なしで番組も観てるよ。"
            zh: "慢慢有！既然現在團隊是跨國的，我每天都練習。除此之外，我也會看沒字幕的影集。"
        - role: partner
          text:
            en: "Wow, no subtitles? That's impressive."
            ja: "えっ、字幕なし？すごいね。"
            zh: "哇，沒有字幕？好厲害。"
        - role: user
          text:
            en: "Well, sometimes I turn them back on! What about you — are you learning anything new?"
            ja: "まあ、たまに字幕をつけ直すけどね！あなたは？何か新しいことを学んでる？"
            zh: "嗯，有時候還是會把字幕打開啦！你呢？最近有在學什麼新東西嗎？"

quiz:
  questionsPerRound: 5
  xpReward: 25
  # Optional fill-in-the-blank questions. Prototypes may use these; the
  # default quiz ignores them and generates meaning → word questions.
  cloze:
    - sentence: "I was late ___ the traffic."
      options: ["due to", "because", "so that", "plus"]
      answer: "due to"
      explain:
        en: "'the traffic' is a noun, so use 'due to' (or 'because of'). 'because' needs a full clause."
        ja: "the traffic は名詞なので due to（または because of）。because の後ろには文が必要。"
        zh: "the traffic 是名詞，所以用 due to（或 because of）。because 後面要接完整句子。"
    - sentence: "I was late ___ the train stopped for an hour."
      options: ["because", "due to", "because of", "in order to"]
      answer: "because"
      explain:
        en: "'the train stopped…' is a full clause (subject + verb), so use 'because'."
        ja: "the train stopped… は文（主語＋動詞）なので because。"
        zh: "the train stopped… 是完整句子（主詞＋動詞），所以用 because。"
    - sentence: "___ it's already 6 p.m., let's finish this tomorrow."
      options: ["Since", "Due to", "So that", "Plus"]
      answer: "Since"
      explain:
        en: "The reason is obvious to everyone (it's 6 p.m.), and it starts the sentence — 'Since' fits best."
        ja: "誰が見ても明らかな理由で文頭にあるので Since が自然。"
        zh: "理由大家都知道（已經六點了），又放在句首，用 Since 最自然。"
    - sentence: "I left early ___ I could catch the last bus."
      options: ["so that", "so", "because of", "plus"]
      answer: "so that"
      explain:
        en: "Catching the bus was your goal when you decided to leave — that's purpose, so 'so that'."
        ja: "バスに間に合うことが出発時の目的なので so that。"
        zh: "趕上公車是你提早走的目的，表達目的用 so that。"
    - sentence: "It rained all weekend, ___ we stayed home and watched movies."
      options: ["so", "so that", "in order to", "due to"]
      answer: "so"
      explain:
        en: "Staying home is the result of the rain, not a plan — use 'so'."
        ja: "家にいたのは雨の結果で、目的ではないので so。"
        zh: "待在家是下雨造成的結果，不是原本的目的，所以用 so。"
    - sentence: "We moved the meeting online ___ save travel time."
      options: ["to", "so", "because", "since"]
      answer: "to"
      explain:
        en: "Purpose + base verb (save) → 'to' or 'in order to'."
        ja: "目的＋動詞の原形（save）なので to（または in order to）。"
        zh: "目的＋原形動詞（save），用 to（或 in order to）。"
    - sentence: "The apartment is near my office. ___, the rent is cheap."
      options: ["On top of that", "Due to", "So that", "Because of"]
      answer: "On top of that"
      explain:
        en: "You're adding a second, extra point at the start of a sentence — 'On top of that'."
        ja: "文頭でもう一つ良い点を追加しているので On top of that。"
        zh: "在句首再補一個優點，用 On top of that。"
    - sentence: "Our biggest users are students, ___ we offer a discount in September."
      options: ["which is why", "so that", "due to", "in order to"]
      answer: "which is why"
      explain:
        en: "The second part is the result of the first fact — 'which is why' links them in one sentence."
        ja: "後半は前半の事実の結果なので which is why でつなぐ。"
        zh: "後半是前半事實造成的結果，用 which is why 接成一句。"
`,so=`# Chapter: Week 10 - Status Updates & Blockers
# Phrases for telling your team where your work stands: what's done,
# what's next, and what's stopping you.
# Structure: Done -> Next -> Blocker (then ask for help if you need it).
meta:
  id: status-updates
  title:
    en: "Status Updates & Blockers"
    ja: "進捗報告と困りごと"
    zh: "回報進度與卡關"
  description:
    en: "Tell your team where your work stands: what you've finished, what's next, and what's blocking you. Useful for stand-ups, 1-on-1s and quick chat updates."
    ja: "終わったこと、次にやること、止まっていることを短く伝えましょう。朝会や 1on1、チャットでの進捗報告に使えます。"
    zh: "簡短講清楚：做完了什麼、接下來做什麼、卡在哪裡。站會、一對一和群組回報進度都用得到。"
  icon: "update"
  order: 10
  level: intermediate
  topics: [status, work-report]

words:
  # Structure
  - id: done-next-blocker
    word:
      en: "Done → Next → Blocker"
      ja: "完了 → 次 → 困りごと"
      zh: "做完 → 接下來 → 卡關"
    reading: "DUN, NEKST, BLOK-er"
    phonetic: "/dʌn nekst ˈblɑːkər/"
    description:
      en: "A three-part status update: what you finished, what you'll do next, and what's stopping you. Keep each part to one sentence."
      ja: "進捗報告の3つの型：終わったこと → 次にやること → 止まっていること。それぞれ一文で十分。"
      zh: "回報進度的三段式：做完什麼 → 接下來做什麼 → 卡在哪裡。每段一句就夠。"
    sentence:
      en: "I've finished the login page. Next, I'll fix the search bug. I'm blocked by the missing API key."
      ja: "ログイン画面は終わりました。次は検索のバグを直します。API キーがまだ届いていないので止まっています。"
      zh: "登入頁做完了。接下來要修搜尋的 bug。目前卡在還沒拿到 API key。"

  # Opening
  - id: quick-update
    word:
      en: "Quick update"
      ja: 簡単に報告です
      zh: 跟大家更新一下
    reading: "KWIK UP-dayt"
    phonetic: "/kwɪk ˈʌpdeɪt/"
    description:
      en: "A short, friendly way to start a status message in a meeting or in chat. Often followed by a colon."
      ja: "会議やチャットで進捗を伝え始める、短くて感じのいい言い方。後ろにコロンを付けることが多い。"
      zh: "開會或在群組裡開始回報進度的簡短說法，後面常接冒號。"
    sentence:
      en: "Quick update: the client signed the contract this morning."
      ja: "簡単に報告です。今朝、クライアントが契約にサインしました。"
      zh: "跟大家更新一下：客戶今天早上簽約了。"

  # Done
  - id: ive-finished
    word:
      en: "I've finished"
      ja: 〜が終わりました
      zh: 我已經做完了
    reading: "ayv FIN-isht"
    phonetic: "/aɪv ˈfɪnɪʃt/"
    description:
      en: "Present perfect: the work is done and the result matters now. With a past time word, use the past tense: ✗ I've finished it yesterday → ✓ I finished it yesterday."
      ja: "現在完了：作業が終わり、その結果が今につながっている。過去の時間を言うときは過去形。✗ I've finished it yesterday → ✓ I finished it yesterday"
      zh: "現在完成式：事情做完了，結果跟現在有關。如果講到過去的時間，要用過去式。✗ I've finished it yesterday → ✓ I finished it yesterday"
    sentence:
      en: "I've finished the first draft of the proposal, so you can review it anytime."
      ja: "企画書の初稿が終わったので、いつでも確認してください。"
      zh: "提案的初稿我已經寫好了，你隨時可以看。"

  - id: so-far
    word:
      en: so far
      ja: 今のところ
      zh: 到目前為止
    reading: "soh FAR"
    phonetic: "/soʊ ˈfɑːr/"
    description:
      en: "Shows progress up to now, with more still to come. Usually used with the present perfect."
      ja: "今までの進み具合を表し、まだ続きがあることを示す。現在完了と一緒に使うことが多い。"
      zh: "表示到現在為止的進度，後面還沒做完。通常搭配現在完成式。"
    sentence:
      en: "So far, we've tested about 80% of the pages."
      ja: "今のところ、ページの約8割をテストしました。"
      zh: "到目前為止，我們大概測了八成的頁面。"

  # In progress
  - id: im-working-on
    word:
      en: "I'm working on"
      ja: 〜に取り組んでいます
      zh: 我正在處理
    reading: "aym WER-king on"
    phonetic: "/aɪm ˈwɜːrkɪŋ ɑːn/"
    description:
      en: "Says what you're doing right now. Follow it with a noun or a verb + -ing. ✗ I'm working on fix the bug → ✓ I'm working on fixing the bug."
      ja: "今やっていることを言う。後ろは名詞か動詞の -ing 形。✗ I'm working on fix the bug → ✓ I'm working on fixing the bug"
      zh: "講你現在手上在做的事，後面接名詞或動詞 -ing。✗ I'm working on fix the bug → ✓ I'm working on fixing the bug"
    sentence:
      en: "I'm working on the budget slides for Thursday's meeting."
      ja: "木曜の会議用の予算スライドに取り組んでいます。"
      zh: "我正在做週四開會要用的預算簡報。"

  - id: almost-done
    word:
      en: almost done
      ja: もうすぐ終わる
      zh: 快好了
    reading: "AWL-mohst DUN"
    phonetic: "/ˈɔːlmoʊst dʌn/"
    description:
      en: "Most of the work is finished. Add 'with' + the task: I'm almost done with the report."
      ja: "ほとんど終わっている。作業名を言うときは with を付ける：I'm almost done with the report."
      zh: "大部分做完了。要講是哪件事就加 with：I'm almost done with the report."
    sentence:
      en: "I'm almost done with the translation. I just need to check the numbers."
      ja: "翻訳はもうすぐ終わります。あとは数字を確認するだけです。"
      zh: "翻譯快好了，只剩數字要再核對一下。"

  - id: on-track
    word:
      en: on track
      ja: 予定どおり
      zh: 進度正常
    reading: "on TRAK"
    phonetic: "/ɑːn ˈtræk/"
    description:
      en: "Everything is going as planned and you'll meet the deadline. 'We're on track for Friday.'"
      ja: "計画どおりに進んでいて、締め切りに間に合う。We're on track for Friday."
      zh: "一切照計畫走，期限趕得上。We're on track for Friday."
    sentence:
      en: "We're still on track to launch the new website on June 3."
      ja: "新しいウェブサイトは、予定どおり6月3日に公開できそうです。"
      zh: "新網站還是照進度，六月三號上線。"

  - id: behind-schedule
    word:
      en: behind schedule
      ja: 予定より遅れている
      zh: 進度落後
    reading: "bih-HYND SKEJ-ool"
    phonetic: "/bɪˈhaɪnd ˈskedʒuːl/"
    description:
      en: "Slower than planned. Say how much and why, then give a new plan: 'We're two days behind schedule because…'"
      ja: "予定より遅れている。どれくらい遅れているか、理由、次の対応までセットで伝えるとよい。"
      zh: "比原本計畫慢。最好一起講落後多少、原因，還有接下來怎麼補。"
    sentence:
      en: "We're about two days behind schedule because the vendor sent the files late."
      ja: "業者からのファイルが遅れたので、予定より2日ほど遅れています。"
      zh: "因為廠商檔案晚給，我們進度大概落後兩天。"

  # Blockers
  - id: blocked-by
    word:
      en: blocked by
      ja: 〜のせいで止まっている
      zh: 卡在
    reading: "BLOKT by"
    phonetic: "/blɑːkt baɪ/"
    description:
      en: "Something outside your control is stopping your work. Name the thing: 'I'm blocked by the missing login details.'"
      ja: "自分ではどうにもできない理由で作業が止まっている。原因をはっきり言う。"
      zh: "因為你控制不了的事情，工作停住了。要講清楚是被什麼卡住。"
    sentence:
      en: "I can't test the payment page yet. I'm blocked by the missing test account."
      ja: "決済画面のテストはまだできません。テスト用アカウントがないので止まっています。"
      zh: "付款頁還沒辦法測，因為卡在還沒有測試帳號。"

  - id: waiting-on
    word:
      en: waiting on
      ja: 〜待ち
      zh: 在等
    reading: "WAY-ting on"
    phonetic: "/ˈweɪtɪŋ ɑːn/"
    description:
      en: "Common at work for 'waiting for' something you need from another person or team."
      ja: "仕事でよく使う「〜待ち」。ほかの人やチームからもらうものを待っているとき。"
      zh: "職場常用，意思跟 waiting for 一樣，指在等別人或其他部門給你東西。"
    sentence:
      en: "I'm still waiting on the final numbers from finance."
      ja: "経理からの最終的な数字をまだ待っています。"
      zh: "我還在等財務那邊的最終數字。"

  - id: depends-on
    word:
      en: depends on
      ja: 〜次第
      zh: 要看・取決於
    reading: "dih-PENDZ on"
    phonetic: "/dɪˈpendz ɑːn/"
    description:
      en: "Shows that your timeline is tied to something else. Note the -s: 'It depends on…', not 'It depend on…'."
      ja: "スケジュールが別のことに左右される。-s を忘れずに：It depends on…（✗ It depend on…）"
      zh: "表示你的時程要看別的事情。注意要加 -s：It depends on…（✗ It depend on…）"
    sentence:
      en: "The launch date depends on when legal approves the new terms."
      ja: "リリース日は、法務が新しい規約を承認するタイミング次第です。"
      zh: "上線日期要看法務什麼時候核准新的條款。"

  - id: could-use-help
    word:
      en: "I could use some help with"
      ja: 〜を手伝ってもらえると助かります
      zh: 想請你幫忙看一下
    reading: "ay kood YOOZ suhm HELP with"
    phonetic: "/aɪ kʊd juːz sʌm help wɪð/"
    description:
      en: "A soft, natural way to ask for help without sounding weak or demanding. Follow it with a noun or verb + -ing."
      ja: "弱気にも強引にも聞こえない、自然な助けの求め方。後ろは名詞か動詞の -ing 形。"
      zh: "自然又不卑不亢的求助說法，後面接名詞或動詞 -ing。"
    sentence:
      en: "I could use some help with the Excel formulas. Do you have ten minutes?"
      ja: "Excel の関数を少し手伝ってもらえると助かります。10分ほどありますか？"
      zh: "Excel 公式想請你幫忙看一下，你有十分鐘嗎？"

  # Timing
  - id: eta
    word:
      en: ETA
      ja: 完了予定
      zh: 預計完成時間
    reading: "ee-tee-AY"
    phonetic: "/ˌiː tiː ˈeɪ/"
    description:
      en: "Estimated time of arrival — at work, it means when something will be done. Say the letters: E-T-A."
      ja: "estimated time of arrival の略。仕事では「いつ終わるか」の意味。E-T-A と一文字ずつ読む。"
      zh: "estimated time of arrival 的縮寫，在職場是指「預計什麼時候好」。要一個字母一個字母唸：E-T-A。"
    sentence:
      en: "What's the ETA on the new logo? The printer needs it by Monday."
      ja: "新しいロゴはいつごろできますか？印刷会社が月曜までに必要なんです。"
      zh: "新 logo 預計什麼時候好？印刷廠週一前要拿到。"

  - id: by-end-of-day
    word:
      en: by end of day
      ja: 今日中に
      zh: 今天下班前
    reading: "by END uhv DAY"
    phonetic: "/baɪ ˈend əv ˈdeɪ/"
    description:
      en: "Before the workday ends today. In writing it's often shortened to 'EOD'."
      ja: "今日の業務時間が終わるまでに。文章では EOD と略すことが多い。"
      zh: "今天下班之前。寫訊息時常縮寫成 EOD。"
    sentence:
      en: "I'll send you the updated price list by end of day."
      ja: "更新した価格表を今日中にお送りします。"
      zh: "更新後的價目表我今天下班前寄給你。"

  # Next steps
  - id: next-step
    word:
      en: "the next step is"
      ja: 次のステップは
      zh: 下一步是
    reading: "thuh NEKST STEP iz"
    phonetic: "/ðə nekst step ɪz/"
    description:
      en: "Tells people what happens next. Follow it with 'to' + verb: 'The next step is to…'"
      ja: "次に何をするかを伝える。後ろは to＋動詞：The next step is to…"
      zh: "告訴大家接下來要做什麼，後面接 to＋動詞：The next step is to…"
    sentence:
      en: "The design is approved, so the next step is to build a test version."
      ja: "デザインが承認されたので、次のステップはテスト版を作ることです。"
      zh: "設計已經通過了，所以下一步是做一個測試版。"

  - id: follow-up
    word:
      en: follow up
      ja: フォローする・確認の連絡をする
      zh: 跟進・再追一下
    reading: "FOL-oh UP"
    phonetic: "/ˈfɑːloʊ ʌp/"
    description:
      en: "Contact someone again to check on something. As a verb it's two words (follow up with someone); as a noun it's 'a follow-up'."
      ja: "もう一度連絡して状況を確認する。動詞は2語（follow up with 人）、名詞は a follow-up。"
      zh: "再聯絡一次確認進度。當動詞時是兩個字（follow up with 某人），當名詞是 a follow-up。"
    sentence:
      en: "The design team hasn't replied yet, so I'll follow up with them after lunch."
      ja: "デザインチームからまだ返事がないので、昼休みのあとに確認の連絡をします。"
      zh: "設計組還沒回，我午餐後再去追一下。"

  - id: heads-up
    word:
      en: heads-up
      ja: 事前のお知らせ
      zh: 先跟你說一聲
    reading: "HEDZ-up"
    phonetic: "/ˈhedz ʌp/"
    description:
      en: "An early warning so people aren't surprised later. 'Just a heads-up:' or 'Thanks for the heads-up.'"
      ja: "あとで驚かせないための事前の知らせ。Just a heads-up: や Thanks for the heads-up. の形でよく使う。"
      zh: "提早預告，免得對方之後措手不及。常說 Just a heads-up: 或 Thanks for the heads-up."
    sentence:
      en: "Just a heads-up: the server will be down for maintenance on Saturday night."
      ja: "前もってお知らせです。土曜の夜、メンテナンスでサーバーが止まります。"
      zh: "先跟大家說一聲：週六晚上伺服器會停機維護。"

chat:
  conversations:
    - id: status-1-daily-standup
      title:
        en: "Daily Stand-up"
        ja: "朝会での進捗報告"
        zh: "早上的站立會議"
      messages:
        - role: partner
          text:
            en: "Morning, everyone. Let's go around quickly. How's it going on your side?"
            ja: "みなさん、おはようございます。手短に一人ずつ回しましょう。そちらはどうですか？"
            zh: "大家早。我們快速輪一圈，你那邊狀況怎麼樣？"
        - role: user
          text:
            en: "Quick update: I've finished the sign-up form, and I'm working on the email reminders now."
            ja: "簡単に報告です。登録フォームは終わって、今はリマインドメールに取り組んでいます。"
            zh: "跟大家更新一下：註冊表單做完了，現在在處理提醒信。"
        - role: partner
          text:
            en: "Nice. Anything stopping you?"
            ja: "いいですね。何か止まっていることはありますか？"
            zh: "不錯。有沒有卡住的地方？"
        - role: user
          text:
            en: "Yes, I'm blocked by the email templates. I'm still waiting on the final wording from marketing."
            ja: "はい、メールのテンプレートで止まっています。マーケティングからの最終的な文面をまだ待っているんです。"
            zh: "有，我卡在信件範本。還在等行銷給最後的文案。"
        - role: partner
          text:
            en: "Got it. I'll ping them after this. Are we still on track for Friday?"
            ja: "了解です。このあと私から声をかけておきます。金曜日には間に合いそうですか？"
            zh: "了解，等一下我去敲他們。我們週五還趕得上嗎？"
        - role: user
          text:
            en: "It depends on when I get the text. If it comes today, I can finish by end of day tomorrow."
            ja: "文面がいつ届くか次第です。今日届けば、明日中に終わらせられます。"
            zh: "要看文案什麼時候給我。如果今天拿到，我明天下班前就能做完。"

    - id: status-2-manager-check-in
      title:
        en: "Manager Check-in"
        ja: "上司に進捗を聞かれる"
        zh: "主管來問進度"
      messages:
        - role: partner
          text:
            en: "Hey, how's the quarterly report coming along? The directors want it next Tuesday."
            ja: "四半期レポートの進み具合はどう？役員が来週の火曜日に見たいそうなんだ。"
            zh: "欸，季報做得怎麼樣了？董事們下週二要看。"
        - role: user
          text:
            en: "So far, I've finished the sales and cost sections. I'm almost done with the charts."
            ja: "今のところ、売上とコストの部分は終わりました。グラフももうすぐ終わります。"
            zh: "到目前為止，銷售跟成本的部分做完了，圖表也快好了。"
        - role: partner
          text:
            en: "Great. So what's the ETA on the full report?"
            ja: "いいね。じゃあ全体はいつごろ完成しそう？"
            zh: "很好。那整份報告預計什麼時候好？"
        - role: user
          text:
            en: "Just a heads-up: we're about a day behind schedule, because the Japan office sent their numbers late."
            ja: "先にお伝えしておくと、日本オフィスからの数字が遅れたので、予定より1日ほど遅れています。"
            zh: "先跟你說一聲：因為日本分公司數字晚給，我們進度大概落後一天。"
        - role: partner
          text:
            en: "Thanks for the heads-up. Will it still be ready by Tuesday?"
            ja: "教えてくれてありがとう。それでも火曜日には間に合う？"
            zh: "謝謝你先講。那週二還來得及嗎？"
        - role: user
          text:
            en: "Yes. The next step is to check the numbers with finance on Friday, so you'll have it on Monday afternoon."
            ja: "はい。次のステップは金曜日に経理と数字を確認することなので、月曜の午後にはお渡しできます。"
            zh: "可以。下一步是週五跟財務核對數字，所以週一下午就能給你。"

    - id: status-3-asking-for-help
      title:
        en: "Asking for Help"
        ja: "同僚に助けを求める"
        zh: "卡關時找同事幫忙"
      messages:
        - role: partner
          text:
            en: "You look a bit stressed. Everything OK?"
            ja: "ちょっと疲れてるみたいだね。大丈夫？"
            zh: "你看起來有點煩，還好嗎？"
        - role: user
          text:
            en: "Kind of. I'm working on the customer survey, but I'm blocked by the data export. It keeps failing."
            ja: "まあね。顧客アンケートに取り組んでるんだけど、データの書き出しで止まってるの。何度やっても失敗するんだ。"
            zh: "有一點。我在弄顧客問卷，但卡在資料匯出，一直失敗。"
        - role: partner
          text:
            en: "Oh, I had the same problem last month. Want me to take a look?"
            ja: "ああ、先月同じ問題があったよ。見てみようか？"
            zh: "喔，我上個月也遇過一樣的問題。要我幫你看看嗎？"
        - role: user
          text:
            en: "That would be great. I could use some help with the export settings. Do you have ten minutes after lunch?"
            ja: "すごく助かる。書き出しの設定を手伝ってもらえるとありがたいな。昼休みのあと10分ある？"
            zh: "太好了。匯出設定想請你幫忙看一下，你午餐後有十分鐘嗎？"
        - role: partner
          text:
            en: "Sure. Is anyone else waiting on this?"
            ja: "いいよ。これを待ってる人はほかにいる？"
            zh: "可以啊。還有其他人在等這個嗎？"
        - role: user
          text:
            en: "Yes, my manager. Once it works, I'll follow up with her and give her a new ETA."
            ja: "うん、上司が。うまくいったら、上司に連絡して新しい完了予定を伝えるよ。"
            zh: "有，我主管。等弄好了，我再跟她回報，給她一個新的預計完成時間。"

quiz:
  questionsPerRound: 5
  xpReward: 25
  # Fill-in-the-blank questions. Each answer must match a word above
  # (case-insensitive) so the result feeds that word's SRS card.
  cloze:
    - sentence: "___ the monthly report. I sent it to Lisa this morning."
      options: ["I've finished", "I'm working on", "I could use some help with", "Quick update"]
      answer: "I've finished"
      explain:
        en: "The report is done (you already sent it), and that matters now — use the present perfect: 'I've finished'."
        ja: "レポートはもう送っていて、その結果が今につながっているので現在完了の I've finished。"
        zh: "報告已經寄出去了，是做完的事，所以用現在完成式 I've finished。"
    - sentence: "I can't test the payment page yet. I'm ___ the missing test account."
      options: ["blocked by", "on track", "almost done", "depends on"]
      answer: "blocked by"
      explain:
        en: "Something outside your control is stopping you — 'blocked by' + the thing that's missing."
        ja: "自分ではどうにもできない理由で止まっているので blocked by＋原因。"
        zh: "被你控制不了的事卡住了，用 blocked by＋卡住你的東西。"
    - sentence: "Good news — we're ___ to launch on June 3."
      options: ["on track", "behind schedule", "blocked by", "waiting on"]
      answer: "on track"
      explain:
        en: "'Good news' and a fixed date mean things are going as planned — 'on track'."
        ja: "Good news で予定どおりの日付なので、計画どおりの on track。"
        zh: "開頭說好消息，日期也沒變，代表照計畫走，用 on track。"
    - sentence: "The vendor sent the files late, so we're two days ___."
      options: ["behind schedule", "on track", "by end of day", "so far"]
      answer: "behind schedule"
      explain:
        en: "The files came late, so the work is slower than planned — 'behind schedule'."
        ja: "ファイルが遅れたので予定より遅れている。behind schedule。"
        zh: "檔案晚到，進度比計畫慢，用 behind schedule。"
    - sentence: "Just a ___: I'll be out of the office on Friday."
      options: ["heads-up", "follow up", "ETA", "next step"]
      answer: "heads-up"
      explain:
        en: "You're warning people early so they aren't surprised — 'Just a heads-up'."
        ja: "あとで驚かせないための事前のお知らせなので Just a heads-up。"
        zh: "提早預告，免得大家到時候嚇一跳，用 Just a heads-up。"
    - sentence: "___, we've interviewed six people, and two look strong."
      options: ["So far", "By end of day", "Quick update", "Almost done"]
      answer: "So far"
      explain:
        en: "Progress up to now with more interviews to come, plus the present perfect (we've interviewed) — 'So far'."
        ja: "まだ面接が続く中での今までの進み具合で、現在完了（we've interviewed）と合うので So far。"
        zh: "講到目前為止的進度，後面還會繼續面試，又搭配現在完成式，所以用 So far。"
    - sentence: "Our timeline ___ the client's approval. If they say yes this week, we can start."
      options: ["depends on", "depend on", "waiting on", "blocked by"]
      answer: "depends on"
      explain:
        en: "The timeline is tied to the approval. The subject 'our timeline' is singular, so add -s: 'depends on'."
        ja: "スケジュールが承認次第。主語 our timeline は単数なので -s が付いて depends on。"
        zh: "時程要看客戶核准。主詞 our timeline 是單數，動詞要加 -s：depends on。"
    - sentence: "The design team hasn't replied yet. I'll ___ with them this afternoon."
      options: ["follow up", "heads-up", "on track", "so far"]
      answer: "follow up"
      explain:
        en: "You'll contact them again to check — the verb is two words: 'follow up with' someone."
        ja: "もう一度連絡して確認するので、動詞の follow up with 人。"
        zh: "要再聯絡對方確認，用動詞 follow up with 某人（兩個字）。"
`,ho=`# Chapter: Week 11 - Asking for Clarification
# Phrases for when you didn't hear or didn't understand: ask the other person
# to repeat, explain, or give an example, then say it back to check.
# Structure: Ask -> Repeat back -> Confirm.
meta:
  id: asking-for-clarification
  title:
    en: "Asking for Clarification"
    ja: "聞き返しと確認"
    zh: "聽不懂時請對方說清楚"
  description:
    en: "Ask people to repeat, explain or give an example, then say it back to check. Useful in meetings, on calls and when instructions are unclear."
    ja: "聞き取れなかったときや分からないときに、聞き返したり、例を頼んだり、言い直して確認する表現です。会議や電話で使えます。"
    zh: "沒聽清楚或沒聽懂時，請對方再說一次、解釋或舉例，再複述確認。開會、講電話、收到不清楚的指示都用得到。"
  icon: "help"
  order: 11
  level: intermediate
  topics: [clarify]

words:
  # Structure
  - id: ask-repeat-confirm
    word:
      en: "Ask → Repeat back → Confirm"
      ja: "質問 → 言い直す → 確認"
      zh: "問 → 複述 → 確認"
    reading: "ASK, rih-PEET BAK, kun-FERM"
    phonetic: "/æsk rɪˈpiːt bæk kənˈfɜːrm/"
    description:
      en: "A three-step way to clear up confusion: ask a question, say it back in your own words, then confirm you've got it right."
      ja: "分からないときの3ステップ：質問する → 自分の言葉で言い直す → 合っているか確認する。"
      zh: "解決搞不清楚的三步驟：先問、再用自己的話複述、最後確認有沒有理解對。"
    sentence:
      en: "I asked what the deadline was, repeated it back, and confirmed it was Friday at noon."
      ja: "締め切りを聞いて、言い直して、金曜の正午で合っているか確認しました。"
      zh: "我先問了截止日，複述一次，再確認是週五中午。"

  # Didn't hear
  - id: say-that-again
    word:
      en: "could you say that again"
      ja: もう一度言っていただけますか
      zh: 可以再說一次嗎
    reading: "kood yoo SAY that uh-GEN"
    phonetic: "/kʊd juː seɪ ðæt əˈɡen/"
    description:
      en: "A polite way to ask someone to repeat. Start with 'Sorry,' so it sounds friendly: 'Sorry, could you say that again?'"
      ja: "相手に繰り返してもらうときの丁寧な言い方。Sorry, を付けると感じがよい。"
      zh: "禮貌地請對方重講一次，前面加 Sorry, 聽起來比較友善。"
    sentence:
      en: "Sorry, could you say that again? The connection cut out for a second."
      ja: "すみません、もう一度言っていただけますか？一瞬、接続が切れてしまって。"
      zh: "不好意思，可以再說一次嗎？剛剛連線斷了一下。"

  - id: didnt-catch-that
    word:
      en: "I didn't catch that"
      ja: 聞き取れませんでした
      zh: 我沒聽清楚
    reading: "ay DID-unt KACH that"
    phonetic: "/aɪ ˈdɪdnt kætʃ ðæt/"
    description:
      en: "You couldn't hear it clearly. You can add the part you missed: 'I didn't catch the last part.' ✗ I didn't hear clear → ✓ I didn't catch that."
      ja: "うまく聞き取れなかったときに。聞き逃した部分も言える：I didn't catch the last part."
      zh: "表示沒聽清楚，也可以講是哪一段：I didn't catch the last part. ✗ I didn't hear clear → ✓ I didn't catch that."
    sentence:
      en: "I didn't catch the name of the client. Could you spell it for me?"
      ja: "クライアントの名前が聞き取れませんでした。つづりを教えてもらえますか？"
      zh: "客戶的名字我沒聽清楚，可以拼給我聽嗎？"

  - id: speak-slower
    word:
      en: "could you speak a little slower"
      ja: もう少しゆっくり話していただけますか
      zh: 可以講慢一點嗎
    reading: "kood yoo SPEEK uh LIT-ul SLOH-er"
    phonetic: "/kʊd juː spiːk ə ˈlɪtl ˈsloʊər/"
    description:
      en: "Asks someone to slow down. Adding 'a little' keeps it gentle. ✗ Speak slowly please → ✓ Could you speak a little slower?"
      ja: "ゆっくり話してもらうとき。a little を付けるとやわらかい。"
      zh: "請對方放慢速度，加上 a little 語氣比較溫和。✗ Speak slowly please → ✓ Could you speak a little slower?"
    sentence:
      en: "Could you speak a little slower? I'm still taking notes."
      ja: "もう少しゆっくり話していただけますか？まだメモを取っているところで。"
      zh: "可以講慢一點嗎？我還在做筆記。"

  - id: spell-that
    word:
      en: "could you spell that"
      ja: つづりを教えていただけますか
      zh: 可以拼一下嗎
    reading: "kood yoo SPEL that"
    phonetic: "/kʊd juː spel ðæt/"
    description:
      en: "Use it for names, emails and codes you can't hear clearly. You can also say 'How do you spell that?'"
      ja: "名前、メールアドレス、コードなどが聞き取れないときに。How do you spell that? も同じ意味。"
      zh: "名字、email、代碼聽不清楚時用，也可以說 How do you spell that?"
    sentence:
      en: "Could you spell that? Is it Wang with a W or a V?"
      ja: "つづりを教えていただけますか？ W ですか、それとも V ですか？"
      zh: "可以拼一下嗎？是 W 開頭還是 V 開頭？"

  # Didn't understand
  - id: not-sure-i-follow
    word:
      en: "I'm not sure I follow"
      ja: ちょっと話についていけていないかもしれません
      zh: 我不太確定有跟上
    reading: "aym NOT SHOOR ay FOL-oh"
    phonetic: "/aɪm nɑːt ʃʊr aɪ ˈfɑːloʊ/"
    description:
      en: "A soft way to say you're lost, without blaming the speaker. 'Follow' here means 'understand the explanation'."
      ja: "話し手を責めずに、分からなくなったと伝えるやわらかい言い方。follow は「説明についていく」の意味。"
      zh: "委婉地說你有點跟不上，不會讓對方覺得被責怪。這裡的 follow 是「跟上對方的說明」。"
    sentence:
      en: "I'm not sure I follow. How does the new process change my part of the work?"
      ja: "ちょっと話についていけていないかもしれません。新しい流れだと、私の担当部分はどう変わりますか？"
      zh: "我不太確定有跟上。新流程會怎麼影響我負責的部分？"

  - id: what-do-you-mean-by
    word:
      en: "What do you mean by"
      ja: 〜とはどういう意味ですか
      zh: 你說的……是什麼意思
    reading: "WUT doo yoo MEEN by"
    phonetic: "/wʌt duː juː miːn baɪ/"
    description:
      en: "Asks what a word or phrase means. Follow it with the word: 'What do you mean by \\"soft launch\\"?' Tone matters: smile, or it can sound sharp."
      ja: "言葉や表現の意味を聞くとき。後ろにその言葉を置く。口調がきつく聞こえやすいので、やわらかく言う。"
      zh: "問某個字或說法的意思，後面直接接那個詞。語氣要放軟，不然聽起來會像在質疑。"
    sentence:
      en: "What do you mean by \\"soft launch\\"? Do we invite only a few customers?"
      ja: "「ソフトローンチ」とはどういう意味ですか？ごく一部のお客様だけに案内するということですか？"
      zh: "你說的 soft launch 是什麼意思？是只邀請少數客戶嗎？"

  - id: do-you-mean
    word:
      en: "Do you mean"
      ja: 〜ということですか
      zh: 你的意思是
    reading: "DOO yoo MEEN"
    phonetic: "/duː juː miːn/"
    description:
      en: "Guess what the other person means and check. It's shorter and friendlier than 'What do you mean?'"
      ja: "相手の意味を推測して確かめる。What do you mean? より短くて角が立たない。"
      zh: "先猜對方的意思再確認，比單問 What do you mean? 更簡短、更友善。"
    sentence:
      en: "Do you mean we should send the invoice before the meeting, or after?"
      ja: "請求書は会議の前に送るべきということですか、それとも後ですか？"
      zh: "你的意思是請款單要在會議前寄，還是會議後寄？"

  - id: give-me-an-example
    word:
      en: "could you give me an example"
      ja: 例を挙げていただけますか
      zh: 可以舉個例子嗎
    reading: "kood yoo GIV mee an ig-ZAM-pul"
    phonetic: "/kʊd juː ɡɪv miː æn ɪɡˈzæmpəl/"
    description:
      en: "A very useful request when an explanation is too abstract. Notice 'an example', not 'a example'."
      ja: "説明が抽象的で分かりにくいときに便利。an example の an を忘れずに。"
      zh: "對方講得太抽象時很好用。注意是 an example，不是 a example。"
    sentence:
      en: "Could you give me an example of a good project update?"
      ja: "良いプロジェクト報告の例を挙げていただけますか？"
      zh: "可以舉個例子，說明什麼樣的專案進度報告算好嗎？"

  - id: walk-me-through
    word:
      en: "could you walk me through"
      ja: 順を追って説明していただけますか
      zh: 可以帶我走一遍嗎
    reading: "kood yoo WAWK mee THROO"
    phonetic: "/kʊd juː wɔːk miː θruː/"
    description:
      en: "Ask someone to explain something step by step. Follow it with a noun: 'walk me through the process.'"
      ja: "手順を一つずつ説明してもらうとき。後ろは名詞：walk me through the process."
      zh: "請對方一步一步說明，後面接名詞：walk me through the process."
    sentence:
      en: "Could you walk me through the expense report once? I've never filled one out."
      ja: "経費精算書の書き方を一度、順を追って説明していただけますか？書いたことがなくて。"
      zh: "可以帶我走一遍報帳單怎麼填嗎？我從來沒填過。"

  # Checking
  - id: just-to-clarify
    word:
      en: "Just to clarify"
      ja: 念のため確認ですが
      zh: 跟你確認一下
    reading: "JUST too KLAIR-uh-fy"
    phonetic: "/dʒʌst tuː ˈklerəfaɪ/"
    description:
      en: "Introduces a question that checks a detail you're unsure about. Stress the 'clar' sound. Often followed by a full question."
      ja: "はっきりしない点を確かめる質問の前置き。clarify は clar の部分を強く読む。"
      zh: "用來開頭確認一個你不確定的細節，clarify 的 clar 要重讀，後面常接完整的問句。"
    sentence:
      en: "Just to clarify, is the deadline this Friday or next Friday?"
      ja: "念のため確認ですが、締め切りは今週の金曜ですか、それとも来週の金曜ですか？"
      zh: "跟你確認一下，截止日是這週五還是下週五？"

  - id: so-youre-saying
    word:
      en: "So you're saying"
      ja: つまり〜ということですね
      zh: 所以你的意思是
    reading: "soh yoor SAY-ing"
    phonetic: "/soʊ jʊr ˈseɪɪŋ/"
    description:
      en: "Say what you heard in your own words so the other person can correct you. Usually followed by 'that' or a full sentence."
      ja: "聞いたことを自分の言葉で言い直し、相手に訂正してもらう。後ろは that か文。"
      zh: "用自己的話複述剛聽到的內容，讓對方有機會修正，後面接 that 或完整句子。"
    sentence:
      en: "So you're saying we can't start until legal signs off?"
      ja: "つまり、法務の承認が出るまで始められないということですね？"
      zh: "所以你的意思是，法務簽核之前我們都不能開始？"

  - id: if-i-understand-correctly
    word:
      en: "If I understand correctly"
      ja: 私の理解が合っていれば
      zh: 如果我沒理解錯的話
    reading: "if ay un-der-STAND kuh-REKT-lee"
    phonetic: "/ɪf aɪ ˌʌndərˈstænd kəˈrektli/"
    description:
      en: "A polite opener before you repeat what you think was said. It shows you may be wrong, so the other person feels free to correct you."
      ja: "自分の理解を言い直す前の丁寧な前置き。間違っているかもしれないと示すので、相手も訂正しやすい。"
      zh: "複述自己的理解之前的禮貌開場，表示你可能理解錯，對方比較好開口糾正。"
    sentence:
      en: "If I understand correctly, I should send the file to you first, not to the client."
      ja: "私の理解が合っていれば、ファイルはお客様ではなく、まずあなたに送るということですね。"
      zh: "如果我沒理解錯的話，檔案要先寄給你，而不是直接寄給客戶。"

  - id: let-me-make-sure
    word:
      en: "Let me make sure I understand"
      ja: 理解が合っているか確認させてください
      zh: 讓我確認一下我有沒有理解對
    reading: "LET mee MAYK SHOOR ay un-der-STAND"
    phonetic: "/let miː meɪk ʃʊr aɪ ˌʌndərˈstænd/"
    description:
      en: "Use it before you summarize the steps or decisions, especially after a long explanation."
      ja: "手順や決定事項をまとめる前に使う。長い説明のあとに特に便利。"
      zh: "要整理步驟或決定之前先講這句，特別適合在一長串說明之後。"
    sentence:
      en: "Let me make sure I understand: I update the sheet today, and you review it tomorrow."
      ja: "理解が合っているか確認させてください。私が今日シートを更新して、あなたが明日確認するんですね。"
      zh: "讓我確認一下我有沒有理解對：我今天更新表格，你明天審核。"

  - id: in-other-words
    word:
      en: "in other words"
      ja: 言い換えると
      zh: 換句話說
    reading: "in UTH-er WERDZ"
    phonetic: "/ɪn ˈʌðər wɜːrdz/"
    description:
      en: "Introduces a simpler version of what was just said. You can use it to restate your own idea, too."
      ja: "今言ったことを分かりやすく言い換えるときに。自分の話を言い直すときにも使える。"
      zh: "把剛說的內容換成更簡單的講法，也可以用來重講自己剛才的想法。"
    sentence:
      en: "In other words, we need approval from two managers before we order anything?"
      ja: "言い換えると、何か発注する前に2人の上司の承認が必要ということですか？"
      zh: "換句話說，訂任何東西之前都要兩位主管同意？"

  - id: what-i-meant-was
    word:
      en: "What I meant was"
      ja: 私が言いたかったのは
      zh: 我的意思是
    reading: "WUT ay MENT wuz"
    phonetic: "/wʌt aɪ ment wʌz/"
    description:
      en: "Fix a misunderstanding when others got your point wrong. Past tense: 'meant', not 'mean'. ✗ What I mean was → ✓ What I meant was."
      ja: "相手に誤解されたとき、言い直して訂正する。過去形 meant を使う。"
      zh: "對方誤會你時，用這句重講一次。要用過去式 meant。✗ What I mean was → ✓ What I meant was."
    sentence:
      en: "What I meant was that we should move the call, not cancel it."
      ja: "私が言いたかったのは、電話会議をなくすのではなく、日程を変えようということです。"
      zh: "我的意思是電話會議改時間就好，不是要取消。"

chat:
  conversations:
    - id: clarify-1-new-task
      title:
        en: "A Vague Request"
        ja: "あいまいな依頼"
        zh: "主管交代得不清楚"
      messages:
        - role: partner
          text:
            en: "Can you put together a quick summary of last quarter's complaints? I need it soon."
            ja: "先四半期のクレームについて、簡単なまとめを作ってもらえる？なるべく早く欲しいんだ。"
            zh: "你可以整理一份上一季客訴的簡單摘要嗎？我很快就要用。"
        - role: user
          text:
            en: "Sure. Just to clarify, when do you need it? Today, or by the end of the week?"
            ja: "もちろんです。念のため確認ですが、いつまで必要ですか？今日中でしょうか、それとも週末までですか？"
            zh: "好的。跟你確認一下，你什麼時候要？今天，還是這週結束前？"
        - role: partner
          text:
            en: "Tomorrow morning is fine. I'm presenting to the sales team at ten."
            ja: "明日の朝で大丈夫。10時に営業チームに説明するんだ。"
            zh: "明天早上就可以，我十點要跟業務團隊報告。"
        - role: user
          text:
            en: "Got it. What do you mean by \\"summary\\"? Do you want a list of the main issues, or the numbers too?"
            ja: "了解です。「まとめ」とは具体的に何でしょうか？主な問題の一覧ですか、それとも数字も含めますか？"
            zh: "了解。你說的摘要是指什麼？只要列出主要問題，還是連數字也要？"
        - role: partner
          text:
            en: "Both, but keep it to one page. Maybe the top five issues with the count for each."
            ja: "両方お願い。ただし1ページにおさめて。上位5つの問題と、それぞれの件数くらいでいいよ。"
            zh: "兩個都要，但控制在一頁。大概列前五大問題，各自的件數就好。"
        - role: user
          text:
            en: "So you're saying one page, top five issues with counts, by tomorrow morning. Did I get that right?"
            ja: "つまり、1ページで、上位5つの問題と件数を、明日の朝までということですね。合っていますか？"
            zh: "所以你的意思是一頁、前五大問題加件數、明天早上要。我這樣理解對嗎？"

    - id: clarify-2-vendor-call
      title:
        en: "A Phone Call"
        ja: "海外業者との電話"
        zh: "跟海外廠商講電話"
      messages:
        - role: partner
          text:
            en: "Hello, this is Jack from Northway Supplies. I'm calling about your order for the 200 boxes."
            ja: "もしもし、Northway Supplies の Jack です。200箱のご注文の件でお電話しました。"
            zh: "你好，我是 Northway Supplies 的 Jack，來電是關於你們訂的兩百個箱子。"
        - role: user
          text:
            en: "Hi Jack. Sorry, could you say that again? The line is a bit noisy."
            ja: "こんにちは、Jack さん。すみません、もう一度言っていただけますか？回線が少し悪くて。"
            zh: "你好 Jack。不好意思，可以再說一次嗎？電話有點雜音。"
        - role: partner
          text:
            en: "Of course. The order will ship from our Vietnam warehouse, so the delivery will take longer."
            ja: "もちろんです。ご注文はベトナムの倉庫から出荷されるので、納期が少し長くなります。"
            zh: "沒問題。這筆訂單會從我們越南的倉庫出貨，所以交貨時間會比較久。"
        - role: user
          text:
            en: "I'm not sure I follow. Could you speak a little slower? How much longer will it take?"
            ja: "ちょっと話についていけていないかもしれません。もう少しゆっくり話していただけますか？どのくらい長くなりますか？"
            zh: "我不太確定有跟上。可以講慢一點嗎？會多久？"
        - role: partner
          text:
            en: "About ten working days, not five. The tracking number is H-K-7-4-9-2."
            ja: "営業日で約10日です、5日ではなく。追跡番号は H-K-7-4-9-2 です。"
            zh: "大約十個工作天，不是五天。追蹤編號是 H-K-7-4-9-2。"
        - role: user
          text:
            en: "I didn't catch the last part. Could you spell that, please?"
            ja: "最後の部分が聞き取れませんでした。つづりを教えてもらえますか？"
            zh: "最後一段我沒聽清楚，可以請你拼一下嗎？"

    - id: clarify-3-new-process
      title:
        en: "A New Process"
        ja: "新しい手順の確認"
        zh: "搞懂新的流程"
      messages:
        - role: partner
          text:
            en: "From next month, every expense over NT$5,000 needs two approvals before we pay."
            ja: "来月から、5,000台湾ドルを超える経費は、支払い前に2回の承認が必要になります。"
            zh: "從下個月開始，超過五千元的費用，付款前要經過兩次核准。"
        - role: user
          text:
            en: "Could you walk me through it? I only know the old way."
            ja: "順を追って説明していただけますか？古いやり方しか知らなくて。"
            zh: "可以帶我走一遍嗎？我只知道舊的做法。"
        - role: partner
          text:
            en: "Sure. You fill in the form, your manager signs it, then finance does the final check."
            ja: "いいよ。フォームに記入して、上司が署名して、最後に経理が確認する。"
            zh: "好。你先填表單，主管簽名，最後財務做最終確認。"
        - role: user
          text:
            en: "Could you give me an example? Say I'm buying a laptop for NT$30,000."
            ja: "例を挙げていただけますか？たとえば3万元のノートパソコンを買う場合です。"
            zh: "可以舉個例子嗎？比如我要買一台三萬元的筆電。"
        - role: partner
          text:
            en: "Then you need your manager and finance to both approve it before you order."
            ja: "その場合は、発注の前に上司と経理の両方の承認が必要です。"
            zh: "那你下單之前，要先拿到主管和財務兩邊的核准。"
        - role: user
          text:
            en: "Let me make sure I understand: I get my manager's signature first, then send the form to finance. Is that right?"
            ja: "理解が合っているか確認させてください。まず上司の署名をもらって、そのあと経理にフォームを送る。これで合っていますか？"
            zh: "讓我確認一下我有沒有理解對：我先拿主管簽名，再把表單送去財務。這樣對嗎？"

quiz:
  questionsPerRound: 5
  xpReward: 25
  # Fill-in-the-blank questions. Each answer must match a word above
  # (case-insensitive) so the result feeds that word's SRS card.
  cloze:
    - sentence: "Sorry, ___? The connection cut out for a second."
      options: ["could you say that again", "could you spell that", "do you mean", "in other words"]
      answer: "could you say that again"
      explain:
        en: "You missed what was said because of the connection, so ask the person to repeat: 'could you say that again'."
        ja: "接続が切れて聞き逃したので、繰り返してもらう could you say that again。"
        zh: "連線斷了一下沒聽到，所以請對方重講一次，用 could you say that again。"
    - sentence: "The line was noisy and I missed the client's email address. ___. Could you spell it?"
      options: ["I didn't catch that", "What I meant was", "Just to clarify", "So you're saying"]
      answer: "I didn't catch that"
      explain:
        en: "You couldn't hear it clearly — 'I didn't catch that'."
        ja: "はっきり聞き取れなかったので I didn't catch that。"
        zh: "沒聽清楚，用 I didn't catch that。"
    - sentence: "___. Could you explain the first step again?"
      options: ["I'm not sure I follow", "Do you mean", "Just to clarify", "I didn't catch that"]
      answer: "I'm not sure I follow"
      explain:
        en: "'I'm not sure I follow' is the fixed phrase for 'I'm a little lost'."
        ja: "I'm not sure I follow が「ちょっとついていけていない」の決まった言い方。"
        zh: "I'm not sure I follow 是「我有點跟不上」的固定說法。"
    - sentence: "___ \\"back order\\"? I've never heard that term."
      options: ["What do you mean by", "Let me make sure I understand", "In other words", "What I meant was"]
      answer: "What do you mean by"
      explain:
        en: "You want to know what a term means — 'What do you mean by' + the term."
        ja: "言葉の意味を聞きたいので What do you mean by＋その言葉。"
        zh: "想知道某個詞的意思，用 What do you mean by＋那個詞。"
    - sentence: "___, is the meeting on Monday or Tuesday?"
      options: ["Just to clarify", "In other words", "What I meant was", "I didn't catch that"]
      answer: "Just to clarify"
      explain:
        en: "You're checking one detail you're unsure of — 'Just to clarify' opens that question."
        ja: "不確かな点を一つ確かめる質問なので Just to clarify で始める。"
        zh: "確認一個不確定的細節，用 Just to clarify 開頭。"
    - sentence: "___ we can't ship before Friday?"
      options: ["So you're saying", "Could you spell that", "I'm not sure I follow", "Do you mean"]
      answer: "So you're saying"
      explain:
        en: "You're repeating the other person's point in your own words to check it — 'So you're saying' + clause."
        ja: "相手の話を自分の言葉で言い直して確かめるので So you're saying＋文。"
        zh: "用自己的話複述對方的重點來確認，用 So you're saying＋子句。"
    - sentence: "I don't think we need a new tool. ___ we should use what we already have."
      options: ["What I meant was", "What do you mean by", "If I understand correctly", "Could you walk me through"]
      answer: "What I meant was"
      explain:
        en: "You're fixing your own earlier point, so use the past tense: 'What I meant was'."
        ja: "自分の言ったことを言い直しているので、過去形の What I meant was。"
        zh: "是在修正自己剛說的話，要用過去式 What I meant was。"
    - sentence: "I've never filled one out. ___ the process once?"
      options: ["could you walk me through", "could you speak a little slower", "do you mean", "in other words"]
      answer: "could you walk me through"
      explain:
        en: "You want the steps explained one by one — 'could you walk me through' + the process."
        ja: "手順を一つずつ説明してほしいので could you walk me through＋手順。"
        zh: "想請對方一步一步說明，用 could you walk me through＋流程。"
`,lo=`# Chapter: Week 12 - Small Talk with Coworkers
# Light chat before a meeting, in the pantry or on the way out: weekend, lunch,
# commute, weather, plans, and how to end the chat naturally.
# Structure: Open -> Share -> Wrap up.
meta:
  id: small-talk
  title:
    en: "Small Talk with Coworkers"
    ja: "同僚との雑談"
    zh: "跟同事閒聊"
  description:
    en: "Start a friendly chat about the weekend, lunch, the commute or a typhoon day, then end it politely and get back to work."
    ja: "週末、ランチ、通勤、台風休みなどの雑談を始めて、感じよく切り上げて仕事に戻る表現です。"
    zh: "聊週末、午餐、通勤、颱風假這類閒話，還有怎麼自然結束對話、回去工作。"
  icon: "forum"
  order: 12
  level: intermediate
  topics: [smalltalk, work-people]

words:
  # Structure
  - id: open-share-wrap-up
    word:
      en: "Open → Share → Wrap up"
      ja: "切り出す → 話す → 切り上げる"
      zh: "開場 → 分享 → 收尾"
    reading: "OH-pun, SHAIR, RAP UP"
    phonetic: "/ˈoʊpən ʃer ræp ʌp/"
    description:
      en: "A three-step small talk: open with a light question, share one thing about yourself, then wrap up kindly."
      ja: "雑談の3ステップ：軽い質問で切り出す → 自分のことを一つ話す → 感じよく切り上げる。"
      zh: "閒聊的三步驟：先用輕鬆的問題開場、分享一件自己的事、再親切地收尾。"
    sentence:
      en: "I asked about her weekend, mentioned my hiking trip, and then said I had to get back to work."
      ja: "彼女に週末のことを聞いて、自分のハイキングの話をして、仕事に戻らなきゃと伝えました。"
      zh: "我先問她週末過得如何，提到我去爬山，然後說我得回去工作了。"

  # Opening
  - id: hows-your-week-going
    word:
      en: "How's your week going"
      ja: 今週はどうですか
      zh: 這週過得怎麼樣
    reading: "HOWZ yor WEEK GOH-ing"
    phonetic: "/haʊz jɔːr wiːk ˈɡoʊɪŋ/"
    description:
      en: "A safe opener for any day. Add 'so far' on Monday to Wednesday: 'How's your week going so far?'"
      ja: "いつでも使える無難な切り出し。週の前半は so far を付けてもよい。"
      zh: "任何一天都能用的開場白，週一到週三可以加 so far。"
    sentence:
      en: "Hey, how's your week going so far?"
      ja: "やあ、今週はここまでどう？"
      zh: "嘿，這週到目前過得怎麼樣？"

  - id: anything-fun
    word:
      en: "Did you do anything fun"
      ja: 何か楽しいことをしましたか
      zh: 有沒有做什麼好玩的事
    reading: "did yoo DOO EN-ee-thing FUN"
    phonetic: "/dɪd juː duː ˈeniθɪŋ fʌn/"
    description:
      en: "The classic Monday question. Add 'over the weekend'. ✗ Did you have a fun on the weekend? → ✓ Did you do anything fun over the weekend?"
      ja: "月曜の定番の質問。over the weekend を付けて使う。"
      zh: "週一的經典問題，後面加 over the weekend。✗ Did you have a fun on the weekend? → ✓ Did you do anything fun over the weekend?"
    sentence:
      en: "Did you do anything fun over the long weekend?"
      ja: "連休中、何か楽しいことをした？"
      zh: "連假有沒有做什麼好玩的事？"

  - id: how-was-your-commute
    word:
      en: "How was your commute"
      ja: 通勤はどうでしたか
      zh: 今天上班路上還順利嗎
    reading: "HOW wuz yor kuh-MYOOT"
    phonetic: "/haʊ wʌz jɔːr kəˈmjuːt/"
    description:
      en: "Good for talking about the MRT, traffic or rain. Stress 'MYOOT' in commute."
      ja: "電車の混雑や渋滞、雨の話につなげやすい。commute は mute の部分を強く読む。"
      zh: "很適合接捷運、塞車、下雨的話題，commute 的 mute 要重讀。"
    sentence:
      en: "How was your commute? I heard the MRT was delayed this morning."
      ja: "通勤はどうだった？今朝は電車が遅れていたって聞いたけど。"
      zh: "今天上班路上還順利嗎？聽說早上捷運誤點。"

  # Sharing news
  - id: have-you-tried
    word:
      en: "Have you tried"
      ja: 〜は試しましたか
      zh: 你有試過……嗎
    reading: "HAV yoo TRYD"
    phonetic: "/hæv juː traɪd/"
    description:
      en: "Ask about a restaurant, a drink or an app. Use the past participle 'tried', not 'try'. ✗ Have you try → ✓ Have you tried"
      ja: "お店、飲み物、アプリなどを聞くとき。過去分詞 tried を使う。"
      zh: "問對方有沒有吃過、喝過、用過某樣東西，要用過去分詞 tried。✗ Have you try → ✓ Have you tried"
    sentence:
      en: "Have you tried the new noodle place near the station?"
      ja: "駅の近くにできた新しい麺の店、行った？"
      zh: "你有試過車站附近那間新開的麵店嗎？"

  - id: did-you-hear-about
    word:
      en: "Did you hear about"
      ja: 〜のこと聞きましたか
      zh: 你有聽說……嗎
    reading: "did yoo HEER uh-BOWT"
    phonetic: "/dɪd juː hɪr əˈbaʊt/"
    description:
      en: "Share news that everyone is talking about, like a typhoon day off. Keep it to neutral news, not gossip about people."
      ja: "みんなが話しているニュースを共有するとき。台風休みなど。人のうわさ話は避ける。"
      zh: "分享大家都在討論的消息，像是颱風假。聊中性的新聞就好，不要八卦別人。"
    sentence:
      en: "Did you hear about the typhoon day off tomorrow?"
      ja: "明日、台風で休みになるって聞いた？"
      zh: "你有聽說明天放颱風假嗎？"

  - id: can-you-believe
    word:
      en: "Can you believe"
      ja: 信じられますか
      zh: 你敢相信嗎
    reading: "KAN yoo bih-LEEV"
    phonetic: "/kæn juː bɪˈliːv/"
    description:
      en: "Show surprise about the weather or the time. Followed by a clause: 'Can you believe it's already November?'"
      ja: "天気や時間の早さに驚いたときに。後ろは文：Can you believe it's already November?"
      zh: "對天氣或時間過得快表示驚訝，後面接完整句子。"
    sentence:
      en: "Can you believe it's already November? This year went so fast."
      ja: "もう11月だなんて信じられる？今年はあっという間だったね。"
      zh: "你敢相信已經十一月了嗎？今年過得好快。"

  # Reacting
  - id: tell-me-about-it
    word:
      en: "Tell me about it"
      ja: 本当にそうですよね
      zh: 我也是，超有同感
    reading: "TEL mee uh-BOWT it"
    phonetic: "/tel miː əˈbaʊt ɪt/"
    description:
      en: "It means 'I totally agree', not 'please explain'. Use it when the other person complains about something you feel too."
      ja: "「説明して」ではなく「まったく同感」という意味。相手の愚痴に共感するときに使う。"
      zh: "意思是「我完全同意」，不是請對方說明。對方抱怨的事你也有同感時用。"
    sentence:
      en: "Tell me about it. I waited forty minutes for a bus this morning."
      ja: "本当にそうだよね。今朝バスを40分も待ったよ。"
      zh: "我也是。今天早上我等公車等了四十分鐘。"

  - id: sounds-like-fun
    word:
      en: "That sounds like fun"
      ja: 楽しそうですね
      zh: 聽起來很好玩
    reading: "THAT SOWNDZ lyk FUN"
    phonetic: "/ðæt saʊndz laɪk fʌn/"
    description:
      en: "A friendly reaction to someone's plan. Then ask a question to keep it going. ✗ That sounds fun-ly → ✓ That sounds like fun."
      ja: "相手の予定に対する好意的な反応。そのあと質問をして会話をつなげる。"
      zh: "對別人的計畫表示好感，後面再補一個問題，對話才不會斷掉。"
    sentence:
      en: "That sounds like fun. Who are you going with?"
      ja: "楽しそうですね。誰と行くんですか？"
      zh: "聽起來很好玩。你跟誰一起去？"

  - id: lucky-you
    word:
      en: "Lucky you"
      ja: うらやましいです
      zh: 你真幸運
    reading: "LUK-ee YOO"
    phonetic: "/ˈlʌki juː/"
    description:
      en: "A light, friendly way to say you're a bit jealous, for example about a vacation. Say it with a smile."
      ja: "少しうらやましい気持ちを軽く伝える言い方。休暇の話などに。笑顔で言う。"
      zh: "輕鬆表示有點羨慕，例如對方要去度假。要帶著笑容說。"
    sentence:
      en: "You're off to Okinawa next week? Lucky you!"
      ja: "来週は沖縄に行くの？うらやましい！"
      zh: "你下週要去沖繩？你真幸運！"

  - id: i-could-use
    word:
      en: "I could use"
      ja: 〜がほしいです
      zh: 我需要來個
    reading: "ay KOOD YOOZ"
    phonetic: "/aɪ kʊd juːz/"
    description:
      en: "Say what you need right now: 'I could use a coffee' or 'I could use a break.' It sounds natural, not demanding."
      ja: "今ほしいものを自然に言う表現：I could use a coffee. 強い要求には聞こえない。"
      zh: "自然地說出你現在需要什麼，聽起來不會像在要求別人。"
    sentence:
      en: "It's only Tuesday and I could use a long weekend already."
      ja: "まだ火曜日なのに、もう連休がほしいよ。"
      zh: "才週二而已，我就已經想放連假了。"

  # Looking ahead
  - id: any-plans-for
    word:
      en: "Any plans for"
      ja: 〜の予定はありますか
      zh: 有什麼安排嗎
    reading: "EN-ee PLANZ for"
    phonetic: "/ˈeni plænz fɔːr/"
    description:
      en: "Ask about the weekend, a holiday or a break. It is short for 'Do you have any plans for...'. Don't say 'Any plan'."
      ja: "週末や祝日、休暇の予定を聞く。Do you have any plans for... の省略。plans と複数形にする。"
      zh: "問對方週末、假日有沒有安排，是 Do you have any plans for... 的簡短說法，plans 要加 s。"
    sentence:
      en: "Any plans for the Mid-Autumn Festival holiday?"
      ja: "中秋節の連休は何か予定ある？"
      zh: "中秋連假有什麼安排嗎？"

  # Wrapping up
  - id: anyway
    word:
      en: "Anyway"
      ja: とにかく
      zh: 總之
    reading: "EN-ee-way"
    phonetic: "/ˈeniweɪ/"
    description:
      en: "A signal that you are changing the topic or ending the chat. Pause after it, then say what's next: 'Anyway, I'd better...'."
      ja: "話題を変える、または会話を終える合図。そのあと次の行動を言う。"
      zh: "表示要換話題或準備結束對話，後面接下一步要做什麼。"
    sentence:
      en: "Anyway, I'd better check my email before the meeting."
      ja: "とにかく、会議の前にメールを確認しておかないと。"
      zh: "總之，開會前我得先看一下 email。"

  - id: get-back-to-work
    word:
      en: "I should get back to work"
      ja: そろそろ仕事に戻らないと
      zh: 我該回去工作了
    reading: "ay SHOOD GET BAK too WERK"
    phonetic: "/aɪ ʃʊd ɡet bæk tuː wɜːrk/"
    description:
      en: "A polite way to end the chat. Put the reason on yourself, not on the other person. 'I should...' sounds softer than 'I have to...'."
      ja: "感じよく会話を終える言い方。理由は自分側に置く。I have to より I should のほうがやわらかい。"
      zh: "禮貌地結束聊天，把理由放在自己身上；I should 比 I have to 柔和。"
    sentence:
      en: "I should get back to work. I have a report due at three."
      ja: "そろそろ仕事に戻らないと。3時が期限のレポートがあるんだ。"
      zh: "我該回去工作了，三點前要交一份報告。"

  - id: nice-chatting
    word:
      en: "It was nice chatting"
      ja: お話しできて楽しかったです
      zh: 跟你聊天很開心
    reading: "it wuz NYS CHAT-ing"
    phonetic: "/ɪt wʌz naɪs ˈtʃætɪŋ/"
    description:
      en: "Say it at the end, in the past tense. You can add 'with you': 'It was nice chatting with you.'"
      ja: "会話の最後に、過去形で言う。with you を付けてもよい。"
      zh: "要在結束時說，用過去式。可以加 with you。"
    sentence:
      en: "It was nice chatting with you. Have a good rest of your day."
      ja: "お話しできて楽しかったです。今日の残りもいい一日を。"
      zh: "跟你聊天很開心，祝你今天剩下的時間順利。"

  - id: catch-up-soon
    word:
      en: "Let's catch up soon"
      ja: 近いうちにまた話しましょう
      zh: 改天再聊
    reading: "LETS KACH UP SOON"
    phonetic: "/lets kætʃ ʌp suːn/"
    description:
      en: "A warm way to end, especially with someone you don't see often. 'Catch up' means to talk about what's new in each other's lives."
      ja: "あまり会わない人との会話の締めに。catch up はお互いの近況を話すこと。"
      zh: "很適合對不常見面的人收尾。catch up 是聊彼此近況的意思。"
    sentence:
      en: "Let's catch up soon. Maybe lunch next week?"
      ja: "近いうちにまた話そう。来週ランチはどう？"
      zh: "改天再聊吧，下週一起吃午餐如何？"

chat:
  conversations:
    - id: talk-1-monday-pantry
      title:
        en: "Monday Morning"
        ja: "月曜の朝"
        zh: "週一早上的茶水間"
      messages:
        - role: partner
          text:
            en: "Morning! Did you do anything fun over the long weekend?"
            ja: "おはよう！連休は何か楽しいことをした？"
            zh: "早啊！連假有沒有做什麼好玩的事？"
        - role: user
          text:
            en: "Morning! I went hiking in Yilan. How's your week going so far?"
            ja: "おはよう！宜蘭にハイキングに行ったよ。今週はここまでどう？"
            zh: "早！我去宜蘭爬山了。你這週到目前過得怎麼樣？"
        - role: partner
          text:
            en: "Honestly, I have three deadlines before Friday."
            ja: "正直、金曜までに締め切りが3つあるんだ。"
            zh: "老實說，週五前我有三個死線。"
        - role: user
          text:
            en: "Tell me about it. I could use another coffee already."
            ja: "本当にそうだよね。もうコーヒーをおかわりしたいくらい。"
            zh: "我也是。我現在就想再來一杯咖啡了。"
        - role: partner
          text:
            en: "Have you tried the cold brew in the pantry? It's actually good."
            ja: "給湯室のコールドブリュー、飲んだ？意外とおいしいよ。"
            zh: "你有試過茶水間的冷萃咖啡嗎？其實還不錯。"
        - role: user
          text:
            en: "Not yet. Anyway, thanks for the tip. I should get back to work."
            ja: "まだなんだ。とにかく、教えてくれてありがとう。そろそろ仕事に戻らないと。"
            zh: "還沒。總之謝謝你的推薦，我該回去工作了。"

    - id: talk-2-typhoon-lunch
      title:
        en: "Typhoon and Lunch"
        ja: "台風とランチ"
        zh: "颱風假和午餐"
      messages:
        - role: partner
          text:
            en: "Did you hear about the typhoon? They might cancel work tomorrow."
            ja: "台風のこと聞いた？明日は休みになるかもしれないって。"
            zh: "你有聽說颱風的事嗎？明天可能會放颱風假。"
        - role: user
          text:
            en: "I did! Can you believe it's already the third one this year?"
            ja: "聞いたよ！今年もう3つ目だなんて信じられる？"
            zh: "有啊！你敢相信這已經是今年第三個颱風了嗎？"
        - role: partner
          text:
            en: "Lucky you, you live close to the office. I had a terrible commute today."
            ja: "うらやましいな、会社の近くに住んでいて。今日は通勤が大変だったよ。"
            zh: "你真幸運，住得離公司近。我今天通勤超慘。"
        - role: user
          text:
            en: "Oh no. How was your commute? Was the MRT stuck again?"
            ja: "それは大変。通勤はどうだったの？また電車が止まった？"
            zh: "天啊，你路上還順利嗎？捷運又卡住了嗎？"
        - role: partner
          text:
            en: "Yes, twenty minutes. Want to get lunch? I know a new ramen place."
            ja: "うん、20分も。ランチ行かない？新しいラーメン屋を知ってるんだ。"
            zh: "對，卡了二十分鐘。要不要去吃午餐？我知道一間新的拉麵店。"
        - role: user
          text:
            en: "Sure! Have you tried their spicy miso? I heard it's great."
            ja: "いいね！そこの辛味噌は食べた？おいしいって聞いたよ。"
            zh: "好啊！你吃過他們的辣味噌嗎？聽說很棒。"

    - id: talk-3-after-meeting
      title:
        en: "After the Meeting"
        ja: "会議のあとで"
        zh: "會後在走廊"
      messages:
        - role: partner
          text:
            en: "Hey, I haven't seen you in a while. How have you been?"
            ja: "久しぶりだね。最近どう？"
            zh: "嘿，好一陣子沒看到你了，最近好嗎？"
        - role: user
          text:
            en: "Pretty good, thanks! Any plans for the Mid-Autumn Festival holiday?"
            ja: "元気だよ、ありがとう！中秋節の連休は何か予定ある？"
            zh: "還不錯，謝謝！中秋連假有什麼安排嗎？"
        - role: partner
          text:
            en: "We're going to Okinawa for four days with my parents."
            ja: "両親と4日間、沖縄に行く予定だよ。"
            zh: "我們要跟爸媽去沖繩玩四天。"
        - role: user
          text:
            en: "That sounds like fun! Lucky you. I'm just staying home and sleeping."
            ja: "楽しそう！うらやましいな。僕は家で寝てるだけだよ。"
            zh: "聽起來很好玩！你真幸運，我只會待在家睡覺。"
        - role: partner
          text:
            en: "Ha, that sounds nice too. I'd better run to my next meeting."
            ja: "はは、それもいいね。次の会議に行かなきゃ。"
            zh: "哈哈，那也很不錯。我得趕去下一場會議了。"
        - role: user
          text:
            en: "No problem. It was nice chatting with you. Let's catch up soon!"
            ja: "大丈夫。お話しできて楽しかった。近いうちにまた話そう！"
            zh: "沒問題，跟你聊天很開心，改天再聊！"

quiz:
  questionsPerRound: 5
  xpReward: 25
  # Fill-in-the-blank questions. Each answer must match a word above
  # (case-insensitive) so the result feeds that word's SRS card.
  cloze:
    - sentence: "Hey Amy, ___ so far?"
      options: ["How's your week going", "It was nice chatting", "Let's catch up soon", "Tell me about it"]
      answer: "How's your week going"
      explain:
        en: "It's a friendly opener for a coworker you meet in the pantry."
        ja: "給湯室で会った同僚への、親しみやすい切り出し。"
        zh: "在茶水間遇到同事時，這是很自然的開場白。"
    - sentence: "___ over the long weekend? I stayed home and watched movies."
      options: ["Did you do anything fun", "Any plans for", "Anyway", "I could use"]
      answer: "Did you do anything fun"
      explain:
        en: "You're asking about what already happened, so use the past tense: 'Did you do anything fun'."
        ja: "すでに過ぎたことを聞くので、過去形の Did you do anything fun。"
        zh: "問的是已經發生的事，要用過去式 Did you do anything fun。"
    - sentence: "___ the new bubble tea shop on Zhongshan Road? The line was long."
      options: ["Have you tried", "Lucky you", "Can you believe", "Let's catch up soon"]
      answer: "Have you tried"
      explain:
        en: "Asking whether someone has already had it — 'Have you tried' + the place."
        ja: "もう行ったことがあるかを聞くので Have you tried＋場所。"
        zh: "問對方有沒有去過或吃過，用 Have you tried＋店名。"
    - sentence: "A: I waited an hour for a taxi this morning. B: ___. It rained all day."
      options: ["Tell me about it", "Any plans for", "It was nice chatting", "Did you hear about"]
      answer: "Tell me about it"
      explain:
        en: "B feels the same, so B agrees strongly: 'Tell me about it' means 'I totally agree'."
        ja: "Bも同じ気持ちなので強く同意する。Tell me about it は「まったく同感」。"
        zh: "B 也有同感，所以用 Tell me about it 表示「我完全同意」。"
    - sentence: "___ the Dragon Boat Festival? I'm going to Tainan."
      options: ["Any plans for", "Anyway", "Have you tried", "Tell me about it"]
      answer: "Any plans for"
      explain:
        en: "You're asking about a coming holiday — 'Any plans for' + the holiday."
        ja: "これからの連休について聞くので Any plans for＋連休名。"
        zh: "問對方將來的假期安排，用 Any plans for＋假日名稱。"
    - sentence: "A: I'm flying to Kyoto on Friday. B: ___! Take lots of photos."
      options: ["Lucky you", "I should get back to work", "Did you hear about", "I could use"]
      answer: "Lucky you"
      explain:
        en: "B is a little jealous in a friendly way — 'Lucky you'."
        ja: "Bは少しうらやましい気持ちを軽く伝えているので Lucky you。"
        zh: "B 有點羨慕但很友善，所以說 Lucky you。"
    - sentence: "___ in about ten minutes, and I haven't prepared my slides yet."
      options: ["I should get back to work", "Can you believe", "That sounds like fun", "Did you do anything fun"]
      answer: "I should get back to work"
      explain:
        en: "You want to end the chat politely, and the reason is your own work."
        ja: "自分の仕事を理由に、感じよく会話を終える言い方。"
        zh: "用自己的工作當理由，禮貌地結束聊天。"
    - sentence: "___ with you, Tom. Have a good rest of your day."
      options: ["It was nice chatting", "Let's catch up soon", "Anyway", "How was your commute"]
      answer: "It was nice chatting"
      explain:
        en: "You say it at the end of the chat, in the past tense."
        ja: "会話の終わりに過去形で言う。"
        zh: "在聊天結束時，用過去式說。"
`,uo=`# Chapter: Week 13 - Making Requests Politely
# Phrases for asking coworkers, bosses and clients for help without sounding
# pushy, and for saying yes or no to a request.
# Structure: Could you -> Would you mind -> I was wondering if (softer each step).
meta:
  id: making-requests
  title:
    en: "Making Requests Politely"
    ja: "丁寧に頼む"
    zh: "有禮貌地提出請求"
  description:
    en: "Ask for help at work without sounding pushy: Could you, Would you mind, I was wondering if. Also how to say yes, no or 'let me check'."
    ja: "仕事で押しつけがましくなく頼む言い方。Could you、Would you mind、I was wondering if。引き受け方、断り方も学びます。"
    zh: "在工作上有禮貌地請人幫忙：Could you、Would you mind、I was wondering if，也學怎麼答應、拒絕或說「我確認一下」。"
  icon: "support_agent"
  order: 13
  level: intermediate
  topics: [request, work-people]

words:
  - id: request-ladder
    word:
      en: "Could you → Would you mind → I was wondering if"
      ja: "丁寧さの3段階：Could you → Would you mind → I was wondering if"
      zh: "禮貌三階：Could you → Would you mind → I was wondering if"
    reading: "KUD yoo, WUD yoo MAYND, ay wuz WUN-der-ing if"
    phonetic: "/kʊd juː wʊd juː maɪnd aɪ wʌz ˈwʌndərɪŋ ɪf/"
    description:
      en: "Three levels of politeness. Use 'Could you' with teammates, 'Would you mind' with people you don't know well, and 'I was wondering if' with a boss or client."
      ja: "丁寧さの3段階。同僚には Could you、あまり親しくない人には Would you mind、上司や取引先には I was wondering if。"
      zh: "禮貌程度有三階：跟同事用 Could you，跟不太熟的人用 Would you mind，跟主管或客戶用 I was wondering if。"
    sentence:
      en: "Could you send it? Would you mind sending it? I was wondering if you could send it."
      ja: "送ってもらえる？送っていただけますか？送っていただけないかと思いまして。"
      zh: "可以寄給我嗎？你介意寄給我嗎？不知道你能不能寄給我。"

  - id: could-you-take-a-look-at
    word:
      en: "could you take a look at"
      ja: "〜を見てもらえますか"
      zh: "可以幫我看一下"
    reading: "kud yoo TAYK uh LUK at"
    phonetic: "/kʊd juː teɪk ə lʊk æt/"
    description:
      en: "A very common work request. Follow it with a noun: 'Could you take a look at my draft?' Not: ✗ Could you take a look my draft → ✓ Could you take a look at my draft."
      ja: "仕事でよく使う依頼。後ろは名詞。✗ Could you take a look my draft → ✓ Could you take a look at my draft"
      zh: "工作上很常用的請求，後面接名詞。✗ Could you take a look my draft → ✓ Could you take a look at my draft"
    sentence:
      en: "Could you take a look at the contract before I send it out?"
      ja: "送る前に契約書を見てもらえますか？"
      zh: "我寄出去之前，可以幫我看一下合約嗎？"

  - id: would-you-mind-helping
    word:
      en: "would you mind helping"
      ja: "手伝っていただけますか"
      zh: "你介意幫我一下嗎"
    reading: "wud yoo MAYND HEL-ping"
    phonetic: "/wʊd juː maɪnd ˈhelpɪŋ/"
    description:
      en: "After 'mind' use a verb + -ing. To say yes, answer 'Not at all' or 'Sure'. ✗ Would you mind to help me → ✓ Would you mind helping me."
      ja: "mind の後ろは動詞の -ing 形。OK のときは Not at all や Sure。✗ Would you mind to help me → ✓ Would you mind helping me"
      zh: "mind 後面要接動詞 -ing。答應時說 Not at all 或 Sure。✗ Would you mind to help me → ✓ Would you mind helping me"
    sentence:
      en: "Would you mind helping me with the printer? It keeps jamming."
      ja: "プリンターを手伝っていただけますか？紙詰まりが続いて。"
      zh: "你介意幫我看一下印表機嗎？它一直卡紙。"

  - id: i-was-wondering-if
    word:
      en: "I was wondering if"
      ja: "〜していただけないかと思いまして"
      zh: "不知道可不可以"
    reading: "ay wuz WUN-der-ing if"
    phonetic: "/aɪ wʌz ˈwʌndərɪŋ ɪf/"
    description:
      en: "The softest way to ask, good for bosses and clients. The past tense makes it sound less pushy. Follow it with 'you could' or 'I could'."
      ja: "いちばん控えめな頼み方。上司や取引先向け。過去形にすると押しつけがましくない。後ろは you could / I could。"
      zh: "最委婉的請求方式，適合對主管或客戶說。用過去式聽起來比較不強迫。後面接 you could 或 I could。"
    sentence:
      en: "I was wondering if I could leave an hour early on Friday."
      ja: "金曜日に1時間早く帰らせていただけないかと思いまして。"
      zh: "不知道我週五可不可以早一個小時下班。"

  - id: is-there-any-chance
    word:
      en: "is there any chance"
      ja: "〜できる可能性はありますか"
      zh: "有沒有可能"
    reading: "iz thair EN-ee CHANS"
    phonetic: "/ɪz ðer ˈeni tʃæns/"
    description:
      en: "Use it when you're not sure the answer will be yes. It gives the other person an easy way to say no."
      ja: "答えが Yes とは限らないときに使う。相手が断りやすい聞き方。"
      zh: "不確定對方會不會答應時用，讓對方比較容易拒絕，不尷尬。"
    sentence:
      en: "Is there any chance you could cover my shift on Saturday?"
      ja: "土曜のシフトを代わってもらうことはできそうですか？"
      zh: "你週六有沒有可能幫我代班？"

  - id: when-you-get-a-chance
    word:
      en: "when you get a chance"
      ja: "手が空いたときに"
      zh: "你有空的時候"
    reading: "wen yoo get uh CHANS"
    phonetic: "/wen juː get ə tʃæns/"
    description:
      en: "Adds a relaxed tone and tells the other person it isn't urgent. Put it at the end of the request."
      ja: "急ぎではないことを伝える、ゆったりした言い方。依頼の最後に付ける。"
      zh: "讓語氣輕鬆，表示不急。放在請求的最後面。"
    sentence:
      en: "Could you review my slides when you get a chance?"
      ja: "手が空いたときにスライドを確認してもらえますか？"
      zh: "你有空的時候可以幫我看一下簡報嗎？"

  - id: would-it-be-possible-to
    word:
      en: "would it be possible to"
      ja: "〜することは可能でしょうか"
      zh: "有沒有辦法"
    reading: "wud it bee POS-uh-bul too"
    phonetic: "/wʊd ɪt bi ˈpɑːsəbəl tuː/"
    description:
      en: "A formal request, often used by email. Follow it with 'to' + verb. ✗ Would it be possible send → ✓ Would it be possible to send."
      ja: "メールでもよく使うフォーマルな依頼。後ろは to + 動詞。✗ Would it be possible send → ✓ Would it be possible to send"
      zh: "比較正式的請求，email 裡很常見。後面接 to + 動詞。✗ Would it be possible send → ✓ Would it be possible to send"
    sentence:
      en: "Would it be possible to move our meeting to Thursday?"
      ja: "会議を木曜に移していただくことは可能でしょうか？"
      zh: "有沒有辦法把我們的會議改到週四？"

  - id: if-its-not-too-much-trouble
    word:
      en: "if it's not too much trouble"
      ja: "ご迷惑でなければ"
      zh: "如果不會太麻煩的話"
    reading: "if its not too MUCH TRUB-ul"
    phonetic: "/ɪf ɪts nɑːt tuː mʌtʃ ˈtrʌbəl/"
    description:
      en: "Shows you respect the other person's time when the request is a bit big. Put it before or after the request."
      ja: "少し大きなお願いのとき、相手の時間を気づかう言い方。依頼の前でも後でもよい。"
      zh: "請求稍微大一點時，表示你尊重對方的時間。可放在請求前面或後面。"
    sentence:
      en: "If it's not too much trouble, could you translate this email into English?"
      ja: "ご迷惑でなければ、このメールを英語にしていただけますか？"
      zh: "如果不會太麻煩的話，可以幫我把這封信翻成英文嗎？"

  - id: could-you-do-me-a-favor
    word:
      en: "could you do me a favor"
      ja: "お願いがあるんですが"
      zh: "可以幫我一個忙嗎"
    reading: "kud yoo doo mee uh FAY-ver"
    phonetic: "/kʊd juː duː mi ə ˈfeɪvər/"
    description:
      en: "Use it to open a request with someone you know well, then say what you need. ✗ Could you do a favor to me → ✓ Could you do me a favor."
      ja: "親しい人に頼みごとを切り出す言い方。そのあと内容を言う。✗ Could you do a favor to me → ✓ Could you do me a favor"
      zh: "跟熟的人開口拜託時用，說完再講內容。✗ Could you do a favor to me → ✓ Could you do me a favor"
    sentence:
      en: "Could you do me a favor? I need someone to watch my desk at lunch."
      ja: "お願いがあるんだけど。お昼に席を見ていてくれない？"
      zh: "可以幫我一個忙嗎？午餐時間我需要有人幫我看一下位子。"

  - id: as-soon-as-you-can
    word:
      en: "as soon as you can"
      ja: "できるだけ早く"
      zh: "盡快"
    reading: "az SOON az yoo kan"
    phonetic: "/æz suːn æz juː kæn/"
    description:
      en: "Shows some urgency without sounding rude. It is softer than 'ASAP'. Add 'if possible' to make it even softer."
      ja: "失礼にならない程度に急ぎを伝える。ASAP より柔らかい。if possible を付けるとさらに柔らかい。"
      zh: "表達有點急但不失禮，比 ASAP 柔和。再加 if possible 會更委婉。"
    sentence:
      en: "Could you reply to the client as soon as you can? They need an answer today."
      ja: "できるだけ早くクライアントに返信してもらえますか？今日中に答えが必要です。"
      zh: "可以請你盡快回覆客戶嗎？他們今天需要答案。"

  - id: no-rush
    word:
      en: "no rush"
      ja: "急がないので"
      zh: "不急"
    reading: "noh RUSH"
    phonetic: "/noʊ rʌʃ/"
    description:
      en: "Tells the other person they can take their time. Often added after a request. ✗ No hurry up → ✓ No rush."
      ja: "相手に急がなくてよいと伝える。依頼のあとに付けることが多い。✗ No hurry up → ✓ No rush"
      zh: "告訴對方可以慢慢來，常加在請求後面。✗ No hurry up → ✓ No rush"
    sentence:
      en: "Could you check the numbers? No rush, I don't need them until Monday."
      ja: "数字を確認してもらえますか？急ぎません、月曜までに必要なだけです。"
      zh: "可以幫我核對一下數字嗎？不急，我週一才要用。"

  - id: sorry-to-bother-you
    word:
      en: "sorry to bother you"
      ja: "お忙しいところすみません"
      zh: "不好意思打擾你"
    reading: "SOR-ee too BOTH-er yoo"
    phonetic: "/ˈsɔːri tuː ˈbɑːðər juː/"
    description:
      en: "Use it before you interrupt someone who looks busy. Then say your request right away."
      ja: "忙しそうな人に声をかけるときの前置き。そのあとすぐ用件を言う。"
      zh: "要打斷看起來很忙的人時先說這句，接著馬上講你的需求。"
    sentence:
      en: "Sorry to bother you, but could you sign this form for me?"
      ja: "お忙しいところすみませんが、この書類にサインしていただけますか？"
      zh: "不好意思打擾你，可以幫我簽一下這張表單嗎？"

  - id: id-really-appreciate-it
    word:
      en: "I'd really appreciate it"
      ja: "とても助かります"
      zh: "我會非常感激"
    reading: "ayd RIL-ee uh-PREE-shee-ayt it"
    phonetic: "/aɪd ˈrɪəli əˈpriːʃieɪt ɪt/"
    description:
      en: "Say it after a request to show thanks in advance. It sounds warmer than 'Thank you' alone. For someone who already helped, say 'I really appreciate it'."
      ja: "依頼のあとに、先に感謝を伝える。Thank you だけより温かい。すでに助けてくれた人には I really appreciate it。"
      zh: "在請求後面先表達感謝，比單說 Thank you 更有溫度。對方已經幫過忙時說 I really appreciate it。"
    sentence:
      en: "If you can join the call for me, I'd really appreciate it."
      ja: "私の代わりに電話会議に出てもらえたら、とても助かります。"
      zh: "如果你能幫我參加那個電話會議，我會非常感激。"

  - id: thanks-in-advance
    word:
      en: "thanks in advance"
      ja: "よろしくお願いします"
      zh: "先謝謝你"
    reading: "thanks in ad-VANS"
    phonetic: "/θæŋks ɪn ədˈvæns/"
    description:
      en: "A short way to end a request in chat or email. Don't use it for big favors, because it can sound like you expect a yes."
      ja: "チャットやメールで依頼を締める短い言い方。大きな頼みには不向き。Yes を当然と思っているように聞こえることがある。"
      zh: "在聊天或 email 結尾的簡短說法。大的請求別用，會聽起來像你認定對方會答應。"
    sentence:
      en: "Please send me the file by noon. Thanks in advance!"
      ja: "お昼までにファイルを送ってください。よろしくお願いします。"
      zh: "請在中午前把檔案寄給我，先謝謝你！"

  - id: sure-no-problem
    word:
      en: "Sure, no problem"
      ja: "もちろん、いいですよ"
      zh: "好啊，沒問題"
    reading: "SHOR, noh PROB-lum"
    phonetic: "/ʃʊr noʊ ˈprɑːbləm/"
    description:
      en: "The easy way to say yes to a request. It sounds friendly and a bit casual, so it fits teammates."
      ja: "頼みごとを気軽に引き受ける言い方。親しみやすくややカジュアルで、同僚向け。"
      zh: "輕鬆答應請求的說法，友善又有點隨性，適合對同事說。"
    sentence:
      en: "Sure, no problem. I'll send it over after lunch."
      ja: "もちろん、いいですよ。お昼のあとに送ります。"
      zh: "好啊，沒問題。午餐後我寄給你。"

  - id: im-afraid-i-cant
    word:
      en: "I'm afraid I can't"
      ja: "申し訳ないのですが、できません"
      zh: "恐怕我沒辦法"
    reading: "aym uh-FRAYD ay KANT"
    phonetic: "/aɪm əˈfreɪd aɪ kænt/"
    description:
      en: "A polite way to say no. Give a short reason, and offer another option if you can."
      ja: "丁寧に断る言い方。短い理由を添え、できれば別の案も出す。"
      zh: "禮貌拒絕的說法。簡單說明原因，可以的話提供替代方案。"
    sentence:
      en: "I'm afraid I can't join tomorrow because I have a client visit. Can I send notes instead?"
      ja: "あいにく明日はお客様の訪問があって参加できません。代わりにメモを送ってもよいですか？"
      zh: "恐怕我明天沒辦法參加，因為要接待客戶。我可以改成寄筆記給你嗎？"

  - id: let-me-check-and-get-back-to-you
    word:
      en: "let me check and get back to you"
      ja: "確認して折り返します"
      zh: "我確認一下再回覆你"
    reading: "let mee CHEK and get BAK too yoo"
    phonetic: "/let mi tʃek ænd get bæk tuː juː/"
    description:
      en: "Use it when you can't answer right away. It's better to say when you'll reply: '...by this afternoon.'"
      ja: "すぐ答えられないときに使う。いつ返事するかも言うとよい：...by this afternoon."
      zh: "無法馬上回答時用。最好再講什麼時候回覆：...by this afternoon."
    sentence:
      en: "Let me check and get back to you by this afternoon."
      ja: "確認して、今日の午後までに折り返します。"
      zh: "我確認一下，今天下午前再回覆你。"

chat:
  conversations:
    - id: req-1-review-draft
      title:
        en: "Review My Draft"
        ja: "資料のチェック依頼"
        zh: "請同事看草稿"
      messages:
        - role: partner
          text:
            en: "Hi! How's the report going?"
            ja: "お疲れさま！レポートはどう？"
            zh: "嗨！報告進行得怎麼樣？"
        - role: user
          text:
            en: "Almost done. Could you take a look at the summary when you get a chance?"
            ja: "もうすぐ終わるよ。手が空いたときに要約を見てもらえる？"
            zh: "快好了。你有空的時候可以幫我看一下摘要嗎？"
        - role: partner
          text:
            en: "Sure, no problem. Is it urgent?"
            ja: "もちろん。急ぎ？"
            zh: "好啊，沒問題。很急嗎？"
        - role: user
          text:
            en: "No rush. I just need your feedback before Friday."
            ja: "急がないよ。金曜までに感想がもらえればいい。"
            zh: "不急，我週五前拿到你的意見就好。"
        - role: partner
          text:
            en: "Okay, I'll read it this afternoon."
            ja: "わかった、午後に読むね。"
            zh: "好，我下午看。"
        - role: user
          text:
            en: "Thanks in advance! I'd really appreciate it."
            ja: "先にありがとう！本当に助かる。"
            zh: "先謝謝你！我會非常感激。"

    - id: req-2-ask-manager
      title:
        en: "Asking My Manager"
        ja: "上司へのお願い"
        zh: "跟主管請求"
      messages:
        - role: partner
          text:
            en: "Hi, do you have a minute?"
            ja: "ちょっといい？"
            zh: "嗨，你有空嗎？"
        - role: user
          text:
            en: "Sorry to bother you. I was wondering if I could work from home on Thursday."
            ja: "お忙しいところすみません。木曜に在宅勤務させていただけないかと思いまして。"
            zh: "不好意思打擾你。不知道我週四可不可以在家工作。"
        - role: partner
          text:
            en: "Hmm, we have a client visit that day."
            ja: "うーん、その日はお客様の訪問があるんだ。"
            zh: "嗯，那天有客戶來訪。"
        - role: user
          text:
            en: "I understand. Is there any chance I could join the visit by video?"
            ja: "わかりました。ビデオで参加することはできそうですか？"
            zh: "了解。有沒有可能讓我用視訊參加？"
        - role: partner
          text:
            en: "Let me check and get back to you by tomorrow."
            ja: "確認して、明日までに返事するよ。"
            zh: "我確認一下，明天前再回覆你。"
        - role: user
          text:
            en: "Great, thank you. I'd really appreciate it."
            ja: "ありがとうございます。とても助かります。"
            zh: "太好了，謝謝。我會非常感激。"

    - id: req-3-vendor-call
      title:
        en: "Asking a Vendor"
        ja: "取引先への依頼"
        zh: "請廠商幫忙"
      messages:
        - role: partner
          text:
            en: "Hello, this is Kevin from the print shop. How can I help?"
            ja: "印刷会社のケビンです。ご用件は？"
            zh: "你好，我是印刷廠的 Kevin。請問有什麼需要？"
        - role: user
          text:
            en: "Hi Kevin. Would it be possible to deliver the brochures a day earlier?"
            ja: "こんにちは、ケビンさん。パンフレットを1日早く届けていただくことは可能でしょうか？"
            zh: "嗨 Kevin。有沒有辦法把型錄提早一天送來？"
        - role: partner
          text:
            en: "I'm afraid I can't promise that. We're very busy this week."
            ja: "申し訳ないのですが、お約束はできません。今週はとても忙しくて。"
            zh: "恐怕我不能保證，我們這週很忙。"
        - role: user
          text:
            en: "I see. If it's not too much trouble, could you send me a quote for express delivery?"
            ja: "わかりました。ご迷惑でなければ、お急ぎ配送の見積もりをいただけますか？"
            zh: "了解。如果不會太麻煩的話，可以給我急件配送的報價嗎？"
        - role: partner
          text:
            en: "Sure, no problem. I'll email it today."
            ja: "もちろんです。今日メールで送ります。"
            zh: "沒問題，我今天用 email 寄給你。"
        - role: user
          text:
            en: "Perfect. Could you do me a favor and copy my manager too?"
            ja: "助かります。お願いがあるのですが、上司もCCに入れてもらえますか？"
            zh: "太好了。可以幫我一個忙，也 CC 給我主管嗎？"

quiz:
  questionsPerRound: 5
  xpReward: 25
  cloze:
    - sentence: "Sorry to bother you, but ___ this error message?"
      options: ["could you take a look at", "would you mind helping", "no rush", "thanks in advance"]
      answer: "could you take a look at"
      explain:
        en: "'Could you take a look at' + a noun is the common way to ask someone to check something."
        ja: "'Could you take a look at' + 名詞は、何かを見てもらうときの定番表現。"
        zh: "要請人幫忙看某個東西，常用 'Could you take a look at' + 名詞。"
    - sentence: "___ me with the slides? I've never used this template."
      options: ["would you mind helping", "is there any chance", "Sure, no problem", "as soon as you can"]
      answer: "would you mind helping"
      explain:
        en: "After 'mind' we use a verb + -ing, so 'helping'."
        ja: "mind の後ろは動詞の -ing 形なので helping。"
        zh: "mind 後面要接動詞 -ing，所以是 helping。"
    - sentence: "Hi Ms. Lin, ___ you could join our meeting on Monday."
      options: ["I was wondering if", "Could you do me a favor", "I'm afraid I can't", "No rush"]
      answer: "I was wondering if"
      explain:
        en: "For a boss or client, the softest form 'I was wondering if' sounds most polite."
        ja: "上司や取引先には、いちばん控えめな I was wondering if が丁寧。"
        zh: "對主管或客戶，最委婉的 I was wondering if 聽起來最有禮貌。"
    - sentence: "___ you could cover my shift on Saturday? I'll cover yours next time."
      options: ["is there any chance", "thanks in advance", "sorry to bother you", "would it be possible to"]
      answer: "is there any chance"
      explain:
        en: "'Is there any chance' is good when the answer might be no, because it makes it easy to refuse."
        ja: "断られるかもしれないときは Is there any chance が向いている。相手が断りやすい。"
        zh: "答案可能是不行時適合用 Is there any chance，對方比較好拒絕。"
    - sentence: "Could you send me the file ___? There's no hurry."
      options: ["when you get a chance", "as soon as you can", "I'd really appreciate it", "if it's not too much trouble"]
      answer: "when you get a chance"
      explain:
        en: "'When you get a chance' tells the other person it isn't urgent."
        ja: "when you get a chance は急ぎではないことを伝える。"
        zh: "when you get a chance 表示不急，對方有空再做就好。"
    - sentence: "___ join the lunch today. I have a deadline."
      options: ["I'm afraid I can't", "let me check and get back to you", "thanks in advance", "no rush"]
      answer: "I'm afraid I can't"
      explain:
        en: "'I'm afraid I can't' is a polite way to say no and give a reason."
        ja: "I'm afraid I can't は丁寧に断り、理由を伝える言い方。"
        zh: "I'm afraid I can't 是禮貌拒絕並說明原因的說法。"
    - sentence: "Can I give you the answer later? ___ by this afternoon."
      options: ["let me check and get back to you", "Sure, no problem", "sorry to bother you", "could you do me a favor"]
      answer: "let me check and get back to you"
      explain:
        en: "You can't answer yet, so say you'll check and reply. Add a time."
        ja: "まだ答えられないので、確認して返事すると伝える。時間も添える。"
        zh: "還不能回答，所以說會確認後再回覆，最好加上時間。"
    - sentence: "Please review the budget by Friday. ___!"
      options: ["thanks in advance", "I'm afraid I can't", "is there any chance", "sorry to bother you"]
      answer: "thanks in advance"
      explain:
        en: "'Thanks in advance' is a short way to end a request in chat or email."
        ja: "Thanks in advance は、チャットやメールで依頼を締める短い言い方。"
        zh: "Thanks in advance 是在聊天或 email 結尾的簡短說法。"
`,co=`# Chapter: Week 14 - Giving and Receiving Feedback
# Phrases for commenting on a coworker's work kindly and clearly, and for asking
# for and accepting feedback without getting defensive.
# Structure: Praise -> Suggest -> Encourage (the "feedback sandwich").
meta:
  id: feedback
  title:
    en: "Giving and Receiving Feedback"
    ja: "フィードバックを伝える・受ける"
    zh: "給回饋與接受回饋"
  description:
    en: "Comment on work kindly and clearly: What worked well, One thing I'd change, Have you considered. Also how to ask for feedback and take it well."
    ja: "相手の仕事に、やさしくはっきり意見を言う。What worked well、One thing I'd change、Have you considered。意見の求め方と受け止め方も学びます。"
    zh: "客氣又清楚地給意見：What worked well、One thing I'd change、Have you considered，也學怎麼請別人給回饋、怎麼接受。"
  icon: "rate_review"
  order: 14
  level: intermediate
  topics: [feedback, work-people]

words:
  - id: feedback-sandwich
    word:
      en: "Praise → Suggest → Encourage"
      ja: "ほめる → 提案する → 励ます"
      zh: "先肯定 → 再建議 → 最後鼓勵"
    reading: "PRAYZ, suh-JEST, en-KUR-ij"
    phonetic: "/preɪz səˈdʒest ɪnˈkɜːrɪdʒ/"
    description:
      en: "The 'feedback sandwich': start with something good, suggest one change, then end on a positive note. Be specific in all three parts."
      ja: "「サンドイッチ型」の伝え方。良い点から始め、改善案を1つ出し、前向きに締める。3つとも具体的に。"
      zh: "「三明治回饋法」：先講優點，再提一個修改建議，最後用鼓勵收尾。三個部分都要講具體。"
    sentence:
      en: "The data was clear. Maybe shorten the intro. Overall, it's a strong start."
      ja: "データはわかりやすかったです。導入は短くしてもいいかも。全体的に、いい出だしです。"
      zh: "數據很清楚。開場也許可以短一點。整體來說，是很好的開始。"

  - id: can-i-give-you-some-feedback
    word:
      en: "can I give you some feedback"
      ja: "少し意見を言ってもいいですか"
      zh: "我可以給你一點回饋嗎"
    reading: "kan ay GIV yoo sum FEED-bak"
    phonetic: "/kæn aɪ ɡɪv juː sʌm ˈfiːdbæk/"
    description:
      en: "Ask before you comment, so the other person is ready to listen. 'Feedback' is uncountable. ✗ a feedback → ✓ some feedback."
      ja: "意見を言う前に一言聞くと、相手も聞く準備ができる。feedback は数えられない名詞。✗ a feedback → ✓ some feedback"
      zh: "給意見前先問一聲，讓對方有心理準備。feedback 是不可數名詞。✗ a feedback → ✓ some feedback"
    sentence:
      en: "Can I give you some feedback on your presentation?"
      ja: "プレゼンについて少し意見を言ってもいいですか？"
      zh: "關於你的簡報，我可以給你一點回饋嗎？"

  - id: what-worked-well
    word:
      en: "what worked well"
      ja: "良かった点は"
      zh: "做得好的地方是"
    reading: "wut WURKT WEL"
    phonetic: "/wʌt wɜːrkt wel/"
    description:
      en: "A clear way to start with the good part. Say 'What worked well was...' and name one specific thing."
      ja: "良い点から切り出す言い方。What worked well was... のあとに、具体的なことを1つ挙げる。"
      zh: "先講優點的清楚開頭。用 What worked well was...，後面講一個具體的地方。"
    sentence:
      en: "What worked well was the customer example at the beginning."
      ja: "良かった点は、最初のお客様の事例です。"
      zh: "做得好的地方是開頭那個客戶案例。"

  - id: i-really-liked-how
    word:
      en: "I really liked how"
      ja: "〜したところがとても良かったです"
      zh: "我很喜歡你……的方式"
    reading: "ay RIL-ee LAYKT how"
    phonetic: "/aɪ ˈrɪəli laɪkt haʊ/"
    description:
      en: "Praise something the person did. Follow it with a full sentence: subject + past verb. ✗ I really liked how to explain → ✓ I really liked how you explained."
      ja: "相手の行動をほめる言い方。後ろは主語 + 過去形。✗ I really liked how to explain → ✓ I really liked how you explained"
      zh: "稱讚對方的做法。後面接完整句子：主詞 + 過去式。✗ I really liked how to explain → ✓ I really liked how you explained"
    sentence:
      en: "I really liked how you explained the budget in three simple steps."
      ja: "予算を3つの簡単なステップで説明したところが、とても良かったです。"
      zh: "我很喜歡你用三個簡單步驟說明預算的方式。"

  - id: you-did-a-great-job
    word:
      en: "you did a great job"
      ja: "とてもよくできていました"
      zh: "你做得很好"
    reading: "yoo DID uh GRAYT JOB"
    phonetic: "/juː dɪd ə ɡreɪt dʒɑːb/"
    description:
      en: "Add 'with' or 'on' to say what was good. ✗ You made a great job → ✓ You did a great job."
      ja: "何が良かったかは with や on を付けて言う。✗ You made a great job → ✓ You did a great job"
      zh: "用 with 或 on 說明是哪件事做得好。✗ You made a great job → ✓ You did a great job"
    sentence:
      en: "You did a great job handling those tough questions."
      ja: "難しい質問への対応、とてもよくできていました。"
      zh: "那些刁鑽的問題你應付得很好。"

  - id: one-thing-id-change
    word:
      en: "one thing I'd change"
      ja: "1つ変えるとしたら"
      zh: "如果要改一個地方"
    reading: "WUN THING ayd CHAYNJ"
    phonetic: "/wʌn θɪŋ aɪd tʃeɪndʒ/"
    description:
      en: "Introduces a suggestion without sounding harsh. 'One thing' shows the rest is fine. Say 'One thing I'd change is...'."
      ja: "きつく聞こえずに改善点を出せる。one thing なので、ほかは大丈夫だと伝わる。One thing I'd change is... の形で使う。"
      zh: "提建議但聽起來不嚴厲。只講「一個地方」，表示其他都不錯。用法是 One thing I'd change is...。"
    sentence:
      en: "One thing I'd change is the order of the last two slides."
      ja: "1つ変えるとしたら、最後の2枚のスライドの順番です。"
      zh: "如果要改一個地方，我會改最後兩張投影片的順序。"

  - id: it-might-help-to
    word:
      en: "it might help to"
      ja: "〜するといいかもしれません"
      zh: "也許可以試著"
    reading: "it mayt HELP too"
    phonetic: "/ɪt maɪt help tuː/"
    description:
      en: "A soft suggestion. Follow it with a base verb. It sounds much gentler than 'You should'. ✗ It might help to adding → ✓ It might help to add."
      ja: "やわらかい提案。後ろは動詞の原形。You should よりずっと穏やか。✗ It might help to adding → ✓ It might help to add"
      zh: "委婉的建議，後面接原形動詞，比 You should 溫和很多。✗ It might help to adding → ✓ It might help to add"
    sentence:
      en: "It might help to add a short summary at the top."
      ja: "冒頭に短い要約を入れるといいかもしれません。"
      zh: "也許可以試著在最上面加一段簡短摘要。"

  - id: have-you-considered
    word:
      en: "have you considered"
      ja: "〜は考えてみましたか"
      zh: "你有沒有考慮過"
    reading: "hav yoo kun-SID-erd"
    phonetic: "/hæv juː kənˈsɪdərd/"
    description:
      en: "Offers an idea as a question, so the other person can decide. Use a noun or verb + -ing. ✗ Have you considered to use → ✓ Have you considered using."
      ja: "案を質問の形で出すので、決めるのは相手。後ろは名詞か動詞の -ing 形。✗ Have you considered to use → ✓ Have you considered using"
      zh: "用問句提想法，把決定權留給對方。後面接名詞或動詞 -ing。✗ Have you considered to use → ✓ Have you considered using"
    sentence:
      en: "Have you considered using a chart instead of a table?"
      ja: "表の代わりにグラフを使うことは考えてみましたか？"
      zh: "你有沒有考慮過用圖表取代表格？"

  - id: what-if-you
    word:
      en: "what if you"
      ja: "〜してみたらどうですか"
      zh: "如果你……呢"
    reading: "wut IF yoo"
    phonetic: "/wʌt ɪf juː/"
    description:
      en: "A friendly way to suggest an idea to a teammate. Follow it with a verb in the present or past: 'What if you move...?' or 'What if you moved...?'"
      ja: "同僚への気軽な提案。後ろは現在形でも過去形でもよい：What if you move...? / What if you moved...?"
      zh: "對同事提想法的友善說法。後面用現在式或過去式都可以：What if you move...? 或 What if you moved...?"
    sentence:
      en: "What if you put the main point on the first slide?"
      ja: "いちばん言いたいことを1枚目に置いてみたらどうですか？"
      zh: "如果你把重點放在第一張投影片呢？"

  - id: could-be-clearer
    word:
      en: "could be clearer"
      ja: "もっとわかりやすくできそうです"
      zh: "可以再清楚一點"
    reading: "kud bee KLEER-er"
    phonetic: "/kʊd bi ˈklɪrər/"
    description:
      en: "Points out a problem gently. Talk about the work, not the person: 'This part could be clearer', not 'You're not clear'."
      ja: "問題点をやさしく指摘する。人ではなく仕事の中身について言う。You're not clear ではなく This part could be clearer。"
      zh: "溫和地指出問題。對事不對人：說 This part could be clearer，不要說 You're not clear。"
    sentence:
      en: "I think the timeline could be clearer."
      ja: "スケジュールはもっとわかりやすくできそうです。"
      zh: "我覺得時程表可以再清楚一點。"

  - id: keep-it-up
    word:
      en: "keep it up"
      ja: "この調子で頑張って"
      zh: "繼續保持"
    reading: "KEEP it UP"
    phonetic: "/kiːp ɪt ʌp/"
    description:
      en: "A short way to end feedback with encouragement. Use it with teammates or people you lead, not with your boss or a client."
      ja: "フィードバックを励ましで締める短い言い方。同僚や後輩向けで、上司や取引先には使わない。"
      zh: "用一句鼓勵替回饋收尾。適合對同事或後輩說，不要對主管或客戶用。"
    sentence:
      en: "Your reports are much easier to read now. Keep it up!"
      ja: "レポートがずっと読みやすくなりましたね。この調子で！"
      zh: "你的報告現在好讀多了，繼續保持！"

  - id: do-you-have-any-feedback
    word:
      en: "do you have any feedback"
      ja: "何かご意見はありますか"
      zh: "你有什麼建議嗎"
    reading: "doo yoo hav EN-ee FEED-bak"
    phonetic: "/duː juː hæv ˈeni ˈfiːdbæk/"
    description:
      en: "Asks for opinions on your work. Add 'on' to name the thing: '...on my draft?' ✗ any feedbacks → ✓ any feedback."
      ja: "自分の仕事への意見を求める。何についてかは on を付ける。✗ any feedbacks → ✓ any feedback"
      zh: "請別人對你的工作給意見，用 on 說明是哪件事。✗ any feedbacks → ✓ any feedback"
    sentence:
      en: "Do you have any feedback on my proposal?"
      ja: "私の提案について、何かご意見はありますか？"
      zh: "對我的提案，你有什麼建議嗎？"

  - id: what-could-i-do-better
    word:
      en: "what could I do better"
      ja: "どこを改善できますか"
      zh: "我哪裡可以做得更好"
    reading: "wut kud ay doo BET-er"
    phonetic: "/wʌt kʊd aɪ duː ˈbetər/"
    description:
      en: "Gets a more useful answer than 'Was it OK?', because it invites a real suggestion. Add 'next time' to look forward."
      ja: "Was it OK? より役立つ答えが返ってくる。具体的な提案を引き出せる。next time を付けると前向き。"
      zh: "比問 Was it OK? 更能得到有用的答案，因為是在邀請對方給具體建議。加上 next time 更有往前看的感覺。"
    sentence:
      en: "What could I do better next time?"
      ja: "次回はどこを改善できますか？"
      zh: "下次我哪裡可以做得更好？"

  - id: thats-really-helpful
    word:
      en: "that's really helpful"
      ja: "とても参考になります"
      zh: "這對我很有幫助"
    reading: "thats RIL-ee HELP-ful"
    phonetic: "/ðæts ˈrɪəli ˈhelpfəl/"
    description:
      en: "A good first reply to feedback. It shows you're listening, not defending yourself. You can start with 'Thanks'."
      ja: "フィードバックへの最初の返事に最適。言い訳せず聞いていると伝わる。Thanks を前に付けてもよい。"
      zh: "收到回饋時很好的第一句回應，表示你在聽，而不是急著辯解。前面可以先說 Thanks。"
    sentence:
      en: "Thanks, that's really helpful. I hadn't noticed that."
      ja: "ありがとうございます、とても参考になります。それには気づきませんでした。"
      zh: "謝謝，這對我很有幫助。我之前沒注意到。"

  - id: i-see-what-you-mean
    word:
      en: "I see what you mean"
      ja: "おっしゃることはわかります"
      zh: "我懂你的意思"
    reading: "ay SEE wut yoo MEEN"
    phonetic: "/aɪ siː wʌt juː miːn/"
    description:
      en: "Shows you understand the comment, even if you don't fully agree yet. After it, you can calmly explain your reason."
      ja: "完全に賛成でなくても、指摘は理解したと伝えられる。そのあと落ち着いて理由を説明できる。"
      zh: "表示你聽懂了這個意見，就算還沒完全同意。接著可以冷靜說明你的理由。"
    sentence:
      en: "I see what you mean. I kept it long because the client asked for details."
      ja: "おっしゃることはわかります。お客様が詳しい説明を希望したので、長めにしました。"
      zh: "我懂你的意思。會寫這麼長，是因為客戶要求要有細節。"

  - id: ill-work-on-that
    word:
      en: "I'll work on that"
      ja: "そこは直していきます"
      zh: "我會改進這一點"
    reading: "ayl WURK on that"
    phonetic: "/aɪl wɜːrk ɑːn ðæt/"
    description:
      en: "Tells the person you'll act on the feedback. It works for a skill you'll improve or a file you'll fix."
      ja: "フィードバックを行動に移すと伝える。伸ばしたいスキルにも、直す資料にも使える。"
      zh: "告訴對方你會照回饋去改。不管是要加強的能力或要修的檔案都能用。"
    sentence:
      en: "I speak too fast when I'm nervous. I'll work on that."
      ja: "緊張すると早口になるんです。そこは直していきます。"
      zh: "我一緊張就講太快，我會改進這一點。"

chat:
  conversations:
    - id: fb-1-after-presentation
      title:
        en: "After the Demo"
        ja: "発表のあとで"
        zh: "簡報結束後"
      messages:
        - role: partner
          text:
            en: "I just finished my demo. How did it go?"
            ja: "デモが終わったところ。どうだった？"
            zh: "我剛做完展示。你覺得怎麼樣？"
        - role: user
          text:
            en: "You did a great job! I really liked how you showed a real customer case."
            ja: "とてもよかったよ！実際のお客様の事例を見せたところがすごくよかった。"
            zh: "你做得很好！我很喜歡你拿真實客戶案例來展示。"
        - role: partner
          text:
            en: "Thanks! Is there anything I should fix?"
            ja: "ありがとう！直したほうがいいところはある？"
            zh: "謝啦！有什麼該改的嗎？"
        - role: user
          text:
            en: "One thing I'd change is the pricing slide. It could be clearer."
            ja: "1つ変えるなら料金のスライドかな。もっとわかりやすくできそう。"
            zh: "如果要改一個地方，我會改價格那張投影片，它可以再清楚一點。"
        - role: partner
          text:
            en: "Yeah, there's a lot of text on it."
            ja: "確かに、文字が多いよね。"
            zh: "對耶，那張字很多。"
        - role: user
          text:
            en: "What if you split it into two slides? The rest was great. Keep it up!"
            ja: "2枚に分けてみたら？ほかはすごくよかったよ。この調子で！"
            zh: "如果你把它拆成兩張呢？其他部分都很棒，繼續保持！"

    - id: fb-2-ask-manager
      title:
        en: "Asking My Manager"
        ja: "上司に意見を聞く"
        zh: "請主管給回饋"
      messages:
        - role: partner
          text:
            en: "Thanks for sending the monthly report."
            ja: "月次レポート、送ってくれてありがとう。"
            zh: "謝謝你把月報寄來。"
        - role: user
          text:
            en: "You're welcome. Do you have any feedback on it?"
            ja: "いえ。何かご意見はありますか？"
            zh: "不客氣。你對月報有什麼建議嗎？"
        - role: partner
          text:
            en: "The numbers are solid, but it's hard to find the key points."
            ja: "数字はしっかりしているけど、要点が見つけにくいかな。"
            zh: "數字很扎實，但重點不太好找。"
        - role: user
          text:
            en: "I see what you mean. What could I do better next time?"
            ja: "おっしゃることはわかります。次回はどこを改善できますか？"
            zh: "我懂你的意思。下次我哪裡可以做得更好？"
        - role: partner
          text:
            en: "Put three main findings on the first page."
            ja: "1ページ目に主な結果を3つ載せてみて。"
            zh: "在第一頁放三個主要發現。"
        - role: user
          text:
            en: "Thanks, that's really helpful. I'll work on that this week."
            ja: "ありがとうございます、とても参考になります。今週中に直していきます。"
            zh: "謝謝，這對我很有幫助。我這週就來改進。"

    - id: fb-3-new-teammate
      title:
        en: "Helping a New Hire"
        ja: "新人へのアドバイス"
        zh: "給新同事建議"
      messages:
        - role: partner
          text:
            en: "I wrote my first email to a client. Could you check it?"
            ja: "お客様への初めてのメールを書きました。見てもらえますか？"
            zh: "我寫了第一封給客戶的信，可以幫我看一下嗎？"
        - role: user
          text:
            en: "Sure. Can I give you some feedback now?"
            ja: "いいよ。今、少し意見を言ってもいい？"
            zh: "好啊。我現在可以給你一點回饋嗎？"
        - role: partner
          text:
            en: "Yes, please. I'm a bit nervous about it."
            ja: "お願いします。ちょっと緊張しています。"
            zh: "好，麻煩你了。我有點緊張。"
        - role: user
          text:
            en: "What worked well was your polite tone. It might help to put your question first."
            ja: "良かった点は丁寧な書き方。質問を最初に書くといいかもしれないよ。"
            zh: "做得好的地方是你的語氣很有禮貌。也許可以試著把問題放在最前面。"
        - role: partner
          text:
            en: "Good idea. What about the subject line?"
            ja: "なるほど。件名はどうですか？"
            zh: "好主意。那主旨呢？"
        - role: user
          text:
            en: "Have you considered adding the project name? You did a great job for a first try."
            ja: "プロジェクト名を入れることは考えてみた？初めてにしては、とてもよくできているよ。"
            zh: "你有沒有考慮過加上專案名稱？第一次寫成這樣，你做得很好。"

quiz:
  questionsPerRound: 5
  xpReward: 25
  cloze:
    - sentence: "Your slides are ready? ___ before you send them? I noticed a few small things."
      options: ["can I give you some feedback", "do you have any feedback", "what could I do better", "keep it up"]
      answer: "can I give you some feedback"
      explain:
        en: "You noticed things and want to comment, so ask 'Can I give you some feedback' first."
        ja: "気づいた点を伝えたいので、まず Can I give you some feedback と聞く。"
        zh: "你發現了一些地方想提出來，所以先問 Can I give you some feedback。"
    - sentence: "___ you stayed calm when the client complained."
      options: ["I really liked how", "have you considered", "it might help to", "one thing I'd change"]
      answer: "I really liked how"
      explain:
        en: "'I really liked how' + subject + past verb praises something the person did."
        ja: "I really liked how + 主語 + 過去形で、相手の行動をほめる。"
        zh: "I really liked how + 主詞 + 過去式，用來稱讚對方的做法。"
    - sentence: "___ is the length. Ten pages is too long for this meeting."
      options: ["one thing I'd change", "what worked well", "I see what you mean", "what if you"]
      answer: "one thing I'd change"
      explain:
        en: "The second sentence is about a problem, so use 'One thing I'd change', not 'What worked well'."
        ja: "次の文は問題点の話なので、What worked well ではなく One thing I'd change。"
        zh: "後面那句在講問題，所以用 One thing I'd change，不是 What worked well。"
    - sentence: "___ using a shared calendar? It could save you a lot of time."
      options: ["have you considered", "what if you", "it might help to", "I really liked how"]
      answer: "have you considered"
      explain:
        en: "Only 'have you considered' fits before a verb + -ing ('using') in this question."
        ja: "この質問で using（動詞の -ing 形）の前に入るのは have you considered だけ。"
        zh: "這個問句後面是動詞 -ing（using），只有 have you considered 接得上。"
    - sentence: "___ practice with a timer before the real presentation."
      options: ["it might help to", "have you considered", "what worked well", "I'll work on that"]
      answer: "it might help to"
      explain:
        en: "'It might help to' is followed by a base verb like 'practice'."
        ja: "It might help to の後ろは practice のような動詞の原形。"
        zh: "It might help to 後面接原形動詞，例如 practice。"
    - sentence: "This was my first time leading the meeting. ___ next time?"
      options: ["what could I do better", "can I give you some feedback", "what if you", "have you considered"]
      answer: "what could I do better"
      explain:
        en: "You led the meeting and want advice, so ask 'What could I do better'."
        ja: "自分が進行したので、アドバイスを求めて What could I do better と聞く。"
        zh: "主持的人是你，想請對方給建議，所以問 What could I do better。"
    - sentence: "Thank you, ___. I didn't know the chart was hard to read."
      options: ["that's really helpful", "keep it up", "you did a great job", "it might help to"]
      answer: "that's really helpful"
      explain:
        en: "You're receiving feedback, so thank the person and say it's helpful."
        ja: "フィードバックを受ける側なので、お礼と「参考になる」を伝える。"
        zh: "你是收到回饋的人，所以道謝並說這很有幫助。"
    - sentence: "Your English emails are getting better every week. ___!"
      options: ["keep it up", "I'll work on that", "I see what you mean", "what could I do better"]
      answer: "keep it up"
      explain:
        en: "'Keep it up' encourages someone who is already doing well."
        ja: "Keep it up は、うまくやっている人を励ます言葉。"
        zh: "Keep it up 是鼓勵已經做得不錯的人。"
`,po=`# Chapter: Week 15 - Phone and Video Calls
# Phrases for fixing sound and screen problems, handling a work phone call,
# and leaving a meeting politely.
# Structure: Check -> Share -> Sign off.
meta:
  id: phone-video-calls
  title:
    en: "Phone and Video Calls"
    ja: "電話とビデオ会議"
    zh: "電話與視訊會議"
  description:
    en: "Keep a call going: You're on mute, Can you see my screen, You broke up a bit. Also how to answer phone problems and leave a meeting politely."
    ja: "通話を止めずに進める。You're on mute、Can you see my screen、You broke up a bit。電話の対応と、失礼にならない抜け方も学びます。"
    zh: "讓通話順利進行：You're on mute、Can you see my screen、You broke up a bit，也學怎麼講公事電話、怎麼有禮貌地先離開。"
  icon: "video_call"
  order: 15
  level: intermediate
  topics: [meeting, work-meeting]

words:
  - id: call-flow
    word:
      en: "Check → Share → Sign off"
      ja: "確認する → 共有する → 抜ける"
      zh: "先確認 → 再分享 → 最後道別"
    reading: "CHEK, SHAIR, SAYN AWF"
    phonetic: "/tʃek ʃer saɪn ɔːf/"
    description:
      en: "A simple flow for any call: check that people can hear you, share your point or screen, then sign off clearly."
      ja: "どんな通話にも使える流れ。まず聞こえるか確認し、要点や画面を共有して、最後にはっきり挨拶して抜ける。"
      zh: "任何通話都適用的流程：先確認大家聽得到，再分享重點或畫面，最後清楚道別離開。"
    sentence:
      en: "Can you hear me? Here's the plan. Thanks, bye for now."
      ja: "聞こえますか？こちらが計画です。ありがとうございました、ではまた。"
      zh: "聽得到嗎？這是我們的計畫。謝謝，先這樣。"

  - id: can-you-hear-me-okay
    word:
      en: "can you hear me okay"
      ja: "私の声、ちゃんと聞こえますか"
      zh: "聽得清楚我的聲音嗎"
    reading: "kan yoo HEER mee oh-KAY"
    phonetic: "/kæn juː hɪr miː oʊˈkeɪ/"
    description:
      en: "Check your sound at the start. Use 'hear', not 'listen'. ✗ Can you listen me? → ✓ Can you hear me okay?"
      ja: "最初に音声を確認する言い方。listen ではなく hear を使う。✗ Can you listen me? → ✓ Can you hear me okay?"
      zh: "一開始確認聲音用。要用 hear，不是 listen。✗ Can you listen me? → ✓ Can you hear me okay?"
    sentence:
      en: "Hi, I just joined. Can you hear me okay?"
      ja: "こんにちは、今入りました。声は聞こえますか？"
      zh: "嗨，我剛加入。聽得清楚我的聲音嗎？"

  - id: youre-on-mute
    word:
      en: "you're on mute"
      ja: "ミュートになっていますよ"
      zh: "你開著靜音喔"
    reading: "yor on MYOOT"
    phonetic: "/jʊr ɑːn mjuːt/"
    description:
      en: "Tell someone their microphone is off. Say 'on mute'. ✗ You are muting → ✓ You're on mute."
      ja: "相手のマイクが切れていると伝える言い方。on mute で言う。✗ You are muting → ✓ You're on mute"
      zh: "提醒對方麥克風沒開。固定說 on mute。✗ You are muting → ✓ You're on mute"
    sentence:
      en: "Amy, I think you're on mute."
      ja: "エイミー、ミュートになっているみたいです。"
      zh: "Amy，你好像開著靜音喔。"

  - id: you-broke-up-a-bit
    word:
      en: "you broke up a bit"
      ja: "少し音声が途切れました"
      zh: "你剛剛聲音有點斷掉"
    reading: "yoo BROHK UP uh bit"
    phonetic: "/juː broʊk ʌp ə bɪt/"
    description:
      en: "Say you missed some words because of the signal. It is about the sound, not a relationship. Then ask them to repeat the last part."
      ja: "電波のせいで一部が聞こえなかったときに使う。ここでは恋人と別れる意味ではない。続けて最後の部分をもう一度お願いする。"
      zh: "因為訊號不好漏聽時用。這裡指聲音斷掉，不是分手。後面可以接著請對方重講最後那段。"
    sentence:
      en: "Sorry, you broke up a bit. What was the last number?"
      ja: "すみません、少し途切れました。最後の数字は何でしたか？"
      zh: "抱歉，你剛剛聲音有點斷掉。最後那個數字是多少？"

  - id: youre-cutting-out
    word:
      en: "you're cutting out"
      ja: "音声がぶつぶつ切れています"
      zh: "你的聲音一直斷斷續續"
    reading: "yor KUT-ing OWT"
    phonetic: "/jʊr ˈkʌtɪŋ aʊt/"
    description:
      en: "Use it while the problem is still happening. 'You broke up' is for something that just happened."
      ja: "今まさに途切れ続けているときに使う。少し前の一度きりの途切れは You broke up。"
      zh: "問題「正在發生」時用。剛剛斷了一下則說 You broke up。"
    sentence:
      en: "You're cutting out. Could you try turning off your video?"
      ja: "音声が途切れています。ビデオを切ってみてもらえますか？"
      zh: "你的聲音一直斷斷續續。可以試著把視訊關掉嗎？"

  - id: my-connection-is-unstable
    word:
      en: "my connection is unstable"
      ja: "こちらの接続が不安定です"
      zh: "我這邊網路不太穩"
    reading: "may kuh-NEK-shun iz un-STAY-bul"
    phonetic: "/maɪ kəˈnekʃən ɪz ʌnˈsteɪbəl/"
    description:
      en: "Explain that the problem is on your side. 'Connection' sounds more natural than 'net'. ✗ My net is not good → ✓ My connection is unstable."
      ja: "問題が自分側にあると伝える。net より connection が自然。✗ My net is not good → ✓ My connection is unstable"
      zh: "說明問題出在自己這邊。用 connection 比 net 自然。✗ My net is not good → ✓ My connection is unstable"
    sentence:
      en: "Sorry, my connection is unstable today."
      ja: "すみません、今日は接続が不安定です。"
      zh: "抱歉，我今天網路不太穩。"

  - id: let-me-rejoin
    word:
      en: "let me rejoin"
      ja: "一度入り直します"
      zh: "我重新進來一次"
    reading: "LET mee ree-JOYN"
    phonetic: "/let miː ˌriːˈdʒɔɪn/"
    description:
      en: "Say you will leave and enter the meeting again. No 'again' is needed, because 're-' already means that."
      ja: "いったん抜けて会議に入り直すと伝える。re- に「もう一度」の意味があるので again は不要。"
      zh: "表示要先離開再重新進會議。re- 已經有「再一次」的意思，不用加 again。"
    sentence:
      en: "The sound is really bad. Let me rejoin."
      ja: "音がかなり悪いので、一度入り直します。"
      zh: "聲音真的很差，我重新進來一次。"

  - id: let-me-share-my-screen
    word:
      en: "let me share my screen"
      ja: "画面を共有しますね"
      zh: "我分享一下畫面"
    reading: "LET mee SHAIR may SKREEN"
    phonetic: "/let miː ʃer maɪ skriːn/"
    description:
      en: "Announce before you show something. 'Let me' is followed by a base verb. ✗ Let me to share → ✓ Let me share."
      ja: "何かを見せる前の一言。Let me の後ろは動詞の原形。✗ Let me to share → ✓ Let me share"
      zh: "要展示東西前先講一聲。Let me 後面接原形動詞。✗ Let me to share → ✓ Let me share"
    sentence:
      en: "Let me share my screen so we can look at the file together."
      ja: "一緒にファイルを見られるように、画面を共有しますね。"
      zh: "我分享一下畫面，我們一起看這個檔案。"

  - id: can-you-see-my-screen
    word:
      en: "can you see my screen"
      ja: "私の画面は見えていますか"
      zh: "看得到我的畫面嗎"
    reading: "kan yoo SEE may SKREEN"
    phonetic: "/kæn juː siː maɪ skriːn/"
    description:
      en: "Check after you start sharing. Use 'see' for screens. ✗ Can you watch my screen? → ✓ Can you see my screen?"
      ja: "共有を始めたあとの確認。画面が見えるかは see を使う。✗ Can you watch my screen? → ✓ Can you see my screen?"
      zh: "開始分享後確認用。問看不看得到要用 see。✗ Can you watch my screen? → ✓ Can you see my screen?"
    sentence:
      en: "Can you see my screen now, or is it still loading?"
      ja: "画面は見えましたか？まだ読み込み中ですか？"
      zh: "現在看得到我的畫面嗎？還是還在跑？"

  - id: ill-put-it-in-the-chat
    word:
      en: "I'll put it in the chat"
      ja: "チャット欄に貼っておきます"
      zh: "我貼在聊天室"
    reading: "ayl PUT it in thuh CHAT"
    phonetic: "/aɪl pʊt ɪt ɪn ðə tʃæt/"
    description:
      en: "Offer to type a link, number or name in the meeting chat. Use 'in the chat', not 'on the chat'."
      ja: "リンクや数字、名前を会議のチャットに書くと伝える。on ではなく in the chat。"
      zh: "要把連結、數字或名字打在會議聊天室時用。介系詞是 in the chat，不是 on。"
    sentence:
      en: "The link is long, so I'll put it in the chat."
      ja: "リンクが長いので、チャット欄に貼っておきます。"
      zh: "連結很長，我貼在聊天室。"

  - id: im-calling-about
    word:
      en: "I'm calling about"
      ja: "〜の件でお電話しました"
      zh: "我打來是想談"
    reading: "aym KAW-ling uh-BOWT"
    phonetic: "/aɪm ˈkɔːlɪŋ əˈbaʊt/"
    description:
      en: "Give the reason for your phone call right after you say your name. Follow it with a noun."
      ja: "名乗ったらすぐに電話の用件を伝える。後ろには名詞を置く。"
      zh: "報上名字後馬上講來電原因。後面接名詞。"
    sentence:
      en: "Hi, this is Kevin. I'm calling about our order from last week."
      ja: "もしもし、ケビンです。先週の注文の件でお電話しました。"
      zh: "你好，我是 Kevin。我打來是想談上週那筆訂單。"

  - id: could-you-hold-on
    word:
      en: "could you hold on a moment"
      ja: "少々お待ちいただけますか"
      zh: "可以請你稍等一下嗎"
    reading: "kud yoo HOHLD ON uh MOH-ment"
    phonetic: "/kʊd juː hoʊld ɑːn ə ˈmoʊmənt/"
    description:
      en: "Ask the caller to wait while you check something. It is much politer than 'Wait'."
      ja: "何かを確認する間、相手に待ってもらう言い方。Wait よりずっと丁寧。"
      zh: "要查資料、請對方在線上等時用，比直接說 Wait 客氣很多。"
    sentence:
      en: "Could you hold on a moment while I find the file?"
      ja: "ファイルを探す間、少々お待ちいただけますか？"
      zh: "我找一下檔案，可以請你稍等一下嗎？"

  - id: ill-call-you-back
    word:
      en: "I'll call you back"
      ja: "折り返しお電話します"
      zh: "我再回電給你"
    reading: "ayl KAWL yoo BAK"
    phonetic: "/aɪl kɔːl juː bæk/"
    description:
      en: "Promise to phone again, ideally with a time. No 'to' after 'call'. ✗ I'll call back to you → ✓ I'll call you back."
      ja: "かけ直す約束。時間も添えるとよい。call の後ろに to は不要。✗ I'll call back to you → ✓ I'll call you back"
      zh: "答應回電，最好附上時間。call 後面不加 to。✗ I'll call back to you → ✓ I'll call you back"
    sentence:
      en: "I need to check with my manager, so I'll call you back at three."
      ja: "上司に確認が必要なので、3時に折り返しお電話します。"
      zh: "我得先問主管，三點再回電給你。"

  - id: im-having-trouble-hearing-you
    word:
      en: "I'm having trouble hearing you"
      ja: "お声が聞き取りにくいです"
      zh: "我聽不太清楚你的聲音"
    reading: "aym HAV-ing TRUB-ul HEER-ing yoo"
    phonetic: "/aɪm ˈhævɪŋ ˈtrʌbəl ˈhɪrɪŋ juː/"
    description:
      en: "A polite way to report bad sound on a call. Use verb + -ing after 'trouble'. ✗ trouble to hear → ✓ trouble hearing."
      ja: "通話の音が悪いことを丁寧に伝える。trouble の後ろは動詞の -ing 形。✗ trouble to hear → ✓ trouble hearing"
      zh: "客氣地說通話聲音不清楚。trouble 後面接動詞 -ing。✗ trouble to hear → ✓ trouble hearing"
    sentence:
      en: "I'm having trouble hearing you. Is there a lot of noise there?"
      ja: "お声が聞き取りにくいです。そちらは騒がしいですか？"
      zh: "我聽不太清楚你的聲音。你那邊是不是很吵？"

  - id: i-have-another-call
    word:
      en: "I have another call"
      ja: "次の通話があります"
      zh: "我接著還有一個會要開"
    reading: "ay HAV uh-NUTH-er KAWL"
    phonetic: "/aɪ hæv əˈnʌðər kɔːl/"
    description:
      en: "Give a short reason before you leave. Add a time to make it clear: 'I have another call at four'."
      ja: "抜ける前に短く理由を伝える。I have another call at four のように時間を添えるとわかりやすい。"
      zh: "離開前簡短交代原因。加上時間更清楚，例如 I have another call at four。"
    sentence:
      en: "Sorry, I have another call in two minutes."
      ja: "すみません、2分後に次の通話があります。"
      zh: "抱歉，兩分鐘後我接著還有一個會要開。"

  - id: ill-drop-off-now
    word:
      en: "I'll drop off now"
      ja: "ここで抜けますね"
      zh: "我先下線了"
    reading: "ayl DROP AWF now"
    phonetic: "/aɪl drɑːp ɔːf naʊ/"
    description:
      en: "Say you are leaving an online meeting. It is casual and polite, often followed by 'thanks, everyone'."
      ja: "オンライン会議から退出するときの言い方。カジュアルで失礼がなく、thanks, everyone を続けることが多い。"
      zh: "要離開線上會議時用，口語又不失禮，常接 thanks, everyone。"
    sentence:
      en: "I think my part is done, so I'll drop off now."
      ja: "私の担当分は終わったと思うので、ここで抜けますね。"
      zh: "我的部分應該講完了，我先下線了。"

chat:
  conversations:
    - id: call-1-weekly-meeting
      title:
        en: "Weekly Video Call"
        ja: "週次ビデオ会議"
        zh: "每週視訊會議"
      messages:
        - role: partner
          text:
            en: "Hi, it's the Tokyo team. Are you there?"
            ja: "こんにちは、東京チームです。入っていますか？"
            zh: "嗨，這裡是東京團隊。你在嗎？"
        - role: user
          text:
            en: "Yes, I'm here. Can you hear me okay?"
            ja: "はい、います。声は聞こえますか？"
            zh: "在，我在。聽得清楚我的聲音嗎？"
        - role: partner
          text:
            en: "Loud and clear. Can you show us the new schedule?"
            ja: "はっきり聞こえます。新しいスケジュールを見せてもらえますか？"
            zh: "很清楚。可以給我們看新的時程嗎？"
        - role: user
          text:
            en: "Sure, let me share my screen. Can you see my screen now?"
            ja: "はい、画面を共有しますね。今、画面は見えていますか？"
            zh: "好，我分享一下畫面。現在看得到我的畫面嗎？"
        - role: partner
          text:
            en: "Yes, we can. Could you send us the file too?"
            ja: "見えています。ファイルも送ってもらえますか？"
            zh: "看得到。檔案也可以給我們嗎？"
        - role: user
          text:
            en: "Of course. I'll put it in the chat. I have another call, so I'll drop off now."
            ja: "もちろんです。チャット欄に貼っておきます。次の通話があるので、ここで抜けますね。"
            zh: "當然，我貼在聊天室。我接著還有一個會要開，先下線了。"

    - id: call-2-vendor
      title:
        en: "Calling a Vendor"
        ja: "業者への電話"
        zh: "打電話給廠商"
      messages:
        - role: partner
          text:
            en: "Good morning, Star Printing. How can I help you?"
            ja: "おはようございます、スター印刷です。ご用件をどうぞ。"
            zh: "早安，星辰印刷，您好。"
        - role: user
          text:
            en: "Hi, this is Jenny. I'm calling about the brochures we ordered."
            ja: "おはようございます、ジェニーです。注文したパンフレットの件でお電話しました。"
            zh: "你好，我是 Jenny。我打來是想談我們訂的型錄。"
        - role: partner
          text:
            en: "Sure. Do you have the order number?"
            ja: "かしこまりました。注文番号はおわかりですか？"
            zh: "好的。請問有訂單編號嗎？"
        - role: user
          text:
            en: "Yes. Could you hold on a moment? I need to find it."
            ja: "はい。少々お待ちいただけますか？探します。"
            zh: "有。可以請你稍等一下嗎？我找一下。"
        - role: partner
          text:
            en: "No problem. I also need to check the delivery date with our factory."
            ja: "承知しました。こちらも納期を工場に確認する必要があります。"
            zh: "沒問題。我這邊也得跟工廠確認交貨日期。"
        - role: user
          text:
            en: "Okay. The number is 5820. I'll call you back this afternoon to confirm the date."
            ja: "わかりました。番号は 5820 です。日付の確認のため、午後に折り返しお電話します。"
            zh: "好。編號是 5820。我下午再回電給你確認日期。"

    - id: call-3-bad-connection
      title:
        en: "Bad Connection"
        ja: "接続トラブル"
        zh: "網路不穩"
      messages:
        - role: partner
          text:
            en: "So the client wants the demo on... Friday... and the..."
            ja: "それで、お客様はデモを……金曜に……それと……"
            zh: "所以客戶希望展示排在……星期五……然後……"
        - role: user
          text:
            en: "Sorry, you broke up a bit. Did you say Friday?"
            ja: "すみません、少し途切れました。金曜と言いましたか？"
            zh: "抱歉，你剛剛聲音有點斷掉。你是說星期五嗎？"
        - role: partner
          text:
            en: "Yes, Friday. They also want... two more..."
            ja: "そう、金曜です。あと……もう2つ……"
            zh: "對，星期五。他們還想要……再兩個……"
        - role: user
          text:
            en: "You're cutting out. I'm having trouble hearing you."
            ja: "音声がぶつぶつ切れています。お声が聞き取りにくいです。"
            zh: "你的聲音一直斷斷續續，我聽不太清楚。"
        - role: partner
          text:
            en: "Is it my side or yours?"
            ja: "こちらの問題ですか、そちらですか？"
            zh: "是我這邊還是你那邊的問題？"
        - role: user
          text:
            en: "Maybe my connection is unstable. Let me rejoin."
            ja: "こちらの接続が不安定なのかもしれません。一度入り直します。"
            zh: "可能是我這邊網路不太穩。我重新進來一次。"

quiz:
  questionsPerRound: 5
  xpReward: 25
  cloze:
    - sentence: "Ben, we can see your lips moving, but there's no sound. I think ___."
      options: ["you're on mute", "you're cutting out", "you broke up a bit", "I'll drop off now"]
      answer: "you're on mute"
      explain:
        en: "There is no sound at all, so the microphone is off. 'Cutting out' means the sound comes and goes."
        ja: "音がまったくないのでマイクがオフ。cutting out は音が途切れ途切れのとき。"
        zh: "完全沒聲音代表麥克風沒開；cutting out 是聲音斷斷續續。"
    - sentence: "Sorry, ___ for a second there. Could you repeat the price?"
      options: ["you broke up a bit", "you're on mute", "let me rejoin", "I have another call"]
      answer: "you broke up a bit"
      explain:
        en: "The sound was lost for a moment and it is over now, so use the past: 'you broke up a bit'."
        ja: "一瞬だけ途切れて今は戻っているので、過去形の you broke up a bit。"
        zh: "聲音剛剛斷了一下、現在恢復了，所以用過去式 you broke up a bit。"
    - sentence: "I'm going to show you the sales chart, so ___."
      options: ["let me share my screen", "let me rejoin", "can you see my screen", "I'll call you back"]
      answer: "let me share my screen"
      explain:
        en: "You have not shown anything yet, so announce it with 'let me share my screen'."
        ja: "まだ何も見せていないので、let me share my screen と予告する。"
        zh: "還沒開始展示，所以先說 let me share my screen。"
    - sentence: "I've just started sharing. ___, or is it still black?"
      options: ["can you see my screen", "can you hear me okay", "let me share my screen", "could you hold on a moment"]
      answer: "can you see my screen"
      explain:
        en: "'Still black' is about the picture, so ask if they can see your screen."
        ja: "still black は映像の話なので、画面が見えるかを聞く。"
        zh: "still black 講的是畫面，所以問對方看不看得到你的畫面。"
    - sentence: "Hello, this is Lisa from the sales team. ___ the invoice you sent yesterday."
      options: ["I'm calling about", "I'll put it in the chat", "I'm having trouble hearing you", "I have another call"]
      answer: "I'm calling about"
      explain:
        en: "After your name, give the reason for the call: 'I'm calling about' + noun."
        ja: "名乗ったあとは用件。I'm calling about + 名詞。"
        zh: "報上名字後講來電原因：I'm calling about + 名詞。"
    - sentence: "I don't have the answer right now. ___ before five o'clock."
      options: ["I'll call you back", "I'll drop off now", "let me rejoin", "I'm calling about"]
      answer: "I'll call you back"
      explain:
        en: "You will phone again later with the answer, so say 'I'll call you back'."
        ja: "あとで答えを持ってかけ直すので、I'll call you back。"
        zh: "晚點有答案再打給對方，所以說 I'll call you back。"
    - sentence: "The meeting link is not easy to read out. ___."
      options: ["I'll put it in the chat", "I'll call you back", "let me share my screen", "you're on mute"]
      answer: "I'll put it in the chat"
      explain:
        en: "A link is hard to say aloud, so type it: 'I'll put it in the chat'."
        ja: "リンクは読み上げにくいので、文字で送る。I'll put it in the chat。"
        zh: "連結很難用唸的，所以打字貼出來：I'll put it in the chat。"
    - sentence: "That's everything from my side. ___. Thanks, everyone!"
      options: ["I'll drop off now", "let me rejoin", "could you hold on a moment", "can you hear me okay"]
      answer: "I'll drop off now"
      explain:
        en: "You are finished and saying goodbye. 'Let me rejoin' means you are coming back."
        ja: "話が終わって挨拶する場面。let me rejoin は戻ってくるという意味になる。"
        zh: "講完要道別了；let me rejoin 表示你還會再回來。"
`,go=`# Chapter: Week 16 - Negotiating Deadlines
# Phrases for pushing back on a date, offering another plan, and agreeing on what you can really deliver.
# Structure: Ask -> Offer -> Confirm.
meta:
  id: negotiating-deadlines
  title:
    en: "Negotiating Deadlines"
    ja: "締め切りと作業量の調整"
    zh: "協調期限與工作量"
  description:
    en: "Say no without a flat no: Would it work if, The earliest I can do is, I can commit to. Also ask what is flexible and agree on a plan."
    ja: "きっぱり断らずに調整する。Would it work if、The earliest I can do is、I can commit to。何が動かせるかを聞いて合意する方法も学びます。"
    zh: "不直接說不，而是協調：Would it work if、The earliest I can do is、I can commit to，也學怎麼問哪裡有彈性、談出雙方都接受的做法。"
  icon: "event_available"
  order: 16
  level: intermediate
  topics: [negotiate, work-report]

words:
  - id: ask-offer-confirm
    word:
      en: "Ask → Offer → Confirm"
      ja: "確認する → 提案する → 合意する"
      zh: "先問 → 再提議 → 最後確認"
    reading: "ASK, AW-fer, kun-FURM"
    phonetic: "/æsk ˈɔːfər kənˈfɝːm/"
    description:
      en: "A calm way to answer a tight date: ask what matters, offer another plan, then confirm what you both agreed."
      ja: "厳しい期日への落ち着いた答え方。何が大事かを聞き、別案を出し、最後に合意内容を確認する。"
      zh: "面對很趕的期限時的穩妥做法：先問什麼最重要，再提出別的方案，最後確認彼此談定的內容。"
    sentence:
      en: "What matters most? I can do half by Friday. So we agreed on Friday for part one?"
      ja: "何が一番大事ですか？金曜までに半分はできます。では第1弾は金曜、ということでいいですか？"
      zh: "最重要的是什麼？週五前我可以先做完一半。所以第一部分就說定週五，對嗎？"

  - id: how-firm-is-the-deadline
    word:
      en: "how firm is the deadline"
      ja: "締め切りはどのくらい動かせませんか"
      zh: "這個期限有多硬"
    reading: "how FURM iz thuh DED-line"
    phonetic: "/haʊ fɝːm ɪz ðə ˈdedlaɪn/"
    description:
      en: "Check if a date can move before you argue. Use 'firm', not 'strong'. ✗ How strong is the deadline? → ✓ How firm is the deadline?"
      ja: "言い争う前に、期日が動かせるかを確かめる。strong ではなく firm。✗ How strong is the deadline? → ✓ How firm is the deadline?"
      zh: "先確認日期能不能動，再來討論。要用 firm，不是 strong。✗ How strong is the deadline? → ✓ How firm is the deadline?"
    sentence:
      en: "Before I say yes, how firm is the deadline?"
      ja: "お返事する前に、この締め切りはどのくらい動かせませんか？"
      zh: "我答應之前，想先問這個期限有多硬？"

  - id: what-should-come-first
    word:
      en: "what should come first"
      ja: "何を先にやるべきですか"
      zh: "什麼要先做"
    reading: "WUT shood kum FURST"
    phonetic: "/wʌt ʃʊd kʌm ˈfɝːst/"
    description:
      en: "Ask your manager to choose when two tasks fight for your time. It shows you want to help, not to refuse."
      ja: "2つの仕事が重なったとき、上司に優先順位を選んでもらう言い方。断るのではなく協力したい姿勢が伝わる。"
      zh: "兩件事卡在同一段時間時，請主管排優先順序。這樣聽起來是想幫忙，而不是在拒絕。"
    sentence:
      en: "I have the report and the slides due Monday. What should come first?"
      ja: "週明け月曜が期限のレポートとスライドがあります。何を先にやるべきでしょうか？"
      zh: "我有報告跟簡報都是週一要交。哪一個要先做？"

  - id: thats-tight
    word:
      en: "that's tight"
      ja: "それはかなりきついです"
      zh: "這樣時間很趕"
    reading: "thats TYT"
    phonetic: "/ðæts ˈtaɪt/"
    description:
      en: "A soft way to say a date is hard to meet, without a flat no. Follow it with a reason or another plan."
      ja: "きっぱり断らずに、期日が厳しいと伝える柔らかい言い方。理由か別案を続ける。"
      zh: "不直接拒絕、只說明時間很趕的委婉講法。後面接理由或另一個方案。"
    sentence:
      en: "Wednesday is tight, because we still need legal to check it."
      ja: "水曜はかなりきついです。まだ法務の確認が必要なので。"
      zh: "週三很趕，因為還要法務確認。"

  - id: realistically
    word:
      en: "realistically"
      ja: "現実的に言うと"
      zh: "說實際一點"
    reading: "REE-uh-LIS-tik-lee"
    phonetic: "/ˌriːəˈlɪstɪkli/"
    description:
      en: "Put it before your honest estimate. It makes a hard answer sound practical, not negative."
      ja: "正直な見積もりの前に置く。厳しい答えが否定的でなく、現実的に聞こえる。"
      zh: "放在你的真實估計前面，讓困難的答案聽起來務實，而不是負面。"
    sentence:
      en: "Realistically, I need four days for the testing."
      ja: "現実的に言うと、テストに4日必要です。"
      zh: "說實際一點，測試我需要四天。"

  - id: would-it-work-if
    word:
      en: "would it work if"
      ja: "〜ではいかがでしょうか"
      zh: "如果這樣可以嗎"
    reading: "wood it WURK if"
    phonetic: "/wʊd ɪt ˈwɝːk ɪf/"
    description:
      en: "Offer another plan as a question. After 'if', use the past: ✗ Would it work if I will send it Monday? → ✓ Would it work if I sent it Monday?"
      ja: "別案を質問の形で出す。if の後は過去形。✗ Would it work if I will send it Monday? → ✓ Would it work if I sent it Monday?"
      zh: "用問句提出替代方案。if 後面用過去式。✗ Would it work if I will send it Monday? → ✓ Would it work if I sent it Monday?"
    sentence:
      en: "Would it work if I sent you the first draft on Monday?"
      ja: "初稿を月曜にお送りする、ではいかがでしょうか？"
      zh: "如果我週一先給你初稿，這樣可以嗎？"

  - id: the-earliest-i-can-do-is
    word:
      en: "the earliest I can do is"
      ja: "早くても〜になります"
      zh: "我最快只能"
    reading: "thee UR-lee-ist eye kan DOO iz"
    phonetic: "/ði ˈɝːliɪst aɪ kæn duː ɪz/"
    description:
      en: "Give your real earliest date instead of saying no. Add the day right after 'is'."
      ja: "断る代わりに、実際に可能な最短の日を伝える。is の直後に日付を置く。"
      zh: "不直接說不行，而是給出你最快能做到的日子。is 後面直接接日期。"
    sentence:
      en: "The earliest I can do is Thursday afternoon."
      ja: "早くても木曜の午後になります。"
      zh: "我最快只能週四下午。"

  - id: if-we-push-it-to
    word:
      en: "if we push it to"
      ja: "〜に延ばせるなら"
      zh: "如果我們延到"
    reading: "if wee PUSH it too"
    phonetic: "/ɪf wi pʊʃ ɪt tu/"
    description:
      en: "Link a later date to a better result. Follow with 'we can...'. ✗ If we delay to Friday → ✓ If we push it to Friday, we can add the test."
      ja: "期日を遅らせる代わりに得られる成果を結びつける。後ろに we can... を続ける。✗ If we delay to Friday → ✓ If we push it to Friday, we can add the test."
      zh: "把延後的日期跟更好的結果連在一起，後面接 we can...。✗ If we delay to Friday → ✓ If we push it to Friday, we can add the test."
    sentence:
      en: "If we push it to Friday, we can add the final test."
      ja: "金曜に延ばせるなら、最終テストも入れられます。"
      zh: "如果我們延到週五，就能把最後的測試加進去。"

  - id: split-it-into-phases
    word:
      en: "split it into phases"
      ja: "段階に分ける"
      zh: "分成幾個階段"
    reading: "split it IN-too FAY-ziz"
    phonetic: "/splɪt ɪt ˈɪntu ˈfeɪzɪz/"
    description:
      en: "Suggest delivering a big task in parts. Say 'into', not 'to'. ✗ Split it to phases → ✓ Split it into phases."
      ja: "大きな仕事を分けて納品する提案。to ではなく into。✗ Split it to phases → ✓ Split it into phases"
      zh: "建議把大工作拆開、分批交付。要用 into，不是 to。✗ Split it to phases → ✓ Split it into phases"
    sentence:
      en: "Can we split it into phases and launch the main page first?"
      ja: "段階に分けて、まずメインページから公開できませんか？"
      zh: "我們可以分成幾個階段，先上線主頁面嗎？"

  - id: what-is-flexible-here
    word:
      en: "what's flexible here"
      ja: "ここで調整できるのはどこですか"
      zh: "這裡有什麼可以調整"
    reading: "wuts FLEK-suh-bul HEER"
    phonetic: "/wʌts ˈfleksəbəl hɪr/"
    description:
      en: "Ask which part can change: date, scope or budget. It opens the talk instead of ending it."
      ja: "日程・範囲・予算のどこが動かせるかを聞く。話を終わらせず、広げる質問。"
      zh: "問日期、範圍、預算哪一個能動。這是打開討論，而不是結束討論。"
    sentence:
      en: "I want to help, so what's flexible here, the date or the scope?"
      ja: "力になりたいので、ここで調整できるのは日程と範囲のどちらですか？"
      zh: "我想幫忙，所以這裡哪個可以調整，日期還是範圍？"

  - id: a-bit-of-buffer
    word:
      en: "a bit of buffer"
      ja: "少し余裕"
      zh: "一點緩衝時間"
    reading: "uh BIT uv BUF-er"
    phonetic: "/ə bɪt əv ˈbʌfər/"
    description:
      en: "Time you keep for surprises. 'Buffer' is a noun, so say 'a bit of buffer', not 'a bit buffer'."
      ja: "想定外に備えて残しておく時間。buffer は名詞なので a bit of buffer と言う。"
      zh: "為突發狀況預留的時間。buffer 是名詞，所以說 a bit of buffer。"
    sentence:
      en: "Let's leave a bit of buffer in case the client changes something."
      ja: "客先が何か変更するかもしれないので、少し余裕を残しましょう。"
      zh: "客戶可能還會改東西，我們留一點緩衝時間吧。"

  - id: im-at-capacity
    word:
      en: "I'm at capacity"
      ja: "もう手一杯です"
      zh: "我的工作量已經滿了"
    reading: "im at kuh-PAS-uh-tee"
    phonetic: "/aɪm æt kəˈpæsəti/"
    description:
      en: "Say your workload is full without sounding lazy. Add what you are already doing."
      ja: "怠けているように聞こえずに、もう余裕がないと伝える。今やっていることを添える。"
      zh: "說自己工作已經滿載，又不會顯得在偷懶。後面補上你手上正在做的事。"
    sentence:
      en: "I'm at capacity this week with the audit."
      ja: "今週は監査対応で手一杯です。"
      zh: "這週我被稽核的事塞滿了。"

  - id: i-can-take-that-on
    word:
      en: "I can take that on"
      ja: "それは引き受けられます"
      zh: "這個我可以接"
    reading: "eye kan TAYK that AWN"
    phonetic: "/aɪ kæn teɪk ðæt ɑːn/"
    description:
      en: "Agree to a new task, often with a condition. ✗ I can take on that → ✓ I can take that on, if we move the other report."
      ja: "新しい仕事を引き受けるときに使い、条件を付けることが多い。✗ I can take on that → ✓ I can take that on, if we move the other report."
      zh: "答應接新任務，常會附帶條件。✗ I can take on that → ✓ I can take that on, if we move the other report."
    sentence:
      en: "I can take that on, if the other report moves to next week."
      ja: "もう一つのレポートが来週になるなら、それは引き受けられます。"
      zh: "如果另一份報告延到下週，這個我可以接。"

  - id: i-can-commit-to
    word:
      en: "I can commit to"
      ja: "〜ならお約束できます"
      zh: "我可以保證"
    reading: "eye kan kuh-MIT too"
    phonetic: "/aɪ kæn kəˈmɪt tu/"
    description:
      en: "Promise only what you are sure of. Use a noun or -ing after 'to'. ✗ I can commit to finish → ✓ I can commit to finishing the first part."
      ja: "確実にできることだけ約束する。to の後は名詞か -ing。✗ I can commit to finish → ✓ I can commit to finishing the first part."
      zh: "只承諾你有把握的事。to 後面接名詞或 -ing。✗ I can commit to finish → ✓ I can commit to finishing the first part."
    sentence:
      en: "I can commit to finishing the first part by Friday."
      ja: "第1部分は金曜までに終えるとお約束できます。"
      zh: "第一部分我可以保證週五前完成。"

  - id: meet-in-the-middle
    word:
      en: "meet in the middle"
      ja: "間を取る"
      zh: "各讓一步"
    reading: "MEET in thuh MID-ul"
    phonetic: "/miːt ɪn ðə ˈmɪdəl/"
    description:
      en: "Agree on something between two positions, like a date in between. It sounds friendly, not weak."
      ja: "両者の中間で折り合う。日程を間に取るなど。弱腰ではなく、友好的に聞こえる。"
      zh: "雙方各退一步，例如日期取中間。聽起來是友善，不是示弱。"
    sentence:
      en: "You need it Tuesday and I need Friday, so let's meet in the middle."
      ja: "そちらは火曜、こちらは金曜が希望なので、間を取りましょう。"
      zh: "你要週二、我需要到週五，那我們各讓一步吧。"

chat:
  conversations:
    - id: deadline-1-manager-request
      title:
        en: "A Tight Request"
        ja: "急な依頼"
        zh: "臨時趕件"
      messages:
        - role: partner
          text:
            en: "Hi Kevin, can you finish the pricing deck by Wednesday? The director wants it early."
            ja: "ケビン、価格資料を水曜までに仕上げられる？部長が早めに見たいって。"
            zh: "Kevin，價格簡報可以週三前做完嗎？處長想早點看。"
        - role: user
          text:
            en: "Wednesday is tight, because I'm still waiting for the new numbers. How firm is the deadline?"
            ja: "水曜はかなりきついです。まだ新しい数字待ちなので。締め切りはどのくらい動かせませんか？"
            zh: "週三很趕，因為新的數字我還在等。這個期限有多硬？"
        - role: partner
          text:
            en: "The meeting is Friday morning, so it's not fully fixed. What can you do?"
            ja: "会議は金曜の朝だから、完全に固定ではないよ。何ができそう？"
            zh: "會議是週五早上，所以不算完全卡死。你覺得可以怎麼做？"
        - role: user
          text:
            en: "The earliest I can do is Thursday noon. Would it work if I sent you the first half on Wednesday?"
            ja: "早くても木曜の昼になります。前半を水曜にお送りする、ではいかがでしょうか？"
            zh: "我最快只能週四中午。如果我週三先給你前半部，這樣可以嗎？"
        - role: partner
          text:
            en: "That works. The director can check the structure first."
            ja: "それならいいよ。部長が先に構成を確認できるし。"
            zh: "可以。處長就能先看架構。"
        - role: user
          text:
            en: "Great. I can commit to sending the first half by 5 p.m. on Wednesday."
            ja: "よかったです。水曜の午後5時までに前半をお送りするとお約束します。"
            zh: "太好了。我可以保證週三下午五點前把前半部寄給你。"

    - id: deadline-2-two-priorities
      title:
        en: "Two Priorities"
        ja: "仕事が重なった"
        zh: "兩件事撞期"
      messages:
        - role: partner
          text:
            en: "Rachel, sales also needs a customer list from you by Friday."
            ja: "レイチェル、営業からも金曜までに顧客リストがほしいって。"
            zh: "Rachel，業務那邊也要你週五前給客戶名單。"
        - role: user
          text:
            en: "I'm at capacity this week with the month-end closing. What should come first?"
            ja: "今週は月末の締め処理で手一杯です。何を先にやるべきでしょうか？"
            zh: "這週我被月結塞滿了。哪一個要先做？"
        - role: partner
          text:
            en: "The closing is the priority. Can the list wait a few days?"
            ja: "月末の締めが最優先。リストは数日待てそう？"
            zh: "月結是第一優先。名單可以晚幾天嗎？"
        - role: user
          text:
            en: "I can take that on, if we move the list to next Tuesday. Realistically, I need two days."
            ja: "リストが来週の火曜になるなら、それは引き受けられます。現実的に言うと、2日必要です。"
            zh: "如果名單延到下週二，這個我可以接。說實際一點，我需要兩天。"
        - role: partner
          text:
            en: "Let me ask sales. What's flexible here, the date or the list size?"
            ja: "営業に聞いてみる。ここで調整できるのは日程とリストの量、どっちかな？"
            zh: "我去問業務。這裡有什麼能調整，日期還是名單的量？"
        - role: user
          text:
            en: "Both. I could send the top 50 customers on Friday and the rest on Tuesday."
            ja: "どちらも可能です。上位50社は金曜、残りは火曜にお送りできます。"
            zh: "兩個都可以。我週五先給前 50 大客戶，其他的週二給。"

    - id: deadline-3-client-scope
      title:
        en: "Client Scope Talk"
        ja: "客先との範囲調整"
        zh: "跟客戶談範圍"
      messages:
        - role: partner
          text:
            en: "We need the full website live by the 15th. All ten pages, no exceptions."
            ja: "15日までにサイト全体を公開したいです。10ページすべて、例外なしで。"
            zh: "我們希望 15 號前整個網站上線。十個頁面全部，不能少。"
        - role: user
          text:
            en: "I understand. Could we split it into phases and launch the main pages first?"
            ja: "承知しました。段階に分けて、まず主要ページから公開できませんか？"
            zh: "了解。我們可以分成幾個階段，先上線主要頁面嗎？"
        - role: partner
          text:
            en: "Why? We already paid for the whole project."
            ja: "なぜですか？プロジェクト全体の費用はもう払っています。"
            zh: "為什麼？整個案子的費用我們都付了。"
        - role: user
          text:
            en: "If we push the last four pages to the 22nd, we can leave a bit of buffer for testing."
            ja: "最後の4ページを22日に延ばせるなら、テストの余裕を少し残せます。"
            zh: "如果最後四頁延到 22 號，我們就能留一點緩衝時間做測試。"
        - role: partner
          text:
            en: "Hmm. We have a campaign on the 18th. We need at least six pages by then."
            ja: "うーん。18日にキャンペーンがあるので、それまでに最低6ページは必要です。"
            zh: "嗯，我們 18 號有活動，那之前至少要有六頁。"
        - role: user
          text:
            en: "Then let's meet in the middle. Six pages on the 17th, and the rest on the 22nd."
            ja: "では間を取りましょう。6ページを17日に、残りを22日に。"
            zh: "那我們各讓一步：17 號上線六頁，剩下的 22 號。"

quiz:
  questionsPerRound: 5
  xpReward: 25
  cloze:
    - sentence: "I can't finish it by Monday. Honestly, ___ Wednesday morning."
      options: ["the earliest I can do is", "how firm is", "I'm at capacity with", "let's meet in the middle of"]
      answer: "the earliest I can do is"
      explain:
        en: "You are giving your real earliest date, so use 'The earliest I can do is' plus the day."
        ja: "実際に可能な最短の日を伝えているので、The earliest I can do is のあとに日付を置く。"
        zh: "你是在告知自己最快能做到的日子，所以用 The earliest I can do is 加上日期。"
    - sentence: "Before I answer, ___? Can it move at all?"
      options: ["how firm is the deadline", "what should come first", "I can take that on", "a bit of buffer"]
      answer: "how firm is the deadline"
      explain:
        en: "'Can it move at all' asks about the date, so check how firm the deadline is."
        ja: "動かせるかどうかは期日の話なので、how firm is the deadline で確認する。"
        zh: "能不能動是在問日期，所以用 how firm is the deadline 來確認。"
    - sentence: "Both reports are due Friday. Tell me, ___, the budget or the audit?"
      options: ["what should come first", "I can commit to", "that's tight", "meet in the middle"]
      answer: "what should come first"
      explain:
        en: "Two tasks compete for your time, so ask which one to do first."
        ja: "2つの仕事が時間を取り合っているので、どちらを先にやるか聞く。"
        zh: "兩件事在搶你的時間，所以問哪一個要先做。"
    - sentence: "Hmm, ___ I sent you a draft tonight and the final version tomorrow?"
      options: ["would it work if", "how firm is", "I'm at capacity if", "realistically if"]
      answer: "would it work if"
      explain:
        en: "You are offering another plan as a question, and 'sent' (past) follows 'if'."
        ja: "別案を質問の形で出しており、if の後は過去形の sent になる。"
        zh: "你是用問句提出替代方案，if 後面接過去式 sent。"
    - sentence: "___ Friday, we can include the security check."
      options: ["if we push it to", "if we split it into", "if I take that on", "if I commit to"]
      answer: "if we push it to"
      explain:
        en: "A later date is linked to a better result, so use 'push it to' plus the day."
        ja: "遅い日付とより良い成果を結びつけているので、push it to のあとに日付を置く。"
        zh: "把較晚的日期和更好的結果連起來，所以用 push it to 加上日期。"
    - sentence: "The project is big, so can we ___ and deliver the login part first?"
      options: ["split it into phases", "meet in the middle", "take that on", "push it to"]
      answer: "split it into phases"
      explain:
        en: "Delivering a big task in parts is 'split it into phases'. Remember 'into'."
        ja: "大きな仕事を分けて納品するのは split it into phases。into を忘れずに。"
        zh: "把大工作分批交付就是 split it into phases，別忘了 into。"
    - sentence: "I don't want to promise too much, but ___ finishing the first draft by Friday."
      options: ["I can commit to", "I'm at capacity for", "what's flexible about", "I can take that on"]
      answer: "I can commit to"
      explain:
        en: "You promise only what you are sure of, and 'commit to' is followed by -ing."
        ja: "確実にできることだけ約束する場面で、commit to の後は -ing になる。"
        zh: "只承諾有把握的事，而且 commit to 後面接 -ing。"
    - sentence: "You want it Tuesday and I need Friday. Let's ___ and say Thursday."
      options: ["meet in the middle", "split it into phases", "push it to", "take that on"]
      answer: "meet in the middle"
      explain:
        en: "Thursday sits between Tuesday and Friday, so both sides give a little: meet in the middle."
        ja: "木曜は火曜と金曜の間なので、お互いに歩み寄る meet in the middle。"
        zh: "週四介於週二與週五之間，雙方各讓一步，就是 meet in the middle。"
`,yo=`# Chapter: Week 17 - Explaining a Problem
# Phrases for describing what is wrong, what you already tried, and what it affects.
# Structure: Problem -> Tried -> Impact.
meta:
  id: explaining-a-problem
  title:
    en: "Explaining a Problem"
    ja: "問題と状況の説明"
    zh: "說明問題與狀況"
  description:
    en: "Describe a problem clearly: It's not working since, The issue seems to be, We've tried, The impact is. Say what happened, what you did and what it affects."
    ja: "問題を分かりやすく説明する。It's not working since、The issue seems to be、We've tried、The impact is。何が起きて、何を試し、何に影響するかを伝えます。"
    zh: "把問題講清楚：It's not working since、The issue seems to be、We've tried、The impact is，也學怎麼說發生什麼事、試過什麼、影響到哪裡。"
  icon: "build"
  order: 17
  topics: [problem, work-report]
  level: intermediate

words:
  - id: problem-tried-impact
    word:
      en: "Problem → Tried → Impact"
      ja: "問題 → 試したこと → 影響"
      zh: "問題 → 試過什麼 → 影響"
    reading: "PRAH-blum, TRYD, IM-pakt"
    phonetic: "/ˈprɑːbləm traɪd ˈɪmpækt/"
    description:
      en: "A clear order for reporting a problem: say what is wrong, what you already tried, then who or what it affects."
      ja: "問題を報告するときの分かりやすい順番。何がおかしいか、何を試したか、誰や何に影響するかを話す。"
      zh: "回報問題時的清楚順序：先說哪裡出錯，再說已經試過什麼，最後說影響到誰或什麼。"
    sentence:
      en: "The upload fails. We restarted it twice. Customers can't send files."
      ja: "アップロードが失敗します。2回再起動しました。お客様がファイルを送れません。"
      zh: "上傳會失敗。我們重開過兩次。客戶沒辦法傳檔案。"

  - id: im-having-trouble-with
    word:
      en: "I'm having trouble with"
      ja: "〜がうまくいかなくて困っています"
      zh: "我在處理...時遇到困難"
    reading: "im HAV-ing TRUB-ul with"
    phonetic: "/aɪm ˈhævɪŋ ˈtrʌbəl wɪð/"
    description:
      en: "A polite way to open a problem. Use 'with' plus a noun or -ing. ✗ I have trouble to log in → ✓ I'm having trouble logging in."
      ja: "問題を切り出す丁寧な言い方。with の後は名詞か -ing。✗ I have trouble to log in → ✓ I'm having trouble logging in."
      zh: "禮貌地開啟問題的說法。with 後面接名詞或 -ing。✗ I have trouble to log in → ✓ I'm having trouble logging in."
    sentence:
      en: "I'm having trouble with the VPN since this morning."
      ja: "今朝から VPN がうまくつながらなくて困っています。"
      zh: "我從今天早上開始，VPN 就一直有問題。"

  - id: its-not-working-since
    word:
      en: "it hasn't worked since"
      ja: "〜から動かなくなりました"
      zh: "從...開始就不能用"
    reading: "it HAZ-unt WURKT sins"
    phonetic: "/ɪt ˈhæzənt wɝːkt sɪns/"
    description:
      en: "Say when a problem started. Use the present perfect with 'since'. ✗ It doesn't work since Monday → ✓ It hasn't worked since Monday."
      ja: "問題がいつ始まったかを言う。since と現在完了を使う。✗ It doesn't work since Monday → ✓ It hasn't worked since Monday."
      zh: "說明問題從什麼時候開始。since 要搭配現在完成式。✗ It doesn't work since Monday → ✓ It hasn't worked since Monday."
    sentence:
      en: "The printer on our floor hasn't worked since the update on Monday."
      ja: "うちのフロアのプリンターは、月曜のアップデート以来動いていません。"
      zh: "我們這層的印表機，從週一更新之後就不能用了。"

  - id: heres-what-happened
    word:
      en: "here's what happened"
      ja: "何があったかというと"
      zh: "事情是這樣的"
    reading: "heerz WUT HAP-und"
    phonetic: "/hɪrz wʌt ˈhæpənd/"
    description:
      en: "Start a short story of the problem. Keep it in the past tense and in time order."
      ja: "問題の経緯を短く話し始める言い方。過去形で、時間の順に話す。"
      zh: "開始簡短交代事情經過。用過去式，並照時間順序講。"
    sentence:
      en: "Here's what happened: I clicked send, and the file disappeared."
      ja: "何があったかというと、送信を押したら、ファイルが消えました。"
      zh: "事情是這樣的：我按下傳送，檔案就不見了。"

  - id: the-issue-seems-to-be
    word:
      en: "the issue seems to be"
      ja: "原因は〜のようです"
      zh: "問題似乎出在"
    reading: "thee ISH-oo SEEMZ too BEE"
    phonetic: "/ði ˈɪʃu siːmz tə bi/"
    description:
      en: "Share your guess about the cause without sounding too sure. Use it when you have not checked everything."
      ja: "原因についての推測を、断定せずに伝える。まだ全部は確認していないときに使う。"
      zh: "說出你對原因的推測，但不顯得太篤定。還沒全部確認時很好用。"
    sentence:
      en: "The issue seems to be the file size. Anything over 20 MB fails."
      ja: "原因はファイルサイズのようです。20 MB を超えるものは失敗します。"
      zh: "問題似乎出在檔案大小。超過 20 MB 的都會失敗。"

  - id: as-far-as-i-can-tell
    word:
      en: "as far as I can tell"
      ja: "私が見る限りでは"
      zh: "就我所知"
    reading: "az FAR az eye kan TEL"
    phonetic: "/æz fɑːr æz aɪ kæn ˈtel/"
    description:
      en: "Add it when you are not fully sure. It tells people what you can see, not the whole picture."
      ja: "完全には確信がないときに添える。見えている範囲の話だと伝わる。"
      zh: "還沒百分之百確定時加上它，表示這只是你目前看得到的範圍。"
    sentence:
      en: "As far as I can tell, only the Taipei office is affected."
      ja: "私が見る限りでは、影響があるのは台北オフィスだけです。"
      zh: "就我所知，只有台北辦公室受影響。"

  - id: it-keeps-happening
    word:
      en: "it keeps happening"
      ja: "何度も起きます"
      zh: "一直重複發生"
    reading: "it KEEPS HAP-un-ing"
    phonetic: "/ɪt kiːps ˈhæpənɪŋ/"
    description:
      en: "Describe a problem that repeats. Use -ing after 'keeps'. ✗ It keeps to crash → ✓ It keeps crashing."
      ja: "繰り返し起きる問題を言う。keeps の後は -ing。✗ It keeps to crash → ✓ It keeps crashing."
      zh: "描述一再發生的問題。keeps 後面接 -ing。✗ It keeps to crash → ✓ It keeps crashing."
    sentence:
      en: "The app keeps crashing when I open the report."
      ja: "レポートを開くと、アプリが何度もクラッシュします。"
      zh: "我一打開報表，App 就一直當掉。"

  - id: weve-tried
    word:
      en: "we've tried"
      ja: "すでに〜は試しました"
      zh: "我們已經試過"
    reading: "weev TRYD"
    phonetic: "/wiv ˈtraɪd/"
    description:
      en: "Say what you already did, so nobody suggests it again. Add the result: 'We've tried restarting it, but it didn't help.'"
      ja: "すでにやったことを伝え、同じ提案を避ける。結果も添える。We've tried restarting it, but it didn't help."
      zh: "說明已經做過的事，避免別人再建議同一招。最好附上結果。We've tried restarting it, but it didn't help."
    sentence:
      en: "We've tried clearing the cache, but it didn't help."
      ja: "キャッシュを消してみましたが、効果はありませんでした。"
      zh: "我們已經試過清除快取，但沒有用。"

  - id: i-ruled-out
    word:
      en: "I've ruled out"
      ja: "〜の可能性は除外しました"
      zh: "我已經排除"
    reading: "ive ROOLD OWT"
    phonetic: "/aɪv ruːld ˈaʊt/"
    description:
      en: "Say which causes you checked and crossed off. It shows you did your homework before asking for help."
      ja: "確認して原因から外したものを伝える。助けを求める前に調べたことが伝わる。"
      zh: "說明你檢查過、已經劃掉的原因。表示求助前你有先做功課。"
    sentence:
      en: "I've ruled out the Wi-Fi, because a cable gives the same error."
      ja: "Wi-Fi は除外しました。有線でも同じエラーが出るので。"
      zh: "我已經排除 Wi-Fi，因為接網路線也是同樣的錯誤。"

  - id: the-impact-is
    word:
      en: "the impact is"
      ja: "影響としては"
      zh: "影響是"
    reading: "thee IM-pakt iz"
    phonetic: "/ði ˈɪmpækt ɪz/"
    description:
      en: "Explain who or what is affected, and how much. Numbers help: how many people, how many hours."
      ja: "誰や何にどのくらい影響があるかを説明する。人数や時間など、数字があると伝わりやすい。"
      zh: "說明誰或什麼受到影響、影響多大。加上人數、小時數這類數字會更清楚。"
    sentence:
      en: "The impact is about 30 orders waiting since this morning."
      ja: "影響としては、今朝から約30件の注文が止まっています。"
      zh: "影響是從早上到現在，大約有 30 張訂單卡住了。"

  - id: its-affecting
    word:
      en: "it's affecting"
      ja: "〜に影響が出ています"
      zh: "這會影響到"
    reading: "its uh-FEK-ting"
    phonetic: "/ɪts əˈfektɪŋ/"
    description:
      en: "Name what is hurt by the problem. Use 'affect' as a verb: ✗ It's effecting the team → ✓ It's affecting the team."
      ja: "問題で何が困っているかを挙げる。affect は動詞。✗ It's effecting the team → ✓ It's affecting the team."
      zh: "指出問題影響到哪裡。affect 是動詞。✗ It's effecting the team → ✓ It's affecting the team."
    sentence:
      en: "It's affecting the whole sales team, not just me."
      ja: "私だけでなく、営業チーム全体に影響が出ています。"
      zh: "這影響到整個業務團隊，不只是我。"

  - id: its-urgent-because
    word:
      en: "it's time-sensitive"
      ja: "急ぎの対応が必要です"
      zh: "這件事很急"
    reading: "its TYM SEN-suh-tiv"
    phonetic: "/ɪts ˈtaɪm ˈsensətɪv/"
    description:
      en: "Tell people they need to act soon. Give the deadline right after: it's time-sensitive because the client call is at 3."
      ja: "早めの対応が必要だと伝える。すぐ後に期限を添える。It's time-sensitive because the client call is at 3."
      zh: "告訴對方需要盡快處理。後面直接接上期限。It's time-sensitive because the client call is at 3."
    sentence:
      en: "It's time-sensitive, because the client call is at three today."
      ja: "急ぎの対応が必要です。今日の3時にお客様との電話会議があるので。"
      zh: "這件事很急，因為今天下午三點有客戶電話會議。"

  - id: could-you-take-a-look
    word:
      en: "could you take a look at"
      ja: "〜を見ていただけますか"
      zh: "可以請你看一下"
    reading: "kood yoo TAYK uh LOOK at"
    phonetic: "/kʊd ju teɪk ə ˈlʊk æt/"
    description:
      en: "Ask someone to check the problem. Say 'take a look at', not 'see at'. ✗ Could you see at this error? → ✓ Could you take a look at this error?"
      ja: "問題を確認してほしいと頼む。see at ではなく take a look at。✗ Could you see at this error? → ✓ Could you take a look at this error?"
      zh: "請對方幫忙看問題。是 take a look at，不是 see at。✗ Could you see at this error? → ✓ Could you take a look at this error?"
    sentence:
      en: "Could you take a look at the error log when you get a chance?"
      ja: "お手すきのときに、エラーログを見ていただけますか？"
      zh: "你有空的時候，可以幫我看一下錯誤紀錄嗎？"

  - id: in-the-meantime
    word:
      en: "in the meantime"
      ja: "それまでの間は"
      zh: "在那之前"
    reading: "in thuh MEEN-tym"
    phonetic: "/ɪn ðə ˈmiːntaɪm/"
    description:
      en: "Offer a temporary fix while the real fix is not ready. Put a comma after it."
      ja: "本当の解決までの間の一時対応を示す。後ろにカンマを置く。"
      zh: "正式解法還沒好之前，提出暫時的做法。後面要加逗號。"
    sentence:
      en: "In the meantime, I'll enter the orders by hand."
      ja: "それまでの間は、注文を手入力で対応します。"
      zh: "在那之前，我會先手動輸入訂單。"

chat:
  conversations:
    - id: problem-1-it-support
      title:
        en: "Calling IT Support"
        ja: "IT への問い合わせ"
        zh: "找資訊部門求助"
      messages:
        - role: partner
          text:
            en: "IT helpdesk, this is Leo. How can I help?"
            ja: "IT ヘルプデスクのレオです。どうされましたか？"
            zh: "資訊部服務台，我是 Leo。需要什麼協助？"
        - role: user
          text:
            en: "Hi Leo, I'm having trouble with the VPN. It hasn't worked since the update last night."
            ja: "こんにちは、レオさん。VPN がうまくつながらなくて困っています。昨夜のアップデートから動いていません。"
            zh: "嗨 Leo，我的 VPN 有問題。從昨晚更新之後就不能用了。"
        - role: partner
          text:
            en: "Okay. Did you try anything yet?"
            ja: "なるほど。何かもう試しましたか？"
            zh: "了解。你有先試過什麼嗎？"
        - role: user
          text:
            en: "We've tried restarting the laptop, and I've ruled out the Wi-Fi, because a cable gives the same error."
            ja: "ノートパソコンの再起動は試しました。Wi-Fi は除外しました。有線でも同じエラーが出るので。"
            zh: "我們試過重開筆電，也排除了 Wi-Fi，因為接網路線也是同樣的錯誤。"
        - role: partner
          text:
            en: "Thanks. The issue could be your password. It might have expired."
            ja: "ありがとうございます。パスワードが原因かもしれません。期限切れの可能性があります。"
            zh: "謝謝。可能跟密碼有關，也許已經過期了。"
        - role: user
          text:
            en: "That makes sense. It's time-sensitive, because I have a client call at two."
            ja: "なるほど。急ぎの対応が必要です。2時にお客様との電話会議があるので。"
            zh: "有道理。這件事很急，因為我兩點有客戶電話會議。"

    - id: problem-2-warehouse-update
      title:
        en: "Warehouse Problem"
        ja: "倉庫でのトラブル"
        zh: "倉庫出問題"
      messages:
        - role: partner
          text:
            en: "Nina, I saw your message about the shipments. What's going on?"
            ja: "ニーナ、出荷についてのメッセージを見たよ。何が起きているの？"
            zh: "Nina，我看到你傳的出貨訊息了。發生什麼事？"
        - role: user
          text:
            en: "Here's what happened: the system keeps rejecting new labels, so we can't print them."
            ja: "何があったかというと、システムが新しいラベルを何度も拒否して、印刷できないんです。"
            zh: "事情是這樣的：系統一直拒絕新的標籤，所以我們沒辦法印。"
        - role: partner
          text:
            en: "Is it only your warehouse?"
            ja: "そちらの倉庫だけ？"
            zh: "只有你們倉庫這樣嗎？"
        - role: user
          text:
            en: "As far as I can tell, yes. But the impact is about 40 parcels waiting since noon."
            ja: "私が見る限りでは、そうです。ただ、影響としては、昼から約40個の荷物が止まっています。"
            zh: "就我所知是的。但影響是從中午到現在，大約有 40 個包裹卡住了。"
        - role: partner
          text:
            en: "Okay, I'll ask the vendor to take a look. What can you do now?"
            ja: "わかった、ベンダーに見てもらうよう頼むね。今できることは？"
            zh: "好，我請廠商來看看。你們現在能怎麼處理？"
        - role: user
          text:
            en: "In the meantime, we'll write the labels by hand for the urgent orders."
            ja: "それまでの間は、急ぎの注文のラベルを手書きで対応します。"
            zh: "在那之前，急件的標籤我們會先手寫。"

    - id: problem-3-customer-complaint
      title:
        en: "Customer Issue"
        ja: "お客様のトラブル"
        zh: "客戶遇到問題"
      messages:
        - role: partner
          text:
            en: "Hi, I'm calling about your invoice. I can't open the file you sent."
            ja: "もしもし、請求書の件でお電話しました。送っていただいたファイルが開けません。"
            zh: "你好，我打來是為了發票的事。你寄的檔案我打不開。"
        - role: user
          text:
            en: "Sorry about that. Could you tell me what you see? Does it show an error?"
            ja: "申し訳ありません。何が表示されるか教えていただけますか？エラーは出ますか？"
            zh: "抱歉造成困擾。可以告訴我你看到什麼嗎？有出現錯誤訊息嗎？"
        - role: partner
          text:
            en: "Yes, it says the file is damaged. It keeps happening, even on my phone."
            ja: "はい、ファイルが壊れていると出ます。何度やっても同じで、スマホでもダメです。"
            zh: "有，它說檔案毀損了。一直都這樣，用手機也一樣。"
        - role: user
          text:
            en: "I see. The issue seems to be the file format. I'll send it again as a PDF."
            ja: "なるほど。原因はファイル形式のようです。PDF でもう一度お送りします。"
            zh: "了解。問題似乎出在檔案格式。我再用 PDF 寄一次給你。"
        - role: partner
          text:
            en: "Thank you. It's affecting our payment, so please be quick."
            ja: "ありがとうございます。支払い手続きに影響が出ているので、お急ぎください。"
            zh: "謝謝。這會影響我們付款，所以麻煩快一點。"
        - role: user
          text:
            en: "Of course. You'll get it in five minutes, and I'll call you to check it opens."
            ja: "もちろんです。5分以内にお送りして、開けるかお電話で確認します。"
            zh: "沒問題。五分鐘內寄給你，我再打電話確認能不能開。"

quiz:
  questionsPerRound: 5
  xpReward: 25
  cloze:
    - sentence: "The shared drive is down. ___ Monday, and nobody knows why."
      options: ["it hasn't worked since", "it doesn't work since", "it isn't working for", "it didn't work from"]
      answer: "it hasn't worked since"
      explain:
        en: "A problem that started in the past and continues now needs the present perfect with 'since'."
        ja: "過去に始まって今も続く問題なので、since と現在完了を使う。"
        zh: "問題從過去開始、現在還在，所以 since 要搭配現在完成式。"
    - sentence: "This error is not a one-time thing. ___ every hour."
      options: ["it keeps happening", "it hasn't worked", "it's time-sensitive", "it's affecting"]
      answer: "it keeps happening"
      explain:
        en: "A problem that repeats uses 'keeps' plus -ing: it keeps happening."
        ja: "繰り返し起きる問題は keeps のあとに -ing を置く。"
        zh: "一再發生的問題用 keeps 加 -ing。"
    - sentence: "We restarted the router and changed the password. ___ both, but nothing changed."
      options: ["we've tried", "the impact is", "in the meantime", "it's affecting"]
      answer: "we've tried"
      explain:
        en: "You are telling what you already did, so use 'We've tried' plus the action."
        ja: "すでにやったことを伝えているので、We've tried のあとに行動を置く。"
        zh: "你在說已經做過的事，所以用 We've tried 加上動作。"
    - sentence: "I haven't checked everything yet, but ___ the old software version."
      options: ["the issue seems to be", "the impact is", "I've ruled out", "it's time-sensitive"]
      answer: "the issue seems to be"
      explain:
        en: "This is a guess about the cause, so 'seems to be' keeps it from sounding too sure."
        ja: "原因の推測なので、seems to be で断定を避ける。"
        zh: "這是對原因的推測，用 seems to be 不會顯得太篤定。"
    - sentence: "___ about 200 customers can't log in, and the team is getting angry calls."
      options: ["the impact is", "here's what happened", "in the meantime", "could you take a look at"]
      answer: "the impact is"
      explain:
        en: "Numbers of people and what it causes are the impact of the problem."
        ja: "影響を受ける人数や起きていることは、問題の影響にあたる。"
        zh: "受影響的人數與造成的狀況，就是問題的影響。"
    - sentence: "The fix needs two days. ___, I'll send the reports by email."
      options: ["in the meantime", "as far as I can tell", "it keeps", "could you take a look at"]
      answer: "in the meantime"
      explain:
        en: "A temporary plan until the real fix is ready starts with 'In the meantime,'."
        ja: "本当の解決までの一時対応は In the meantime, で始める。"
        zh: "正式解法完成前的暫時做法，用 In the meantime, 開頭。"
    - sentence: "I've seen two warnings in the log. ___ the error message when you have time?"
      options: ["could you take a look at", "I'm having trouble with", "we've tried", "it's affecting"]
      answer: "could you take a look at"
      explain:
        en: "You ask someone to check something, so use 'take a look at', not 'see at'."
        ja: "確認を頼む場面なので、see at ではなく take a look at を使う。"
        zh: "你是請人幫忙看，所以用 take a look at，不是 see at。"
    - sentence: "I tested it on three computers, so ___ my laptop as the cause."
      options: ["I've ruled out", "it's affecting", "here's what happened", "the impact is"]
      answer: "I've ruled out"
      explain:
        en: "You checked and crossed off a possible cause, which is 'rule out'."
        ja: "確認して原因から外したので、rule out を使う。"
        zh: "你檢查過並把可能原因劃掉，就是 rule out。"
`,mo=`# Chapter: Week 18 - Presenting Numbers & Trends
# Phrases for telling people what a number did, how big the change was, and why.
# Structure: Number -> Change -> Reason.
meta:
  id: presenting-numbers
  title:
    en: "Presenting Numbers & Trends"
    ja: "数字と傾向の報告"
    zh: "報告數字與趨勢"
  description:
    en: "Talk about numbers clearly: increased by, dropped to, roughly, compared to last quarter, doubled, a slight dip. Say what changed, how much and why."
    ja: "数字を分かりやすく伝える。increased by、dropped to、roughly、compared to last quarter、doubled、a slight dip。何がどれだけ、なぜ変わったかを話します。"
    zh: "把數字講清楚：increased by、dropped to、roughly、compared to last quarter、doubled、a slight dip，也學怎麼說變了什麼、變多少、為什麼。"
  icon: "trending_up"
  order: 18
  topics: [numbers, work-report]
  level: intermediate

words:
  - id: number-change-reason
    word:
      en: "Number → Change → Reason"
      ja: "数字 → 変化 → 理由"
      zh: "數字 → 變化 → 原因"
    reading: "NUM-ber, CHAYNJ, REE-zun"
    phonetic: "/ˈnʌmbər tʃeɪndʒ ˈriːzn/"
    description:
      en: "A clear order for reporting a figure: say the number, say how it changed, then give the reason. One sentence each is enough."
      ja: "数字を報告するときの分かりやすい順番：数字 → どう変わったか → 理由。それぞれ一文で十分。"
      zh: "報告數字的清楚順序：先講數字、再講怎麼變、最後講原因。每段一句就夠。"
    sentence:
      en: "Sales were 120,000 dollars. That's up 10%. The new ad worked well."
      ja: "売上は12万ドルでした。10%増えています。新しい広告が効きました。"
      zh: "營收是十二萬美元，成長了一成，是因為新廣告效果不錯。"

  - id: increased-by
    word:
      en: increased by
      ja: 〜増えた
      zh: 增加了
    reading: "in-KREEST by"
    phonetic: "/ɪnˈkriːst baɪ/"
    description:
      en: "'By' gives the size of the change. ✗ Sales increased to 15% → ✓ Sales increased by 15%. (Use 'to' for the new total.)"
      ja: "by は変化の大きさを表す。✗ Sales increased to 15% → ✓ Sales increased by 15%（変化後の数字には to）"
      zh: "by 後面接「變動的幅度」。✗ Sales increased to 15% → ✓ Sales increased by 15%（變動後的數字才用 to）"
    sentence:
      en: "Website traffic increased by 15% after we changed the homepage."
      ja: "トップページを変えたあと、サイトのアクセスが15%増えました。"
      zh: "改完首頁之後，網站流量增加了 15%。"

  - id: dropped-to
    word:
      en: dropped to
      ja: 〜に下がった
      zh: 下滑到
    reading: "DROPT too"
    phonetic: "/drɑːpt tuː/"
    description:
      en: "'To' gives the new level. For the size of the drop, use 'by': dropped by 5 points, dropped to 80%."
      ja: "to は変化後の数字。下がった幅は by：dropped by 5 points / dropped to 80%"
      zh: "to 後面接「變動後的數字」。下降多少用 by：dropped by 5 points、dropped to 80%"
    sentence:
      en: "Our customer satisfaction score dropped to 78 this month."
      ja: "今月、顧客満足度のスコアは78まで下がりました。"
      zh: "這個月我們的客戶滿意度下滑到 78 分。"

  - id: roughly
    word:
      en: roughly
      ja: だいたい
      zh: 大約
    reading: "RUF-lee"
    phonetic: "/ˈrʌfli/"
    description:
      en: "Use it before a number you did not check exactly. Similar: about, around, approximately (more formal)."
      ja: "正確に確認していない数字の前に付ける。about、around も同じ意味。approximately は少し硬い。"
      zh: "放在沒有精確核對過的數字前面。about、around 意思差不多，approximately 比較正式。"
    sentence:
      en: "We have roughly 2,000 active users, but I'll confirm the exact number."
      ja: "アクティブユーザーはだいたい2,000人ですが、正確な数字は確認します。"
      zh: "活躍使用者大約兩千人，確切數字我再確認。"

  - id: compared-to-last-quarter
    word:
      en: compared to last quarter
      ja: 前の四半期と比べて
      zh: 跟上一季相比
    reading: "kum-PAIRD too last KWOR-ter"
    phonetic: "/kəmˈperd tuː læst ˈkwɔːrtər/"
    description:
      en: "Gives a point of comparison so the number means something. Also: compared to last year, compared to the same month."
      ja: "比べる対象を示して、数字に意味を持たせる。compared to last year、compared to the same month なども使える。"
      zh: "給數字一個比較的基準，數字才有意義。也可以說 compared to last year、compared to the same month。"
    sentence:
      en: "Compared to last quarter, our costs are about the same."
      ja: "前の四半期と比べると、コストはほぼ同じです。"
      zh: "跟上一季相比，我們的成本差不多。"

  - id: year-over-year
    word:
      en: year over year
      ja: 前年比
      zh: 年成長・與去年同期相比
    reading: "YEER OH-ver YEER"
    phonetic: "/ˈjɪr ˈoʊvər ˈjɪr/"
    description:
      en: "Compares this period with the same period last year. Often shortened to YoY. Month over month = MoM."
      ja: "今期を前年の同じ時期と比べる。YoY と略すことが多い。前月比は month over month（MoM）。"
      zh: "拿這段期間跟去年同期比。常縮寫成 YoY，跟上個月比則是 month over month（MoM）。"
    sentence:
      en: "Revenue is up 8% year over year, mostly from returning customers."
      ja: "売上は前年比で8%増えていて、主にリピーターのおかげです。"
      zh: "營收比去年同期成長 8%，主要來自回頭客。"

  - id: doubled
    word:
      en: doubled
      ja: 2倍になった
      zh: 變成兩倍
    reading: "DUB-uld"
    phonetic: "/ˈdʌbld/"
    description:
      en: "Became twice as big. No 'by' needed: ✗ doubled by two times → ✓ doubled. Also: tripled, halved."
      ja: "2倍になった。by は不要：✗ doubled by two times → ✓ doubled。tripled（3倍）、halved（半分）も同じ形。"
      zh: "變成原本的兩倍，不用再加 by。✗ doubled by two times → ✓ doubled。三倍是 tripled，減半是 halved。"
    sentence:
      en: "The number of app downloads doubled in just two weeks."
      ja: "アプリのダウンロード数は、わずか2週間で2倍になりました。"
      zh: "App 的下載數在短短兩週內變成兩倍。"

  - id: a-sharp-increase
    word:
      en: a sharp increase
      ja: 急激な増加
      zh: 大幅成長
    reading: "uh SHARP IN-krees"
    phonetic: "/ə ʃɑːrp ˈɪnkriːs/"
    description:
      en: "A big, fast rise. As a noun, say 'an increase in' something: ✗ an increase of sales → ✓ an increase in sales."
      ja: "大きくて速い上昇。名詞なら an increase in ＋ 対象：✗ an increase of sales → ✓ an increase in sales"
      zh: "又大又快的上升。當名詞時，「什麼增加」用 in：✗ an increase of sales → ✓ an increase in sales"
    sentence:
      en: "We saw a sharp increase in orders right after the holiday sale started."
      ja: "セールが始まった直後に、注文が急激に増えました。"
      zh: "假期特賣一開始，訂單就大幅成長。"

  - id: a-slight-dip
    word:
      en: a slight dip
      ja: わずかな下落
      zh: 小幅下滑
    reading: "uh SLYT DIP"
    phonetic: "/ə slaɪt ˈdɪp/"
    description:
      en: "A small, short drop that is not a big worry. Good for bad news you want to say calmly: 'a slight dip in sales'."
      ja: "小さくて短い下がり方で、心配するほどではない。悪い数字を落ち着いて伝えたいときに便利。"
      zh: "小小的、短暫的下滑，不用太擔心。想平靜地講壞消息時很好用。"
    sentence:
      en: "There was a slight dip in sign-ups last week because of the typhoon."
      ja: "先週は台風の影響で、新規登録がわずかに減りました。"
      zh: "上週因為颱風，註冊人數小幅下滑。"

  - id: peaked-at
    word:
      en: peaked at
      ja: 〜でピークになった
      zh: 最高來到
    reading: "PEEKT at"
    phonetic: "/piːkt æt/"
    description:
      en: "Reached the highest point, then usually came down. 'At' is followed by the number: peaked at 5,000 visitors."
      ja: "最高点に達した（そのあと下がることが多い）。at の後ろに数字：peaked at 5,000 visitors"
      zh: "到達最高點，之後通常會下來。at 後面接那個最高的數字：peaked at 5,000 visitors"
    sentence:
      en: "Daily visitors peaked at 5,000 on the day of the live stream."
      ja: "ライブ配信の日、1日の訪問者数は5,000人でピークになりました。"
      zh: "直播那天，單日訪客最高來到 5,000 人。"

  - id: remained-flat
    word:
      en: remained flat
      ja: 横ばいだった
      zh: 持平
    reading: "ree-MAYND FLAT"
    phonetic: "/rɪˈmeɪnd flæt/"
    description:
      en: "Did not go up or down. Also: stayed the same, stayed steady. Use an adjective after 'remained': ✗ remained flatly."
      ja: "上がりも下がりもしなかった。stayed the same、stayed steady も同じ意味。remained の後ろは形容詞。"
      zh: "沒有上升也沒有下降。stayed the same、stayed steady 意思相近。remained 後面接形容詞。"
    sentence:
      en: "Our monthly sales remained flat from March to May."
      ja: "月ごとの売上は、3月から5月まで横ばいでした。"
      zh: "我們每月的銷售額從三月到五月都持平。"

  - id: on-average
    word:
      en: on average
      ja: 平均すると
      zh: 平均來說
    reading: "on AV-rij"
    phonetic: "/ɑːn ˈævrɪdʒ/"
    description:
      en: "Gives the typical number, not the highest or lowest. Usually at the start of the sentence."
      ja: "最大・最小ではなく、ふつうの数字を示す。文頭で使うことが多い。"
      zh: "講的是一般的數字，不是最高或最低。通常放在句首。"
    sentence:
      en: "On average, each customer orders twice a month."
      ja: "平均すると、お客様1人あたり月に2回注文しています。"
      zh: "平均來說，每位客戶一個月下兩次訂單。"

  - id: account-for
    word:
      en: account for
      ja: 〜を占める
      zh: 佔了
    reading: "uh-KOWNT for"
    phonetic: "/əˈkaʊnt fɔːr/"
    description:
      en: "Shows what share of the total something makes up: 'Mobile accounts for 60% of traffic.' No -ing needed."
      ja: "全体の中で占める割合を表す：Mobile accounts for 60% of traffic."
      zh: "表示某部分佔整體的多少比例：Mobile accounts for 60% of traffic."
    sentence:
      en: "Orders from Japan account for about a third of our total sales."
      ja: "日本からの注文が、売上全体のおよそ3分の1を占めています。"
      zh: "來自日本的訂單大約佔了我們總銷售額的三分之一。"

  - id: the-main-driver
    word:
      en: the main driver
      ja: 主な要因
      zh: 主要原因
    reading: "thuh MAYN DRY-ver"
    phonetic: "/ðə meɪn ˈdraɪvər/"
    description:
      en: "The biggest reason behind a change in a number. Use it with 'of': 'The main driver of the growth was…'"
      ja: "数字が変わった一番大きな理由。of と一緒に：The main driver of the growth was…"
      zh: "讓數字變動的最大原因，後面常接 of：The main driver of the growth was…"
    sentence:
      en: "The main driver of the drop was the price increase in April."
      ja: "下落の主な要因は、4月の値上げでした。"
      zh: "下滑的主要原因是四月的漲價。"

  - id: in-line-with
    word:
      en: in line with
      ja: 〜と一致して
      zh: 符合・跟…差不多
    reading: "in LYN with"
    phonetic: "/ɪn ˈlaɪn wɪð/"
    description:
      en: "Matches what you expected or planned. 'The result is in line with our forecast.'"
      ja: "予想や計画どおりであること：The result is in line with our forecast."
      zh: "結果跟預期或計畫一致：The result is in line with our forecast."
    sentence:
      en: "This month's numbers are in line with our forecast."
      ja: "今月の数字は、予測どおりです。"
      zh: "這個月的數字跟我們的預測差不多。"

chat:
  conversations:
    - id: numbers-1-monthly-meeting
      title:
        en: "Monthly Sales Meeting"
        ja: "月次の売上会議"
        zh: "月會報告銷售"
      messages:
        - role: partner
          text:
            en: "Okay, let's start with sales. How did we do in June?"
            ja: "では、売上から始めましょう。6月はどうでしたか？"
            zh: "好，我們先從銷售開始。六月狀況如何？"
        - role: user
          text:
            en: "Sales increased by 12%, and we had roughly 800 new customers."
            ja: "売上は12%増えて、新規のお客様はだいたい800人でした。"
            zh: "銷售增加了 12%，新客戶大約有 800 位。"
        - role: partner
          text:
            en: "That's great. How does it look compared to last quarter?"
            ja: "いいですね。前の四半期と比べるとどうですか？"
            zh: "很好。那跟上一季相比呢？"
        - role: user
          text:
            en: "Compared to last quarter, we're up 8%. It's in line with our forecast."
            ja: "前の四半期と比べると8%増です。予測どおりでした。"
            zh: "跟上一季相比成長了 8%，跟我們的預測差不多。"
        - role: partner
          text:
            en: "What was the main driver?"
            ja: "主な要因は何でしたか？"
            zh: "主要原因是什麼？"
        - role: user
          text:
            en: "The main driver was the new online store. Online orders now account for 40% of sales."
            ja: "主な要因は新しいオンラインストアです。オンライン注文が売上の4割を占めるようになりました。"
            zh: "主要原因是新的線上商店。現在線上訂單佔了銷售的 40%。"

    - id: numbers-2-bad-news
      title:
        en: "Explaining a Drop"
        ja: "数字の下落を説明する"
        zh: "解釋數字下滑"
      messages:
        - role: partner
          text:
            en: "I noticed the chart. Did something happen to our website traffic?"
            ja: "グラフを見たんですが、サイトのアクセスに何かありましたか？"
            zh: "我看到圖表了，網站流量是不是發生了什麼事？"
        - role: user
          text:
            en: "Yes, there was a slight dip in the second week. Daily visitors dropped to about 3,000."
            ja: "はい、2週目にわずかな落ち込みがありました。1日の訪問者数が3,000人くらいまで下がったんです。"
            zh: "有，第二週有小幅下滑，單日訪客降到大約 3,000 人。"
        - role: partner
          text:
            en: "Was that a one-time thing?"
            ja: "一時的なものでしたか？"
            zh: "那只是一次性的嗎？"
        - role: user
          text:
            en: "I think so. The week after, it was back to normal. On average, we get 4,000 visitors a day."
            ja: "そう思います。翌週には元に戻りました。平均すると1日4,000人です。"
            zh: "我想是。隔週就恢復正常了。平均來說，我們一天有 4,000 位訪客。"
        - role: partner
          text:
            en: "And the sign-ups? Same story?"
            ja: "登録数はどうですか？同じ状況ですか？"
            zh: "那註冊人數呢？也一樣嗎？"
        - role: user
          text:
            en: "No, sign-ups remained flat. Compared to last quarter, there's almost no change."
            ja: "いえ、登録数は横ばいでした。前の四半期と比べても、ほとんど変わっていません。"
            zh: "不會，註冊人數持平。跟上一季相比，幾乎沒有變化。"

    - id: numbers-3-campaign-results
      title:
        en: "Campaign Results"
        ja: "キャンペーンの結果"
        zh: "活動成果報告"
      messages:
        - role: partner
          text:
            en: "Thanks for joining. How did the holiday campaign go?"
            ja: "ご参加ありがとうございます。連休のキャンペーンはどうでしたか？"
            zh: "謝謝你來。假期活動成果怎麼樣？"
        - role: user
          text:
            en: "Really well. We saw a sharp increase in orders, and downloads doubled in two weeks."
            ja: "とても良かったです。注文が急激に増えて、ダウンロード数は2週間で2倍になりました。"
            zh: "非常好。訂單大幅成長，下載數兩週內變成兩倍。"
        - role: partner
          text:
            en: "Wow. When did it peak?"
            ja: "すごい。ピークはいつでしたか？"
            zh: "哇。最高點是什麼時候？"
        - role: user
          text:
            en: "It peaked at 6,000 orders on the last Saturday, and then slowly came down."
            ja: "最後の土曜日に注文が6,000件でピークになって、そのあとゆっくり落ち着きました。"
            zh: "最後一個週六來到最高，有 6,000 筆訂單，之後慢慢降下來。"
        - role: partner
          text:
            en: "Is the growth good compared to last year?"
            ja: "去年と比べても良い伸びですか？"
            zh: "跟去年比，成長算不錯嗎？"
        - role: user
          text:
            en: "Yes, we're up 25% year over year. Customers from Japan account for roughly a third of that."
            ja: "はい、前年比で25%増です。そのうち日本のお客様がだいたい3分の1を占めています。"
            zh: "是的，比去年同期成長 25%，其中日本客戶大約佔了三分之一。"

quiz:
  questionsPerRound: 5
  xpReward: 25
  cloze:
    - sentence: "Our sales ___ 15% after we launched the new product."
      options: ["increased by", "dropped to", "peaked at", "account for"]
      answer: "increased by"
      explain:
        en: "15% is the size of the rise, so use 'by': 'increased by 15%'. Use 'to' only for the new total."
        ja: "15%は増えた幅なので by を使う：increased by 15%。to は変化後の数字のとき。"
        zh: "15% 是增加的幅度，所以用 by：increased by 15%。變動後的數字才用 to。"
    - sentence: "Customer satisfaction ___ 78 this month, down from 85."
      options: ["dropped to", "increased by", "doubled", "remained flat"]
      answer: "dropped to"
      explain:
        en: "78 is the new level after the fall, so 'dropped to 78'."
        ja: "78は下がったあとの数字なので dropped to 78。"
        zh: "78 是下降後的新數字，所以用 dropped to 78。"
    - sentence: "We have ___ 2,000 active users, but I'll check the exact number."
      options: ["roughly", "on average", "in line with", "year over year"]
      answer: "roughly"
      explain:
        en: "You are not sure of the exact number, so 'roughly' (about) goes before it."
        ja: "正確な数字は未確認なので、数字の前に roughly（だいたい）。"
        zh: "還沒確認精確數字，所以在數字前面加 roughly（大約）。"
    - sentence: "___, our costs are about the same, but revenue is higher."
      options: ["Compared to last quarter", "A slight dip", "The main driver", "Peaked at"]
      answer: "Compared to last quarter"
      explain:
        en: "You are comparing this period with the one before it, so 'Compared to last quarter' starts the sentence."
        ja: "今期と前の期を比べているので、文頭に Compared to last quarter。"
        zh: "是拿這一季跟前一季比，所以句首用 Compared to last quarter。"
    - sentence: "The number of downloads ___ in just two weeks. We had 500, and now it's 1,000."
      options: ["doubled", "remained flat", "dropped to", "accounts for"]
      answer: "doubled"
      explain:
        en: "500 became 1,000 — twice as big — so 'doubled'. No 'by' is needed."
        ja: "500が1,000になったので2倍、doubled。by は不要。"
        zh: "500 變成 1,000 就是兩倍，用 doubled，不用加 by。"
    - sentence: "There was ___ in sign-ups last week, but nothing to worry about."
      options: ["a slight dip", "a sharp increase", "the main driver", "year over year"]
      answer: "a slight dip"
      explain:
        en: "The drop was small and not worrying, so 'a slight dip'."
        ja: "小さくて心配のいらない下がり方なので a slight dip。"
        zh: "下滑幅度小、不用擔心，所以用 a slight dip。"
    - sentence: "Daily visitors ___ 5,000 on the day of the live stream."
      options: ["peaked at", "increased by", "remained flat", "in line with"]
      answer: "peaked at"
      explain:
        en: "5,000 was the highest point, so 'peaked at 5,000'."
        ja: "5,000が最高点なので peaked at 5,000。"
        zh: "5,000 是最高點，所以用 peaked at 5,000。"
    - sentence: "___, each customer orders twice a month. Some order more, some less."
      options: ["On average", "Roughly", "A sharp increase", "Account for"]
      answer: "On average"
      explain:
        en: "You give the typical number, not the highest or lowest — 'On average' at the start."
        ja: "最大でも最小でもない、ふつうの数字なので文頭に On average。"
        zh: "講的是一般的數字，不是最高也不是最低，句首用 On average。"
`,wo=`# Chapter: Week 1 - Identity & Background
meta:
  id: identity-and-background
  title:
    en: "Identity & Background"
    ja: "アイデンティティと経歴"
    zh: "身份與背景"
  description:
    en: "Introduce yourself professionally and personally without sounding like a textbook."
    ja: "教科書のようにならずに、プロフェッショナルかつ個人的に自己紹介しましょう。"
    zh: "學習專業且自然地介紹自己，不要像教科書一樣生硬。"
  icon: "🪪"
  order: 1
  level: intermediate
  topics: [work-career, people]

words:
  # Personality Adjectives
  - id: innovative
    word:
      en: Innovative
      ja: 革新的な
      zh: 創新的
    reading: "IN-oh-vay-tiv"
    phonetic: "/ˈɪnəveɪtɪv/"
    description:
      en: "Introducing new ideas or methods."
      ja: "新しいアイデアや方法を導入する。"
      zh: "引進新想法或方法。"
    sentence:
      en: "Steve Jobs was known for his innovative approach to technology."
      ja: "スティーブ・ジョブズはテクノロジーへの革新的なアプローチで知られていました。"
      zh: "史蒂夫·賈伯斯以他對科技的創新方法而聞名。"

  - id: resilient
    word:
      en: Resilient
      ja: 回復力のある
      zh: 有韌性的
    reading: "ri-ZIL-ee-uhnt"
    phonetic: "/rɪˈzɪliənt/"
    description:
      en: "Able to recover quickly from difficulties."
      ja: "困難から素早く回復できる。"
      zh: "能夠從困難中快速恢復。"
    sentence:
      en: "She is resilient and never gives up when facing challenges."
      ja: "彼女は回復力があり、困難に直面しても決して諦めません。"
      zh: "她很有韌性，面對挑戰時從不放棄。"

  - id: ambitious
    word:
      en: Ambitious
      ja: 野心的な
      zh: 有抱負的
    reading: "am-BISH-uhs"
    phonetic: "/æmˈbɪʃəs/"
    description:
      en: "Having a strong desire to succeed."
      ja: "成功への強い意欲がある。"
      zh: "有強烈成功慾望的。"
    sentence:
      en: "He is ambitious and always sets high goals for himself."
      ja: "彼は野心的で、常に高い目標を設定しています。"
      zh: "他很有抱負，總是為自己設定高目標。"

  - id: resourceful
    word:
      en: Resourceful
      ja: 機知に富んだ
      zh: 足智多謀的
    reading: "ri-SORS-fuhl"
    phonetic: "/rɪˈsɔːrsfəl/"
    description:
      en: "Good at finding ways to solve problems."
      ja: "問題を解決する方法を見つけるのが得意。"
      zh: "善於找到解決問題的方法。"
    sentence:
      en: "A resourceful person can adapt to any situation."
      ja: "機知に富んだ人はどんな状況にも適応できます。"
      zh: "足智多謀的人能適應任何情況。"

  # Grammar: Used to vs. Usually
  - id: used-to
    word:
      en: Used to
      ja: 以前は〜していた
      zh: 曾經
    reading: "YOOST too"
    phonetic: "/juːst tuː/"
    description:
      en: "Past habit that stopped. Not anymore."
      ja: "もうしなくなった過去の習慣。"
      zh: "過去的習慣，現在不再做了。"
    sentence:
      en: "I used to play piano as a child, but I stopped in high school."
      ja: "子供の頃はピアノを弾いていましたが、高校でやめました。"
      zh: "我小時候曾經彈鋼琴，但高中就停了。"

  - id: usually
    word:
      en: Usually
      ja: 普段は
      zh: 通常
    reading: "YOO-zhoo-uh-lee"
    phonetic: "/ˈjuːʒuəli/"
    description:
      en: "Present habit. What you do regularly now."
      ja: "現在の習慣。今定期的にすること。"
      zh: "現在的習慣。你現在經常做的事。"
    sentence:
      en: "I usually go to the gym on weekends."
      ja: "週末は普段ジムに行きます。"
      zh: "我通常週末去健身房。"

  # Phrasal Verbs (Life Stages)
  - id: grow-up
    word:
      en: Grow up
      ja: 成長する
      zh: 長大
    reading: "GROH uhp"
    phonetic: "/ɡroʊ ʌp/"
    description:
      en: "Mature, become an adult."
      ja: "成熟する、大人になる。"
      zh: "成熟，變成大人。"
    sentence:
      en: "I grew up in a small town near the mountains."
      ja: "私は山の近くの小さな町で育ちました。"
      zh: "我在山附近的小鎮長大。"

  - id: settle-down
    word:
      en: Settle down
      ja: 落ち着く
      zh: 定居
    reading: "SET-uhl down"
    phonetic: "/ˈsetl daʊn/"
    description:
      en: "Buy a house, get married, stay in one place."
      ja: "家を買う、結婚する、一か所に住む。"
      zh: "買房子、結婚、在一個地方定居。"
    sentence:
      en: "After traveling for years, she decided to settle down in Tokyo."
      ja: "何年も旅行した後、彼女は東京に落ち着くことにしました。"
      zh: "旅行多年後，她決定在東京定居。"

  - id: take-up
    word:
      en: Take up
      ja: 始める
      zh: 開始從事
    reading: "TAYK uhp"
    phonetic: "/teɪk ʌp/"
    description:
      en: "Start a new hobby or activity."
      ja: "新しい趣味や活動を始める。"
      zh: "開始一個新的嗜好或活動。"
    sentence:
      en: "I took up photography during the pandemic."
      ja: "パンデミック中に写真を始めました。"
      zh: "我在疫情期間開始學攝影。"

  # Professional Verbs (avoid "do")
  - id: manage
    word:
      en: Manage
      ja: 管理する
      zh: 管理
    reading: "MAN-ij"
    phonetic: "/ˈmænɪdʒ/"
    description:
      en: "Be in charge of people or projects."
      ja: "人やプロジェクトを担当する。"
      zh: "負責人員或專案。"
    sentence:
      en: "I manage a team of five software developers."
      ja: "私は5人のソフトウェア開発者のチームを管理しています。"
      zh: "我管理一個五人的軟體開發團隊。"

  - id: design
    word:
      en: Design
      ja: 設計する
      zh: 設計
    reading: "di-ZYN"
    phonetic: "/dɪˈzaɪn/"
    description:
      en: "Create plans or drawings for something."
      ja: "何かの計画や図面を作成する。"
      zh: "為某事物創建計劃或圖紙。"
    sentence:
      en: "She designs user interfaces for mobile apps."
      ja: "彼女はモバイルアプリのユーザーインターフェースを設計しています。"
      zh: "她為手機應用程式設計使用者介面。"

  - id: analyze
    word:
      en: Analyze
      ja: 分析する
      zh: 分析
    reading: "AN-uh-lyz"
    phonetic: "/ˈænəlaɪz/"
    description:
      en: "Examine something in detail."
      ja: "何かを詳細に調べる。"
      zh: "詳細檢查某事物。"
    sentence:
      en: "My job is to analyze market trends and write reports."
      ja: "私の仕事は市場動向を分析してレポートを書くことです。"
      zh: "我的工作是分析市場趨勢並撰寫報告。"

  - id: support
    word:
      en: Support
      ja: サポートする
      zh: 支援
    reading: "suh-PORT"
    phonetic: "/səˈpɔːrt/"
    description:
      en: "Help or assist someone or something."
      ja: "誰かや何かを助ける。"
      zh: "幫助或協助某人或某事。"
    sentence:
      en: "I support clients with technical issues every day."
      ja: "私は毎日クライアントの技術的な問題をサポートしています。"
      zh: "我每天協助客戶處理技術問題。"

  - id: coordinate
    word:
      en: Coordinate
      ja: 調整する
      zh: 協調
    reading: "koh-OR-di-nayt"
    phonetic: "/koʊˈɔːrdɪneɪt/"
    description:
      en: "Organize different elements to work together."
      ja: "異なる要素を組織して一緒に機能させる。"
      zh: "組織不同元素使其一起運作。"
    sentence:
      en: "He coordinates between the design and engineering teams."
      ja: "彼はデザインチームとエンジニアリングチームの間を調整しています。"
      zh: "他協調設計團隊和工程團隊之間的工作。"

chat:
  conversations:
    - id: scenario-1-elevator-pitch
      title:
        en: "The Elevator Pitch"
        ja: "エレベーターピッチ"
        zh: "電梯簡報"
      messages:
        - role: partner
          text:
            en: "Hi! I don't think we've met. What do you do?"
            ja: "こんにちは！初めましてですね。お仕事は何をされていますか？"
            zh: "嗨！我們好像沒見過。你是做什麼的？"
        - role: user
          text:
            en: "Hi! I'm a product manager. I coordinate between design and engineering teams to build mobile apps."
            ja: "こんにちは！プロダクトマネージャーです。モバイルアプリを作るためにデザインチームとエンジニアリングチームの間を調整しています。"
            zh: "嗨！我是產品經理。我協調設計和工程團隊來開發手機應用程式。"
        - role: partner
          text:
            en: "That sounds interesting! How did you get into that field?"
            ja: "面白そうですね！どうやってその分野に入ったんですか？"
            zh: "聽起來很有趣！你是怎麼進入這個領域的？"
        - role: user
          text:
            en: "I used to work as a software developer, but I took up project management three years ago."
            ja: "以前はソフトウェア開発者として働いていましたが、3年前にプロジェクト管理を始めました。"
            zh: "我曾經是軟體開發人員，但三年前開始從事專案管理。"
        - role: partner
          text:
            en: "Nice career change! What do you enjoy most about it?"
            ja: "素敵なキャリアチェンジですね！一番楽しいことは何ですか？"
            zh: "很棒的職業轉換！你最喜歡什麼部分？"
        - role: user
          text:
            en: "I enjoy working with people. You have to be resourceful and resilient in this role."
            ja: "人と働くのが楽しいです。この役割では機知に富んで回復力がないといけません。"
            zh: "我喜歡與人合作。這個角色需要足智多謀和有韌性。"

    - id: scenario-2-past-and-present
      title:
        en: "Past vs. Present Habits"
        ja: "過去と現在の習慣"
        zh: "過去與現在的習慣"
      messages:
        - role: partner
          text:
            en: "Where did you grow up?"
            ja: "どこで育ちましたか？"
            zh: "你在哪裡長大的？"
        - role: user
          text:
            en: "I grew up in a small town near the coast. Very different from city life."
            ja: "海岸近くの小さな町で育ちました。都会の生活とは全然違います。"
            zh: "我在海邊附近的小鎮長大。跟城市生活很不一樣。"
        - role: partner
          text:
            en: "What did you use to do there as a kid?"
            ja: "子供の頃はそこで何をしていましたか？"
            zh: "你小時候在那裡都做什麼？"
        - role: user
          text:
            en: "I used to spend every summer at the beach. I used to surf almost every day."
            ja: "毎年夏はビーチで過ごしていました。ほぼ毎日サーフィンをしていました。"
            zh: "我以前每個夏天都在海邊度過。我幾乎每天都衝浪。"
        - role: partner
          text:
            en: "Do you still surf now?"
            ja: "今でもサーフィンしますか？"
            zh: "你現在還衝浪嗎？"
        - role: user
          text:
            en: "Not really. I usually just go to the gym now. City life is different."
            ja: "あまり。今は普段ジムに行くだけです。都会の生活は違いますね。"
            zh: "不太衝了。我現在通常只是去健身房。城市生活不一樣。"
        - role: partner
          text:
            en: "Have you taken up any new hobbies?"
            ja: "何か新しい趣味を始めましたか？"
            zh: "你有開始什麼新嗜好嗎？"
        - role: user
          text:
            en: "Yes, I took up photography last year. It helps me explore the city."
            ja: "はい、去年写真を始めました。街を探索するのに役立っています。"
            zh: "有，我去年開始學攝影。這幫助我探索城市。"

    - id: scenario-3-professional-intro
      title:
        en: "Professional Self-Description"
        ja: "プロフェッショナルな自己紹介"
        zh: "專業自我介紹"
      messages:
        - role: partner
          text:
            en: "Can you tell me about your current role?"
            ja: "現在の役職について教えていただけますか？"
            zh: "你能告訴我你目前的職位嗎？"
        - role: user
          text:
            en: "Sure. I manage a team of five people. We analyze customer data and design marketing strategies."
            ja: "もちろん。5人のチームを管理しています。顧客データを分析してマーケティング戦略を設計しています。"
            zh: "當然。我管理一個五人團隊。我們分析客戶數據並設計行銷策略。"
        - role: partner
          text:
            en: "That sounds like a lot of responsibility. What skills are important?"
            ja: "責任が大きそうですね。どんなスキルが重要ですか？"
            zh: "聽起來責任很大。什麼技能很重要？"
        - role: user
          text:
            en: "You need to be ambitious but also resilient. Not every campaign succeeds."
            ja: "野心的であると同時に回復力も必要です。すべてのキャンペーンが成功するわけではありません。"
            zh: "你需要有抱負，但也要有韌性。不是每個活動都會成功。"
        - role: partner
          text:
            en: "How did you develop those skills?"
            ja: "どうやってそのスキルを身につけましたか？"
            zh: "你是怎麼培養這些技能的？"
        - role: user
          text:
            en: "I used to be afraid of failure. But working in startups taught me to be more resourceful."
            ja: "以前は失敗を恐れていました。でもスタートアップで働いて、より機知に富むようになりました。"
            zh: "我以前害怕失敗。但在新創公司工作教會了我更加足智多謀。"
        - role: partner
          text:
            en: "Do you plan to settle down in this career?"
            ja: "このキャリアに落ち着く予定ですか？"
            zh: "你打算在這個職業定下來嗎？"
        - role: user
          text:
            en: "For now, yes. But I'm always open to taking up new challenges."
            ja: "今のところはい。でも常に新しい挑戦を始めることにオープンです。"
            zh: "目前是的。但我總是願意接受新挑戰。"

quiz:
  questionsPerRound: 5
  xpReward: 25
`,zo=`# Chapter: Week 2 - Telling Stories
meta:
  id: telling-stories
  title:
    en: "Telling Stories"
    ja: "ストーリーを語る"
    zh: "講故事"
  description:
    en: "Tell a short story about a past event clearly, using the right timing."
    ja: "適切な時制を使って、過去の出来事を明確に語りましょう。"
    zh: "學習用正確的時態清楚地講述過去發生的事。"
  icon: "📖"
  order: 2
  level: intermediate
  topics: [story]

words:
  # Story Starters
  - id: so-one-time
    word:
      en: So, one time...
      ja: それで、ある時...
      zh: 所以，有一次...
    reading: "soh wuhn tym"
    phonetic: "/soʊ wʌn taɪm/"
    description:
      en: "Casual way to start a story."
      ja: "カジュアルに話を始める方法。"
      zh: "開始講故事的隨意方式。"
    sentence:
      en: "So, one time I was traveling in Thailand and I got completely lost."
      ja: "それで、ある時タイを旅行していて完全に迷子になりました。"
      zh: "所以，有一次我在泰國旅行，完全迷路了。"

  - id: i-remember-when
    word:
      en: I remember when...
      ja: 〜した時のことを覚えている
      zh: 我記得有一次...
    reading: "ay ri-MEM-ber wen"
    phonetic: "/aɪ rɪˈmembər wen/"
    description:
      en: "Nostalgic way to introduce a memory."
      ja: "懐かしく思い出を紹介する方法。"
      zh: "帶著懷舊感介紹回憶的方式。"
    sentence:
      en: "I remember when we first moved to this city. Everything was so confusing."
      ja: "この街に初めて引っ越した時のことを覚えています。全てがとても混乱していました。"
      zh: "我記得我們剛搬到這個城市的時候。一切都很混亂。"

  # Past Simple vs Past Continuous
  - id: was-doing
    word:
      en: Was/Were + doing
      ja: 〜していた
      zh: 正在做
    reading: "wuhz DOO-ing"
    phonetic: "/wɒz ˈduːɪŋ/"
    description:
      en: "Past Continuous: Background action in progress."
      ja: "過去進行形：進行中の背景動作。"
      zh: "過去進行式：正在進行的背景動作。"
    sentence:
      en: "I was sleeping when the phone rang."
      ja: "電話が鳴った時、私は寝ていました。"
      zh: "電話響的時候我正在睡覺。"

  - id: interrupted
    word:
      en: When (interruption)
      ja: 〜した時（中断）
      zh: 當...的時候（中斷）
    reading: "wen"
    phonetic: "/wen/"
    description:
      en: "Past Simple: The main action that interrupts."
      ja: "過去形：中断する主要な動作。"
      zh: "過去式：打斷的主要動作。"
    sentence:
      en: "I was walking down the street when I saw my ex-girlfriend."
      ja: "通りを歩いていたら、元カノを見かけました。"
      zh: "我正走在街上，突然看到我前女友。"

  # Connectors (The Glue)
  - id: suddenly
    word:
      en: Suddenly
      ja: 突然
      zh: 突然
    reading: "SUHD-n-lee"
    phonetic: "/ˈsʌdənli/"
    description:
      en: "Something unexpected happens quickly."
      ja: "予期しないことが急に起こる。"
      zh: "意外的事情快速發生。"
    sentence:
      en: "I was walking down the street when suddenly a dog started chasing me."
      ja: "通りを歩いていたら、突然犬が追いかけてきました。"
      zh: "我正走在街上，突然一隻狗開始追我。"

  - id: meanwhile
    word:
      en: Meanwhile
      ja: その間に
      zh: 與此同時
    reading: "MEEN-wyl"
    phonetic: "/ˈmiːnwaɪl/"
    description:
      en: "Something happening at the same time elsewhere."
      ja: "別の場所で同時に起きていること。"
      zh: "在其他地方同時發生的事情。"
    sentence:
      en: "I was stuck in traffic. Meanwhile, my friends were already at the restaurant."
      ja: "私は渋滞にはまっていました。その間に、友達はすでにレストランにいました。"
      zh: "我被困在車陣裡。與此同時，我的朋友們已經在餐廳了。"

  - id: eventually
    word:
      en: Eventually
      ja: 最終的に
      zh: 最後
    reading: "i-VEN-choo-uh-lee"
    phonetic: "/ɪˈventʃuəli/"
    description:
      en: "After a long time or process."
      ja: "長い時間やプロセスの後で。"
      zh: "經過很長時間或過程之後。"
    sentence:
      en: "We got lost three times, but eventually we found the hotel."
      ja: "3回迷子になりましたが、最終的にホテルを見つけました。"
      zh: "我們迷路了三次，但最後找到了飯店。"

  # Sensory Words (for vivid stories)
  - id: spicy
    word:
      en: Spicy
      ja: 辛い
      zh: 辣
    reading: "SPY-see"
    phonetic: "/ˈspaɪsi/"
    description:
      en: "Hot flavor, like chili."
      ja: "唐辛子のような辛い味。"
      zh: "像辣椒一樣的辣味。"
    sentence:
      en: "The curry was so spicy that my eyes started watering."
      ja: "カレーがとても辛くて、目から涙が出ました。"
      zh: "咖哩辣到我眼淚都流出來了。"

  - id: bitter
    word:
      en: Bitter
      ja: 苦い
      zh: 苦
    reading: "BIT-er"
    phonetic: "/ˈbɪtər/"
    description:
      en: "Sharp, unpleasant taste like black coffee."
      ja: "ブラックコーヒーのような鋭い不快な味。"
      zh: "像黑咖啡一樣尖銳、不愉快的味道。"
    sentence:
      en: "The medicine was extremely bitter. I almost couldn't swallow it."
      ja: "その薬はとても苦かったです。飲み込めないくらいでした。"
      zh: "那藥非常苦。我幾乎嚥不下去。"

  - id: crunchy
    word:
      en: Crunchy
      ja: カリカリ
      zh: 脆脆的
    reading: "KRUHN-chee"
    phonetic: "/ˈkrʌntʃi/"
    description:
      en: "Makes a crisp sound when you bite."
      ja: "噛むとパリパリ音がする。"
      zh: "咬下去會發出酥脆的聲音。"
    sentence:
      en: "The fried chicken was perfectly crunchy on the outside."
      ja: "フライドチキンは外側が完璧にカリカリでした。"
      zh: "炸雞外皮非常酥脆。"

  - id: freezing
    word:
      en: Freezing
      ja: 凍えるほど寒い
      zh: 冷得要命
    reading: "FREE-zing"
    phonetic: "/ˈfriːzɪŋ/"
    description:
      en: "Extremely cold (stronger than 'cold')."
      ja: "極端に寒い（'cold'より強い）。"
      zh: "非常冷（比'cold'更強烈）。"
    sentence:
      en: "The restaurant was freezing. I had to keep my jacket on the whole time."
      ja: "レストランは凍えるほど寒かったです。ずっとジャケットを着ていなければなりませんでした。"
      zh: "餐廳冷得要命。我整餐都得穿著外套。"

  - id: disgusting
    word:
      en: Disgusting
      ja: まずい・気持ち悪い
      zh: 噁心的
    reading: "dis-GUHS-ting"
    phonetic: "/dɪsˈɡʌstɪŋ/"
    description:
      en: "Extremely unpleasant, makes you feel sick."
      ja: "とても不快で、気分が悪くなる。"
      zh: "非常令人不快，讓你感到噁心。"
    sentence:
      en: "The fish smelled disgusting. I couldn't even try it."
      ja: "その魚は気持ち悪いにおいがしました。試すことすらできませんでした。"
      zh: "那魚聞起來很噁心。我連試都不敢試。"

  - id: hilarious
    word:
      en: Hilarious
      ja: 爆笑するほど面白い
      zh: 爆笑的
    reading: "hi-LAIR-ee-uhs"
    phonetic: "/hɪˈleriəs/"
    description:
      en: "Extremely funny (stronger than 'funny')."
      ja: "とても面白い（'funny'より強い）。"
      zh: "非常好笑（比'funny'更強烈）。"
    sentence:
      en: "The whole situation was hilarious. We couldn't stop laughing."
      ja: "状況全体が爆笑でした。笑いが止まりませんでした。"
      zh: "整個情況太爆笑了。我們笑個不停。"

chat:
  conversations:
    - id: scenario-1-travel-story
      title:
        en: "Travel Horror Story"
        ja: "旅行のホラーストーリー"
        zh: "旅行恐怖故事"
      messages:
        - role: partner
          text:
            en: "Have you ever had a terrible travel experience?"
            ja: "ひどい旅行経験はありますか？"
            zh: "你有過很糟糕的旅行經歷嗎？"
        - role: user
          text:
            en: "Oh yes. So, one time I was traveling in Thailand and everything went wrong."
            ja: "ありますよ。それで、ある時タイを旅行していて、全部うまくいかなかったんです。"
            zh: "有啊。所以，有一次我在泰國旅行，一切都出了問題。"
        - role: partner
          text:
            en: "What happened?"
            ja: "何があったんですか？"
            zh: "發生了什麼事？"
        - role: user
          text:
            en: "I was walking to my hotel when suddenly it started pouring rain. I had no umbrella."
            ja: "ホテルに歩いていたら、突然土砂降りになりました。傘を持っていませんでした。"
            zh: "我正走去飯店，突然下起傾盆大雨。我沒帶傘。"
        - role: partner
          text:
            en: "Oh no! What did you do?"
            ja: "大変！どうしたんですか？"
            zh: "糟糕！你怎麼辦？"
        - role: user
          text:
            en: "I ran into a restaurant. Meanwhile, my phone got completely wet and stopped working."
            ja: "レストランに駆け込みました。その間に、電話が完全に濡れて動かなくなりました。"
            zh: "我跑進一家餐廳。與此同時，我的手機完全濕透，停止運作了。"
        - role: partner
          text:
            en: "That's terrible! Did you find your hotel?"
            ja: "ひどい！ホテルは見つかりましたか？"
            zh: "太慘了！你找到飯店了嗎？"
        - role: user
          text:
            en: "Eventually, yes. A kind stranger helped me. But I was freezing and exhausted."
            ja: "最終的には、はい。親切な見知らぬ人が助けてくれました。でも凍えるほど寒くて疲れ果てていました。"
            zh: "最後找到了。一個好心的陌生人幫了我。但我冷得要命又精疲力盡。"

    - id: scenario-2-memorable-meal
      title:
        en: "A Memorable Meal"
        ja: "忘れられない食事"
        zh: "難忘的一餐"
      messages:
        - role: partner
          text:
            en: "Tell me about a meal you'll never forget."
            ja: "忘れられない食事について教えてください。"
            zh: "跟我說說你永遠忘不了的一餐。"
        - role: user
          text:
            en: "I remember when I tried street food in Korea for the first time."
            ja: "韓国で初めて屋台料理を食べた時のことを覚えています。"
            zh: "我記得第一次在韓國吃街頭小吃的時候。"
        - role: partner
          text:
            en: "Was it good?"
            ja: "美味しかったですか？"
            zh: "好吃嗎？"
        - role: user
          text:
            en: "The fried chicken was amazing - perfectly crunchy on the outside and juicy inside."
            ja: "フライドチキンは最高でした - 外はカリカリで中はジューシー。"
            zh: "炸雞超好吃 - 外皮酥脆，裡面多汁。"
        - role: partner
          text:
            en: "What about the spicy food? I heard Korean food is hot."
            ja: "辛い食べ物はどうでしたか？韓国料理は辛いと聞きましたが。"
            zh: "辣的食物呢？我聽說韓國菜很辣。"
        - role: user
          text:
            en: "The kimchi stew was so spicy that my eyes started watering! But I loved it."
            ja: "キムチチゲはとても辛くて目から涙が出ました！でも大好きでした。"
            zh: "泡菜鍋辣到我眼淚都流出來了！但我超愛。"
        - role: partner
          text:
            en: "Did you try anything you didn't like?"
            ja: "嫌いなものはありましたか？"
            zh: "有試到不喜歡的嗎？"
        - role: user
          text:
            en: "Yes, one dish tasted bitter and had a disgusting texture. I couldn't finish it."
            ja: "はい、一つの料理は苦くて気持ち悪い食感でした。食べきれませんでした。"
            zh: "有，有一道菜嚐起來苦苦的，口感很噁心。我吃不完。"

    - id: scenario-3-funny-story
      title:
        en: "A Hilarious Mistake"
        ja: "爆笑の失敗"
        zh: "爆笑的錯誤"
      messages:
        - role: partner
          text:
            en: "Do you have any funny stories from your past?"
            ja: "過去の面白い話はありますか？"
            zh: "你有什麼過去的有趣故事嗎？"
        - role: user
          text:
            en: "So, one time I was giving a presentation at work. It was going really well."
            ja: "それで、ある時仕事でプレゼンをしていました。とてもうまくいっていました。"
            zh: "所以，有一次我在工作上做簡報。進行得很順利。"
        - role: partner
          text:
            en: "And then what happened?"
            ja: "それからどうなりましたか？"
            zh: "然後呢？"
        - role: user
          text:
            en: "I was explaining the data when suddenly my cat jumped onto my keyboard!"
            ja: "データを説明していたら、突然猫がキーボードの上に飛び乗りました！"
            zh: "我正在解釋數據，突然我的貓跳到鍵盤上！"
        - role: partner
          text:
            en: "Oh no! This was a video call?"
            ja: "大変！これはビデオ通話でしたか？"
            zh: "糟糕！這是視訊會議嗎？"
        - role: user
          text:
            en: "Yes! Meanwhile, my cat was walking across the screen. Everyone started laughing."
            ja: "はい！その間に、猫が画面を歩いていました。みんな笑い始めました。"
            zh: "對！與此同時，我的貓走過螢幕。大家都開始笑。"
        - role: partner
          text:
            en: "That must have been embarrassing!"
            ja: "恥ずかしかったでしょう！"
            zh: "那一定很尷尬！"
        - role: user
          text:
            en: "At first, yes. But eventually everyone said it was hilarious. Best meeting ever!"
            ja: "最初はそうでした。でも最終的にみんな爆笑だと言いました。最高の会議でした！"
            zh: "一開始是的。但最後大家都說太爆笑了。有史以來最棒的會議！"

quiz:
  questionsPerRound: 5
  xpReward: 25
`,fo=`# Chapter: Comprehension Check
meta:
  id: comprehension-check
  title:
    en: "Comprehension Check"
    ja: "理解度の確認"
    zh: "理解度確認"
  description:
    en: "Learn to ask for clarification and repetition."
    ja: "説明や繰り返しを求める方法を学びましょう。"
    zh: "學習如何請求澄清和重複說明。"
  icon: "🤔"
  order: 8
  level: beginner

words:
  - id: understand
    word:
      en: Understand
      ja: 理解する
      zh: 懂/明白
    reading: Rikai suru
    phonetic: "/ˌʌndərˈstænd/"
    description:
      en: "To know the meaning of something."
      ja: "何かの意味を知ること。"
      zh: "了解某事的意思。"
    sentence:
      en: "Do you understand?"
      ja: "わかりますか？"
      zh: "你懂嗎？"

  - id: again
    word:
      en: Again
      ja: もう一度
      zh: 再一次
    reading: Mō ichido
    phonetic: "/əˈɡɛn/"
    description:
      en: "One more time."
      ja: "もう一回。"
      zh: "再一次。"
    sentence:
      en: "Please say it again."
      ja: "もう一度言ってください。"
      zh: "請再說一次。"

  - id: slowly
    word:
      en: Slowly
      ja: ゆっくり
      zh: 慢一點
    reading: Yukkuri
    phonetic: "/ˈsloʊli/"
    description:
      en: "At a low speed."
      ja: "遅い速度で。"
      zh: "速度很慢地。"
    sentence:
      en: "Please speak slowly."
      ja: "ゆっくり話してください。"
      zh: "請說慢一點。"

  - id: mean
    word:
      en: Mean
      ja: 意味する
      zh: 意思/意味著
    reading: Imi suru
    phonetic: "/miːn/"
    description:
      en: "To have a specific meaning."
      ja: "特定の意味を持つこと。"
      zh: "具有特定的含義。"
    sentence:
      en: "What does this mean?"
      ja: "これはどういう意味ですか？"
      zh: "這是什麼意思？"

  - id: question
    word:
      en: Question
      ja: 質問
      zh: 問題
    reading: Shitsumon
    phonetic: "/ˈkwɛstʃən/"
    description:
      en: "A sentence that asks for information."
      ja: "情報を求める文。"
      zh: "用來詢問資訊的語句。"
    sentence:
      en: "I have a question."
      ja: "質問があります。"
      zh: "我有一個問題。"

  - id: speak
    word:
      en: Speak
      ja: 話す
      zh: 說
    reading: Hanasu
    phonetic: "/spiːk/"
    description:
      en: "To say words."
      ja: "言葉を言うこと。"
      zh: "說話。"
    sentence:
      en: "I speak English."
      ja: "私は英語を話します。"
      zh: "我說英語。"

chat:
  conversations:
    - id: scenario-1-asking-repetition
      title:
        en: "Asking for Repetition"
        ja: "繰り返しをお願いする"
        zh: "請求重複"
      messages:
        - role: partner
          text:
            en: "This is very important."
            ja: "これはとても重要です。"
            zh: "這非常重要。"
        - role: user
          text:
            en: "Sorry, I do not understand."
            ja: "すみません、わかりません。"
            zh: "抱歉，我不懂。"
        - role: partner
          text:
            en: "Okay, I will say it again."
            ja: "わかりました、もう一度言います。"
            zh: "好，我再說一次。"
        - role: user
          text:
            en: "Please speak slowly."
            ja: "ゆっくり話してください。"
            zh: "請說慢一點。"
        - role: partner
          text:
            en: "Is this speed okay?"
            ja: "この速さで大丈夫ですか？"
            zh: "這個速度可以嗎？"
        - role: user
          text:
            en: "Yes, thank you."
            ja: "はい、ありがとう。"
            zh: "可以，謝謝。"
        - role: partner
          text:
            en: "Do you have a question?"
            ja: "質問はありますか？"
            zh: "你有問題嗎？"
        - role: user
          text:
            en: "No questions now."
            ja: "今は質問ありません。"
            zh: "現在沒有問題。"

    - id: scenario-2-clarifying-meaning
      title:
        en: "Clarifying Meaning"
        ja: "意味を確認する"
        zh: "確認意思"
      messages:
        - role: partner
          text:
            en: "Do you speak Japanese?"
            ja: "日本語を話しますか？"
            zh: "你會說日語嗎？"
        - role: user
          text:
            en: "Yes, I speak a little."
            ja: "はい、少し話します。"
            zh: "會，我會說一點。"
        - role: partner
          text:
            en: "Look at this word."
            ja: "この単語を見てください。"
            zh: "看看這個字。"
        - role: user
          text:
            en: "What does it mean?"
            ja: "それはどういう意味ですか？"
            zh: "那是什麼意思？"
        - role: partner
          text:
            en: "It means 'Hello'."
            ja: "それは「こんにちは」という意味です。"
            zh: "它是「你好」的意思。"
        - role: user
          text:
            en: "Ah, I understand now."
            ja: "あ、今はわかります。"
            zh: "啊，我現在懂了。"
        - role: partner
          text:
            en: "That is good."
            ja: "それはよかったです。"
            zh: "那很好。"
        - role: user
          text:
            en: "Thank you for helping."
            ja: "助けてくれてありがとう。"
            zh: "謝謝你的幫忙。"

quiz:
  questionsPerRound: 5
  xpReward: 20`,jo=`# Chapter: Me and You
meta:
  id: me-and-you
  title:
    en: "Me & You"
    ja: "私とあなた"
    zh: "我與你"
  description:
    en: "Learn how to introduce yourself and ask about others."
    ja: "自己紹介や他人のことを尋ねる方法を学びましょう。"
    zh: "學習如何自我介紹和詢問他人。"
  icon: "🤝"
  order: 1
  level: beginner

words:
  - id: i-watashi
    word:
      en: I
      ja: 私
      zh: 我
    reading: Watashi
    phonetic: "/waˈtɑːʃi/"
    description:
      en: "Used to talk about yourself."
      ja: "自分のことを話すときに使います。"
      zh: "用來談論自己。"
    sentence:
      en: "I am a student."
      ja: "私は学生です。"
      zh: "我是學生。"

  - id: you-anata
    word:
      en: You
      ja: あなた
      zh: 你
    reading: Anata
    phonetic: "/ɑːˈnɑːtɑː/"
    description:
      en: "Used to talk to the other person."
      ja: "相手のことを話すときに使います。"
      zh: "用來對對方說話。"
    sentence:
      en: "Are you Tanaka?"
      ja: "あなたは田中さんですか？"
      zh: "你是田中嗎？"

  - id: name
    word:
      en: Name
      ja: 名前
      zh: 名字
    reading: Namae
    phonetic: "/nɑːˈmɑːeɪ/"
    description:
      en: "What people call you."
      ja: "人があなたを呼ぶときの言葉。"
      zh: "別人稱呼你的詞。"
    sentence:
      en: "My name is Ken."
      ja: "私の名前はケンです。"
      zh: "我的名字是Ken。"

  - id: who
    word:
      en: Who
      ja: 誰
      zh: 誰
    reading: Dare
    phonetic: "/ˈdɑːreɪ/"
    description:
      en: "Used to ask about a person."
      ja: "人について尋ねるときに使います。"
      zh: "用來詢問某人。"
    sentence:
      en: "Who is that?"
      ja: "あれは誰ですか？"
      zh: "那是誰？"

  - id: friend
    word:
      en: Friend
      ja: 友達
      zh: 朋友
    reading: Tomodachi
    phonetic: "/toʊmoʊˈdɑːtʃi/"
    description:
      en: "Someone you like and know well."
      ja: "好きでよく知っている人。"
      zh: "你喜歡且熟悉的人。"
    sentence:
      en: "He is my friend."
      ja: "彼は私の友達です。"
      zh: "他是我的朋友。"

  - id: student
    word:
      en: Student
      ja: 学生
      zh: 學生
    reading: Gakusei
    phonetic: "/gɑːkˈseɪ/"
    description:
      en: "A person who studies at school."
      ja: "学校で勉強している人。"
      zh: "在學校學習的人。"
    sentence:
      en: "I am not a student."
      ja: "私は学生ではありません。"
      zh: "我不是學生。"

chat:
  conversations:
    - id: scenario-1-introduction
      title:
        en: "Self Introduction"
        ja: "自己紹介"
        zh: "自我介紹"
      messages:
        - role: partner
          text:
            en: "Hello. I am Ken."
            ja: "こんにちは。私はケンです。"
            zh: "你好。我是Ken。"
        - role: user
          text:
            en: "Hello. My name is John."
            ja: "こんにちは。私の名前はジョンです。"
            zh: "你好。我的名字是John。"
        - role: partner
          text:
            en: "Are you a student?"
            ja: "あなたは学生ですか？"
            zh: "你是學生嗎？"
        - role: user
          text:
            en: "Yes, I am a student."
            ja: "はい、私は学生です。"
            zh: "是的，我是學生。"
        - role: partner
          text:
            en: "Me too. Nice to meet you."
            ja: "私もです。はじめまして。"
            zh: "我也是。很高興認識你。"
        - role: user
          text:
            en: "Nice to meet you too."
            ja: "こちらこそ、はじめまして。"
            zh: "我也很高興認識你。"
        - role: partner
          text:
            en: "Are you Japanese?"
            ja: "あなたは日本人ですか？"
            zh: "你是日本人嗎？"
        - role: user
          text:
            en: "No, I am American."
            ja: "いいえ、私はアメリカ人です。"
            zh: "不是，我是美國人。"

    - id: scenario-2-asking-who
      title:
        en: "Who is that?"
        ja: "あの人は誰？"
        zh: "那是誰？"
      messages:
        - role: partner
          text:
            en: "Who is that person?"
            ja: "あの人は誰ですか？"
            zh: "那個人是誰？"
        - role: user
          text:
            en: "That is my friend."
            ja: "あれは私の友達です。"
            zh: "那是我的朋友。"
        - role: partner
          text:
            en: "What is his name?"
            ja: "彼の名前は何ですか？"
            zh: "他叫什麼名字？"
        - role: user
          text:
            en: "His name is Tanaka."
            ja: "彼の名前は田中です。"
            zh: "他的名字是田中。"
        - role: partner
          text:
            en: "Is he a student too?"
            ja: "彼も学生ですか？"
            zh: "他也是學生嗎？"
        - role: user
          text:
            en: "No, he is a teacher."
            ja: "いいえ、彼は先生です。"
            zh: "不是，他是老師。"
        - role: partner
          text:
            en: "Oh, I see."
            ja: "ああ、そうですか。"
            zh: "喔，原來如此。"
        - role: user
          text:
            en: "He is very kind."
            ja: "彼はとても親切です。"
            zh: "他非常親切。"

quiz:
  questionsPerRound: 5
  xpReward: 20
`,ko=`# Chapter: Me, You, and Professionals
meta:
  id: me-you-and-professionals
  title:
    en: "Me, You, and Professionals"
    ja: "私、あなた、そして仕事"
    zh: "我、你與職業"
  description:
    en: "Learn to introduce yourself and discuss jobs."
    ja: "自己紹介や仕事について話す方法を学びましょう。"
    zh: "學習自我介紹和談論職業。"
  icon: "🤝"
  order: 2
  level: beginner

words:
  - id: name
    word:
      en: Name
      ja: 名前
      zh: 名字
    reading: Namae
    phonetic: "/neɪm/"
    description:
      en: "What you call a person."
      ja: "人を呼ぶ時の言葉。"
      zh: "用來稱呼一個人的詞。"
    sentence:
      en: "My name is Tanaka."
      ja: "私の名前は田中です。"
      zh: "我的名字是田中。"

  - id: teacher
    word:
      en: Teacher
      ja: 先生
      zh: 老師
    reading: Sensei
    phonetic: "/ˈtiːtʃər/"
    description:
      en: "A person who teaches students."
      ja: "生徒に教える人。"
      zh: "教導學生的人。"
    sentence:
      en: "Mr. Sato is a teacher."
      ja: "佐藤さんは先生です。"
      zh: "佐藤先生是老師。"

  - id: student
    word:
      en: Student
      ja: 学生
      zh: 學生
    reading: Gakusei
    phonetic: "/ˈstjuːdənt/"
    description:
      en: "A person who studies at school."
      ja: "学校で勉強する人。"
      zh: "在學校學習的人。"
    sentence:
      en: "I am a university student."
      ja: "私は大学生です。"
      zh: "我是大學生。"

  - id: job
    word:
      en: Job
      ja: 仕事
      zh: 工作
    reading: Shigoto
    phonetic: "/dʒɒb/"
    description:
      en: "Work you do for money."
      ja: "お金のためにする労働。"
      zh: "為了賺錢而做的勞動。"
    sentence:
      en: "Do you have a job?"
      ja: "仕事はありますか？"
      zh: "你有工作嗎？"

  - id: doctor
    word:
      en: Doctor
      ja: 医者
      zh: 醫生
    reading: Isha
    phonetic: "/ˈdɒktər/"
    description:
      en: "A person who helps sick people."
      ja: "病気の人を助ける人。"
      zh: "幫助生病的人的人。"
    sentence:
      en: "She is a good doctor."
      ja: "彼女は良い医者です。"
      zh: "她是個好醫生。"

  - id: company
    word:
      en: Company
      ja: 会社
      zh: 公司
    reading: Kaisha
    phonetic: "/ˈkʌmpəni/"
    description:
      en: "A business or organization."
      ja: "ビジネスや組織。"
      zh: "企業或組織。"
    sentence:
      en: "I go to the company."
      ja: "私は会社に行きます。"
      zh: "我去公司。"

chat:
  conversations:
    - id: scenario-1-introduction
      title:
        en: "Self Introduction"
        ja: "自己紹介"
        zh: "自我介紹"
      messages:
        - role: partner
          text:
            en: "Hello. What is your name?"
            ja: "こんにちは。お名前は何ですか？"
            zh: "你好。你叫什麼名字？"
        - role: user
          text:
            en: "My name is Ken."
            ja: "私の名前はケンです。"
            zh: "我的名字是Ken。"
        - role: partner
          text:
            en: "Nice to meet you, Ken."
            ja: "はじめまして、ケンさん。"
            zh: "很高興認識你，Ken。"
        - role: user
          text:
            en: "Are you a student?"
            ja: "あなたは学生ですか？"
            zh: "你是學生嗎？"
        - role: partner
          text:
            en: "No, I am a teacher."
            ja: "いいえ、私は先生です。"
            zh: "不是，我是老師。"
        - role: user
          text:
            en: "Oh, I see."
            ja: "ああ、そうですか。"
            zh: "喔，原來如此。"
        - role: partner
          text:
            en: "Are you a student?"
            ja: "あなたは学生ですか？"
            zh: "你是學生嗎？"
        - role: user
          text:
            en: "Yes, I study English."
            ja: "はい、英語を勉強しています。"
            zh: "是的，我在學英文。"

    - id: scenario-2-talking-about-work
      title:
        en: "Talking About Work"
        ja: "仕事について話す"
        zh: "談論工作"
      messages:
        - role: partner
          text:
            en: "Do you have a job?"
            ja: "仕事はしていますか？"
            zh: "你有工作嗎？"
        - role: user
          text:
            en: "Yes, I work at a company."
            ja: "はい、会社で働いています。"
            zh: "有，我在公司上班。"
        - role: partner
          text:
            en: "Is it a big company?"
            ja: "大きな会社ですか？"
            zh: "是大公司嗎？"
        - role: user
          text:
            en: "No, it is small."
            ja: "いいえ、小さいです。"
            zh: "不是，是小公司。"
        - role: partner
          text:
            en: "Is your father a doctor?"
            ja: "お父さんはお医者さんですか？"
            zh: "你爸爸是醫生嗎？"
        - role: user
          text:
            en: "Yes, he is a doctor."
            ja: "はい、彼は医者です。"
            zh: "是的，他是醫生。"
        - role: partner
          text:
            en: "That is a hard job."
            ja: "それは大変な仕事ですね。"
            zh: "那是很辛苦的工作。"
        - role: user
          text:
            en: "Yes, he is very busy."
            ja: "はい、彼はとても忙しいです。"
            zh: "是的，他非常忙。"

quiz:
  questionsPerRound: 5
  xpReward: 20
`,bo=`# Chapter: Mixed Practice (Dialogue Flow)
meta:
  id: mixed-practice-dialogue-flow
  title:
    en: "Natural Conversation Practice"
    ja: "自然な会話の練習"
    zh: "自然對話練習"
  description:
    en: "Practice simple interactions for making plans."
    ja: "予定を立てるための簡単なやり取りを練習します。"
    zh: "練習制定計畫的簡單互動。"
  icon: "🗣️"
  order: 6
  level: beginner

words:
  - id: time
    word:
      en: Time
      ja: 時間
      zh: 時間
    reading: Jikan
    phonetic: "/taɪm/"
    description:
      en: "A point or period in the day."
      ja: "1日の中の時点や期間。"
      zh: "一天中的某個時刻或時段。"
    sentence:
      en: "Do you have time?"
      ja: "時間がありますか？"
      zh: "你有時間嗎？"

  - id: meet
    word:
      en: Meet
      ja: 会う
      zh: 見面
    reading: Au
    phonetic: "/miːt/"
    description:
      en: "To see and talk to someone."
      ja: "誰かに会って話すこと。"
      zh: "見到某人並交談。"
    sentence:
      en: "Let's meet today."
      ja: "今日会いましょう。"
      zh: "我們今天見面吧。"

  - id: lunch
    word:
      en: Lunch
      ja: ランチ
      zh: 午餐
    reading: Ranchi
    phonetic: "/lʌntʃ/"
    description:
      en: "The meal eaten in the middle of the day."
      ja: "日中に食べる食事。"
      zh: "中午吃的飯。"
    sentence:
      en: "I eat lunch at noon."
      ja: "私は正午にランチを食べます。"
      zh: "我中午吃午餐。"

  - id: where
    word:
      en: Where
      ja: どこ
      zh: 哪裡
    reading: Doko
    phonetic: "/wɛər/"
    description:
      en: "Used to ask about a place."
      ja: "場所を尋ねるときに使います。"
      zh: "用於詢問地點。"
    sentence:
      en: "Where are you?"
      ja: "どこにいますか？"
      zh: "你在哪裡？"

  - id: station
    word:
      en: Station
      ja: 駅
      zh: 車站
    reading: Eki
    phonetic: "/ˈsteɪʃən/"
    description:
      en: "A place where trains stop."
      ja: "電車が止まる場所。"
      zh: "火車停靠的地方。"
    sentence:
      en: "The station is near."
      ja: "駅は近いです。"
      zh: "車站很近。"

  - id: busy
    word:
      en: Busy
      ja: 忙しい
      zh: 忙
    reading: Isogashii
    phonetic: "/ˈbɪzi/"
    description:
      en: "Having a lot to do."
      ja: "やることがたくさんあること。"
      zh: "有很多事情要做。"
    sentence:
      en: "I am very busy."
      ja: "私はとても忙しいです。"
      zh: "我很忙。"

chat:
  conversations:
    - id: scenario-1-making-plans
      title:
        en: "Making a Plan"
        ja: "予定を立てる"
        zh: "制定計畫"
      messages:
        - role: partner
          text:
            en: "Do you have time today?"
            ja: "今日、時間がありますか？"
            zh: "你今天有時間嗎？"
        - role: user
          text:
            en: "Yes, I am free."
            ja: "はい、暇です。"
            zh: "是的，我有空。"
        - role: partner
          text:
            en: "Let's meet for lunch."
            ja: "ランチに会いましょう。"
            zh: "我們見面吃午餐吧。"
        - role: user
          text:
            en: "That sounds good."
            ja: "それはいいですね。"
            zh: "聽起來不錯。"
        - role: partner
          text:
            en: "Where do you want to go?"
            ja: "どこに行きたいですか？"
            zh: "你想去哪裡？"
        - role: user
          text:
            en: "I like the burger shop."
            ja: "ハンバーガー屋が好きです。"
            zh: "我喜歡那家漢堡店。"
        - role: partner
          text:
            en: "Okay, let's go there."
            ja: "わかりました、そこに行きましょう。"
            zh: "好，我們去那裡。"
        - role: user
          text:
            en: "See you soon."
            ja: "またね。"
            zh: "待會見。"

    - id: scenario-2-setting-details
      title:
        en: "Setting Details"
        ja: "詳細を決める"
        zh: "決定細節"
      messages:
        - role: partner
          text:
            en: "Are you busy now?"
            ja: "今、忙しいですか？"
            zh: "你現在忙嗎？"
        - role: user
          text:
            en: "No, I am ready."
            ja: "いいえ、準備できました。"
            zh: "不，我準備好了。"
        - role: partner
          text:
            en: "Let's meet at the station."
            ja: "駅で会いましょう。"
            zh: "我們在車站見。"
        - role: user
          text:
            en: "Which station?"
            ja: "どの駅ですか？"
            zh: "哪個車站？"
        - role: partner
          text:
            en: "Tokyo Station, North Exit."
            ja: "東京駅の北口です。"
            zh: "東京車站北出口。"
        - role: user
          text:
            en: "Okay, what time?"
            ja: "わかりました、何時ですか？"
            zh: "好，幾點？"
        - role: partner
          text:
            en: "Is 12:00 okay?"
            ja: "12時は大丈夫ですか？"
            zh: "12點可以嗎？"
        - role: user
          text:
            en: "Yes, 12:00 is perfect."
            ja: "はい、12時で完璧です。"
            zh: "可以，12點很完美。"

quiz:
  questionsPerRound: 5
  xpReward: 20`,xo=`# Chapter: The Negative (Not X)
meta:
  id: negative-not-x
  title:
    en: "The Negative (Not X)"
    ja: "否定形（Xではありません）"
    zh: "否定句 (不是 X)"
  description:
    en: "Learn how to say what something is not."
    ja: "何かがそうではないと言う方法を学びましょう。"
    zh: "學習如何表達「不是...」。"
  icon: "🙅"
  order: 5
  level: beginner

words:
  - id: doctor
    word:
      en: Doctor
      ja: 医者
      zh: 醫生
    reading: Isha
    phonetic: "/ˈdɒktər/"
    description:
      en: "A person who helps sick people."
      ja: "病気の人を助ける人。"
      zh: "幫助病人的人。"
    sentence:
      en: "I am not a doctor."
      ja: "私は医者ではありません。"
      zh: "我不是醫生。"

  - id: teacher
    word:
      en: Teacher
      ja: 先生
      zh: 老師
    reading: Sensei
    phonetic: "/ˈtiːtʃər/"
    description:
      en: "A person who teaches students."
      ja: "学生に教える人。"
      zh: "教導學生的人。"
    sentence:
      en: "He is not a teacher."
      ja: "彼は先生ではありません。"
      zh: "他不是老師。"

  - id: cat
    word:
      en: Cat
      ja: 猫
      zh: 貓
    reading: Neko
    phonetic: "/kæt/"
    description:
      en: "A small animal that says meow."
      ja: "ニャーと鳴く小さな動物。"
      zh: "會喵喵叫的小動物。"
    sentence:
      en: "It is not a cat."
      ja: "それは猫ではありません。"
      zh: "那不是貓。"

  - id: dog
    word:
      en: Dog
      ja: 犬
      zh: 狗
    reading: Inu
    phonetic: "/dɔːg/"
    description:
      en: "An animal that barks."
      ja: "吠える動物。"
      zh: "會吠叫的動物。"
    sentence:
      en: "That is not a dog."
      ja: "あれは犬ではありません。"
      zh: "那不是狗。"

  - id: book
    word:
      en: Book
      ja: 本
      zh: 書
    reading: Hon
    phonetic: "/bʊk/"
    description:
      en: "Something you read."
      ja: "読むもの。"
      zh: "用來閱讀的東西。"
    sentence:
      en: "This is not a book."
      ja: "これは本ではありません。"
      zh: "這不是書。"

  - id: pen
    word:
      en: Pen
      ja: ペン
      zh: 筆
    reading: Pen
    phonetic: "/pɛn/"
    description:
      en: "Something used to write."
      ja: "書くために使うもの。"
      zh: "用來書寫的東西。"
    sentence:
      en: "It is not a pen."
      ja: "それはペンではありません。"
      zh: "那不是筆。"

chat:
  conversations:
    - id: scenario-1-guessing-profession
      title:
        en: "Guessing the Job"
        ja: "仕事を推測する"
        zh: "猜測職業"
      messages:
        - role: partner
          text:
            en: "Is he a doctor?"
            ja: "彼は医者ですか？"
            zh: "他是醫生嗎？"
        - role: user
          text:
            en: "No, he is not a doctor."
            ja: "いいえ、彼は医者ではありません。"
            zh: "不，他不是醫生。"
        - role: partner
          text:
            en: "Is he a teacher?"
            ja: "彼は先生ですか？"
            zh: "他是老師嗎？"
        - role: user
          text:
            en: "No, he is not a teacher."
            ja: "いいえ、彼は先生ではありません。"
            zh: "不，他不是老師。"
        - role: partner
          text:
            en: "Who is he?"
            ja: "彼は誰ですか？"
            zh: "他是誰？"
        - role: user
          text:
            en: "He is a student."
            ja: "彼は学生です。"
            zh: "他是學生。"
        - role: partner
          text:
            en: "Oh, I see."
            ja: "あ、そうですか。"
            zh: "喔，我了解了。"
        - role: user
          text:
            en: "He is my friend."
            ja: "彼は私の友達です。"
            zh: "他是我的朋友。"

    - id: scenario-2-identifying-objects
      title:
        en: "What is this?"
        ja: "これは何ですか？"
        zh: "這是什麼？"
      messages:
        - role: partner
          text:
            en: "Is this a cat?"
            ja: "これは猫ですか？"
            zh: "這是貓嗎？"
        - role: user
          text:
            en: "No, it is not a cat."
            ja: "いいえ、それは猫ではありません。"
            zh: "不，那不是貓。"
        - role: partner
          text:
            en: "Is it a dog?"
            ja: "それは犬ですか？"
            zh: "那是狗嗎？"
        - role: user
          text:
            en: "No, it is not a dog."
            ja: "いいえ、それは犬ではありません。"
            zh: "不，那不是狗。"
        - role: partner
          text:
            en: "What is it?"
            ja: "それは何ですか？"
            zh: "那是什麼？"
        - role: user
          text:
            en: "It is a fox."
            ja: "それはキツネです。"
            zh: "那是狐狸。"
        - role: partner
          text:
            en: "Is that a pen?"
            ja: "あれはペンですか？"
            zh: "那是筆嗎？"
        - role: user
          text:
            en: "No, that is not a pen."
            ja: "いいえ、あれはペンではありません。"
            zh: "不，那不是筆。"
        - role: partner
          text:
            en: "Is it a book?"
            ja: "それは本ですか？"
            zh: "那是書嗎？"
        - role: user
          text:
            en: "Yes, it is a book."
            ja: "はい、それは本です。"
            zh: "是的，那是書。"

quiz:
  questionsPerRound: 5
  xpReward: 20`,vo=`# Chapter: Shadowing (Speed & Rhythm)
# Focus: Repeat these rapidly without pausing.
meta:
  id: shadowing-speed-rhythm
  title:
    en: "Shadowing: Speed & Rhythm"
    ja: "シャドーイング：スピードとリズム"
    zh: "跟讀練習：速度與節奏"
  description:
    en: "Practice speaking quickly and smoothly."
    ja: "速く、スムーズに話す練習をしましょう。"
    zh: "練習快速且流暢地說話。"
  icon: "⚡"
  order: 7
  level: beginner

words:
  - id: hurry
    word:
      en: Hurry
      ja: 急ぐ
      zh: 快點
    reading: Isogu
    phonetic: "/ˈhʌri/"
    description:
      en: "To move or act quickly."
      ja: "速く動いたり行動したりすること。"
      zh: "迅速移動或行動。"
    sentence:
      en: "Please hurry up."
      ja: "急いでください。"
      zh: "請快一點。"

  - id: fast
    word:
      en: Fast
      ja: 速い
      zh: 快
    reading: Hayai
    phonetic: "/fæst/"
    description:
      en: "Moving with high speed."
      ja: "スピードが速いこと。"
      zh: "速度很快。"
    sentence:
      en: "He runs very fast."
      ja: "彼はとても速く走ります。"
      zh: "他跑得很快。"

  - id: late
    word:
      en: Late
      ja: 遅刻
      zh: 遲到
    reading: Chikoku
    phonetic: "/leɪt/"
    description:
      en: "Not on time."
      ja: "時間通りではないこと。"
      zh: "沒有準時。"
    sentence:
      en: "We are late for school."
      ja: "私たちは学校に遅刻です。"
      zh: "我們上學遲到了。"

  - id: ready
    word:
      en: Ready
      ja: 準備完了
      zh: 準備好
    reading: Junbi kanryou
    phonetic: "/ˈrɛdi/"
    description:
      en: "Prepared to do something."
      ja: "何かをする準備ができていること。"
      zh: "準備好做某事。"
    sentence:
      en: "Are you ready to go?"
      ja: "行く準備はできましたか？"
      zh: "你準備好要走了嗎？"

  - id: wait
    word:
      en: Wait
      ja: 待つ
      zh: 等
    reading: Matsu
    phonetic: "/weɪt/"
    description:
      en: "To stay in one place."
      ja: "一箇所に留まること。"
      zh: "留在一個地方。"
    sentence:
      en: "Wait for me here."
      ja: "ここで私を待ってください。"
      zh: "在這裡等我。"

  - id: go
    word:
      en: Go
      ja: 行く
      zh: 走
    reading: Iku
    phonetic: "/ɡoʊ/"
    description:
      en: "To move to another place."
      ja: "別の場所に移動すること。"
      zh: "移動到另一個地方。"
    sentence:
      en: "Let's go now."
      ja: "今行きましょう。"
      zh: "我們現在走吧。"

chat:
  conversations:
    - id: scenario-1-rushing
      title:
        en: "Rushing to the Bus"
        ja: "バスに急ぐ"
        zh: "趕公車"
      messages:
        - role: partner
          text:
            en: "Hurry up! We are late."
            ja: "急いで！遅刻しちゃうよ。"
            zh: "快一點！我們要遲到了。"
        - role: user
          text:
            en: "I am coming fast."
            ja: "急いで行きます。"
            zh: "我很快就來。"
        - role: partner
          text:
            en: "The bus leaves now."
            ja: "バスがもう出るよ。"
            zh: "公車現在要開了。"
        - role: user
          text:
            en: "Wait! Do not go."
            ja: "待って！行かないで。"
            zh: "等一下！別走。"
        - role: partner
          text:
            en: "Run fast! It is here."
            ja: "速く走って！ここだよ。"
            zh: "快跑！在這裡。"
        - role: user
          text:
            en: "I run very fast."
            ja: "私はとても速く走っています。"
            zh: "我跑得很快。"
        - role: partner
          text:
            en: "Good. Let's go in."
            ja: "よし。入ろう。"
            zh: "好，我們進去吧。"
        - role: user
          text:
            en: "Okay, I am safe."
            ja: "よし、セーフだ。"
            zh: "好了，我趕上了。"

    - id: scenario-2-getting-ready
      title:
        en: "Are You Ready?"
        ja: "準備はいい？"
        zh: "你準備好了嗎？"
      messages:
        - role: partner
          text:
            en: "Are you ready?"
            ja: "準備はいい？"
            zh: "你準備好了嗎？"
        - role: user
          text:
            en: "No, please wait."
            ja: "いいえ、待ってください。"
            zh: "還沒，請等一下。"
        - role: partner
          text:
            en: "Why? We are late."
            ja: "なんで？遅れちゃうよ。"
            zh: "為什麼？我們要遲到了。"
        - role: user
          text:
            en: "I cannot find my bag."
            ja: "鞄が見つかりません。"
            zh: "我找不到我的包包。"
        - role: partner
          text:
            en: "Hurry, please."
            ja: "急いで、お願い。"
            zh: "拜託快一點。"
        - role: user
          text:
            en: "Okay, I am ready now."
            ja: "よし、準備できました。"
            zh: "好了，我準備好了。"
        - role: partner
          text:
            en: "Let's go fast."
            ja: "速く行こう。"
            zh: "我們快走吧。"
        - role: user
          text:
            en: "Yes, let's go."
            ja: "はい、行きましょう。"
            zh: "好，走吧。"

quiz:
  questionsPerRound: 5
  xpReward: 20`,Io=`# Chapter: Stating Facts
meta:
  id: stating-facts
  title:
    en: "Stating Facts"
    ja: "事実を述べる"
    zh: "陳述事實"
  description:
    en: "Learn how to describe things and state simple facts."
    ja: "物事を説明し、簡単な事実を述べる方法を学びましょう。"
    zh: "學習如何描述事物並陳述簡單的事實。"
  icon: "☝️"
  order: 3
  level: beginner

words:
  - id: weather
    word:
      en: Weather
      ja: 天気
      zh: 天氣
    reading: Tenki
    phonetic: "/ˈwɛðər/"
    description:
      en: "The state of the atmosphere (sun, rain, wind)."
      ja: "大気の状態（晴れ、雨、風など）。"
      zh: "大氣的狀態（陽光、雨、風）。"
    sentence:
      en: "The weather is nice."
      ja: "天気が良いです。"
      zh: "天氣很好。"

  - id: cold
    word:
      en: Cold
      ja: 寒い
      zh: 冷
    reading: Samui
    phonetic: "/koʊld/"
    description:
      en: "Having a low temperature."
      ja: "気温が低いこと。"
      zh: "溫度很低。"
    sentence:
      en: "The water is cold."
      ja: "水が冷たいです。"
      zh: "水很冷。"

  - id: true
    word:
      en: True
      ja: 本当
      zh: 真的
    reading: Hontou
    phonetic: "/truː/"
    description:
      en: "Based on facts; not false."
      ja: "事実に基づいていること。嘘ではないこと。"
      zh: "基於事實；不是假的。"
    sentence:
      en: "That is not true."
      ja: "それは本当ではありません。"
      zh: "那不是真的。"

  - id: time
    word:
      en: Time
      ja: 時間
      zh: 時間
    reading: Jikan
    phonetic: "/taɪm/"
    description:
      en: "What is measured in minutes and hours."
      ja: "分や時間で測られるもの。"
      zh: "以分和小時計算的概念。"
    sentence:
      en: "Do you have time?"
      ja: "時間はありますか？"
      zh: "你有時間嗎？"

  - id: open
    word:
      en: Open
      ja: 開いている
      zh: 開著
    reading: Aiteiru
    phonetic: "/ˈoʊpən/"
    description:
      en: "Not closed; allowing entry."
      ja: "閉まっていないこと。入れる状態。"
      zh: "沒關；允許進入。"
    sentence:
      en: "The store is open."
      ja: "店は開いています。"
      zh: "商店開著。"

  - id: expensive
    word:
      en: Expensive
      ja: 高い
      zh: 貴
    reading: Takai
    phonetic: "/ɪkˈspɛnsɪv/"
    description:
      en: "Costing a lot of money."
      ja: "多くのお金がかかること。"
      zh: "花費很多錢。"
    sentence:
      en: "This car is expensive."
      ja: "この車は高いです。"
      zh: "這輛車很貴。"

chat:
  conversations:
    - id: scenario-1-outside
      title:
        en: "Outside Today"
        ja: "今日の外"
        zh: "今天的戶外"
      messages:
        - role: partner
          text:
            en: "Look at the weather."
            ja: "天気を見てください。"
            zh: "看看這個天氣。"
        - role: user
          text:
            en: "Yes, it is very cold."
            ja: "はい、とても寒いです。"
            zh: "對，非常冷。"
        - role: partner
          text:
            en: "What time is it now?"
            ja: "今、何時ですか？"
            zh: "現在幾點了？"
        - role: user
          text:
            en: "It is five o'clock."
            ja: "5時です。"
            zh: "現在五點。"
        - role: partner
          text:
            en: "It gets dark fast."
            ja: "暗くなるのが早いです。"
            zh: "天黑得很快。"
        - role: user
          text:
            en: "That is true."
            ja: "それは本当です。"
            zh: "那是真的。"
        - role: partner
          text:
            en: "Let's go inside."
            ja: "中に入りましょう。"
            zh: "我們進去吧。"
        - role: user
          text:
            en: "Good idea."
            ja: "いい考えです。"
            zh: "好主意。"

    - id: scenario-2-shopping
      title:
        en: "At the Shop"
        ja: "お店で"
        zh: "在商店"
      messages:
        - role: partner
          text:
            en: "Is the shop open?"
            ja: "店は開いていますか？"
            zh: "商店有開嗎？"
        - role: user
          text:
            en: "Yes, the door is open."
            ja: "はい、ドアが開いています。"
            zh: "有，門是開著的。"
        - role: partner
          text:
            en: "Look at this red bag."
            ja: "この赤い鞄を見てください。"
            zh: "看這個紅色的包包。"
        - role: user
          text:
            en: "It is very nice."
            ja: "とても素敵です。"
            zh: "非常漂亮。"
        - role: partner
          text:
            en: "But it is expensive."
            ja: "でも、高いです。"
            zh: "但是它很貴。"
        - role: user
          text:
            en: "How much is it?"
            ja: "いくらですか？"
            zh: "多少錢？"
        - role: partner
          text:
            en: "It costs 200 dollars."
            ja: "200ドルします。"
            zh: "它要兩百元。"
        - role: user
          text:
            en: "We cannot buy it."
            ja: "私たちは買えません。"
            zh: "我們買不起。"

quiz:
  questionsPerRound: 5
  xpReward: 20`,_o=`# Chapter: Yes / No Questions
# Focus: Notice the "ka" sound at the end makes it a question.
meta:
  id: yes-no-questions
  title:
    en: "Yes / No Questions"
    ja: "「はい」か「いいえ」の質問"
    zh: "是非問句"
  description:
    en: "Learn how to ask questions using 'ka'."
    ja: "「か」を使って質問する方法を学びましょう。"
    zh: "學習如何使用「ka」來提問。"
  icon: "❓"
  order: 4
  level: beginner

words:
  - id: yes
    word:
      en: Yes
      ja: はい
      zh: 是
    reading: Hai
    phonetic: "/haɪ/"
    description:
      en: "Used to agree or answer positively."
      ja: "同意したり、肯定的に答える時に使います。"
      zh: "用於同意或肯定回答。"
    sentence:
      en: "Yes, that is correct."
      ja: "はい、それは正しいです。"
      zh: "是的，那是對的。"

  - id: no
    word:
      en: No
      ja: いいえ
      zh: 不
    reading: Iie
    phonetic: "/iːe/"
    description:
      en: "Used to disagree or answer negatively."
      ja: "同意しない、または否定的に答える時に使います。"
      zh: "用於不同意或否定回答。"
    sentence:
      en: "No, I am not a student."
      ja: "いいえ、私は学生ではありません。"
      zh: "不，我不是學生。"

  - id: understand
    word:
      en: Understand
      ja: 分かります
      zh: 明白
    reading: Wakarimasu
    phonetic: "/wɑːkɑːriːmɑːsuː/"
    description:
      en: "To know the meaning of something."
      ja: "何かの意味を知ること。"
      zh: "知道某事的含义。"
    sentence:
      en: "Do you understand Japanese?"
      ja: "日本語が分かりますか？"
      zh: "你懂日語嗎？"

  - id: like
    word:
      en: Like
      ja: 好き
      zh: 喜歡
    reading: Suki
    phonetic: "/skiː/"
    description:
      en: "To find something agreeable or enjoyable."
      ja: "何かを好ましい、楽しいと感じること。"
      zh: "覺得某事物令人愉快或喜愛。"
    sentence:
      en: "I like sushi."
      ja: "私は寿司が好きです。"
      zh: "我喜歡壽司。"

  - id: eat
    word:
      en: Eat
      ja: 食べます
      zh: 吃
    reading: Tabemasu
    phonetic: "/tɑːbeɪmɑːsuː/"
    description:
      en: "To consume food."
      ja: "食べ物を摂取すること。"
      zh: "食用食物。"
    sentence:
      en: "I eat breakfast everyday."
      ja: "私は毎日朝食を食べます。"
      zh: "我每天吃早餐。"

  - id: book
    word:
      en: Book
      ja: 本
      zh: 書
    reading: Hon
    phonetic: "/hɒn/"
    description:
      en: "A set of pages with writing."
      ja: "文字が書かれたページの集まり。"
      zh: "有文字的頁面集合。"
    sentence:
      en: "Is this a book?"
      ja: "これは本ですか？"
      zh: "這是一本書嗎？"

chat:
  conversations:
    - id: scenario-1-asking-preferences
      title:
        en: "Asking Preferences"
        ja: "好みを尋ねる"
        zh: "詢問喜好"
      messages:
        - role: partner
          text:
            en: "Do you like sushi?"
            ja: "寿司が好きですか？"
            zh: "你喜歡壽司嗎？"
        - role: user
          text:
            en: "Yes, I like it."
            ja: "はい、好きです。"
            zh: "是的，我喜歡。"
        - role: partner
          text:
            en: "Do you eat fish?"
            ja: "魚を食べますか？"
            zh: "你吃魚嗎？"
        - role: user
          text:
            en: "No, I do not eat it."
            ja: "いいえ、食べません。"
            zh: "不，我不吃。"
        - role: partner
          text:
            en: "Do you eat meat?"
            ja: "肉を食べますか？"
            zh: "你吃肉嗎？"
        - role: user
          text:
            en: "Yes, I eat meat."
            ja: "はい、肉を食べます。"
            zh: "是的，我吃肉。"
        - role: partner
          text:
            en: "Is it delicious?"
            ja: "おいしいですか？"
            zh: "好吃嗎？"
        - role: user
          text:
            en: "Yes, it is delicious."
            ja: "はい、おいしいです。"
            zh: "是的，很好吃。"

    - id: scenario-2-understanding-objects
      title:
        en: "Checking Understanding"
        ja: "理解を確認する"
        zh: "確認理解"
      messages:
        - role: partner
          text:
            en: "Do you understand Japanese?"
            ja: "日本語が分かりますか？"
            zh: "你懂日語嗎？"
        - role: user
          text:
            en: "No, I do not understand."
            ja: "いいえ、分かりません。"
            zh: "不，我不懂。"
        - role: partner
          text:
            en: "Is this a book?"
            ja: "これは本ですか？"
            zh: "這是一本書嗎？"
        - role: user
          text:
            en: "Yes, that is a book."
            ja: "はい、それは本です。"
            zh: "是的，那是一本書。"
        - role: partner
          text:
            en: "Do you like books?"
            ja: "本が好きですか？"
            zh: "你喜歡書嗎？"
        - role: user
          text:
            en: "Yes, I like books."
            ja: "はい、本が好きです。"
            zh: "是的，我喜歡書。"
        - role: partner
          text:
            en: "Do you read everyday?"
            ja: "毎日読みますか？"
            zh: "你每天讀書嗎？"
        - role: user
          text:
            en: "No, not everyday."
            ja: "いいえ、毎日ではありません。"
            zh: "不，不是每天。"

quiz:
  questionsPerRound: 5
  xpReward: 20`,To=`# Pre-Lesson: Hiragana Vowels & K-row
meta:
  id: hiragana-01-vowels-k
  title:
    en: "Hiragana: Vowels & K-row"
    ja: "ひらがな：母音とか行"
    zh: "平假名：母音與ka行"
  description:
    en: "Learn the 5 vowels and the ka-row"
    ja: "5つの母音とか行を学びましょう"
    zh: "學習5個母音和ka行"
  icon: "あ"
  order: 0.1
  level: foundation
  type: pre-lesson
  group:
    en: "Hiragana"
    ja: "ひらがな"
    zh: "平假名"
  estimatedMinutes: 15
  prerequisite: null

characters:
  - id: a
    char: "あ"
    reading: "a"
    romaji: "a"
    audio_hint: "ah, as in 'father'"
    mnemonic:
      en: "A person crossing a street, saying 'Ahh!'"
      zh: "一個人過馬路，說「啊！」"
    stroke_count: 3
    row: "vowel"
    examples:
      - word: "あめ"
        reading: "ame"
        meaning: { en: "rain", zh: "雨" }
      - word: "あさ"
        reading: "asa"
        meaning: { en: "morning", zh: "早上" }

  - id: i
    char: "い"
    reading: "i"
    romaji: "i"
    audio_hint: "ee, as in 'eat'"
    mnemonic:
      en: "Two eels swimming side by side — 'eee!'"
      zh: "兩條鰻魚並排游——「咦！」"
    stroke_count: 2
    row: "vowel"
    examples:
      - word: "いぬ"
        reading: "inu"
        meaning: { en: "dog", zh: "狗" }
      - word: "いえ"
        reading: "ie"
        meaning: { en: "house", zh: "房子" }

  - id: u
    char: "う"
    reading: "u"
    romaji: "u"
    audio_hint: "oo, as in 'food'"
    mnemonic:
      en: "A wiggling worm poking up — 'ooo!'"
      zh: "一條蟲子冒出來——「嗚！」"
    stroke_count: 2
    row: "vowel"
    examples:
      - word: "うみ"
        reading: "umi"
        meaning: { en: "sea", zh: "海" }
      - word: "うえ"
        reading: "ue"
        meaning: { en: "above", zh: "上面" }

  - id: e
    char: "え"
    reading: "e"
    romaji: "e"
    audio_hint: "eh, as in 'pet'"
    mnemonic:
      en: "An energetic dancer with arms out — 'eh?'"
      zh: "一個精力充沛的舞者張開雙臂——「欸？」"
    stroke_count: 2
    row: "vowel"
    examples:
      - word: "えき"
        reading: "eki"
        meaning: { en: "station", zh: "車站" }
      - word: "えん"
        reading: "en"
        meaning: { en: "yen / circle", zh: "日圓／圓" }

  - id: o
    char: "お"
    reading: "o"
    romaji: "o"
    audio_hint: "oh, as in 'go'"
    mnemonic:
      en: "A golf ball on a tee — 'Oh, nice shot!'"
      zh: "高爾夫球在球座上——「噢，好球！」"
    stroke_count: 3
    row: "vowel"
    examples:
      - word: "おか"
        reading: "oka"
        meaning: { en: "hill", zh: "小山丘" }
      - word: "おと"
        reading: "oto"
        meaning: { en: "sound", zh: "聲音" }

  - id: ka
    char: "か"
    reading: "ka"
    romaji: "ka"
    audio_hint: "ka, as in 'car'"
    mnemonic:
      en: "A knife cutting — 'KA-chop!'"
      zh: "刀子切東西——「咔嚓！」"
    stroke_count: 3
    row: "k"
    examples:
      - word: "かさ"
        reading: "kasa"
        meaning: { en: "umbrella", zh: "傘" }
      - word: "かお"
        reading: "kao"
        meaning: { en: "face", zh: "臉" }

  - id: ki
    char: "き"
    reading: "ki"
    romaji: "ki"
    audio_hint: "kee, as in 'key'"
    mnemonic:
      en: "A key hanging on a hook — 'KEY!'"
      zh: "一把鑰匙掛在鉤子上——「KEY！」"
    stroke_count: 4
    row: "k"
    examples:
      - word: "きく"
        reading: "kiku"
        meaning: { en: "to listen", zh: "聽" }
      - word: "きた"
        reading: "kita"
        meaning: { en: "north", zh: "北" }

  - id: ku
    char: "く"
    reading: "ku"
    romaji: "ku"
    audio_hint: "koo, as in 'cool'"
    mnemonic:
      en: "A beak of a cuckoo bird — 'KOO-koo!'"
      zh: "布穀鳥的嘴——「咕咕！」"
    stroke_count: 1
    row: "k"
    examples:
      - word: "くち"
        reading: "kuchi"
        meaning: { en: "mouth", zh: "嘴巴" }
      - word: "くも"
        reading: "kumo"
        meaning: { en: "cloud / spider", zh: "雲／蜘蛛" }

  - id: ke
    char: "け"
    reading: "ke"
    romaji: "ke"
    audio_hint: "keh, as in 'kept'"
    mnemonic:
      en: "A gate swinging open — 'KE-reak!'"
      zh: "一扇門打開——「嘎！」"
    stroke_count: 3
    row: "k"
    examples:
      - word: "けす"
        reading: "kesu"
        meaning: { en: "to erase", zh: "擦掉" }
      - word: "けいたい"
        reading: "keitai"
        meaning: { en: "mobile phone", zh: "手機" }

  - id: ko
    char: "こ"
    reading: "ko"
    romaji: "ko"
    audio_hint: "koh, as in 'coat'"
    mnemonic:
      en: "Two worms on the ground — a KOuple of worms!"
      zh: "地上兩條蟲——一對蟲子！"
    stroke_count: 2
    row: "k"
    examples:
      - word: "こえ"
        reading: "koe"
        meaning: { en: "voice", zh: "聲音" }
      - word: "ここ"
        reading: "koko"
        meaning: { en: "here", zh: "這裡" }

words: []

grid:
  columns: 5
  groupBy: "row"

matching:
  pairs: 5
  modes:
    - "char_to_reading"
    - "audio_to_char"

quiz:
  questionsPerRound: 10
  xpReward: 15
  questionTypes:
    - "char_to_reading"
    - "reading_to_char"
    - "audio_to_char"
`,Ao=`# Pre-Lesson: Hiragana S-row & T-row
meta:
  id: hiragana-02-s-t
  title:
    en: "Hiragana: S-row & T-row"
    ja: "ひらがな：さ行とた行"
    zh: "平假名：sa行與ta行"
  description:
    en: "Learn the sa-row and ta-row characters"
    ja: "さ行とた行の文字を学びましょう"
    zh: "學習sa行和ta行的文字"
  icon: "さ"
  order: 0.2
  level: foundation
  type: pre-lesson
  group:
    en: "Hiragana"
    ja: "ひらがな"
    zh: "平假名"
  estimatedMinutes: 15
  prerequisite: hiragana-01-vowels-k

characters:
  - id: sa
    char: "さ"
    reading: "sa"
    romaji: "sa"
    audio_hint: "sa, as in 'saw'"
    mnemonic:
      en: "A person sitting on a SAd bench"
      zh: "一個人坐在憂傷的長椅上"
    stroke_count: 3
    row: "s"
    examples:
      - word: "さくら"
        reading: "sakura"
        meaning: { en: "cherry blossom", zh: "櫻花" }
      - word: "さかな"
        reading: "sakana"
        meaning: { en: "fish", zh: "魚" }

  - id: shi
    char: "し"
    reading: "shi"
    romaji: "shi"
    audio_hint: "shee, as in 'she'"
    mnemonic:
      en: "A fishing hook — 'SHE caught a fish!'"
      zh: "一個魚鉤——「她釣到魚了！」"
    stroke_count: 1
    row: "s"
    examples:
      - word: "しお"
        reading: "shio"
        meaning: { en: "salt", zh: "鹽" }
      - word: "しま"
        reading: "shima"
        meaning: { en: "island", zh: "島" }

  - id: su
    char: "す"
    reading: "su"
    romaji: "su"
    audio_hint: "soo, as in 'suit'"
    mnemonic:
      en: "A swirling noodle on a chopstick — slurp the SOOp!"
      zh: "筷子上轉圈的麵條——喝湯！"
    stroke_count: 2
    row: "s"
    examples:
      - word: "すし"
        reading: "sushi"
        meaning: { en: "sushi", zh: "壽司" }
      - word: "すき"
        reading: "suki"
        meaning: { en: "like / fond of", zh: "喜歡" }

  - id: se
    char: "せ"
    reading: "se"
    romaji: "se"
    audio_hint: "seh, as in 'set'"
    mnemonic:
      en: "A mouth open wide, ready to SAY something"
      zh: "嘴巴張大，準備「說」什麼"
    stroke_count: 3
    row: "s"
    examples:
      - word: "せかい"
        reading: "sekai"
        meaning: { en: "world", zh: "世界" }
      - word: "せんせい"
        reading: "sensei"
        meaning: { en: "teacher", zh: "老師" }

  - id: so
    char: "そ"
    reading: "so"
    romaji: "so"
    audio_hint: "soh, as in 'so'"
    mnemonic:
      en: "A zigzag lightning bolt — 'SO shocking!'"
      zh: "一道閃電——「好震驚！」"
    stroke_count: 1
    row: "s"
    examples:
      - word: "そと"
        reading: "soto"
        meaning: { en: "outside", zh: "外面" }
      - word: "そら"
        reading: "sora"
        meaning: { en: "sky", zh: "天空" }

  - id: ta
    char: "た"
    reading: "ta"
    romaji: "ta"
    audio_hint: "ta, as in 'taco'"
    mnemonic:
      en: "A person crossing their legs — 'TA-da!'"
      zh: "一個人翹著腳——「噠噠！」"
    stroke_count: 4
    row: "t"
    examples:
      - word: "たべる"
        reading: "taberu"
        meaning: { en: "to eat", zh: "吃" }
      - word: "たかい"
        reading: "takai"
        meaning: { en: "tall / expensive", zh: "高／貴" }

  - id: chi
    char: "ち"
    reading: "chi"
    romaji: "chi"
    audio_hint: "chee, as in 'cheese'"
    mnemonic:
      en: "A cheerleader kicking — 'CHEEr!'"
      zh: "啦啦隊員踢腿——「加油！」"
    stroke_count: 2
    row: "t"
    examples:
      - word: "ちかい"
        reading: "chikai"
        meaning: { en: "near / close", zh: "近" }
      - word: "ちず"
        reading: "chizu"
        meaning: { en: "map", zh: "地圖" }

  - id: tsu
    char: "つ"
    reading: "tsu"
    romaji: "tsu"
    audio_hint: "tsoo, as in 'tsunami'"
    mnemonic:
      en: "A TSUnami wave curling over!"
      zh: "一道海嘯捲起的浪！"
    stroke_count: 1
    row: "t"
    examples:
      - word: "つき"
        reading: "tsuki"
        meaning: { en: "moon", zh: "月亮" }
      - word: "つくえ"
        reading: "tsukue"
        meaning: { en: "desk", zh: "書桌" }

  - id: te
    char: "て"
    reading: "te"
    romaji: "te"
    audio_hint: "teh, as in 'ten'"
    mnemonic:
      en: "A hand reaching out — 'te' means hand!"
      zh: "一隻手伸出來——「te」就是手！"
    stroke_count: 1
    row: "t"
    examples:
      - word: "てがみ"
        reading: "tegami"
        meaning: { en: "letter", zh: "信" }
      - word: "てんき"
        reading: "tenki"
        meaning: { en: "weather", zh: "天氣" }

  - id: to
    char: "と"
    reading: "to"
    romaji: "to"
    audio_hint: "toh, as in 'toe'"
    mnemonic:
      en: "A TOEnail with a dot — ouch, stubbed my TOE!"
      zh: "一個腳趾甲加一點——啊，撞到腳趾了！"
    stroke_count: 2
    row: "t"
    examples:
      - word: "とり"
        reading: "tori"
        meaning: { en: "bird", zh: "鳥" }
      - word: "ともだち"
        reading: "tomodachi"
        meaning: { en: "friend", zh: "朋友" }

words: []

grid:
  columns: 5
  groupBy: "row"

matching:
  pairs: 5
  modes:
    - "char_to_reading"
    - "audio_to_char"

quiz:
  questionsPerRound: 10
  xpReward: 15
  questionTypes:
    - "char_to_reading"
    - "reading_to_char"
    - "audio_to_char"
`,So=`# Pre-Lesson: Hiragana N-row & H-row
meta:
  id: hiragana-03-n-h
  title:
    en: "Hiragana: N-row & H-row"
    ja: "ひらがな：な行とは行"
    zh: "平假名：na行與ha行"
  description:
    en: "Learn the na-row and ha-row characters"
    ja: "な行とは行の文字を学びましょう"
    zh: "學習na行和ha行的文字"
  icon: "な"
  order: 0.3
  level: foundation
  type: pre-lesson
  group:
    en: "Hiragana"
    ja: "ひらがな"
    zh: "平假名"
  estimatedMinutes: 15
  prerequisite: hiragana-02-s-t

characters:
  - id: na
    char: "な"
    reading: "na"
    romaji: "na"
    audio_hint: "na, as in 'nacho'"
    mnemonic:
      en: "A kNOT tied in a rope — 'NA-t!'"
      zh: "繩子打了個結——「哪！」"
    stroke_count: 4
    row: "n"
    examples:
      - word: "なつ"
        reading: "natsu"
        meaning: { en: "summer", zh: "夏天" }
      - word: "なまえ"
        reading: "namae"
        meaning: { en: "name", zh: "名字" }

  - id: ni
    char: "に"
    reading: "ni"
    romaji: "ni"
    audio_hint: "nee, as in 'knee'"
    mnemonic:
      en: "A pair of kNEEs side by side — 'NEE!'"
      zh: "兩個膝蓋並排——「尼！」"
    stroke_count: 3
    row: "n"
    examples:
      - word: "にく"
        reading: "niku"
        meaning: { en: "meat", zh: "肉" }
      - word: "にほん"
        reading: "nihon"
        meaning: { en: "Japan", zh: "日本" }

  - id: nu
    char: "ぬ"
    reading: "nu"
    romaji: "nu"
    audio_hint: "noo, as in 'noodle'"
    mnemonic:
      en: "NOOdles tangled together in a bowl"
      zh: "一碗纏在一起的麵條"
    stroke_count: 4
    row: "n"
    examples:
      - word: "ぬの"
        reading: "nuno"
        meaning: { en: "cloth", zh: "布" }
      - word: "いぬ"
        reading: "inu"
        meaning: { en: "dog", zh: "狗" }

  - id: ne
    char: "ね"
    reading: "ne"
    romaji: "ne"
    audio_hint: "neh, as in 'net'"
    mnemonic:
      en: "A cat curled up with its tail — 'NEko!'"
      zh: "貓咪蜷起尾巴——「猫！」"
    stroke_count: 4
    row: "n"
    examples:
      - word: "ねこ"
        reading: "neko"
        meaning: { en: "cat", zh: "貓" }
      - word: "ねる"
        reading: "neru"
        meaning: { en: "to sleep", zh: "睡覺" }

  - id: "no"
    char: "の"
    reading: "no"
    romaji: "no"
    audio_hint: "noh, as in 'no'"
    mnemonic:
      en: "A 'NO entry' sign — a circle with a line!"
      zh: "一個「禁止進入」的標誌——圈加一條線！"
    stroke_count: 1
    row: "n"
    examples:
      - word: "のむ"
        reading: "nomu"
        meaning: { en: "to drink", zh: "喝" }
      - word: "もの"
        reading: "mono"
        meaning: { en: "thing", zh: "東西" }

  - id: ha
    char: "は"
    reading: "ha"
    romaji: "ha"
    audio_hint: "ha, as in 'ha-ha'"
    mnemonic:
      en: "A person laughing — 'HA HA HA!'"
      zh: "一個人在大笑——「哈哈哈！」"
    stroke_count: 3
    row: "h"
    examples:
      - word: "はな"
        reading: "hana"
        meaning: { en: "flower / nose", zh: "花／鼻子" }
      - word: "はし"
        reading: "hashi"
        meaning: { en: "chopsticks / bridge", zh: "筷子／橋" }

  - id: hi
    char: "ひ"
    reading: "hi"
    romaji: "hi"
    audio_hint: "hee, as in 'he'"
    mnemonic:
      en: "A smiling mouth — 'HEE hee!'"
      zh: "一張微笑的嘴——「嘻嘻！」"
    stroke_count: 1
    row: "h"
    examples:
      - word: "ひと"
        reading: "hito"
        meaning: { en: "person", zh: "人" }
      - word: "ひかり"
        reading: "hikari"
        meaning: { en: "light", zh: "光" }

  - id: fu
    char: "ふ"
    reading: "fu"
    romaji: "fu"
    audio_hint: "foo, between 'foo' and 'hoo'"
    mnemonic:
      en: "Mount FUji with a cloud on top"
      zh: "富士山頂上有朵雲"
    stroke_count: 4
    row: "h"
    examples:
      - word: "ふね"
        reading: "fune"
        meaning: { en: "ship", zh: "船" }
      - word: "ふゆ"
        reading: "fuyu"
        meaning: { en: "winter", zh: "冬天" }

  - id: he
    char: "へ"
    reading: "he"
    romaji: "he"
    audio_hint: "heh, as in 'help'"
    mnemonic:
      en: "A mountain peak — let's HEad to the top!"
      zh: "一座山峰——往山頂走！"
    stroke_count: 1
    row: "h"
    examples:
      - word: "へや"
        reading: "heya"
        meaning: { en: "room", zh: "房間" }
      - word: "へた"
        reading: "heta"
        meaning: { en: "unskillful", zh: "不擅長" }

  - id: ho
    char: "ほ"
    reading: "ho"
    romaji: "ho"
    audio_hint: "hoh, as in 'hope'"
    mnemonic:
      en: "A flag on a pole — 'HO-ist the flag!'"
      zh: "旗桿上的旗——「升旗！」"
    stroke_count: 4
    row: "h"
    examples:
      - word: "ほし"
        reading: "hoshi"
        meaning: { en: "star", zh: "星星" }
      - word: "ほん"
        reading: "hon"
        meaning: { en: "book", zh: "書" }

words: []

grid:
  columns: 5
  groupBy: "row"

matching:
  pairs: 5
  modes:
    - "char_to_reading"
    - "audio_to_char"

quiz:
  questionsPerRound: 10
  xpReward: 15
  questionTypes:
    - "char_to_reading"
    - "reading_to_char"
    - "audio_to_char"
`,Co=`# Pre-Lesson: Hiragana M-row, Y-row, R-row, W-row & N
meta:
  id: hiragana-04-m-y-r-w
  title:
    en: "Hiragana: M, Y, R, W-rows & N"
    ja: "ひらがな：ま行・や行・ら行・わ行・ん"
    zh: "平假名：ma行・ya行・ra行・wa行・ん"
  description:
    en: "Learn the remaining basic hiragana characters"
    ja: "残りの基本ひらがなを学びましょう"
    zh: "學習剩餘的基本平假名"
  icon: "ま"
  order: 0.4
  level: foundation
  type: pre-lesson
  group:
    en: "Hiragana"
    ja: "ひらがな"
    zh: "平假名"
  estimatedMinutes: 15
  prerequisite: hiragana-03-n-h

characters:
  - id: ma
    char: "ま"
    reading: "ma"
    romaji: "ma"
    audio_hint: "ma, as in 'mama'"
    mnemonic:
      en: "A MAma with her arms open wide"
      zh: "媽媽張開雙臂——「媽！」"
    stroke_count: 3
    row: "m"
    examples:
      - word: "まち"
        reading: "machi"
        meaning: { en: "town", zh: "城鎮" }
      - word: "まど"
        reading: "mado"
        meaning: { en: "window", zh: "窗戶" }

  - id: mi
    char: "み"
    reading: "mi"
    romaji: "mi"
    audio_hint: "mee, as in 'me'"
    mnemonic:
      en: "Two streams MEeting together"
      zh: "兩條溪流匯合在一起"
    stroke_count: 2
    row: "m"
    examples:
      - word: "みず"
        reading: "mizu"
        meaning: { en: "water", zh: "水" }
      - word: "みみ"
        reading: "mimi"
        meaning: { en: "ear", zh: "耳朵" }

  - id: mu
    char: "む"
    reading: "mu"
    romaji: "mu"
    audio_hint: "moo, as in 'moo'"
    mnemonic:
      en: "A cow says 'MOO!' — see the horns?"
      zh: "牛叫「哞！」——看到牛角了嗎？"
    stroke_count: 3
    row: "m"
    examples:
      - word: "むし"
        reading: "mushi"
        meaning: { en: "insect", zh: "蟲子" }
      - word: "むら"
        reading: "mura"
        meaning: { en: "village", zh: "村莊" }

  - id: me
    char: "め"
    reading: "me"
    romaji: "me"
    audio_hint: "meh, as in 'met'"
    mnemonic:
      en: "An eye with eyelashes — 'me' means eye!"
      zh: "一隻帶睫毛的眼睛——「目」就是眼睛！"
    stroke_count: 2
    row: "m"
    examples:
      - word: "め"
        reading: "me"
        meaning: { en: "eye", zh: "眼睛" }
      - word: "あめ"
        reading: "ame"
        meaning: { en: "rain / candy", zh: "雨／糖果" }

  - id: mo
    char: "も"
    reading: "mo"
    romaji: "mo"
    audio_hint: "moh, as in 'more'"
    mnemonic:
      en: "A fishhook catching MORE fish!"
      zh: "魚鉤釣到更多的魚！"
    stroke_count: 3
    row: "m"
    examples:
      - word: "もの"
        reading: "mono"
        meaning: { en: "thing", zh: "東西" }
      - word: "もり"
        reading: "mori"
        meaning: { en: "forest", zh: "森林" }

  - id: ya
    char: "や"
    reading: "ya"
    romaji: "ya"
    audio_hint: "ya, as in 'yard'"
    mnemonic:
      en: "A YAk with big horns"
      zh: "一頭有大角的犛牛"
    stroke_count: 3
    row: "y"
    examples:
      - word: "やま"
        reading: "yama"
        meaning: { en: "mountain", zh: "山" }
      - word: "やすい"
        reading: "yasui"
        meaning: { en: "cheap", zh: "便宜" }

  - id: yu
    char: "ゆ"
    reading: "yu"
    romaji: "yu"
    audio_hint: "yoo, as in 'you'"
    mnemonic:
      en: "A fish swimming — 'YOUr fish is getting away!'"
      zh: "一條魚在游——「你的魚跑了！」"
    stroke_count: 2
    row: "y"
    examples:
      - word: "ゆき"
        reading: "yuki"
        meaning: { en: "snow", zh: "雪" }
      - word: "ゆめ"
        reading: "yume"
        meaning: { en: "dream", zh: "夢" }

  - id: yo
    char: "よ"
    reading: "yo"
    romaji: "yo"
    audio_hint: "yoh, as in 'yoga'"
    mnemonic:
      en: "A person doing YOga — standing on one leg"
      zh: "一個人在做瑜伽——單腳站立"
    stroke_count: 2
    row: "y"
    examples:
      - word: "よる"
        reading: "yoru"
        meaning: { en: "night", zh: "夜晚" }
      - word: "よむ"
        reading: "yomu"
        meaning: { en: "to read", zh: "閱讀" }

  - id: ra
    char: "ら"
    reading: "ra"
    romaji: "ra"
    audio_hint: "ra, between 'ra' and 'la'"
    mnemonic:
      en: "A RAmp going up — 'RA-ce up the ramp!'"
      zh: "一條斜坡往上——「跑上去！」"
    stroke_count: 2
    row: "r"
    examples:
      - word: "らいねん"
        reading: "rainen"
        meaning: { en: "next year", zh: "明年" }

  - id: ri
    char: "り"
    reading: "ri"
    romaji: "ri"
    audio_hint: "ree, between 'ree' and 'lee'"
    mnemonic:
      en: "Two REEds swaying in the wind"
      zh: "兩根蘆葦在風中搖擺"
    stroke_count: 2
    row: "r"
    examples:
      - word: "りんご"
        reading: "ringo"
        meaning: { en: "apple", zh: "蘋果" }

  - id: ru
    char: "る"
    reading: "ru"
    romaji: "ru"
    audio_hint: "roo, between 'roo' and 'loo'"
    mnemonic:
      en: "A ROOt growing into the ground with a loop"
      zh: "一條根長進地裡打了個圈"
    stroke_count: 1
    row: "r"
    examples:
      - word: "みる"
        reading: "miru"
        meaning: { en: "to see", zh: "看" }
      - word: "たべる"
        reading: "taberu"
        meaning: { en: "to eat", zh: "吃" }

  - id: re
    char: "れ"
    reading: "re"
    romaji: "re"
    audio_hint: "reh, between 'reh' and 'leh'"
    mnemonic:
      en: "A person REaching out to the side"
      zh: "一個人向旁邊伸手"
    stroke_count: 2
    row: "r"
    examples:
      - word: "れきし"
        reading: "rekishi"
        meaning: { en: "history", zh: "歷史" }

  - id: ro
    char: "ろ"
    reading: "ro"
    romaji: "ro"
    audio_hint: "roh, between 'roh' and 'loh'"
    mnemonic:
      en: "A ROad winding along — follow the road!"
      zh: "一條蜿蜒的路——沿著走！"
    stroke_count: 1
    row: "r"
    examples:
      - word: "ろく"
        reading: "roku"
        meaning: { en: "six", zh: "六" }

  - id: wa
    char: "わ"
    reading: "wa"
    romaji: "wa"
    audio_hint: "wa, as in 'wand'"
    mnemonic:
      en: "A person saying 'WA!' in surprise"
      zh: "一個人驚訝地說「哇！」"
    stroke_count: 2
    row: "w"
    examples:
      - word: "わたし"
        reading: "watashi"
        meaning: { en: "I / me", zh: "我" }

  - id: wo
    char: "を"
    reading: "wo"
    romaji: "wo"
    audio_hint: "oh (used as particle 'o')"
    mnemonic:
      en: "A WOrker balancing — this is the object marker particle!"
      zh: "一個工人在保持平衡——這是助詞！"
    stroke_count: 3
    row: "w"
    examples:
      - word: "みずをのむ"
        reading: "mizu wo nomu"
        meaning: { en: "to drink water", zh: "喝水" }

  - id: "n"
    char: "ん"
    reading: "n"
    romaji: "n"
    audio_hint: "n, a nasal sound like 'hmm'"
    mnemonic:
      en: "A person humming — 'Nn...' The only consonant without a vowel!"
      zh: "一個人在哼歌——「嗯……」唯一沒有母音的子音！"
    stroke_count: 1
    row: "special"
    examples:
      - word: "にほん"
        reading: "nihon"
        meaning: { en: "Japan", zh: "日本" }
      - word: "せんせい"
        reading: "sensei"
        meaning: { en: "teacher", zh: "老師" }

words: []

grid:
  columns: 5
  groupBy: "row"

matching:
  pairs: 5
  modes:
    - "char_to_reading"
    - "audio_to_char"

quiz:
  questionsPerRound: 10
  xpReward: 15
  questionTypes:
    - "char_to_reading"
    - "reading_to_char"
    - "audio_to_char"
`,Po=`# Pre-Lesson: Hiragana Dakuten & Handakuten
meta:
  id: hiragana-05-dakuten
  title:
    en: "Hiragana: Dakuten & Handakuten"
    ja: "ひらがな：濁音と半濁音"
    zh: "平假名：濁音與半濁音"
  description:
    en: "Learn voiced and semi-voiced hiragana characters"
    ja: "濁音と半濁音の文字を学びましょう"
    zh: "學習濁音和半濁音的文字"
  icon: "が"
  order: 0.5
  level: foundation
  type: pre-lesson
  group:
    en: "Hiragana"
    ja: "ひらがな"
    zh: "平假名"
  estimatedMinutes: 15
  prerequisite: hiragana-04-m-y-r-w

characters:
  # ga-row (か → が)
  - id: ga
    char: "が"
    reading: "ga"
    romaji: "ga"
    audio_hint: "ga, as in 'garden'"
    mnemonic:
      en: "が is か with dakuten marks — the voice becomes heavier, like GArdening in heavy boots"
      zh: "が是か加上濁點——聲音變重了，像穿重靴子在花園裡"
    stroke_count: 5
    row: "g"
    examples:
      - word: "がっこう"
        reading: "gakkou"
        meaning: { en: "school", zh: "學校" }
      - word: "がいこく"
        reading: "gaikoku"
        meaning: { en: "foreign country", zh: "外國" }

  - id: gi
    char: "ぎ"
    reading: "gi"
    romaji: "gi"
    audio_hint: "gee, as in 'geese'"
    mnemonic:
      en: "ぎ is き with dakuten — the key now buzzes with energy"
      zh: "ぎ是き加上濁點——鑰匙現在嗡嗡作響"
    stroke_count: 6
    row: "g"
    examples:
      - word: "ぎんこう"
        reading: "ginkou"
        meaning: { en: "bank", zh: "銀行" }

  - id: gu
    char: "ぐ"
    reading: "gu"
    romaji: "gu"
    audio_hint: "goo, as in 'goose'"
    mnemonic:
      en: "ぐ is く with dakuten — the beak now GOOs louder"
      zh: "ぐ是く加上濁點——鳥嘴叫得更大聲了"
    stroke_count: 3
    row: "g"
    examples:
      - word: "ぐうぜん"
        reading: "guuzen"
        meaning: { en: "by chance", zh: "偶然" }

  - id: ge
    char: "げ"
    reading: "ge"
    romaji: "ge"
    audio_hint: "geh, as in 'get'"
    mnemonic:
      en: "げ is け with dakuten — the gate now creaks with a heavy GET"
      zh: "げ是け加上濁點——門現在發出沉重的嘎吱聲"
    stroke_count: 5
    row: "g"
    examples:
      - word: "げんき"
        reading: "genki"
        meaning: { en: "healthy / energetic", zh: "精神好" }

  - id: go
    char: "ご"
    reading: "go"
    romaji: "go"
    audio_hint: "goh, as in 'go'"
    mnemonic:
      en: "ご is こ with dakuten — the worms are ready to GO"
      zh: "ご是こ加上濁點——蟲子準備出發了"
    stroke_count: 4
    row: "g"
    examples:
      - word: "ごご"
        reading: "gogo"
        meaning: { en: "afternoon", zh: "下午" }

  # za-row (さ → ざ)
  - id: za
    char: "ざ"
    reading: "za"
    romaji: "za"
    audio_hint: "za, as in 'pizza'"
    mnemonic:
      en: "ざ is さ with dakuten — the sad bench now buzZes"
      zh: "ざ是さ加上濁點——長椅現在嗡嗡響"
    stroke_count: 5
    row: "z"
    examples:
      - word: "ざっし"
        reading: "zasshi"
        meaning: { en: "magazine", zh: "雜誌" }

  - id: ji
    char: "じ"
    reading: "ji"
    romaji: "ji"
    audio_hint: "jee, as in 'jeep'"
    mnemonic:
      en: "じ is し with dakuten — the hook now JIngles"
      zh: "じ是し加上濁點——魚鉤現在叮噹響"
    stroke_count: 3
    row: "z"
    examples:
      - word: "じかん"
        reading: "jikan"
        meaning: { en: "time", zh: "時間" }
      - word: "じてんしゃ"
        reading: "jitensha"
        meaning: { en: "bicycle", zh: "自行車" }

  - id: zu
    char: "ず"
    reading: "zu"
    romaji: "zu"
    audio_hint: "zoo, as in 'zoo'"
    mnemonic:
      en: "ず is す with dakuten — the noodle swirls around the ZOO"
      zh: "ず是す加上濁點——麵條在動物園裡轉圈"
    stroke_count: 4
    row: "z"
    examples:
      - word: "みず"
        reading: "mizu"
        meaning: { en: "water", zh: "水" }

  - id: ze
    char: "ぜ"
    reading: "ze"
    romaji: "ze"
    audio_hint: "zeh, as in 'zest'"
    mnemonic:
      en: "ぜ is せ with dakuten — the mouth now speaks with ZEst"
      zh: "ぜ是せ加上濁點——嘴巴現在充滿熱情地說話"
    stroke_count: 5
    row: "z"
    examples:
      - word: "ぜんぶ"
        reading: "zenbu"
        meaning: { en: "all / everything", zh: "全部" }

  - id: zo
    char: "ぞ"
    reading: "zo"
    romaji: "zo"
    audio_hint: "zoh, as in 'zone'"
    mnemonic:
      en: "ぞ is そ with dakuten — the lightning enters the ZOne"
      zh: "ぞ是そ加上濁點——閃電進入了區域"
    stroke_count: 3
    row: "z"
    examples:
      - word: "ぞう"
        reading: "zou"
        meaning: { en: "elephant", zh: "大象" }

  # da-row (た → だ)
  - id: da
    char: "だ"
    reading: "da"
    romaji: "da"
    audio_hint: "da, as in 'dad'"
    mnemonic:
      en: "だ is た with dakuten — 'TA-da!' becomes 'DA-da!'"
      zh: "だ是た加上濁點——「噠噠」變成「大大」"
    stroke_count: 6
    row: "d"
    examples:
      - word: "だれ"
        reading: "dare"
        meaning: { en: "who", zh: "誰" }
      - word: "だいがく"
        reading: "daigaku"
        meaning: { en: "university", zh: "大學" }

  - id: di
    char: "ぢ"
    reading: "ji"
    romaji: "ji"
    audio_hint: "jee (same sound as じ)"
    mnemonic:
      en: "ぢ is ち with dakuten — rarely used, sounds like じ"
      zh: "ぢ是ち加上濁點——很少使用，發音同じ"
    stroke_count: 4
    row: "d"
    examples:
      - word: "はなぢ"
        reading: "hanaji"
        meaning: { en: "nosebleed", zh: "流鼻血" }

  - id: du
    char: "づ"
    reading: "zu"
    romaji: "zu"
    audio_hint: "zoo (same sound as ず)"
    mnemonic:
      en: "づ is つ with dakuten — rarely used, sounds like ず"
      zh: "づ是つ加上濁點——很少使用，發音同ず"
    stroke_count: 3
    row: "d"
    examples:
      - word: "つづく"
        reading: "tsuzuku"
        meaning: { en: "to continue", zh: "繼續" }

  - id: de
    char: "で"
    reading: "de"
    romaji: "de"
    audio_hint: "deh, as in 'desk'"
    mnemonic:
      en: "で is て with dakuten — the hand now pounds the DEsk"
      zh: "で是て加上濁點——手現在拍打桌子"
    stroke_count: 3
    row: "d"
    examples:
      - word: "でんわ"
        reading: "denwa"
        meaning: { en: "telephone", zh: "電話" }
      - word: "でる"
        reading: "deru"
        meaning: { en: "to go out", zh: "出去" }

  - id: do
    char: "ど"
    reading: "do"
    romaji: "do"
    audio_hint: "doh, as in 'door'"
    mnemonic:
      en: "ど is と with dakuten — the toe now kicks the DOor"
      zh: "ど是と加上濁點——腳趾現在踢門了"
    stroke_count: 4
    row: "d"
    examples:
      - word: "どこ"
        reading: "doko"
        meaning: { en: "where", zh: "哪裡" }
      - word: "どうぶつ"
        reading: "doubutsu"
        meaning: { en: "animal", zh: "動物" }

  # ba-row (は → ば)
  - id: ba
    char: "ば"
    reading: "ba"
    romaji: "ba"
    audio_hint: "ba, as in 'bar'"
    mnemonic:
      en: "ば is は with dakuten — the laughter turns into BAA like a sheep"
      zh: "ば是は加上濁點——笑聲變成了綿羊的「咩」"
    stroke_count: 5
    row: "b"
    examples:
      - word: "ばしょ"
        reading: "basho"
        meaning: { en: "place", zh: "地方" }

  - id: bi
    char: "び"
    reading: "bi"
    romaji: "bi"
    audio_hint: "bee, as in 'bee'"
    mnemonic:
      en: "び is ひ with dakuten — the smile now BEEs with energy"
      zh: "び是ひ加上濁點——微笑現在充滿活力"
    stroke_count: 3
    row: "b"
    examples:
      - word: "びじゅつ"
        reading: "bijutsu"
        meaning: { en: "art", zh: "美術" }

  - id: bu
    char: "ぶ"
    reading: "bu"
    romaji: "bu"
    audio_hint: "boo, as in 'boot'"
    mnemonic:
      en: "ぶ is ふ with dakuten — Mount Fuji goes BOOm"
      zh: "ぶ是ふ加上濁點——富士山轟隆作響"
    stroke_count: 6
    row: "b"
    examples:
      - word: "ぶたにく"
        reading: "butaniku"
        meaning: { en: "pork", zh: "豬肉" }

  - id: be
    char: "べ"
    reading: "be"
    romaji: "be"
    audio_hint: "beh, as in 'bed'"
    mnemonic:
      en: "べ is へ with dakuten — the mountain peak is now a BEd"
      zh: "べ是へ加上濁點——山峰現在變成了床"
    stroke_count: 3
    row: "b"
    examples:
      - word: "べんきょう"
        reading: "benkyou"
        meaning: { en: "study", zh: "學習" }

  - id: bo
    char: "ぼ"
    reading: "bo"
    romaji: "bo"
    audio_hint: "boh, as in 'boat'"
    mnemonic:
      en: "ぼ is ほ with dakuten — the flag is on a BOat"
      zh: "ぼ是ほ加上濁點——旗子在船上"
    stroke_count: 6
    row: "b"
    examples:
      - word: "ぼうし"
        reading: "boushi"
        meaning: { en: "hat", zh: "帽子" }

  # pa-row (は → ぱ) handakuten
  - id: pa
    char: "ぱ"
    reading: "pa"
    romaji: "pa"
    audio_hint: "pa, as in 'papa'"
    mnemonic:
      en: "ぱ is は with a handakuten circle — a POP sound, like PAPA clapping"
      zh: "ぱ是は加上半濁點圓圈——啪的一聲，像爸爸拍手"
    stroke_count: 4
    row: "p"
    examples:
      - word: "ぱん"
        reading: "pan"
        meaning: { en: "bread", zh: "麵包" }

  - id: pi
    char: "ぴ"
    reading: "pi"
    romaji: "pi"
    audio_hint: "pee, as in 'peace'"
    mnemonic:
      en: "ぴ is ひ with a handakuten circle — a PIng sound"
      zh: "ぴ是ひ加上半濁點——叮的一聲"
    stroke_count: 2
    row: "p"
    examples:
      - word: "ぴかぴか"
        reading: "pikapika"
        meaning: { en: "sparkling", zh: "閃亮亮" }

  - id: pu
    char: "ぷ"
    reading: "pu"
    romaji: "pu"
    audio_hint: "poo, as in 'pool'"
    mnemonic:
      en: "ぷ is ふ with a handakuten circle — a PUff of air"
      zh: "ぷ是ふ加上半濁點——噗的一口氣"
    stroke_count: 5
    row: "p"
    examples:
      - word: "てんぷら"
        reading: "tenpura"
        meaning: { en: "tempura", zh: "天婦羅" }

  - id: pe
    char: "ぺ"
    reading: "pe"
    romaji: "pe"
    audio_hint: "peh, as in 'pen'"
    mnemonic:
      en: "ぺ is へ with a handakuten circle — flat like a PEbble"
      zh: "ぺ是へ加上半濁點——扁扁的像鵝卵石"
    stroke_count: 2
    row: "p"
    examples:
      - word: "ぺん"
        reading: "pen"
        meaning: { en: "pen", zh: "筆" }

  - id: po
    char: "ぽ"
    reading: "po"
    romaji: "po"
    audio_hint: "poh, as in 'post'"
    mnemonic:
      en: "ぽ is ほ with a handakuten circle — POP goes the flag!"
      zh: "ぽ是ほ加上半濁點——旗子啪地彈開！"
    stroke_count: 5
    row: "p"
    examples:
      - word: "たんぽぽ"
        reading: "tanpopo"
        meaning: { en: "dandelion", zh: "蒲公英" }

words: []

grid:
  columns: 5
  groupBy: "row"

matching:
  pairs: 5
  modes:
    - "char_to_reading"
    - "audio_to_char"

quiz:
  questionsPerRound: 10
  xpReward: 15
  questionTypes:
    - "char_to_reading"
    - "reading_to_char"
    - "audio_to_char"
`,Wo=`# Chapter: Discussing Movies

meta:
  id: discussing-movies
  title:
    en: "Discussing Movies"
    ja: "映画について語る"
  description:
    en: "Share your opinions on films, acting, and storylines."
    ja: "映画、演技、ストーリーについての意見を共有しましょう。"
  icon: "🎬"
  order: 3
  level: intermediate

words:
  - id: plot
    word:
      en: Plot
      ja: あらすじ
    reading: Arasuji
    phonetic: "/plɒt/"
    description:
      en: "The main events of a play, novel, or movie."
      ja: "劇、小説、または映画の主な出来事や筋書き。"
    sentence:
      en: "The plot was complex, but I understood the main idea."
      ja: "あらすじは複雑でしたが、要点は理解できました。"

  - id: performance
    word:
      en: Performance
      ja: 演技
    reading: Engi
    phonetic: "/pəˈfɔːməns/"
    description:
      en: "How well an actor plays their role in the film."
      ja: "俳優が映画の中でどれだけうまく役を演じているか。"
    sentence:
      en: "I thought the main actor's performance was incredibly moving."
      ja: "主演俳優の演技は信じられないほど感動的だと思いました。"

  - id: soundtrack
    word:
      en: Soundtrack
      ja: サウンドトラック
    reading: Saundotorakku
    phonetic: "/ˈsaʊndtræk/"
    description:
      en: "The music that is recorded for a movie."
      ja: "映画のために録音された音楽。"
    sentence:
      en: "This movie features a soundtrack that was composed by a famous artist."
      ja: "この映画は、有名なアーティストが作曲したサウンドトラックを特徴としています。"

  - id: genre
    word:
      en: Genre
      ja: ジャンル
    reading: Janru
    phonetic: "/ˈʒɒnrə/"
    description:
      en: "A category of artistic composition, like comedy or horror."
      ja: "コメディやホラーのような芸術作品のカテゴリー。"
    sentence:
      en: "I usually prefer action, but this romance genre is interesting."
      ja: "私は普段アクションを好みますが、この恋愛ジャンルは面白いです。"

  - id: recommend
    word:
      en: Recommend
      ja: 勧める
    reading: Susumeru
    phonetic: "/ˌrɛkəˈmɛnd/"
    description:
      en: "To suggest that something is good or suitable."
      ja: "何かが良い、または適していると提案すること。"
    sentence:
      en: "I have recommended this film to everyone who likes history."
      ja: "私は歴史が好きな人全員にこの映画を勧めました。"

  - id: disappointing
    word:
      en: Disappointing
      ja: 残念な
    reading: Zannen na
    phonetic: "/ˌdɪsəˈpɔɪntɪŋ/"
    description:
      en: "Failing to fulfill someone's hopes or expectations."
      ja: "誰かの希望や期待を満たせなかったこと。"
    sentence:
      en: "The ending was a bit disappointing because it felt unresolved."
      ja: "結末は未解決な感じがして、少し残念でした。"

chat:
  conversations:
    - id: scenario-1-post-movie-thoughts
      title:
        en: "Post-Movie Thoughts"
        ja: "映画を見終わった後の感想"
      messages:
        - role: partner
          text:
            en: "Have you ever seen a movie with such an intense ending before?"
            ja: "これほど強烈な結末の映画を、今までに見たことがありますか？"
        - role: user
          text:
            en: "No, I haven't. The plot twists really surprised me until the very end."
            ja: "いいえ、ありません。あらすじの展開には最後まで本当に驚かされました。"
        - role: partner
          text:
            en: "I agree, although I felt the lead actor's performance was slightly exaggerated."
            ja: "同感ですが、主演俳優の演技は少し大げさだと感じました。"
        - role: user
          text:
            en: "Really? I actually thought his emotional acting was the best part."
            ja: "そうですか？私はむしろ、彼の感情的な演技が一番良かったと思いました。"
        - role: partner
          text:
            en: "Well, at least the soundtrack that played during the final scene was beautiful."
            ja: "まあ、少なくとも最後のシーンで流れたサウンドトラックは美しかったです。"
        - role: user
          text:
            en: "Yes, the music perfectly matched the mysterious mood of the scene."
            ja: "はい、音楽はそのシーンの神秘的な雰囲気に完璧に合っていました。"
        - role: partner
          text:
            en: "I am glad we decided to watch this drama genre today."
            ja: "今日はこのドラマジャンルを見ることに決めてよかったです。"
        - role: user
          text:
            en: "Me too. It has been a long time since I enjoyed a film this much."
            ja: "私もです。これほど映画を楽しめたのは久しぶりです。"

    - id: scenario-2-sharing-recommendations
      title:
        en: "Sharing Recommendations"
        ja: "おすすめを共有する"
      messages:
        - role: partner
          text:
            en: "Since you liked that movie, would you recommend it to my brother?"
            ja: "あの映画が気に入ったのなら、私の兄にも勧めますか？"
        - role: user
          text:
            en: "Yes, I have already sent him a message telling him to watch it."
            ja: "はい、もう彼に「見るように」とメッセージを送りました。"
        - role: partner
          text:
            en: "He often finds slow movies disappointing, so I was worried he might get bored."
            ja: "彼はよく遅い展開の映画を残念に思うので、退屈しないか心配でした。"
        - role: user
          text:
            en: "Even if it is slow, the story is compelling enough to keep his attention."
            ja: "たとえ展開が遅くても、物語は彼の注意を引くのに十分魅力的です。"
        - role: partner
          text:
            en: "That is good to know. By the way, have you heard about the sequel?"
            ja: "それは良かったです。ところで、続編について聞いたことはありますか？"
        - role: user
          text:
            en: "I have heard rumors, but I don't know if they have started filming yet."
            ja: "噂は聞いていますが、まだ撮影が始まったかどうかは知りません。"
        - role: partner
          text:
            en: "If the original cast returns, I will definitely buy tickets immediately."
            ja: "もしオリジナルのキャストが戻ってくるなら、私は間違いなくすぐにチケットを買います。"
        - role: user
          text:
            en: "Let's hope the sequel lives up to the high standards of the first one."
            ja: "続編が１作目の高い基準に応えてくれることを期待しましょう。"

quiz:
  questionsPerRound: 5
  xpReward: 20
`,Eo=`# Chapter: Taiwan Mandarin Beginner 1 - Introducing Yourself
# Name, country, where you live, what you do, how long you've been in Taiwan.
# Pinyin uses Taiwan readings; 一 and 不 are written with the tone you say.
meta:
  id: zh-self-introduction
  title:
    en: "Introducing Yourself"
    ja: "自己紹介"
    zh: "自我介紹"
  description:
    en: "Say your name, where you're from, what you do and how long you've been in Taiwan."
    ja: "名前、出身、仕事、台湾に来てどのくらいかを話します。"
    zh: "說出名字、從哪裡來、做什麼工作、來台灣多久。"
  icon: "badge"
  order: 1
  level: beginner

words:
  - id: ni-hao
    word:
      en: "hello"
      zh: "你好"
    pinyin: "nǐ hǎo"
    description:
      en: "The everyday greeting, any time of day. To a customer or someone much older, 您好 (nín hǎo) is more polite."
      zh: "打招呼最常用的話，什麼時候都可以說。"
    sentence:
      en: "Hi, I'm the new coworker."
      zh: "你好，我是新來的同事。"
    sentencePinyin: "nǐ hǎo, wǒ shì xīn lái de tóng shì."

  - id: wo-jiao
    word:
      en: "my name is"
      zh: "我叫"
    pinyin: "wǒ jiào"
    description:
      en: "Put your name right after it. ✗ 我的名字叫是大衛 → ✓ 我叫大衛."
      zh: "後面直接加上自己的名字。"
    sentence:
      en: "My name is David. I'm American."
      zh: "我叫大衛，我是美國人。"
    sentencePinyin: "wǒ jiào Dà wèi, wǒ shì Měi guó rén."

  - id: ni-jiao-shenme-mingzi
    word:
      en: "what's your name"
      zh: "你叫什麼名字"
    pinyin: "nǐ jiào shén me míng zì"
    description:
      en: "Question words stay where the answer goes, so 什麼 comes after the verb. ✗ 什麼你的名字 → ✓ 你叫什麼名字."
      zh: "問別人的名字。"
    sentence:
      en: "Excuse me, what's your name?"
      zh: "不好意思，你叫什麼名字？"
    sentencePinyin: "bù hǎo yì si, nǐ jiào shén me míng zì?"

  - id: nice-to-meet-you
    word:
      en: "nice to meet you"
      zh: "很高興認識你"
    pinyin: "hěn gāo xìng rèn shì nǐ"
    description:
      en: "Say it after you exchange names. The other person often answers 我也是 (me too)."
      zh: "第一次見面時說的客氣話。"
    sentence:
      en: "I'm Meiling. Nice to meet you!"
      zh: "我是美玲，很高興認識你！"
    sentencePinyin: "wǒ shì Měi líng, hěn gāo xìng rèn shì nǐ!"

  - id: wo-laizi
    word:
      en: "I come from"
      zh: "我來自"
    pinyin: "wǒ lái zì"
    description:
      en: "Add a country or city. In casual talk 我是 + country + 人 (我是美國人) is just as common."
      zh: "說自己從哪個國家或城市來。"
    sentence:
      en: "I'm from Canada, and I've lived in Taipei for two years."
      zh: "我來自加拿大，在台北住了兩年。"
    sentencePinyin: "wǒ lái zì Jiā ná dà, zài Tái běi zhù le liǎng nián."

  - id: shi-na-guo-ren
    word:
      en: "where are you from"
      zh: "你是哪國人"
    pinyin: "nǐ shì nǎ guó rén"
    description:
      en: "Literally 'you are which-country person?'. Answer with 我是 + country + 人: 我是英國人."
      zh: "問別人是哪一個國家的人。"
    sentence:
      en: "Where are you from? I'm British."
      zh: "你是哪國人？我是英國人。"
    sentencePinyin: "nǐ shì nǎ guó rén? wǒ shì Yīng guó rén."

  - id: wo-zhu-zai
    word:
      en: "I live in"
      zh: "我住在"
    pinyin: "wǒ zhù zài"
    description:
      en: "The place comes right after 住在. ✗ 我住台北在 → ✓ 我住在台北."
      zh: "說自己住在什麼地方。"
    sentence:
      en: "I live in Taipei, close to my office."
      zh: "我住在台北，離公司很近。"
    sentencePinyin: "wǒ zhù zài Tái běi, lí gōng sī hěn jìn."

  - id: zuo-shenme-gongzuo
    word:
      en: "what do you do"
      zh: "你做什麼工作"
    pinyin: "nǐ zuò shén me gōng zuò"
    description:
      en: "Asks about someone's job. Answer with 我是 + job (我是老師) or 我在 + place + 上班."
      zh: "問別人的工作。"
    sentence:
      en: "What do you do? I'm an English teacher."
      zh: "你做什麼工作？我是英文老師。"
    sentencePinyin: "nǐ zuò shén me gōng zuò? wǒ shì Yīng wén lǎo shī."

  - id: shangban
    word:
      en: "to work (at a job)"
      zh: "上班"
    pinyin: "shàng bān"
    description:
      en: "Go to work / be at work; 下班 is getting off work. The place goes before it: 我在銀行上班."
      zh: "去公司工作。下班是工作結束。"
    sentence:
      en: "I work at a tech company."
      zh: "我在一家科技公司上班。"
    sentencePinyin: "wǒ zài yì jiā kē jì gōng sī shàng bān."

  - id: hui-shuo-yidian-zhongwen
    word:
      en: "I speak a little Chinese"
      zh: "我會說一點中文"
    pinyin: "wǒ huì shuō yì diǎn zhōng wén"
    description:
      en: "A modest answer people love to hear. 一點 goes before the noun. ✗ 我會說中文一點 → ✓ 我會說一點中文."
      zh: "客氣地說自己的中文還不太好。"
    sentence:
      en: "I speak a little Chinese, but I speak slowly."
      zh: "我會說一點中文，可是說得很慢。"
    sentencePinyin: "wǒ huì shuō yì diǎn zhōng wén, kě shì shuō de hěn màn."

  - id: xue-zhongwen
    word:
      en: "to study Chinese"
      zh: "學中文"
    pinyin: "xué zhōng wén"
    description:
      en: "In Taiwan people say 中文 or 華語 for Mandarin. 學 is 'to study / to learn'."
      zh: "學習中文。"
    sentence:
      en: "I came to Taiwan to study Chinese. It's been half a year."
      zh: "我來台灣學中文，已經半年了。"
    sentencePinyin: "wǒ lái Tái wān xué zhōng wén, yǐ jīng bàn nián le."

  - id: lai-taiwan-duojiu
    word:
      en: "how long have you been in Taiwan"
      zh: "你來台灣多久了"
    pinyin: "nǐ lái Tái wān duō jiǔ le"
    description:
      en: "The 了 at the end means 'up to now'. Answer the same way: 我來台灣三個月了."
      zh: "問別人到台灣多長的時間了。"
    sentence:
      en: "How long have you been in Taiwan? Almost a year."
      zh: "你來台灣多久了？快一年了。"
    sentencePinyin: "nǐ lái Tái wān duō jiǔ le? kuài yì nián le."

  - id: xingqu-shi
    word:
      en: "my hobby is"
      zh: "我的興趣是"
    pinyin: "wǒ de xìng qù shì"
    description:
      en: "Follow it with activities. Join two with 跟: 爬山跟煮菜. Taiwanese often ask 你的興趣是什麼？"
      zh: "說自己喜歡做的事。"
    sentence:
      en: "My hobbies are hiking and cooking."
      zh: "我的興趣是爬山跟煮菜。"
    sentencePinyin: "wǒ de xìng qù shì pá shān gēn zhǔ cài."

  - id: qing-duo-zhijiao
    word:
      en: "I look forward to working with you"
      zh: "請多指教"
    pinyin: "qǐng duō zhǐ jiào"
    description:
      en: "A polite set phrase to close an introduction, especially at work or in class. No real English match."
      zh: "自我介紹最後常說的客氣話。"
    sentence:
      en: "I'm David, the new one here. I look forward to working with you."
      zh: "我是新來的大衛，請多指教。"
    sentencePinyin: "wǒ shì xīn lái de Dà wèi, qǐng duō zhǐ jiào."

  - id: ni-ne
    word:
      en: "and you?"
      zh: "你呢"
    pinyin: "nǐ ne"
    description:
      en: "Bounces the same question back, so you don't have to repeat it."
      zh: "把同一個問題問回去。"
    sentence:
      en: "I like coffee. How about you?"
      zh: "我喜歡喝咖啡，你呢？"
    sentencePinyin: "wǒ xǐ huān hē kā fēi, nǐ ne?"

chat:
  conversations:
    - id: intro-1-new-coworker
      title:
        en: "New Coworker"
        zh: "新同事"
      messages:
        - role: partner
          text:
            en: "Hi, I'm Yijun. Are you new here?"
            zh: "你好，我是怡君。你是新來的嗎？"
          pinyin: "nǐ hǎo, wǒ shì Yí jūn. nǐ shì xīn lái de ma?"
        - role: user
          text:
            en: "Yes, my name is David. Nice to meet you."
            zh: "對，我叫大衛。很高興認識你。"
          pinyin: "duì, wǒ jiào Dà wèi. hěn gāo xìng rèn shì nǐ."
        - role: partner
          text:
            en: "Nice to meet you too. Where are you from?"
            zh: "我也很高興認識你。你是哪國人？"
          pinyin: "wǒ yě hěn gāo xìng rèn shì nǐ. nǐ shì nǎ guó rén?"
        - role: user
          text:
            en: "I'm from the US. I live in Taipei now."
            zh: "我來自美國，現在住在台北。"
          pinyin: "wǒ lái zì Měi guó, xiàn zài zhù zài Tái běi."
        - role: partner
          text:
            en: "Your Chinese is really good!"
            zh: "你的中文很好耶！"
          pinyin: "nǐ de zhōng wén hěn hǎo ye!"
        - role: user
          text:
            en: "Not really. I speak a little Chinese, that's all."
            zh: "沒有啦，我會說一點中文而已。"
          pinyin: "méi yǒu la, wǒ huì shuō yì diǎn zhōng wén ér yǐ."
        - role: partner
          text:
            en: "Not at all. If you have questions, just ask me."
            zh: "不會啦，有問題可以問我。"
          pinyin: "bú huì la, yǒu wèn tí kě yǐ wèn wǒ."
        - role: user
          text:
            en: "Thank you! I look forward to working with you."
            zh: "謝謝你！請多指教。"
          pinyin: "xiè xie nǐ! qǐng duō zhǐ jiào."

    - id: intro-2-language-exchange
      title:
        en: "Language Exchange"
        zh: "語言交換"
      messages:
        - role: partner
          text:
            en: "Hi, are you here for the language exchange?"
            zh: "嗨，你是來語言交換的嗎？"
          pinyin: "hāi, nǐ shì lái yǔ yán jiāo huàn de ma?"
        - role: user
          text:
            en: "Yes! Hi, my name is Sarah. What's your name?"
            zh: "對！你好，我叫莎拉。你叫什麼名字？"
          pinyin: "duì! nǐ hǎo, wǒ jiào Shā lā. nǐ jiào shén me míng zì?"
        - role: partner
          text:
            en: "I'm Zhiming. How long have you been in Taiwan?"
            zh: "我叫志明。你來台灣多久了？"
          pinyin: "wǒ jiào Zhì míng. nǐ lái Tái wān duō jiǔ le?"
        - role: user
          text:
            en: "Three months. I came to Taiwan to study Chinese."
            zh: "三個月了。我來台灣學中文。"
          pinyin: "sān ge yuè le. wǒ lái Tái wān xué zhōng wén."
        - role: partner
          text:
            en: "Impressive! What do you like to do in your free time?"
            zh: "好厲害！你平常喜歡做什麼？"
          pinyin: "hǎo lì hài! nǐ píng cháng xǐ huān zuò shén me?"
        - role: user
          text:
            en: "My hobbies are taking photos and hiking. And you?"
            zh: "我的興趣是拍照跟爬山。你呢？"
          pinyin: "wǒ de xìng qù shì pāi zhào gēn pá shān. nǐ ne?"
        - role: partner
          text:
            en: "I like hiking too! Let's go together next time."
            zh: "我也喜歡爬山！下次一起去吧。"
          pinyin: "wǒ yě xǐ huān pá shān! xià cì yì qǐ qù ba."
        - role: user
          text:
            en: "Sure! Nice to meet you!"
            zh: "好啊，很高興認識你！"
          pinyin: "hǎo a, hěn gāo xìng rèn shì nǐ!"

    - id: intro-3-taxi-chat
      title:
        en: "Chatting in a Taxi"
        zh: "計程車上"
      messages:
        - role: partner
          text:
            en: "Your Chinese is pretty good! Where are you from?"
            zh: "你的中文說得不錯喔！你是哪國人？"
          pinyin: "nǐ de zhōng wén shuō de bú cuò o! nǐ shì nǎ guó rén?"
        - role: user
          text:
            en: "Thanks! I'm British."
            zh: "謝謝！我是英國人。"
          pinyin: "xiè xie! wǒ shì Yīng guó rén."
        - role: partner
          text:
            en: "What do you do here in Taiwan?"
            zh: "你在台灣做什麼工作？"
          pinyin: "nǐ zài Tái wān zuò shén me gōng zuò?"
        - role: user
          text:
            en: "I'm an engineer. I work at a tech company."
            zh: "我是工程師，在一家科技公司上班。"
          pinyin: "wǒ shì gōng chéng shī, zài yì jiā kē jì gōng sī shàng bān."
        - role: partner
          text:
            en: "So where do you live?"
            zh: "那你住在哪裡？"
          pinyin: "nà nǐ zhù zài nǎ lǐ?"
        - role: user
          text:
            en: "I live in Da'an District, close to my office."
            zh: "我住在大安區，離公司很近。"
          pinyin: "wǒ zhù zài Dà ān qū, lí gōng sī hěn jìn."
        - role: partner
          text:
            en: "Nice! Welcome to Taiwan."
            zh: "不錯耶！歡迎你來台灣。"
          pinyin: "bú cuò ye! huān yíng nǐ lái Tái wān."
        - role: user
          text:
            en: "Thanks, I really like Taiwan!"
            zh: "謝謝，我很喜歡台灣！"
          pinyin: "xiè xie, wǒ hěn xǐ huān Tái wān!"

quiz:
  questionsPerRound: 5
  xpReward: 20
  # Fill-in-the-blank questions. Each answer must equal a word.zh above.
  cloze:
    - sentence: "你好，___大衛，是新來的同事。"
      options: ["我叫", "我住在", "我來自", "你呢"]
      answer: "我叫"
      explain:
        en: "Introduce your name with 我叫 + name."
    - sentence: "A：你是哪國人？ B：___美國，現在住在台中。"
      options: ["我來自", "我叫", "上班", "你呢"]
      answer: "我來自"
      explain:
        en: "The question asks where you're from, so answer with 我來自 + country."
    - sentence: "___台北的大安區，走路十分鐘就到公司。"
      options: ["我住在", "我叫", "你呢", "請多指教"]
      answer: "我住在"
      explain:
        en: "Where you live: 我住在 + place."
    - sentence: "我是新來的同事，___！"
      options: ["請多指教", "你呢", "我叫", "學中文"]
      answer: "請多指教"
      explain:
        en: "請多指教 is the polite phrase that ends an introduction."
    - sentence: "我喜歡看電影，___？"
      options: ["你呢", "你好", "我叫", "請多指教"]
      answer: "你呢"
      explain:
        en: "你呢 turns the same question back to the other person: 'and you?'"
    - sentence: "我在一家銀行___，每天九點到公司。"
      options: ["上班", "學中文", "我叫", "你呢"]
      answer: "上班"
      explain:
        en: "在 + place + 上班 = work at a place."
    - sentence: "A：你會說中文嗎？ B：___，可是說得很慢。"
      options: ["我會說一點中文", "你來台灣多久了", "你叫什麼名字", "很高興認識你"]
      answer: "我會說一點中文"
      explain:
        en: "A modest yes: 我會說一點中文 (I speak a little Chinese)."
    - sentence: "A：___？ B：快兩年了。"
      options: ["你來台灣多久了", "你是哪國人", "你做什麼工作", "你叫什麼名字"]
      answer: "你來台灣多久了"
      explain:
        en: "The answer is a length of time, so the question is 你來台灣多久了."
`,Ro=`# Chapter: Taiwan Mandarin Beginner 2 - Ordering Food and Drinks
# Ordering at a drink stand (sweetness and ice levels) and a noodle shop,
# for here or to go, and paying the bill.
meta:
  id: zh-ordering-food-and-drinks
  title:
    en: "Ordering Food and Drinks"
    ja: "注文する（食事と飲み物）"
    zh: "點餐與點飲料"
  description:
    en: "Order bubble tea with your sweetness and ice level, order at a noodle shop, and pay the bill."
    ja: "甘さと氷の量を指定してタピオカミルクティーを注文し、麺の店で注文して会計します。"
    zh: "點珍奶、選甜度冰塊，在麵店點餐，最後結帳。"
  icon: "local_cafe"
  order: 2
  level: beginner

words:
  - id: wo-yao
    word:
      en: "I'll have"
      zh: "我要"
    pinyin: "wǒ yào"
    description:
      en: "The simplest way to order: 我要 + item. 我想要 sounds a little softer. Both are normal in Taiwan."
      zh: "點東西時說自己要什麼。"
    sentence:
      en: "I'll have a bowl of beef noodles, thanks."
      zh: "我要一碗牛肉麵，謝謝。"
    sentencePinyin: "wǒ yào yì wǎn niú ròu miàn, xiè xie."

  - id: yi-bei
    word:
      en: "a cup of"
      zh: "一杯"
    pinyin: "yì bēi"
    description:
      en: "Chinese needs a measure word between a number and a noun; drinks use 杯. ✗ 一珍奶 → ✓ 一杯珍奶. 一 is said yì here."
      zh: "數飲料用「杯」。"
    sentence:
      en: "I'd like a hot latte."
      zh: "我想要一杯熱拿鐵。"
    sentencePinyin: "wǒ xiǎng yào yì bēi rè ná tiě."

  - id: zhenzhu-naicha
    word:
      en: "bubble tea"
      zh: "珍珠奶茶"
    pinyin: "zhēn zhū nǎi chá"
    description:
      en: "Milk tea with tapioca pearls. Everyone shortens it to 珍奶 (zhēn nǎi)."
      zh: "加了珍珠的奶茶，大家常說「珍奶」。"
    sentence:
      en: "This shop's bubble tea is famous."
      zh: "這家的珍珠奶茶很有名。"
    sentencePinyin: "zhè jiā de zhēn zhū nǎi chá hěn yǒu míng."

  - id: ban-tang
    word:
      en: "half sugar"
      zh: "半糖"
    pinyin: "bàn táng"
    description:
      en: "Sweetness levels: 全糖 (full), 少糖 (less), 半糖 (half), 微糖 (wéi táng, a little), 無糖 (none)."
      zh: "甜度一半。"
    sentence:
      en: "Half sugar for my green tea."
      zh: "我的綠茶要半糖。"
    sentencePinyin: "wǒ de lǜ chá yào bàn táng."

  - id: shao-bing
    word:
      en: "less ice"
      zh: "少冰"
    pinyin: "shǎo bīng"
    description:
      en: "Ice levels: 正常冰 (regular), 少冰 (less), 微冰 (a little), 去冰 (no ice). Say sweetness first, then ice: 半糖少冰."
      zh: "冰塊少一點。"
    sentence:
      en: "A black tea, less ice, thanks."
      zh: "一杯紅茶，少冰，謝謝。"
    sentencePinyin: "yì bēi hóng chá, shǎo bīng, xiè xie."

  - id: qu-bing
    word:
      en: "no ice"
      zh: "去冰"
    pinyin: "qù bīng"
    description:
      en: "No ice cubes, but the drink is still cold. If you want it hot, ask for 熱的."
      zh: "不要冰塊。"
    sentence:
      en: "It's so cold today. No ice in my milk tea."
      zh: "天氣好冷，我的奶茶要去冰。"
    sentencePinyin: "tiān qì hǎo lěng, wǒ de nǎi chá yào qù bīng."

  - id: wu-tang
    word:
      en: "no sugar"
      zh: "無糖"
    pinyin: "wú táng"
    description:
      en: "No sugar at all. Very common with tea: 無糖綠茶."
      zh: "完全不加糖。"
    sentence:
      en: "These days I only drink unsweetened tea."
      zh: "我最近都喝無糖的茶。"
    sentencePinyin: "wǒ zuì jìn dōu hē wú táng de chá."

  - id: da-bei
    word:
      en: "large (size)"
      zh: "大杯"
    pinyin: "dà bēi"
    description:
      en: "Large cup; medium is 中杯. The clerk may ask 大杯還是中杯？ and you can just answer 大杯."
      zh: "大的杯子。中的叫中杯。"
    sentence:
      en: "I'll have a large winter melon tea."
      zh: "我要大杯的冬瓜茶。"
    sentencePinyin: "wǒ yào dà bēi de dōng guā chá."

  - id: nei-yong
    word:
      en: "for here"
      zh: "內用"
    pinyin: "nèi yòng"
    description:
      en: "To eat or drink in the shop. You will hear 內用還是外帶？ (For here or to go?) at almost every counter."
      zh: "在店裡吃。"
    sentence:
      en: "For here, two people."
      zh: "內用，兩個人。"
    sentencePinyin: "nèi yòng, liǎng ge rén."

  - id: wai-dai
    word:
      en: "to go"
      zh: "外帶"
    pinyin: "wài dài"
    description:
      en: "Takeaway. Plastic bags cost extra in Taiwan, so the clerk may ask if you need one."
      zh: "帶走，不在店裡吃。"
    sentence:
      en: "To go, please. Could you put it in a bag?"
      zh: "我要外帶，可以幫我裝袋嗎？"
    sentencePinyin: "wǒ yào wài dài, kě yǐ bāng wǒ zhuāng dài ma?"

  - id: you-shenme-tuijian
    word:
      en: "what do you recommend"
      zh: "有什麼推薦"
    pinyin: "yǒu shén me tuī jiàn"
    description:
      en: "Ask the staff for a suggestion. Start with 請問 to be polite: 請問有什麼推薦？"
      zh: "請店員介紹好吃的東西。"
    sentence:
      en: "Excuse me, what do you recommend?"
      zh: "請問你們有什麼推薦？"
    sentencePinyin: "qǐng wèn nǐ men yǒu shén me tuī jiàn?"

  - id: bu-yao-jia
    word:
      en: "don't add"
      zh: "不要加"
    pinyin: "bú yào jiā"
    description:
      en: "Leave something out. Handy for 香菜 (coriander), 蔥 (scallions) or 辣 (chili). 不 becomes bú before a fourth tone."
      zh: "請店家不要放某樣東西。"
    sentence:
      en: "No coriander, please."
      zh: "不要加香菜，謝謝。"
    sentencePinyin: "bú yào jiā xiāng cài, xiè xie."

  - id: hao-chi
    word:
      en: "tasty"
      zh: "好吃"
    pinyin: "hǎo chī"
    description:
      en: "Delicious, for food. For drinks say 好喝 (hǎo hē). 好好吃 means 'so tasty'."
      zh: "食物的味道很好。"
    sentence:
      en: "The braised pork rice here is so good!"
      zh: "這家的滷肉飯好好吃！"
    sentencePinyin: "zhè jiā de lǔ ròu fàn hǎo hǎo chī!"

  - id: jiezhang
    word:
      en: "to pay the bill"
      zh: "結帳"
    pinyin: "jié zhàng"
    description:
      en: "At small shops you pay when you order. At sit-down restaurants, catch the staff's eye and say 我要結帳."
      zh: "吃完付錢。"
    sentence:
      en: "Excuse me, we'd like to pay."
      zh: "不好意思，我們要結帳。"
    sentencePinyin: "bù hǎo yì si, wǒ men yào jié zhàng."

  - id: yigong-duoshao-qian
    word:
      en: "how much altogether"
      zh: "一共多少錢"
    pinyin: "yí gòng duō shǎo qián"
    description:
      en: "Asks for the total. Prices are usually said with 塊 (kuài): 六十五塊."
      zh: "問全部要付多少錢。"
    sentence:
      en: "Two bubble teas. How much altogether?"
      zh: "兩杯珍奶，一共多少錢？"
    sentencePinyin: "liǎng bēi zhēn nǎi, yí gòng duō shǎo qián?"

chat:
  conversations:
    - id: order-1-bubble-tea
      title:
        en: "At a Tea Shop"
        zh: "手搖飲店"
      messages:
        - role: partner
          text:
            en: "Hi, what would you like to drink?"
            zh: "你好，請問要喝什麼？"
          pinyin: "nǐ hǎo, qǐng wèn yào hē shén me?"
        - role: user
          text:
            en: "I'll have a bubble tea."
            zh: "我要一杯珍珠奶茶。"
          pinyin: "wǒ yào yì bēi zhēn zhū nǎi chá."
        - role: partner
          text:
            en: "Sweetness and ice?"
            zh: "甜度冰塊呢？"
          pinyin: "tián dù bīng kuài ne?"
        - role: user
          text:
            en: "Half sugar, less ice, thanks."
            zh: "半糖少冰，謝謝。"
          pinyin: "bàn táng shǎo bīng, xiè xie."
        - role: partner
          text:
            en: "Large or medium?"
            zh: "大杯還是中杯？"
          pinyin: "dà bēi hái shì zhōng bēi?"
        - role: user
          text:
            en: "Large. Could you put it in a bag?"
            zh: "大杯。可以幫我裝袋嗎？"
          pinyin: "dà bēi. kě yǐ bāng wǒ zhuāng dài ma?"
        - role: partner
          text:
            en: "Sure. That's 65 dollars altogether."
            zh: "好的，一共六十五塊。"
          pinyin: "hǎo de, yí gòng liù shí wǔ kuài."
        - role: user
          text:
            en: "OK, here you go."
            zh: "好，給你。"
          pinyin: "hǎo, gěi nǐ."

    - id: order-2-noodle-shop
      title:
        en: "Noodle Shop"
        zh: "麵店"
      messages:
        - role: partner
          text:
            en: "Welcome! For here or to go?"
            zh: "歡迎光臨！內用還是外帶？"
          pinyin: "huān yíng guāng lín! nèi yòng hái shì wài dài?"
        - role: user
          text:
            en: "For here. What do you recommend?"
            zh: "內用。請問有什麼推薦？"
          pinyin: "nèi yòng. qǐng wèn yǒu shén me tuī jiàn?"
        - role: partner
          text:
            en: "Our beef noodles are really good, and the side dishes are nice too."
            zh: "我們的牛肉麵很好吃，小菜也不錯。"
          pinyin: "wǒ men de niú ròu miàn hěn hǎo chī, xiǎo cài yě bú cuò."
        - role: user
          text:
            en: "Then I'll have a bowl of beef noodles, no coriander."
            zh: "那我要一碗牛肉麵，不要加香菜。"
          pinyin: "nà wǒ yào yì wǎn niú ròu miàn, bú yào jiā xiāng cài."
        - role: partner
          text:
            en: "OK. Do you want it spicy?"
            zh: "好，要辣嗎？"
          pinyin: "hǎo, yào là ma?"
        - role: user
          text:
            en: "Just a little."
            zh: "一點點就好。"
          pinyin: "yì diǎn diǎn jiù hǎo."
        - role: partner
          text:
            en: "Sure. Please have a seat for a moment."
            zh: "好的，請先坐一下。"
          pinyin: "hǎo de, qǐng xiān zuò yí xià."
        - role: user
          text:
            en: "Thanks!"
            zh: "謝謝！"
          pinyin: "xiè xie!"

    - id: order-3-paying
      title:
        en: "Paying the Bill"
        zh: "結帳"
      messages:
        - role: partner
          text:
            en: "How was everything?"
            zh: "吃得還好嗎？"
          pinyin: "chī de hái hǎo ma?"
        - role: user
          text:
            en: "Delicious! Excuse me, we'd like to pay."
            zh: "很好吃！不好意思，我們要結帳。"
          pinyin: "hěn hǎo chī! bù hǎo yì si, wǒ men yào jié zhàng."
        - role: partner
          text:
            en: "Sure. Two bowls of beef noodles and a plate of greens."
            zh: "好的，兩碗牛肉麵跟一盤燙青菜。"
          pinyin: "hǎo de, liǎng wǎn niú ròu miàn gēn yì pán tàng qīng cài."
        - role: user
          text:
            en: "How much altogether?"
            zh: "一共多少錢？"
          pinyin: "yí gòng duō shǎo qián?"
        - role: partner
          text:
            en: "420 dollars altogether."
            zh: "一共四百二十塊。"
          pinyin: "yí gòng sì bǎi èr shí kuài."
        - role: user
          text:
            en: "Can I pay by card?"
            zh: "可以刷卡嗎？"
          pinyin: "kě yǐ shuā kǎ ma?"
        - role: partner
          text:
            en: "Sorry, we only take cash."
            zh: "不好意思，我們只收現金。"
          pinyin: "bù hǎo yì si, wǒ men zhǐ shōu xiàn jīn."
        - role: user
          text:
            en: "No problem. Here's 500."
            zh: "沒問題，給你五百。"
          pinyin: "méi wèn tí, gěi nǐ wǔ bǎi."
        - role: partner
          text:
            en: "Here's 80 back. Thanks for coming!"
            zh: "找你八十塊，謝謝光臨！"
          pinyin: "zhǎo nǐ bā shí kuài, xiè xie guāng lín!"

quiz:
  questionsPerRound: 5
  xpReward: 20
  # Fill-in-the-blank questions. Each answer must equal a word.zh above.
  cloze:
    - sentence: "老闆，我要___紅茶。"
      options: ["一杯", "去冰", "外帶", "好吃"]
      answer: "一杯"
      explain:
        en: "Drinks are counted with 杯, so 'one black tea' is 一杯紅茶."
    - sentence: "我在減肥，綠茶要___。"
      options: ["無糖", "少冰", "大杯", "內用"]
      answer: "無糖"
      explain:
        en: "On a diet means no sugar: 無糖."
    - sentence: "我不喜歡太冰，紅茶___就好。"
      options: ["少冰", "半糖", "外帶", "結帳"]
      answer: "少冰"
      explain:
        en: "太冰 is 'too icy', so ask for less ice: 少冰."
    - sentence: "A：內用還是外帶？ B：___，我要帶回公司。"
      options: ["外帶", "內用", "結帳", "大杯"]
      answer: "外帶"
      explain:
        en: "Taking it back to the office means to go: 外帶."
    - sentence: "我第一次來，請問你們___？"
      options: ["有什麼推薦", "一共多少錢", "不要加", "結帳"]
      answer: "有什麼推薦"
      explain:
        en: "First visit, so ask for a suggestion: 有什麼推薦."
    - sentence: "我不吃香菜，麵裡___香菜。"
      options: ["不要加", "有什麼推薦", "去冰", "好吃"]
      answer: "不要加"
      explain:
        en: "To leave something out, say 不要加 + the ingredient."
    - sentence: "不好意思，我們吃飽了，要___。"
      options: ["結帳", "內用", "半糖", "我要"]
      answer: "結帳"
      explain:
        en: "You've finished eating and want to pay: 結帳."
    - sentence: "這家的牛肉麵真的很___！"
      options: ["好吃", "大杯", "少冰", "外帶"]
      answer: "好吃"
      explain:
        en: "Praising food: 好吃 (tasty)."
`,Ho=`# Chapter: Taiwan Mandarin Beginner 3 - MRT and Bus
# EasyCard top-ups, changing MRT lines, directions on the platform,
# asking which bus to take and how long the ride is.
meta:
  id: zh-mrt-and-bus
  title:
    en: "Taking the MRT and Bus"
    ja: "MRTとバスに乗る"
    zh: "搭捷運、坐公車"
  description:
    en: "Top up your EasyCard, change MRT lines, ask which bus to take and how long the ride is."
    ja: "悠遊カードのチャージ、MRTの乗り換え、何番のバスか、どのくらいかかるかを聞きます。"
    zh: "悠遊卡加值、捷運換線、問要坐幾號公車、坐多久。"
  icon: "directions_subway"
  order: 3
  level: beginner

words:
  - id: jieyun
    word:
      en: "MRT (metro)"
      zh: "捷運"
    pinyin: "jié yùn"
    description:
      en: "The metro in Taipei and Kaohsiung. 'Take the MRT' is 搭捷運 or 坐捷運."
      zh: "城市裡的地下鐵。"
    sentence:
      en: "I take the MRT to work every day."
      zh: "我每天搭捷運上班。"
    sentencePinyin: "wǒ měi tiān dā jié yùn shàng bān."

  - id: jieyun-zhan
    word:
      en: "MRT station"
      zh: "捷運站"
    pinyin: "jié yùn zhàn"
    description:
      en: "站 means station or stop. Use it after a name too: 中山站 (Zhongshan Station)."
      zh: "搭捷運的地方。"
    sentence:
      en: "Where's the nearest MRT station?"
      zh: "最近的捷運站在哪裡？"
    sentencePinyin: "zuì jìn de jié yùn zhàn zài nǎ lǐ?"

  - id: youyouka
    word:
      en: "EasyCard"
      zh: "悠遊卡"
    pinyin: "yōu yóu kǎ"
    description:
      en: "The tap card for the MRT and buses. You can also pay with it at convenience stores."
      zh: "搭捷運、公車用的卡。"
    sentence:
      en: "My EasyCard is almost out of money."
      zh: "我的悠遊卡快沒錢了。"
    sentencePinyin: "wǒ de yōu yóu kǎ kuài méi qián le."

  - id: jiazhi
    word:
      en: "to top up"
      zh: "加值"
    pinyin: "jiā zhí"
    description:
      en: "Add money to a card, at a station machine or a convenience store counter. The amount goes after it: 加值五百."
      zh: "把錢加到卡裡。"
    sentence:
      en: "I'd like to top up 500 dollars."
      zh: "我要加值五百塊。"
    sentencePinyin: "wǒ yào jiā zhí wǔ bǎi kuài."

  - id: shuaka
    word:
      en: "to tap a card"
      zh: "刷卡"
    pinyin: "shuā kǎ"
    description:
      en: "Tap your card at the gate or on the bus. In shops the same word means 'pay by card'."
      zh: "把卡放在機器上感應。"
    sentence:
      en: "Remember to tap your card when you get on the bus."
      zh: "上公車的時候要記得刷卡。"
    sentencePinyin: "shàng gōng chē de shí hòu yào jì de shuā kǎ."

  - id: zuo-dao
    word:
      en: "to ride to"
      zh: "坐到"
    pinyin: "zuò dào"
    description:
      en: "坐到 + stop = ride as far as that stop. 坐 (sit) is the everyday verb for taking transport."
      zh: "搭車到某一站。"
    sentence:
      en: "It's twenty minutes from here to Taipei Main Station."
      zh: "從這裡坐到台北車站要二十分鐘。"
    sentencePinyin: "cóng zhè lǐ zuò dào Tái běi chē zhàn yào èr shí fēn zhōng."

  - id: huan-xian
    word:
      en: "to change lines"
      zh: "換線"
    pinyin: "huàn xiàn"
    description:
      en: "Switch to another MRT line. Lines are usually called by color: 紅線 (red), 藍線 (blue)."
      zh: "換搭另一條捷運線。"
    sentence:
      en: "Change lines at Taipei Main Station and take the blue line to City Hall."
      zh: "在台北車站換線，坐藍線到市政府。"
    sentencePinyin: "zài Tái běi chē zhàn huàn xiàn, zuò lán xiàn dào Shì zhèng fǔ."

  - id: wang
    word:
      en: "toward"
      zh: "往"
    pinyin: "wǎng"
    description:
      en: "Shows direction. Platforms and buses are labeled by the last stop: 往淡水 = toward Tamsui."
      zh: "表示方向。"
    sentence:
      en: "The train toward Tamsui is on platform 2."
      zh: "往淡水的捷運在二號月台。"
    sentencePinyin: "wǎng Dàn shuǐ de jié yùn zài èr hào yuè tái."

  - id: xia-yi-zhan
    word:
      en: "next stop"
      zh: "下一站"
    pinyin: "xià yí zhàn"
    description:
      en: "You hear 下一站 before every stop. 一 is said yí before a fourth tone."
      zh: "接下來的那一站。"
    sentence:
      en: "Is the next stop Zhongshan?"
      zh: "下一站是中山站嗎？"
    sentencePinyin: "xià yí zhàn shì Zhōng shān zhàn ma?"

  - id: xia-che
    word:
      en: "to get off"
      zh: "下車"
    pinyin: "xià chē"
    description:
      en: "Get off a bus, train or car; 上車 is get on. The stop goes before it: 在中山站下車."
      zh: "離開車子。上車是進到車子裡。"
    sentence:
      en: "I'm getting off at the next stop."
      zh: "我在下一站下車。"
    sentencePinyin: "wǒ zài xià yí zhàn xià chē."

  - id: chukou
    word:
      en: "exit"
      zh: "出口"
    pinyin: "chū kǒu"
    description:
      en: "Big stations have numbered exits: 三號出口 (Exit 3). A handy place to meet friends."
      zh: "出去的地方。"
    sentence:
      en: "Let's meet at Exit 3."
      zh: "我們在三號出口見。"
    sentencePinyin: "wǒ men zài sān hào chū kǒu jiàn."

  - id: gongche
    word:
      en: "bus"
      zh: "公車"
    pinyin: "gōng chē"
    description:
      en: "City bus. Wave at the driver so the bus stops for you."
      zh: "在城市裡跑的大車。"
    sentence:
      en: "Taking the bus is more convenient from here."
      zh: "這裡坐公車比較方便。"
    sentencePinyin: "zhè lǐ zuò gōng chē bǐ jiào fāng biàn."

  - id: ji-hao-gongche
    word:
      en: "which bus number"
      zh: "幾號公車"
    pinyin: "jǐ hào gōng chē"
    description:
      en: "幾 asks for a number. The answer replaces it: 坐十二號公車."
      zh: "問要坐號碼多少的公車。"
    sentence:
      en: "Which bus goes to the zoo?"
      zh: "去動物園要坐幾號公車？"
    sentencePinyin: "qù dòng wù yuán yào zuò jǐ hào gōng chē?"

  - id: yao-duojiu
    word:
      en: "how long does it take"
      zh: "要多久"
    pinyin: "yào duō jiǔ"
    description:
      en: "Put it after the trip you're asking about: 坐捷運去要多久？"
      zh: "問需要多長的時間。"
    sentence:
      en: "How long does it take to get to the airport by MRT from here?"
      zh: "從這裡坐捷運去機場要多久？"
    sentencePinyin: "cóng zhè lǐ zuò jié yùn qù jī chǎng yào duō jiǔ?"

  - id: zuo-guo-zhan
    word:
      en: "to miss your stop"
      zh: "坐過站"
    pinyin: "zuò guò zhàn"
    description:
      en: "Ride past the stop you wanted. 我坐過站了 = I missed my stop."
      zh: "太晚下車，超過要下的那一站。"
    sentence:
      en: "I fell asleep and missed my stop."
      zh: "我睡著了，結果坐過站。"
    sentencePinyin: "wǒ shuì zháo le, jié guǒ zuò guò zhàn."

chat:
  conversations:
    - id: mrt-1-top-up
      title:
        en: "Topping Up"
        zh: "悠遊卡加值"
      messages:
        - role: partner
          text:
            en: "Hello, do you need any help?"
            zh: "你好，需要幫忙嗎？"
          pinyin: "nǐ hǎo, xū yào bāng máng ma?"
        - role: user
          text:
            en: "Hi, I'd like to top up my EasyCard."
            zh: "你好，我的悠遊卡要加值。"
          pinyin: "nǐ hǎo, wǒ de yōu yóu kǎ yào jiā zhí."
        - role: partner
          text:
            en: "How much?"
            zh: "要加多少？"
          pinyin: "yào jiā duō shǎo?"
        - role: user
          text:
            en: "I'd like to top up 500 dollars."
            zh: "我要加值五百塊。"
          pinyin: "wǒ yào jiā zhí wǔ bǎi kuài."
        - role: partner
          text:
            en: "OK, there's 530 on the card now."
            zh: "好，現在卡裡有五百三十塊。"
          pinyin: "hǎo, xiàn zài kǎ lǐ yǒu wǔ bǎi sān shí kuài."
        - role: user
          text:
            en: "Thanks. Which line goes to Ximen?"
            zh: "謝謝。請問去西門要坐哪一線？"
          pinyin: "xiè xie. qǐng wèn qù Xī mén yào zuò nǎ yí xiàn?"
        - role: partner
          text:
            en: "Take the blue line toward Dingpu."
            zh: "坐藍線，往頂埔的方向就對了。"
          pinyin: "zuò lán xiàn, wǎng Dǐng pǔ de fāng xiàng jiù duì le."
        - role: user
          text:
            en: "OK, got it. Thank you!"
            zh: "好，我知道了，謝謝！"
          pinyin: "hǎo, wǒ zhī dào le, xiè xie!"

    - id: mrt-2-transfer
      title:
        en: "Changing Lines"
        zh: "換線"
      messages:
        - role: partner
          text:
            en: "You look a bit lost. Where are you going?"
            zh: "你看起來在找路，要去哪裡？"
          pinyin: "nǐ kàn qǐ lái zài zhǎo lù, yào qù nǎ lǐ?"
        - role: user
          text:
            en: "I'm going to Xiangshan. Do I need to change lines?"
            zh: "我要去象山，要換線嗎？"
          pinyin: "wǒ yào qù Xiàng shān, yào huàn xiàn ma?"
        - role: partner
          text:
            en: "Yes. Change to the red line at Taipei Main Station."
            zh: "要，你在台北車站換紅線。"
          pinyin: "yào, nǐ zài Tái běi chē zhàn huàn hóng xiàn."
        - role: user
          text:
            en: "Which direction?"
            zh: "往哪個方向？"
          pinyin: "wǎng nǎ ge fāng xiàng?"
        - role: partner
          text:
            en: "Toward Xiangshan. Ride to the last stop."
            zh: "往象山，坐到最後一站。"
          pinyin: "wǎng Xiàng shān, zuò dào zuì hòu yí zhàn."
        - role: user
          text:
            en: "How long does it take from Taipei Main Station?"
            zh: "從台北車站坐過去要多久？"
          pinyin: "cóng Tái běi chē zhàn zuò guò qù yào duō jiǔ?"
        - role: partner
          text:
            en: "About fifteen minutes, I think."
            zh: "大概十五分鐘吧。"
          pinyin: "dà gài shí wǔ fēn zhōng ba."
        - role: user
          text:
            en: "OK, thank you!"
            zh: "好，謝謝你！"
          pinyin: "hǎo, xiè xie nǐ!"

    - id: mrt-3-bus
      title:
        en: "Taking the Bus"
        zh: "搭公車"
      messages:
        - role: partner
          text:
            en: "Are you waiting for the bus too?"
            zh: "你也在等公車嗎？"
          pinyin: "nǐ yě zài děng gōng chē ma?"
        - role: user
          text:
            en: "Yes. Which bus goes to the train station?"
            zh: "對。請問去火車站要坐幾號公車？"
          pinyin: "duì. qǐng wèn qù huǒ chē zhàn yào zuò jǐ hào gōng chē?"
        - role: partner
          text:
            en: "Number 12 is fine. Just wait here."
            zh: "坐十二號就可以了，在這裡等就好。"
          pinyin: "zuò shí èr hào jiù kě yǐ le, zài zhè lǐ děng jiù hǎo."
        - role: user
          text:
            en: "How long does it take by bus?"
            zh: "坐公車過去要多久？"
          pinyin: "zuò gōng chē guò qù yào duō jiǔ?"
        - role: partner
          text:
            en: "About twenty minutes if there's no traffic."
            zh: "不塞車的話，大概二十分鐘。"
          pinyin: "bù sāi chē de huà, dà gài èr shí fēn zhōng."
        - role: user
          text:
            en: "OK. Do I tap my card when I get on?"
            zh: "好。上車要刷卡嗎？"
          pinyin: "hǎo. shàng chē yào shuā kǎ ma?"
        - role: partner
          text:
            en: "Yes. Tap once when you get on and again when you get off."
            zh: "對，上車刷一次，下車再刷一次。"
          pinyin: "duì, shàng chē shuā yí cì, xià chē zài shuā yí cì."
        - role: user
          text:
            en: "Got it, thanks!"
            zh: "了解，謝謝！"
          pinyin: "liǎo jiě, xiè xie!"

quiz:
  questionsPerRound: 5
  xpReward: 20
  # Fill-in-the-blank questions. Each answer must equal a word.zh above.
  cloze:
    - sentence: "我的___快沒錢了，要去加值。"
      options: ["悠遊卡", "捷運站", "出口", "公車"]
      answer: "悠遊卡"
      explain:
        en: "The card you top up for the MRT and buses is the 悠遊卡 (EasyCard)."
    - sentence: "卡裡沒錢了，我要___一千塊。"
      options: ["加值", "刷卡", "換線", "下車"]
      answer: "加值"
      explain:
        en: "Adding money to a card is 加值; the amount comes after it."
    - sentence: "去象山要在台北車站___，改坐紅線。"
      options: ["換線", "下車", "加值", "坐過站"]
      answer: "換線"
      explain:
        en: "Switching to the red line means changing lines: 換線."
    - sentence: "A：你在哪裡下車？ B：我在___下車。"
      options: ["下一站", "出口", "捷運", "公車"]
      answer: "下一站"
      explain:
        en: "You get off at a stop, so the answer is 下一站 (the next stop)."
    - sentence: "我們在捷運站二號___見面。"
      options: ["出口", "下一站", "悠遊卡", "公車"]
      answer: "出口"
      explain:
        en: "二號出口 is Exit 2, a common meeting point."
    - sentence: "我一直看手機，結果___了。"
      options: ["坐過站", "換線", "加值", "刷卡"]
      answer: "坐過站"
      explain:
        en: "Looking at your phone too long makes you miss your stop: 坐過站."
    - sentence: "從這裡坐捷運去機場___？"
      options: ["要多久", "幾號公車", "下一站", "出口"]
      answer: "要多久"
      explain:
        en: "Asking about travel time: 要多久 goes at the end."
    - sentence: "上公車的時候要記得___。"
      options: ["刷卡", "加值", "出口", "換線"]
      answer: "刷卡"
      explain:
        en: "When you board a bus you tap your card: 刷卡."
`,Mo=`# Chapter: Taiwan Mandarin Beginner 4 - At the Convenience Store
# Heating food, bags, paying, receipts (載具, 統編), paying bills and
# sending parcels: the questions Taiwanese clerks ask every day.
meta:
  id: zh-convenience-store
  title:
    en: "At the Convenience Store"
    ja: "コンビニで"
    zh: "在便利商店"
  description:
    en: "Heat up lunch, answer the clerk's questions about bags and receipts, pay bills and send a parcel."
    ja: "お弁当を温め、袋やレシートの質問に答え、支払いや荷物の発送をします。"
    zh: "微波便當、回答店員問的袋子和發票，繳費、寄包裹。"
  icon: "storefront"
  order: 4
  level: beginner

words:
  - id: bianli-shangdian
    word:
      en: "convenience store"
      zh: "便利商店"
    pinyin: "biàn lì shāng diàn"
    description:
      en: "Open 24 hours and on almost every corner. People also say 超商 or just the store's name."
      zh: "二十四小時都開的小商店。"
    sentence:
      en: "There's a convenience store right downstairs from my place."
      zh: "我家樓下就有一家便利商店。"
    sentencePinyin: "wǒ jiā lóu xià jiù yǒu yì jiā biàn lì shāng diàn."

  - id: you-mai
    word:
      en: "do you sell"
      zh: "有賣"
    pinyin: "yǒu mài"
    description:
      en: "Ask if a shop has something: 你們有賣 + item + 嗎？ Careful: 賣 mài (sell) and 買 mǎi (buy) differ only in tone."
      zh: "問店裡有沒有某樣東西。"
    sentence:
      en: "Excuse me, do you sell umbrellas?"
      zh: "請問你們有賣雨傘嗎？"
    sentencePinyin: "qǐng wèn nǐ men yǒu mài yǔ sǎn ma?"

  - id: weibo
    word:
      en: "to microwave"
      zh: "微波"
    pinyin: "wéi bō"
    description:
      en: "Used as a verb. In Taiwan 微 is read wéi. When you buy a lunch box the clerk asks 要微波嗎？"
      zh: "用微波爐把食物弄熱。"
    sentence:
      en: "Could you microwave this lunch box for me?"
      zh: "這個便當可以幫我微波嗎？"
    sentencePinyin: "zhè ge biàn dāng kě yǐ bāng wǒ wéi bō ma?"

  - id: jiare
    word:
      en: "to heat up"
      zh: "加熱"
    pinyin: "jiā rè"
    description:
      en: "Heat up food or drinks. A general word you can use anywhere."
      zh: "讓東西變熱。"
    sentence:
      en: "Can this bottle of milk be heated?"
      zh: "這瓶牛奶可以加熱嗎？"
    sentencePinyin: "zhè píng niú nǎi kě yǐ jiā rè ma?"

  - id: daizi
    word:
      en: "bag"
      zh: "袋子"
    pinyin: "dài zi"
    description:
      en: "Plastic bags cost a little money in Taiwan, so clerks ask 需要袋子嗎？"
      zh: "裝東西用的袋。"
    sentence:
      en: "How much is a bag?"
      zh: "一個袋子多少錢？"
    sentencePinyin: "yí ge dài zi duō shǎo qián?"

  - id: bu-yong
    word:
      en: "no need"
      zh: "不用"
    pinyin: "bú yòng"
    description:
      en: "The polite way to turn down an offer: 不用，謝謝. ✗ 不要 can sound blunt here."
      zh: "表示不需要。"
    sentence:
      en: "I don't need a bag, thanks."
      zh: "不用袋子，謝謝。"
    sentencePinyin: "bú yòng dài zi, xiè xie."

  - id: fapiao
    word:
      en: "receipt"
      zh: "發票"
    pinyin: "fā piào"
    description:
      en: "Taiwanese receipts double as lottery tickets, drawn every two months. That's why people keep them."
      zh: "買東西後拿到的單子，可以對獎。"
    sentence:
      en: "Please give me the receipt. I want to check the lottery."
      zh: "請給我發票，我要對獎。"
    sentencePinyin: "qǐng gěi wǒ fā piào, wǒ yào duì jiǎng."

  - id: zaiju
    word:
      en: "e-receipt barcode"
      zh: "載具"
    pinyin: "zài jù"
    description:
      en: "A barcode on your phone that saves receipts electronically. The clerk asks 有載具嗎？ — show the barcode or say 沒有."
      zh: "手機上存電子發票的條碼。"
    sentence:
      en: "I have an e-receipt barcode. Please scan this one."
      zh: "我有載具，請幫我掃這個條碼。"
    sentencePinyin: "wǒ yǒu zài jù, qǐng bāng wǒ sǎo zhè ge tiáo mǎ."

  - id: tongyi-bianhao
    word:
      en: "company tax ID"
      zh: "統一編號"
    pinyin: "tǒng yī biān hào"
    description:
      en: "A company's 8-digit tax number, often shortened to 統編. Say 我要打統編 when your company pays you back."
      zh: "公司的號碼，買東西報帳要用。"
    sentence:
      en: "I need the company tax ID on the receipt."
      zh: "我要打統一編號。"
    sentencePinyin: "wǒ yào dǎ tǒng yī biān hào."

  - id: huiyuan
    word:
      en: "member"
      zh: "會員"
    pinyin: "huì yuán"
    description:
      en: "Store membership. Clerks often ask 有會員嗎？ If not, just say 沒有."
      zh: "加入店家的人，可以集點。"
    sentence:
      en: "I'm not a member, thanks."
      zh: "我沒有會員，謝謝。"
    sentencePinyin: "wǒ méi yǒu huì yuán, xiè xie."

  - id: dazhe
    word:
      en: "discount"
      zh: "打折"
    pinyin: "dǎ zhé"
    description:
      en: "On sale. The number shows what you pay, not what you save: 八折 = pay 80%, i.e. 20% off."
      zh: "價錢比原來便宜。"
    sentence:
      en: "Are drinks on sale today?"
      zh: "今天飲料有打折嗎？"
    sentencePinyin: "jīn tiān yǐn liào yǒu dǎ zhé ma?"

  - id: fuxian
    word:
      en: "to pay cash"
      zh: "付現"
    pinyin: "fù xiàn"
    description:
      en: "Pay in cash. The other choices are 刷卡 (card) and 用悠遊卡 (EasyCard)."
      zh: "用現金付錢。"
    sentence:
      en: "I'll pay cash. Here's a hundred."
      zh: "我付現，給你一百。"
    sentencePinyin: "wǒ fù xiàn, gěi nǐ yì bǎi."

  - id: zhaoqian
    word:
      en: "to give change"
      zh: "找錢"
    pinyin: "zhǎo qián"
    description:
      en: "When paying, you'll hear 找你三十塊 (here's thirty back)."
      zh: "把多的錢還給客人。"
    sentence:
      en: "He forgot to give me my change."
      zh: "他忘了找錢給我。"
    sentencePinyin: "tā wàng le zhǎo qián gěi wǒ."

  - id: jiaofei
    word:
      en: "to pay a bill"
      zh: "繳費"
    pinyin: "jiǎo fèi"
    description:
      en: "You can pay phone, water and even parking bills at the counter. Just hand over the bill."
      zh: "付電話、水電等等的費用。"
    sentence:
      en: "Can I pay my bill here?"
      zh: "我想在這裡繳費，可以嗎？"
    sentencePinyin: "wǒ xiǎng zài zhè lǐ jiǎo fèi, kě yǐ ma?"

  - id: ji-baoguo
    word:
      en: "to send a parcel"
      zh: "寄包裹"
    pinyin: "jì bāo guǒ"
    description:
      en: "Convenience stores send parcels around Taiwan and hold online orders for pickup (取貨)."
      zh: "把東西寄給別人。"
    sentence:
      en: "I'd like to send a parcel to Taichung."
      zh: "我想寄包裹到台中。"
    sentencePinyin: "wǒ xiǎng jì bāo guǒ dào Tái zhōng."

chat:
  conversations:
    - id: store-1-lunch
      title:
        en: "Buying Lunch"
        zh: "買午餐"
      messages:
        - role: partner
          text:
            en: "Welcome!"
            zh: "歡迎光臨！"
          pinyin: "huān yíng guāng lín!"
        - role: user
          text:
            en: "Hi, could you microwave this lunch box for me?"
            zh: "你好，這個便當可以幫我微波嗎？"
          pinyin: "nǐ hǎo, zhè ge biàn dāng kě yǐ bāng wǒ wéi bō ma?"
        - role: partner
          text:
            en: "Sure, about a minute. Anything else?"
            zh: "好，大概一分鐘。還需要什麼嗎？"
          pinyin: "hǎo, dà gài yì fēn zhōng. hái xū yào shén me ma?"
        - role: user
          text:
            en: "And this bottle of green tea."
            zh: "還有這瓶綠茶。"
          pinyin: "hái yǒu zhè píng lǜ chá."
        - role: partner
          text:
            en: "That's 105 altogether. Do you need a bag?"
            zh: "一共一百零五塊。需要袋子嗎？"
          pinyin: "yí gòng yì bǎi líng wǔ kuài. xū yào dài zi ma?"
        - role: user
          text:
            en: "No need, thanks. I'll pay with my EasyCard."
            zh: "不用，謝謝。我用悠遊卡付。"
          pinyin: "bú yòng, xiè xie. wǒ yòng yōu yóu kǎ fù."
        - role: partner
          text:
            en: "OK, tap here please. Do you have an e-receipt barcode?"
            zh: "好，請感應。有載具嗎？"
          pinyin: "hǎo, qǐng gǎn yìng. yǒu zài jù ma?"
        - role: user
          text:
            en: "Yes, here it is."
            zh: "有，在這裡。"
          pinyin: "yǒu, zài zhè lǐ."

    - id: store-2-receipt
      title:
        en: "Coffee for Work"
        zh: "幫公司買咖啡"
      messages:
        - role: partner
          text:
            en: "Hi, are you a member?"
            zh: "你好，有會員嗎？"
          pinyin: "nǐ hǎo, yǒu huì yuán ma?"
        - role: user
          text:
            en: "No. I need the company tax ID on the receipt."
            zh: "沒有。我要打統一編號。"
          pinyin: "méi yǒu. wǒ yào dǎ tǒng yī biān hào."
        - role: partner
          text:
            en: "OK, what's the number?"
            zh: "好，請說統編。"
          pinyin: "hǎo, qǐng shuō tǒng biān."
        - role: user
          text:
            en: "Can I write it down for you?"
            zh: "我寫給你看，好嗎？"
          pinyin: "wǒ xiě gěi nǐ kàn, hǎo ma?"
        - role: partner
          text:
            en: "No problem. By the way, the second coffee is half price."
            zh: "沒問題。這些咖啡第二杯半價喔。"
          pinyin: "méi wèn tí. zhè xiē kā fēi dì èr bēi bàn jià o."
        - role: user
          text:
            en: "There's a discount? Then I'll take two."
            zh: "有打折喔？那我要兩杯。"
          pinyin: "yǒu dǎ zhé o? nà wǒ yào liǎng bēi."
        - role: partner
          text:
            en: "OK, 90 altogether. Cash or card?"
            zh: "好，一共九十塊。付現還是刷卡？"
          pinyin: "hǎo, yí gòng jiǔ shí kuài. fù xiàn hái shì shuā kǎ?"
        - role: user
          text:
            en: "Cash. Here's a hundred."
            zh: "付現。給你一百。"
          pinyin: "fù xiàn. gěi nǐ yì bǎi."
        - role: partner
          text:
            en: "Here's ten back, and this is your receipt."
            zh: "找你十塊，這是你的發票。"
          pinyin: "zhǎo nǐ shí kuài, zhè shì nǐ de fā piào."

    - id: store-3-parcel
      title:
        en: "Sending a Parcel"
        zh: "寄包裹"
      messages:
        - role: partner
          text:
            en: "Hi, what can I do for you?"
            zh: "你好，需要什麼？"
          pinyin: "nǐ hǎo, xū yào shén me?"
        - role: user
          text:
            en: "Hi, I'd like to send a parcel to Kaohsiung."
            zh: "你好，我想寄包裹到高雄。"
          pinyin: "nǐ hǎo, wǒ xiǎng jì bāo guǒ dào Gāo xióng."
        - role: partner
          text:
            en: "OK. Please fill in the details on the machine first, then bring the slip over."
            zh: "好，請先在機器上填資料，再拿單子過來。"
          pinyin: "hǎo, qǐng xiān zài jī qì shàng tián zī liào, zài ná dān zi guò lái."
        - role: user
          text:
            en: "OK. I also want to pay a bill. Can I pay for both together?"
            zh: "好。我也想繳費，可以一起結嗎？"
          pinyin: "hǎo. wǒ yě xiǎng jiǎo fèi, kě yǐ yì qǐ jié ma?"
        - role: partner
          text:
            en: "Sure, give me the bill."
            zh: "可以，帳單給我。"
          pinyin: "kě yǐ, zhàng dān gěi wǒ."
        - role: user
          text:
            en: "Here it is. Oh, and do you sell tape?"
            zh: "在這裡。對了，你們有賣膠帶嗎？"
          pinyin: "zài zhè lǐ. duì le, nǐ men yǒu mài jiāo dài ma?"
        - role: partner
          text:
            en: "Yes, in the second row at the back."
            zh: "有，在後面第二排。"
          pinyin: "yǒu, zài hòu miàn dì èr pái."
        - role: user
          text:
            en: "OK, thanks!"
            zh: "好，謝謝！"
          pinyin: "hǎo, xiè xie!"

quiz:
  questionsPerRound: 5
  xpReward: 20
  # Fill-in-the-blank questions. Each answer must equal a word.zh above.
  cloze:
    - sentence: "這個便當要___嗎？大概一分鐘就好。"
      options: ["微波", "寄包裹", "繳費", "打折"]
      answer: "微波"
      explain:
        en: "Lunch boxes get heated in the microwave: 微波."
    - sentence: "A：需要袋子嗎？ B：___，我有帶。"
      options: ["不用", "有賣", "付現", "會員"]
      answer: "不用"
      explain:
        en: "You brought your own bag, so politely say no: 不用."
    - sentence: "請問你們___雨傘嗎？"
      options: ["有賣", "不用", "加熱", "找錢"]
      answer: "有賣"
      explain:
        en: "Asking whether a shop sells something: 有賣 + item + 嗎."
    - sentence: "公司會幫我出錢，我要打___。"
      options: ["統一編號", "載具", "會員", "袋子"]
      answer: "統一編號"
      explain:
        en: "When your company pays, the receipt needs its tax ID: 統一編號."
    - sentence: "A：付現還是刷卡？ B：___，給你五百。"
      options: ["付現", "打折", "繳費", "微波"]
      answer: "付現"
      explain:
        en: "You're handing over 500 in cash, so: 付現."
    - sentence: "電話費可以在便利商店___。"
      options: ["繳費", "加熱", "打折", "找錢"]
      answer: "繳費"
      explain:
        en: "Paying a bill is 繳費."
    - sentence: "這瓶飲料今天有___，買兩瓶比較便宜。"
      options: ["打折", "付現", "發票", "微波"]
      answer: "打折"
      explain:
        en: "Cheaper today means it's on sale: 打折."
    - sentence: "我想___到高雄，要多少錢？"
      options: ["寄包裹", "繳費", "微波", "加熱"]
      answer: "寄包裹"
      explain:
        en: "Sending something to another city: 寄包裹."
`,Oo=`# Chapter: Taiwan Mandarin Beginner 5 - Asking the Way
# Ask where something is and how to get there, then follow directions:
# straight, left, right, across, next to, how far.
meta:
  id: zh-asking-the-way
  title:
    en: "Asking the Way"
    ja: "道をたずねる"
    zh: "問路"
  description:
    en: "Ask where places are and how to get there, and understand left, right, straight and across."
    ja: "場所や行き方をたずね、右・左・まっすぐ・向かい側などの道案内を聞き取ります。"
    zh: "問地方在哪裡、怎麼走，聽懂左轉、右轉、一直走、對面。"
  icon: "directions"
  order: 5
  level: beginner

words:
  - id: qingwen
    word:
      en: "excuse me (may I ask)"
      zh: "請問"
    pinyin: "qǐng wèn"
    description:
      en: "Start any question to a stranger with 請問. It's polite without being stiff."
      zh: "有禮貌地問問題時，放在最前面。"
    sentence:
      en: "Excuse me, where's the restroom?"
      zh: "請問，洗手間在哪裡？"
    sentencePinyin: "qǐng wèn, xǐ shǒu jiān zài nǎ lǐ?"

  - id: zenme-zou
    word:
      en: "how do I get to"
      zh: "怎麼走"
    pinyin: "zěn me zǒu"
    description:
      en: "The place comes first. ✗ 怎麼走捷運站 → ✓ 捷運站怎麼走？"
      zh: "問去一個地方的路。"
    sentence:
      en: "Excuse me, how do I get to the MRT station?"
      zh: "請問捷運站怎麼走？"
    sentencePinyin: "qǐng wèn jié yùn zhàn zěn me zǒu?"

  - id: zai-nali
    word:
      en: "where is"
      zh: "在哪裡"
    pinyin: "zài nǎ lǐ"
    description:
      en: "The thing you're looking for comes first: 郵局在哪裡？ ✗ 哪裡是郵局 sounds unnatural."
      zh: "問東西或地方的位置。"
    sentence:
      en: "Sorry, where's the post office?"
      zh: "不好意思，郵局在哪裡？"
    sentencePinyin: "bù hǎo yì si, yóu jú zài nǎ lǐ?"

  - id: yizhi-zou
    word:
      en: "go straight"
      zh: "一直走"
    pinyin: "yì zhí zǒu"
    description:
      en: "Keep going straight. 走到底 means 'to the end of the road'."
      zh: "不轉彎，往前走。"
    sentence:
      en: "Go straight. When you see the bank, you're there."
      zh: "一直走，看到銀行就到了。"
    sentencePinyin: "yì zhí zǒu, kàn dào yín háng jiù dào le."

  - id: you-zhuan
    word:
      en: "turn right"
      zh: "右轉"
    pinyin: "yòu zhuǎn"
    description:
      en: "Say where to turn first: 在路口右轉. ✗ 右轉在路口 → ✓ 在路口右轉."
      zh: "往右邊轉。"
    sentence:
      en: "Turn right at the second intersection."
      zh: "在第二個路口右轉。"
    sentencePinyin: "zài dì èr ge lù kǒu yòu zhuǎn."

  - id: zuo-zhuan
    word:
      en: "turn left"
      zh: "左轉"
    pinyin: "zuǒ zhuǎn"
    description:
      en: "Turn left. 左 (zuǒ, left) and 右 (yòu, right) are easy to mix up at first."
      zh: "往左邊轉。"
    sentence:
      en: "Turn left right after the park."
      zh: "過了公園就左轉。"
    sentencePinyin: "guò le gōng yuán jiù zuǒ zhuǎn."

  - id: hong-lu-deng
    word:
      en: "traffic light"
      zh: "紅綠燈"
    pinyin: "hóng lǜ dēng"
    description:
      en: "Literally 'red-green light'. A common landmark in directions."
      zh: "路口有紅色和綠色的燈。"
    sentence:
      en: "Turn right when you get to the traffic light."
      zh: "到了紅綠燈再右轉。"
    sentencePinyin: "dào le hóng lǜ dēng zài yòu zhuǎn."

  - id: lukou
    word:
      en: "intersection"
      zh: "路口"
    pinyin: "lù kǒu"
    description:
      en: "Where two roads meet, or a street corner. Count them: 第一個路口, 第二個路口."
      zh: "兩條路交叉的地方。"
    sentence:
      en: "The café is right at the corner."
      zh: "那家咖啡店就在路口。"
    sentencePinyin: "nà jiā kā fēi diàn jiù zài lù kǒu."

  - id: duimian
    word:
      en: "across from"
      zh: "對面"
    pinyin: "duì miàn"
    description:
      en: "A 在 B 的對面 = A is across from B. The reference place goes before 的對面."
      zh: "在另一邊，面對面的位置。"
    sentence:
      en: "The post office is across from the bank."
      zh: "郵局在銀行的對面。"
    sentencePinyin: "yóu jú zài yín háng de duì miàn."

  - id: pangbian
    word:
      en: "next to"
      zh: "旁邊"
    pinyin: "páng biān"
    description:
      en: "A 在 B 旁邊 = A is next to B. ✗ 在旁邊便利商店 → ✓ 在便利商店旁邊."
      zh: "在東西的邊邊，很近。"
    sentence:
      en: "The pharmacy is right next to the convenience store."
      zh: "藥局就在便利商店旁邊。"
    sentencePinyin: "yào jú jiù zài biàn lì shāng diàn páng biān."

  - id: fujin
    word:
      en: "nearby"
      zh: "附近"
    pinyin: "fù jìn"
    description:
      en: "這附近有…嗎？ = Is there a … around here? Very useful when you need an ATM or a restroom."
      zh: "離這裡不遠的地方。"
    sentence:
      en: "Is there an ATM around here?"
      zh: "這附近有提款機嗎？"
    sentencePinyin: "zhè fù jìn yǒu tí kuǎn jī ma?"

  - id: zoulu
    word:
      en: "to walk"
      zh: "走路"
    pinyin: "zǒu lù"
    description:
      en: "On foot. 走路五分鐘 = a five-minute walk; the time comes after 走路."
      zh: "用腳走過去。"
    sentence:
      en: "It's about a five-minute walk from here."
      zh: "從這裡走路過去大概五分鐘。"
    sentencePinyin: "cóng zhè lǐ zǒu lù guò qù dà gài wǔ fēn zhōng."

  - id: yuan-bu-yuan
    word:
      en: "is it far"
      zh: "遠不遠"
    pinyin: "yuǎn bù yuǎn"
    description:
      en: "A yes/no question made by saying 'far-not-far'. No 嗎 needed. ✗ 遠不遠嗎 → ✓ 遠不遠？"
      zh: "問距離長不長。"
    sentence:
      en: "Is the night market far from here?"
      zh: "夜市離這裡遠不遠？"
    sentencePinyin: "yè shì lí zhè lǐ yuǎn bù yuǎn?"

  - id: milu
    word:
      en: "to get lost"
      zh: "迷路"
    pinyin: "mí lù"
    description:
      en: "我迷路了 = I'm lost. The 了 shows it has already happened."
      zh: "找不到路。"
    sentence:
      en: "Sorry, I think I'm lost."
      zh: "不好意思，我好像迷路了。"
    sentencePinyin: "bù hǎo yì si, wǒ hǎo xiàng mí lù le."

  - id: guo-malu
    word:
      en: "to cross the street"
      zh: "過馬路"
    pinyin: "guò mǎ lù"
    description:
      en: "Cross the road. Scooters turn fast in Taiwan, so look both ways."
      zh: "走到馬路的另一邊。"
    sentence:
      en: "Cross the street first, then keep walking."
      zh: "你要先過馬路，再往前走。"
    sentencePinyin: "nǐ yào xiān guò mǎ lù, zài wǎng qián zǒu."

chat:
  conversations:
    - id: way-1-mrt
      title:
        en: "To the MRT"
        zh: "去捷運站"
      messages:
        - role: partner
          text:
            en: "What's up? Are you looking for something?"
            zh: "怎麼了？你在找什麼嗎？"
          pinyin: "zěn me le? nǐ zài zhǎo shén me ma?"
        - role: user
          text:
            en: "Yes. Excuse me, how do I get to the MRT station?"
            zh: "對，請問捷運站怎麼走？"
          pinyin: "duì, qǐng wèn jié yùn zhàn zěn me zǒu?"
        - role: partner
          text:
            en: "Go straight and turn right at the traffic light."
            zh: "一直走，到了紅綠燈右轉。"
          pinyin: "yì zhí zǒu, dào le hóng lǜ dēng yòu zhuǎn."
        - role: user
          text:
            en: "Turn right at the traffic light. And then?"
            zh: "到紅綠燈右轉，然後呢？"
          pinyin: "dào hóng lǜ dēng yòu zhuǎn, rán hòu ne?"
        - role: partner
          text:
            en: "Then walk a bit more. The station is right next to the bank."
            zh: "然後再走一下，捷運站就在銀行旁邊。"
          pinyin: "rán hòu zài zǒu yí xià, jié yùn zhàn jiù zài yín háng páng biān."
        - role: user
          text:
            en: "How long is the walk?"
            zh: "走路要多久？"
          pinyin: "zǒu lù yào duō jiǔ?"
        - role: partner
          text:
            en: "About five minutes. It's not far."
            zh: "大概五分鐘，不遠。"
          pinyin: "dà gài wǔ fēn zhōng, bù yuǎn."
        - role: user
          text:
            en: "OK, thank you!"
            zh: "好，謝謝你！"
          pinyin: "hǎo, xiè xie nǐ!"

    - id: way-2-lost
      title:
        en: "I'm Lost"
        zh: "我迷路了"
      messages:
        - role: partner
          text:
            en: "Are you OK?"
            zh: "你還好嗎？"
          pinyin: "nǐ hái hǎo ma?"
        - role: user
          text:
            en: "Sorry, I think I'm lost. Is there a post office around here?"
            zh: "不好意思，我好像迷路了。這附近有郵局嗎？"
          pinyin: "bù hǎo yì si, wǒ hǎo xiàng mí lù le. zhè fù jìn yǒu yóu jú ma?"
        - role: partner
          text:
            en: "Yes, it's across from that park."
            zh: "有，在那個公園的對面。"
          pinyin: "yǒu, zài nà ge gōng yuán de duì miàn."
        - role: user
          text:
            en: "Where's the park? Is it far?"
            zh: "公園在哪裡？遠不遠？"
          pinyin: "gōng yuán zài nǎ lǐ? yuǎn bù yuǎn?"
        - role: partner
          text:
            en: "Not far. Cross the street, turn left, and you'll see it."
            zh: "不遠。你先過馬路，再左轉就看到了。"
          pinyin: "bù yuǎn. nǐ xiān guò mǎ lù, zài zuǒ zhuǎn jiù kàn dào le."
        - role: user
          text:
            en: "Cross the street, then turn left. Got it!"
            zh: "先過馬路，再左轉。我知道了！"
          pinyin: "xiān guò mǎ lù, zài zuǒ zhuǎn. wǒ zhī dào le!"
        - role: partner
          text:
            en: "The post office closes at five, so hurry."
            zh: "郵局五點關門，要快一點喔。"
          pinyin: "yóu jú wǔ diǎn guān mén, yào kuài yì diǎn o."
        - role: user
          text:
            en: "OK, thanks!"
            zh: "好，謝謝！"
          pinyin: "hǎo, xiè xie!"

    - id: way-3-night-market
      title:
        en: "The Night Market"
        zh: "找夜市"
      messages:
        - role: partner
          text:
            en: "Are you looking for the night market?"
            zh: "你在找夜市嗎？"
          pinyin: "nǐ zài zhǎo yè shì ma?"
        - role: user
          text:
            en: "Yes! How do I get to the night market?"
            zh: "對！請問夜市怎麼走？"
          pinyin: "duì! qǐng wèn yè shì zěn me zǒu?"
        - role: partner
          text:
            en: "Go straight along this road. It's at the very end."
            zh: "沿著這條路一直走，走到底就是了。"
          pinyin: "yán zhe zhè tiáo lù yì zhí zǒu, zǒu dào dǐ jiù shì le."
        - role: user
          text:
            en: "Is it far on foot?"
            zh: "走路過去遠不遠？"
          pinyin: "zǒu lù guò qù yuǎn bù yuǎn?"
        - role: partner
          text:
            en: "A bit far. About fifteen minutes on foot."
            zh: "有一點遠，走路大概十五分鐘。"
          pinyin: "yǒu yì diǎn yuǎn, zǒu lù dà gài shí wǔ fēn zhōng."
        - role: user
          text:
            en: "That's fine, I like walking. Is there a convenience store on the way?"
            zh: "沒關係，我喜歡走路。路上有便利商店嗎？"
          pinyin: "méi guān xì, wǒ xǐ huān zǒu lù. lù shàng yǒu biàn lì shāng diàn ma?"
        - role: partner
          text:
            en: "Yes, there's one at the first intersection."
            zh: "有，第一個路口就有一家。"
          pinyin: "yǒu, dì yī ge lù kǒu jiù yǒu yì jiā."
        - role: user
          text:
            en: "Great, thank you!"
            zh: "太好了，謝謝你！"
          pinyin: "tài hǎo le, xiè xie nǐ!"

quiz:
  questionsPerRound: 5
  xpReward: 20
  # Fill-in-the-blank questions. Each answer must equal a word.zh above.
  cloze:
    - sentence: "___，洗手間在哪裡？"
      options: ["請問", "迷路", "附近", "對面"]
      answer: "請問"
      explain:
        en: "Open a question to a stranger with 請問."
    - sentence: "請問火車站___？"
      options: ["怎麼走", "右轉", "旁邊", "走路"]
      answer: "怎麼走"
      explain:
        en: "Place + 怎麼走 asks how to get there."
    - sentence: "你___，走到底就看到了。"
      options: ["一直走", "附近", "迷路", "對面"]
      answer: "一直走"
      explain:
        en: "走到底 (to the end) goes with 一直走 (go straight)."
    - sentence: "到了紅綠燈要___，不是左轉。"
      options: ["右轉", "左轉", "對面", "附近"]
      answer: "右轉"
      explain:
        en: "Not left, so turn right: 右轉."
    - sentence: "銀行在郵局的___，過馬路就到了。"
      options: ["對面", "旁邊", "迷路", "走路"]
      answer: "對面"
      explain:
        en: "You have to cross the street, so it's across from it: 對面."
    - sentence: "這___有提款機嗎？我要領錢。"
      options: ["附近", "對面", "左轉", "迷路"]
      answer: "附近"
      explain:
        en: "這附近有…嗎？ asks if something is nearby."
    - sentence: "我第一次來這裡，好像___了。"
      options: ["迷路", "走路", "過馬路", "一直走"]
      answer: "迷路"
      explain:
        en: "First time here and you can't find the way: 迷路了 (got lost)."
    - sentence: "A：遠不遠？ B：不遠，___五分鐘就到了。"
      options: ["走路", "迷路", "右轉", "對面"]
      answer: "走路"
      explain:
        en: "走路 + time = how long it takes on foot."
`,qo=`# Chapter: Taiwan Mandarin Beginner 6 - Renting an Apartment
# Call about a listing, view the room, ask about rent, deposit, utilities
# and pets, then sign and move in.
meta:
  id: zh-renting-an-apartment
  title:
    en: "Renting an Apartment"
    ja: "部屋を借りる"
    zh: "租房子"
  description:
    en: "Call a landlord, view a room, ask about rent, deposit and utilities, then sign the lease."
    ja: "大家さんに電話して内見し、家賃・敷金・光熱費を聞いて契約します。"
    zh: "打電話給房東、看房子，問房租、押金、水電，然後簽約。"
  icon: "apartment"
  order: 6
  level: beginner

words:
  - id: zu-fangzi
    word:
      en: "to rent a place"
      zh: "租房子"
    pinyin: "zū fáng zi"
    description:
      en: "Rent a home. 房子 means any flat or house; 找房子 is house hunting."
      zh: "付錢住別人的房子。"
    sentence:
      en: "I want to rent a place near my office."
      zh: "我想在公司附近租房子。"
    sentencePinyin: "wǒ xiǎng zài gōng sī fù jìn zū fáng zi."

  - id: fangdong
    word:
      en: "landlord"
      zh: "房東"
    pinyin: "fáng dōng"
    description:
      en: "The owner you rent from. 房東太太 is the landlady."
      zh: "把房子租給你的人。"
    sentence:
      en: "My landlord is really nice. He often gives me fruit."
      zh: "房東人很好，常常送我水果。"
    sentencePinyin: "fáng dōng rén hěn hǎo, cháng cháng sòng wǒ shuǐ guǒ."

  - id: taofang
    word:
      en: "studio (own bathroom)"
      zh: "套房"
    pinyin: "tào fáng"
    description:
      en: "A room with its own bathroom, the most common rental for one person. Rooms take the measure word 間."
      zh: "有自己浴室的房間。"
    sentence:
      en: "I live in a small studio."
      zh: "我住在一間小套房。"
    sentencePinyin: "wǒ zhù zài yì jiān xiǎo tào fáng."

  - id: yafang
    word:
      en: "room (shared bathroom)"
      zh: "雅房"
    pinyin: "yǎ fáng"
    description:
      en: "A room where you share the bathroom. Cheaper than a 套房 and popular with students."
      zh: "浴室要跟別人一起用的房間。"
    sentence:
      en: "A shared-bathroom room is cheaper than a studio, but you share the bathroom."
      zh: "雅房比套房便宜，可是要共用浴室。"
    sentencePinyin: "yǎ fáng bǐ tào fáng pián yí, kě shì yào gòng yòng yù shì."

  - id: fangzu
    word:
      en: "rent"
      zh: "房租"
    pinyin: "fáng zū"
    description:
      en: "The monthly rent. 繳房租 or 付房租 = pay the rent."
      zh: "每個月住房子要付的錢。"
    sentence:
      en: "The rent here is a bit expensive."
      zh: "這裡的房租有一點貴。"
    sentencePinyin: "zhè lǐ de fáng zū yǒu yì diǎn guì."

  - id: yige-yue-duoshao
    word:
      en: "how much per month"
      zh: "一個月多少"
    pinyin: "yí ge yuè duō shǎo"
    description:
      en: "Rents are quoted per month. Prices like 一萬二 mean 12,000 (一萬 = ten thousand)."
      zh: "問每個月要付多少錢。"
    sentence:
      en: "How much is this studio per month?"
      zh: "這間套房一個月多少？"
    sentencePinyin: "zhè jiān tào fáng yí ge yuè duō shǎo?"

  - id: yajin
    word:
      en: "deposit"
      zh: "押金"
    pinyin: "yā jīn"
    description:
      en: "Usually two months' rent, returned when you move out if nothing is damaged."
      zh: "租房子先付的錢，搬走時還給你。"
    sentence:
      en: "The deposit is two months' rent."
      zh: "押金是兩個月的房租。"
    sentencePinyin: "yā jīn shì liǎng ge yuè de fáng zū."

  - id: shuidian
    word:
      en: "utilities (water and power)"
      zh: "水電"
    pinyin: "shuǐ diàn"
    description:
      en: "Water and electricity. 水電費 is the utility bill; air conditioning makes summer bills high."
      zh: "水和電。"
    sentence:
      en: "With the air-con on in summer, utilities cost more."
      zh: "夏天開冷氣，水電費比較貴。"
    sentencePinyin: "xià tiān kāi lěng qì, shuǐ diàn fèi bǐ jiào guì."

  - id: baohan
    word:
      en: "to include"
      zh: "包含"
    pinyin: "bāo hán"
    description:
      en: "房租包含…嗎？ = Does the rent include…? Ask before you sign."
      zh: "裡面有，算在一起。"
    sentence:
      en: "Does the rent include internet?"
      zh: "房租包含網路嗎？"
    sentencePinyin: "fáng zū bāo hán wǎng lù ma?"

  - id: guanlifei
    word:
      en: "management fee"
      zh: "管理費"
    pinyin: "guǎn lǐ fèi"
    description:
      en: "A monthly building fee for the guard and cleaning. It may or may not be in the rent."
      zh: "大樓每個月收的費用。"
    sentence:
      en: "The management fee is 800 a month."
      zh: "管理費一個月八百塊。"
    sentencePinyin: "guǎn lǐ fèi yí ge yuè bā bǎi kuài."

  - id: kan-fangzi
    word:
      en: "to view a place"
      zh: "看房子"
    pinyin: "kàn fáng zi"
    description:
      en: "Go see a flat before renting. Set a time with 約: 約時間看房子."
      zh: "租之前先去看房子。"
    sentence:
      en: "I'd like to view the place tomorrow afternoon."
      zh: "我想約明天下午看房子。"
    sentencePinyin: "wǒ xiǎng yuē míng tiān xià wǔ kàn fáng zi."

  - id: keyi-yang-chongwu-ma
    word:
      en: "can I keep a pet"
      zh: "可以養寵物嗎"
    pinyin: "kě yǐ yǎng chǒng wù ma"
    description:
      en: "養 is 'to keep / raise'. Many landlords say no, so ask early."
      zh: "問能不能在房子裡養動物。"
    sentence:
      en: "I have a cat. Can I keep a pet?"
      zh: "我有一隻貓，可以養寵物嗎？"
    sentencePinyin: "wǒ yǒu yì zhī māo, kě yǐ yǎng chǒng wù ma?"

  - id: qianyue
    word:
      en: "to sign the lease"
      zh: "簽約"
    pinyin: "qiān yuē"
    description:
      en: "Sign a contract. Leases in Taiwan are usually for one year."
      zh: "在合約上簽名。"
    sentence:
      en: "Shall we sign the lease next Saturday?"
      zh: "我們下週六簽約，好嗎？"
    sentencePinyin: "wǒ men xià zhōu liù qiān yuē, hǎo ma?"

  - id: jiaju
    word:
      en: "furniture"
      zh: "家具"
    pinyin: "jiā jù"
    description:
      en: "有附家具嗎？ = Is it furnished? 附 means 'comes with'."
      zh: "桌子、椅子、床這些東西。"
    sentence:
      en: "Is this studio furnished?"
      zh: "這間套房有附家具嗎？"
    sentencePinyin: "zhè jiān tào fáng yǒu fù jiā jù ma?"

  - id: ban-jinlai
    word:
      en: "to move in"
      zh: "搬進來"
    pinyin: "bān jìn lái"
    description:
      en: "Move in, said from inside the place. 搬走 is move out."
      zh: "把東西搬到新家住。"
    sentence:
      en: "When can I move in?"
      zh: "什麼時候可以搬進來？"
    sentencePinyin: "shén me shí hòu kě yǐ bān jìn lái?"

chat:
  conversations:
    - id: rent-1-phone-call
      title:
        en: "Calling a Landlord"
        zh: "打電話問房子"
      messages:
        - role: partner
          text:
            en: "Hello?"
            zh: "喂，你好。"
          pinyin: "wéi, nǐ hǎo."
        - role: user
          text:
            en: "Hi, I saw your studio online. Is it still available?"
            zh: "你好，我在網路上看到你的套房。還有嗎？"
          pinyin: "nǐ hǎo, wǒ zài wǎng lù shàng kàn dào nǐ de tào fáng. hái yǒu ma?"
        - role: partner
          text:
            en: "Yes, it is."
            zh: "還有喔。"
          pinyin: "hái yǒu o."
        - role: user
          text:
            en: "How much is it per month?"
            zh: "請問一個月多少？"
          pinyin: "qǐng wèn yí ge yuè duō shǎo?"
        - role: partner
          text:
            en: "Twelve thousand. The management fee is extra."
            zh: "一萬二，管理費另外算。"
          pinyin: "yí wàn èr, guǎn lǐ fèi lìng wài suàn."
        - role: user
          text:
            en: "Does the rent include utilities?"
            zh: "房租包含水電嗎？"
          pinyin: "fáng zū bāo hán shuǐ diàn ma?"
        - role: partner
          text:
            en: "Water is included. You pay for electricity yourself."
            zh: "水費包含，電費要自己付。"
          pinyin: "shuǐ fèi bāo hán, diàn fèi yào zì jǐ fù."
        - role: user
          text:
            en: "OK. I'd like to set a time to see it. Is tomorrow OK?"
            zh: "好。我想約時間看房子，明天可以嗎？"
          pinyin: "hǎo. wǒ xiǎng yuē shí jiān kàn fáng zi, míng tiān kě yǐ ma?"
        - role: partner
          text:
            en: "Sure. See you tomorrow at seven in the evening."
            zh: "可以，明天晚上七點見。"
          pinyin: "kě yǐ, míng tiān wǎn shàng qī diǎn jiàn."

    - id: rent-2-viewing
      title:
        en: "Viewing the Room"
        zh: "看房子"
      messages:
        - role: partner
          text:
            en: "This is the studio. It has air-con, a washing machine and a bed."
            zh: "這就是套房，有冷氣、洗衣機跟床。"
          pinyin: "zhè jiù shì tào fáng, yǒu lěng qì, xǐ yī jī gēn chuáng."
        - role: user
          text:
            en: "It's very clean! Is it furnished?"
            zh: "很乾淨！有附家具嗎？"
          pinyin: "hěn gān jìng! yǒu fù jiā jù ma?"
        - role: partner
          text:
            en: "Yes, there's a desk, chairs and a wardrobe."
            zh: "有，桌子、椅子跟衣櫃都有。"
          pinyin: "yǒu, zhuō zi, yǐ zi gēn yī guì dōu yǒu."
        - role: user
          text:
            en: "Oh, and can I keep a pet? I have a small dog."
            zh: "對了，可以養寵物嗎？我有一隻小狗。"
          pinyin: "duì le, kě yǐ yǎng chǒng wù ma? wǒ yǒu yì zhī xiǎo gǒu."
        - role: partner
          text:
            en: "Sorry, no pets here."
            zh: "不好意思，這裡不能養寵物。"
          pinyin: "bù hǎo yì si, zhè lǐ bù néng yǎng chǒng wù."
        - role: user
          text:
            en: "That's a shame. So how much is the deposit?"
            zh: "好可惜。那押金要多少？"
          pinyin: "hǎo kě xí. nà yā jīn yào duō shǎo?"
        - role: partner
          text:
            en: "Two months' rent, and the lease is at least one year."
            zh: "押金兩個月，合約至少簽一年。"
          pinyin: "yā jīn liǎng ge yuè, hé yuē zhì shǎo qiān yì nián."
        - role: user
          text:
            en: "OK, let me think about it and get back to you."
            zh: "好，我考慮一下再跟你說。"
          pinyin: "hǎo, wǒ kǎo lǜ yí xià zài gēn nǐ shuō."

    - id: rent-3-signing
      title:
        en: "Signing the Lease"
        zh: "簽約"
      messages:
        - role: partner
          text:
            en: "Have you decided to rent it?"
            zh: "你決定要租了嗎？"
          pinyin: "nǐ jué dìng yào zū le ma?"
        - role: user
          text:
            en: "Yes, I really like this one. When can we sign the lease?"
            zh: "對，我很喜歡這間。什麼時候可以簽約？"
          pinyin: "duì, wǒ hěn xǐ huān zhè jiān. shén me shí hòu kě yǐ qiān yuē?"
        - role: partner
          text:
            en: "This weekend is fine. Remember to bring your passport and the deposit."
            zh: "這個週末就可以。記得帶護照跟押金。"
          pinyin: "zhè ge zhōu mò jiù kě yǐ. jì de dài hù zhào gēn yā jīn."
        - role: user
          text:
            en: "OK. After we sign, when can I move in?"
            zh: "好。簽約以後，什麼時候可以搬進來？"
          pinyin: "hǎo. qiān yuē yǐ hòu, shén me shí hòu kě yǐ bān jìn lái?"
        - role: partner
          text:
            en: "You can move in on the first of next month."
            zh: "下個月一號就可以搬進來。"
          pinyin: "xià ge yuè yī hào jiù kě yǐ bān jìn lái."
        - role: user
          text:
            en: "How should I pay the rent?"
            zh: "房租要怎麼付？"
          pinyin: "fáng zū yào zěn me fù?"
        - role: partner
          text:
            en: "Just transfer it to me before the fifth of each month."
            zh: "每個月五號以前轉帳給我就好。"
          pinyin: "měi ge yuè wǔ hào yǐ qián zhuǎn zhàng gěi wǒ jiù hǎo."
        - role: user
          text:
            en: "No problem. Thank you!"
            zh: "沒問題，謝謝房東！"
          pinyin: "méi wèn tí, xiè xie fáng dōng!"

quiz:
  questionsPerRound: 5
  xpReward: 20
  # Fill-in-the-blank questions. Each answer must equal a word.zh above.
  cloze:
    - sentence: "我想在公司附近___，不要太貴。"
      options: ["租房子", "簽約", "搬進來", "押金"]
      answer: "租房子"
      explain:
        en: "Looking for a place to rent near work: 租房子."
    - sentence: "我想要自己的浴室，所以要找___。"
      options: ["套房", "雅房", "房東", "家具"]
      answer: "套房"
      explain:
        en: "A 套房 has its own bathroom; a 雅房 doesn't."
    - sentence: "A：這間___？ B：一萬五，管理費另外算。"
      options: ["一個月多少", "可以養寵物嗎", "包含", "搬進來"]
      answer: "一個月多少"
      explain:
        en: "The answer is a price, so the question is 一個月多少."
    - sentence: "房租___水電嗎？還是要另外付？"
      options: ["包含", "押金", "簽約", "家具"]
      answer: "包含"
      explain:
        en: "Asking whether the rent includes utilities: 包含."
    - sentence: "租房子的時候，通常要先付兩個月的___。"
      options: ["押金", "家具", "水電", "房東"]
      answer: "押金"
      explain:
        en: "Two months paid up front and returned later is the deposit: 押金."
    - sentence: "我有一隻貓，請問___？"
      options: ["可以養寵物嗎", "一個月多少", "包含", "看房子"]
      answer: "可以養寵物嗎"
      explain:
        en: "You have a cat, so ask if pets are allowed: 可以養寵物嗎."
    - sentence: "房東說這個週末可以___，要帶護照。"
      options: ["簽約", "雅房", "水電", "房租"]
      answer: "簽約"
      explain:
        en: "You bring your passport to sign the lease: 簽約."
    - sentence: "合約簽好了，下個月一號可以___。"
      options: ["搬進來", "看房子", "租房子", "包含"]
      answer: "搬進來"
      explain:
        en: "After signing, you move in: 搬進來."
`,Lo=`# Chapter: Taiwan Mandarin Beginner 7 - Seeing a Doctor
# Register at a clinic with your health insurance card, describe common
# symptoms, mention allergies, and buy medicine at a pharmacy.
meta:
  id: zh-seeing-a-doctor
  title:
    en: "Seeing a Doctor"
    ja: "病院に行く"
    zh: "看醫生"
  description:
    en: "Register at a clinic, describe a cold, fever or stomach trouble, and get medicine at the pharmacy."
    ja: "クリニックで受付をし、風邪や熱、お腹の調子を伝え、薬局で薬を買います。"
    zh: "在診所掛號，說出感冒、發燒、拉肚子，去藥局拿藥。"
  icon: "stethoscope"
  order: 7
  level: beginner

words:
  - id: kan-yisheng
    word:
      en: "to see a doctor"
      zh: "看醫生"
    pinyin: "kàn yī shēng"
    description:
      en: "Go to the doctor. Here 看 means 'consult'. ✗ 看見醫生 means 'catch sight of a doctor'."
      zh: "生病了去給醫生檢查。"
    sentence:
      en: "I'm not feeling well. I'm going to see a doctor this afternoon."
      zh: "我不舒服，下午要去看醫生。"
    sentencePinyin: "wǒ bù shū fú, xià wǔ yào qù kàn yī shēng."

  - id: zhensuo
    word:
      en: "clinic"
      zh: "診所"
    pinyin: "zhěn suǒ"
    description:
      en: "A small neighborhood clinic. For a cold, most people go to a clinic, not a hospital (醫院)."
      zh: "小的醫院，看小病的地方。"
    sentence:
      en: "There's an ear, nose and throat clinic near my home."
      zh: "我家附近有一間耳鼻喉科診所。"
    sentencePinyin: "wǒ jiā fù jìn yǒu yì jiān ěr bí hóu kē zhěn suǒ."

  - id: guahao
    word:
      en: "to register"
      zh: "掛號"
    pinyin: "guà hào"
    description:
      en: "Sign in at the front desk (or online) before seeing the doctor. You pay a small 掛號費."
      zh: "看醫生前先登記。"
    sentence:
      en: "I'd like to register for internal medicine."
      zh: "我想掛號，看內科。"
    sentencePinyin: "wǒ xiǎng guà hào, kàn nèi kē."

  - id: jianbaoka
    word:
      en: "health insurance card"
      zh: "健保卡"
    pinyin: "jiàn bǎo kǎ"
    description:
      en: "Your National Health Insurance card. Bring it every time; without it you pay much more."
      zh: "看醫生要用的卡。"
    sentence:
      en: "Please give me your health insurance card."
      zh: "請給我你的健保卡。"
    sentencePinyin: "qǐng gěi wǒ nǐ de jiàn bǎo kǎ."

  - id: nali-bu-shufu
    word:
      en: "what's wrong"
      zh: "哪裡不舒服"
    pinyin: "nǎ lǐ bù shū fú"
    description:
      en: "Literally 'where are you uncomfortable?'. The first thing a doctor asks. Answer with the body part + 痛."
      zh: "醫生問你身體哪裡有問題。"
    sentence:
      en: "What's bothering you today?"
      zh: "你今天哪裡不舒服？"
    sentencePinyin: "nǐ jīn tiān nǎ lǐ bù shū fú?"

  - id: ganmao
    word:
      en: "to have a cold"
      zh: "感冒"
    pinyin: "gǎn mào"
    description:
      en: "Works as a noun or a verb. 我感冒了 = I've caught a cold; the 了 shows a change."
      zh: "常見的小病，會流鼻水、咳嗽。"
    sentence:
      en: "I've caught a cold. My nose keeps running."
      zh: "我感冒了，一直流鼻水。"
    sentencePinyin: "wǒ gǎn mào le, yì zhí liú bí shuǐ."

  - id: fashao
    word:
      en: "to have a fever"
      zh: "發燒"
    pinyin: "fā shāo"
    description:
      en: "Temperatures are in Celsius: 發燒到三十八度 = a fever of 38°C."
      zh: "身體很熱，體溫比平常高。"
    sentence:
      en: "Last night I had a fever of 38 degrees."
      zh: "我昨天晚上發燒到三十八度。"
    sentencePinyin: "wǒ zuó tiān wǎn shàng fā shāo dào sān shí bā dù."

  - id: kesou
    word:
      en: "to cough"
      zh: "咳嗽"
    pinyin: "ké sòu"
    description:
      en: "In Taiwan it's read ké sòu. 咳了一個禮拜 = coughed for a week (禮拜 is everyday Taiwan for 'week')."
      zh: "喉嚨不舒服，一直咳。"
    sentence:
      en: "I've been coughing for a week."
      zh: "我咳嗽咳了一個禮拜。"
    sentencePinyin: "wǒ ké sòu ké le yí ge lǐ bài."

  - id: houlong-tong
    word:
      en: "sore throat"
      zh: "喉嚨痛"
    pinyin: "hóu lóng tòng"
    description:
      en: "Body part + 痛 = it hurts: 頭痛, 肚子痛, 牙齒痛. ✗ 我有痛喉嚨 → ✓ 我喉嚨痛."
      zh: "喉嚨覺得痛。"
    sentence:
      en: "I have a sore throat. I can hardly talk."
      zh: "我喉嚨痛，不太能說話。"
    sentencePinyin: "wǒ hóu lóng tòng, bú tài néng shuō huà."

  - id: toutong
    word:
      en: "headache"
      zh: "頭痛"
    pinyin: "tóu tòng"
    description:
      en: "Use it like a verb: 我頭痛 (I have a headache). No 有 needed."
      zh: "頭覺得痛。"
    sentence:
      en: "I've had a headache since this morning."
      zh: "我從早上就一直頭痛。"
    sentencePinyin: "wǒ cóng zǎo shàng jiù yì zhí tóu tòng."

  - id: la-duzi
    word:
      en: "diarrhea"
      zh: "拉肚子"
    pinyin: "lā dù zi"
    description:
      en: "The everyday word for an upset stomach with diarrhea. 吃壞肚子 = ate something bad."
      zh: "肚子不舒服，一直跑廁所。"
    sentence:
      en: "I probably ate something bad. I keep having diarrhea."
      zh: "我可能吃壞肚子，一直拉肚子。"
    sentencePinyin: "wǒ kě néng chī huài dù zi, yì zhí lā dù zi."

  - id: chi-yao
    word:
      en: "to take medicine"
      zh: "吃藥"
    pinyin: "chī yào"
    description:
      en: "Chinese 'eats' medicine. 飯後吃藥 = take it after meals; 一天三次 = three times a day."
      zh: "把藥吃下去。"
    sentence:
      en: "Remember to take the medicine after meals, three times a day."
      zh: "記得飯後吃藥，一天三次。"
    sentencePinyin: "jì de fàn hòu chī yào, yì tiān sān cì."

  - id: yaoju
    word:
      en: "pharmacy"
      zh: "藥局"
    pinyin: "yào jú"
    description:
      en: "Clinics often hand you the medicine directly. If you get a prescription (藥單), take it to a 藥局."
      zh: "賣藥的店。"
    sentence:
      en: "You can take the prescription to a pharmacy to get your medicine."
      zh: "你可以拿藥單去藥局拿藥。"
    sentencePinyin: "nǐ kě yǐ ná yào dān qù yào jú ná yào."

  - id: guomin
    word:
      en: "allergic"
      zh: "過敏"
    pinyin: "guò mǐn"
    description:
      en: "我對 + thing + 過敏. ✗ 我過敏對花生 → ✓ 我對花生過敏. Penicillin is 盤尼西林 in Taiwan."
      zh: "身體對某樣東西有不好的反應。"
    sentence:
      en: "I'm allergic to penicillin."
      zh: "我對盤尼西林過敏。"
    sentencePinyin: "wǒ duì pán ní xī lín guò mǐn."

  - id: duo-xiuxi
    word:
      en: "get more rest"
      zh: "多休息"
    pinyin: "duō xiū xí"
    description:
      en: "多 + verb = do more of it. Doctors in Taiwan always say 多喝水，多休息."
      zh: "多花時間休息。"
    sentence:
      en: "The doctor said to drink more water and get more rest."
      zh: "醫生說要多喝水、多休息。"
    sentencePinyin: "yī shēng shuō yào duō hē shuǐ, duō xiū xí."

chat:
  conversations:
    - id: doctor-1-front-desk
      title:
        en: "At the Front Desk"
        zh: "掛號"
      messages:
        - role: partner
          text:
            en: "Hello, is this your first visit?"
            zh: "你好，第一次來嗎？"
          pinyin: "nǐ hǎo, dì yī cì lái ma?"
        - role: user
          text:
            en: "Yes, I'd like to register."
            zh: "對，我想掛號。"
          pinyin: "duì, wǒ xiǎng guà hào."
        - role: partner
          text:
            en: "OK, your health insurance card, please."
            zh: "好，請給我健保卡。"
          pinyin: "hǎo, qǐng gěi wǒ jiàn bǎo kǎ."
        - role: user
          text:
            en: "Here it is. I don't have an appointment today. Is that OK?"
            zh: "在這裡。我今天沒有預約，可以嗎？"
          pinyin: "zài zhè lǐ. wǒ jīn tiān méi yǒu yù yuē, kě yǐ ma?"
        - role: partner
          text:
            en: "Yes. There are five people ahead of you. Please fill in this form first."
            zh: "可以，你前面還有五個人。請先填這張表。"
          pinyin: "kě yǐ, nǐ qián miàn hái yǒu wǔ ge rén. qǐng xiān tián zhè zhāng biǎo."
        - role: user
          text:
            en: "OK. How much is the registration fee?"
            zh: "好。掛號費多少錢？"
          pinyin: "hǎo. guà hào fèi duō shǎo qián?"
        - role: partner
          text:
            en: "150. You can pay after you see the doctor."
            zh: "一百五十塊，看完再付就好。"
          pinyin: "yì bǎi wǔ shí kuài, kàn wán zài fù jiù hǎo."
        - role: user
          text:
            en: "OK, thanks."
            zh: "好，謝謝。"
          pinyin: "hǎo, xiè xie."

    - id: doctor-2-cold
      title:
        en: "I Have a Cold"
        zh: "我感冒了"
      messages:
        - role: partner
          text:
            en: "Hello. What's bothering you today?"
            zh: "你好，今天哪裡不舒服？"
          pinyin: "nǐ hǎo, jīn tiān nǎ lǐ bù shū fú?"
        - role: user
          text:
            en: "I have a cold. My throat hurts, and I keep coughing."
            zh: "我感冒了，喉嚨痛，也一直咳嗽。"
          pinyin: "wǒ gǎn mào le, hóu lóng tòng, yě yì zhí ké sòu."
        - role: partner
          text:
            en: "For how long? Do you have a fever?"
            zh: "多久了？有沒有發燒？"
          pinyin: "duō jiǔ le? yǒu méi yǒu fā shāo?"
        - role: user
          text:
            en: "Three days. I had a slight fever last night."
            zh: "三天了。昨天晚上有一點發燒。"
          pinyin: "sān tiān le. zuó tiān wǎn shàng yǒu yì diǎn fā shāo."
        - role: partner
          text:
            en: "Open your mouth, let me look. Your throat is a little red."
            zh: "嘴巴張開，我看一下。喉嚨有點紅。"
          pinyin: "zuǐ ba zhāng kāi, wǒ kàn yí xià. hóu lóng yǒu diǎn hóng."
        - role: user
          text:
            en: "Doctor, I'm allergic to aspirin."
            zh: "醫生，我對阿斯匹靈過敏。"
          pinyin: "yī shēng, wǒ duì ā sī pī líng guò mǐn."
        - role: partner
          text:
            en: "OK, I'll give you something else. Three times a day, after meals."
            zh: "好，我開別的藥給你。一天吃三次，飯後吃。"
          pinyin: "hǎo, wǒ kāi bié de yào gěi nǐ. yì tiān chī sān cì, fàn hòu chī."
        - role: user
          text:
            en: "OK. Anything else I should watch out for?"
            zh: "好的。還要注意什麼嗎？"
          pinyin: "hǎo de. hái yào zhù yì shén me ma?"
        - role: partner
          text:
            en: "Drink more water, get more rest, and no cold drinks."
            zh: "多喝水、多休息，不要喝冰的。"
          pinyin: "duō hē shuǐ, duō xiū xí, bú yào hē bīng de."
        - role: user
          text:
            en: "Got it. Thank you, doctor!"
            zh: "我知道了，謝謝醫生！"
          pinyin: "wǒ zhī dào le, xiè xie yī shēng!"

    - id: doctor-3-pharmacy
      title:
        en: "At the Pharmacy"
        zh: "在藥局"
      messages:
        - role: partner
          text:
            en: "Hi, do you have a prescription?"
            zh: "你好，有藥單嗎？"
          pinyin: "nǐ hǎo, yǒu yào dān ma?"
        - role: user
          text:
            en: "No. I have diarrhea. Is there any medicine I can take?"
            zh: "沒有。我拉肚子，有沒有藥可以吃？"
          pinyin: "méi yǒu. wǒ lā dù zi, yǒu méi yǒu yào kě yǐ chī?"
        - role: partner
          text:
            en: "When did it start? Do you have a headache?"
            zh: "從什麼時候開始的？會不會頭痛？"
          pinyin: "cóng shén me shí hòu kāi shǐ de? huì bú huì tóu tòng?"
        - role: user
          text:
            en: "Since yesterday. No headache, but I don't have much energy."
            zh: "從昨天開始。不會頭痛，可是沒什麼力氣。"
          pinyin: "cóng zuó tiān kāi shǐ. bú huì tóu tòng, kě shì méi shén me lì qì."
        - role: partner
          text:
            en: "Take this twice a day. If you're not better tomorrow, see a doctor."
            zh: "這個藥一天吃兩次。如果明天還沒好，要去看醫生喔。"
          pinyin: "zhè ge yào yì tiān chī liǎng cì. rú guǒ míng tiān hái méi hǎo, yào qù kàn yī shēng o."
        - role: user
          text:
            en: "OK. Do I take the medicine before or after meals?"
            zh: "好。飯前還是飯後吃藥？"
          pinyin: "hǎo. fàn qián hái shì fàn hòu chī yào?"
        - role: partner
          text:
            en: "After meals. And eat light food for a few days."
            zh: "飯後吃。這幾天吃清淡一點。"
          pinyin: "fàn hòu chī. zhè jǐ tiān chī qīng dàn yì diǎn."
        - role: user
          text:
            en: "OK, thank you."
            zh: "好，謝謝你。"
          pinyin: "hǎo, xiè xie nǐ."

quiz:
  questionsPerRound: 5
  xpReward: 20
  # Fill-in-the-blank questions. Each answer must equal a word.zh above.
  cloze:
    - sentence: "我不舒服，下班要去___。"
      options: ["看醫生", "健保卡", "感冒", "多休息"]
      answer: "看醫生"
      explain:
        en: "Feeling unwell, so you go to see a doctor: 看醫生."
    - sentence: "到了診所，要先在櫃台___。"
      options: ["掛號", "過敏", "發燒", "咳嗽"]
      answer: "掛號"
      explain:
        en: "The first thing at a clinic's front desk is registering: 掛號."
    - sentence: "看醫生要記得帶___。"
      options: ["健保卡", "藥局", "診所", "過敏"]
      answer: "健保卡"
      explain:
        en: "Always bring your health insurance card: 健保卡."
    - sentence: "醫生問：你今天___？"
      options: ["哪裡不舒服", "多休息", "吃藥", "掛號"]
      answer: "哪裡不舒服"
      explain:
        en: "Doctors start by asking what's wrong: 哪裡不舒服."
    - sentence: "我量了體溫，三十八度半，在___。"
      options: ["發燒", "咳嗽", "拉肚子", "過敏"]
      answer: "發燒"
      explain:
        en: "38.5°C is a fever: 發燒."
    - sentence: "我對花生___，不能吃花生。"
      options: ["過敏", "感冒", "頭痛", "發燒"]
      answer: "過敏"
      explain:
        en: "我對 + thing + 過敏 = I'm allergic to it."
    - sentence: "記得飯後___，一天三次。"
      options: ["吃藥", "掛號", "看醫生", "多休息"]
      answer: "吃藥"
      explain:
        en: "After meals, three times a day: that's how you take medicine (吃藥)."
    - sentence: "醫生說多喝水、___，很快就會好。"
      options: ["多休息", "過敏", "掛號", "藥局"]
      answer: "多休息"
      explain:
        en: "多喝水，多休息 is the doctor's standard advice."
`,No=`# Chapter: Taiwan Mandarin Beginner 8 - Weekend Small Talk
# Monday and Friday chats with coworkers: how was your weekend, any plans,
# reacting (really? so jealous!) and accepting an invitation.
meta:
  id: zh-weekend-small-talk
  title:
    en: "Weekend Small Talk"
    ja: "同僚と週末の雑談"
    zh: "跟同事聊週末"
  description:
    en: "Ask coworkers about their weekend, share your plans, react naturally and say yes to an invitation."
    ja: "同僚に週末のことを聞き、予定を話し、自然にあいづちを打って誘いに乗ります。"
    zh: "問同事週末過得怎麼樣、聊計畫，自然地回應，答應邀約。"
  icon: "weekend"
  order: 8
  level: beginner

words:
  - id: zhoumo
    word:
      en: "weekend"
      zh: "週末"
    pinyin: "zhōu mò"
    description:
      en: "Weekend. In everyday Taiwan speech Saturday and Sunday are often 禮拜六 and 禮拜天."
      zh: "禮拜六和禮拜天。"
    sentence:
      en: "This weekend I want to get a good sleep."
      zh: "這個週末我想好好睡覺。"
    sentencePinyin: "zhè ge zhōu mò wǒ xiǎng hǎo hǎo shuì jiào."

  - id: zhoumo-you-shenme-jihua
    word:
      en: "any plans for the weekend"
      zh: "週末有什麼計畫"
    pinyin: "zhōu mò yǒu shén me jì huà"
    description:
      en: "The Friday question. Time words go near the front: ✗ 你有什麼計畫週末 → ✓ 你週末有什麼計畫？"
      zh: "問別人週末要做什麼。"
    sentence:
      en: "Do you have any plans this weekend?"
      zh: "你這個週末有什麼計畫？"
    sentencePinyin: "nǐ zhè ge zhōu mò yǒu shén me jì huà?"

  - id: zhoumo-guo-de-zenmeyang
    word:
      en: "how was your weekend"
      zh: "週末過得怎麼樣"
    pinyin: "zhōu mò guò de zěn me yàng"
    description:
      en: "The Monday question. 得 links the verb 過 (spend) to how it went. ✗ 週末過的怎麼樣 uses the wrong de."
      zh: "問別人週末好不好玩。"
    sentence:
      en: "Morning! How was your weekend?"
      zh: "早安！你週末過得怎麼樣？"
    sentencePinyin: "zǎo ān! nǐ zhōu mò guò de zěn me yàng?"

  - id: hai-bucuo
    word:
      en: "pretty good"
      zh: "還不錯"
    pinyin: "hái bú cuò"
    description:
      en: "The safe, friendly answer to any 怎麼樣 question. Add one detail to keep the chat going."
      zh: "表示還可以，不錯。"
    sentence:
      en: "Pretty good. I had dinner at a friend's place."
      zh: "還不錯，我去朋友家吃飯。"
    sentencePinyin: "hái bú cuò, wǒ qù péng yǒu jiā chī fàn."

  - id: zai-jia-shuafei
    word:
      en: "to laze around at home"
      zh: "在家耍廢"
    pinyin: "zài jiā shuǎ fèi"
    description:
      en: "Taiwan slang for spending the day doing nothing at home. Friendly and a little funny."
      zh: "在家什麼事都不做，很放鬆。"
    sentence:
      en: "I lazed around at home the whole weekend."
      zh: "我整個週末都在家耍廢。"
    sentencePinyin: "wǒ zhěng ge zhōu mò dōu zài jiā shuǎ fèi."

  - id: chuqu-wan
    word:
      en: "to go out and have fun"
      zh: "出去玩"
    pinyin: "chū qù wán"
    description:
      en: "玩 covers trips, outings and hanging out, not just 'play'."
      zh: "離開家去玩。"
    sentence:
      en: "The weather's great. Let's go out!"
      zh: "天氣很好，我們出去玩吧！"
    sentencePinyin: "tiān qì hěn hǎo, wǒ men chū qù wán ba!"

  - id: pashan
    word:
      en: "to go hiking"
      zh: "爬山"
    pinyin: "pá shān"
    description:
      en: "Literally 'climb mountain'. Very popular in Taiwan; there are trails right inside the cities."
      zh: "走路到山上。"
    sentence:
      en: "We're going hiking on Sunday morning."
      zh: "我們禮拜天早上去爬山。"
    sentencePinyin: "wǒ men lǐ bài tiān zǎo shàng qù pá shān."

  - id: kan-dianying
    word:
      en: "to watch a movie"
      zh: "看電影"
    pinyin: "kàn diàn yǐng"
    description:
      en: "Movies take the measure word 部. ✗ 看一電影 → ✓ 看一部電影."
      zh: "去電影院或在家看電影。"
    sentence:
      en: "On Saturday I'm going to a movie with friends."
      zh: "我禮拜六跟朋友去看電影。"
    sentencePinyin: "wǒ lǐ bài liù gēn péng yǒu qù kàn diàn yǐng."

  - id: qu-nali-wan
    word:
      en: "where did you go"
      zh: "去哪裡玩"
    pinyin: "qù nǎ lǐ wán"
    description:
      en: "Asks where someone went for fun. Add 了 at the end for something already done: 你去哪裡玩了？"
      zh: "問別人去什麼地方玩。"
    sentence:
      en: "Where did you go on this break?"
      zh: "你這次放假去哪裡玩？"
    sentencePinyin: "nǐ zhè cì fàng jià qù nǎ lǐ wán?"

  - id: hao-lei
    word:
      en: "so tired"
      zh: "好累"
    pinyin: "hǎo lèi"
    description:
      en: "好 + adjective = 'so …' in casual speech. 喔 at the end makes it sound softer."
      zh: "非常累。"
    sentence:
      en: "Two days of moving house. I'm so tired."
      zh: "搬家搬了兩天，好累喔。"
    sentencePinyin: "bān jiā bān le liǎng tiān, hǎo lèi o."

  - id: hao-xianmu
    word:
      en: "so jealous"
      zh: "好羨慕"
    pinyin: "hǎo xiàn mù"
    description:
      en: "A friendly reaction when a coworker had a great weekend. Not negative at all."
      zh: "很希望自己也可以那樣。"
    sentence:
      en: "You went to Kenting? So jealous!"
      zh: "你去墾丁玩？好羨慕喔！"
    sentencePinyin: "nǐ qù Kěn dīng wán? hǎo xiàn mù o!"

  - id: yiqi
    word:
      en: "together"
      zh: "一起"
    pinyin: "yì qǐ"
    description:
      en: "Goes before the verb. ✗ 去一起 → ✓ 一起去. 要不要一起…？ is the usual invitation."
      zh: "跟別人做同一件事。"
    sentence:
      en: "Want to grab dinner together after work?"
      zh: "下班要不要一起去吃飯？"
    sentencePinyin: "xià bān yào bú yào yì qǐ qù chī fàn?"

  - id: xiaci
    word:
      en: "next time"
      zh: "下次"
    pinyin: "xià cì"
    description:
      en: "下次再約 politely puts an invitation off without saying no."
      zh: "以後的那一次。"
    sentence:
      en: "I'm busy this time. Let's make it next time."
      zh: "這次我沒空，下次再約吧。"
    sentencePinyin: "zhè cì wǒ méi kòng, xià cì zài yuē ba."

  - id: hao-a
    word:
      en: "sure!"
      zh: "好啊"
    pinyin: "hǎo a"
    description:
      en: "The usual way to accept an invitation. Plain 好 alone can sound flat."
      zh: "答應別人。"
    sentence:
      en: "Sure, I want to go too!"
      zh: "好啊，我也想去！"
    sentencePinyin: "hǎo a, wǒ yě xiǎng qù!"

  - id: zhende-ma
    word:
      en: "really?"
      zh: "真的嗎"
    pinyin: "zhēn de ma"
    description:
      en: "Shows interest and keeps the conversation going. Say it with a rising, surprised voice."
      zh: "聽到意外的事情時說。"
    sentence:
      en: "Really? You went to Japan on your own?"
      zh: "真的嗎？你一個人去日本？"
    sentencePinyin: "zhēn de ma? nǐ yí ge rén qù Rì běn?"

chat:
  conversations:
    - id: weekend-1-monday
      title:
        en: "Monday Morning"
        zh: "週一早上"
      messages:
        - role: partner
          text:
            en: "Morning! How was your weekend?"
            zh: "早！週末過得怎麼樣？"
          pinyin: "zǎo! zhōu mò guò de zěn me yàng?"
        - role: user
          text:
            en: "Pretty good! I went hiking. And you?"
            zh: "還不錯！我去爬山了。你呢？"
          pinyin: "hái bú cuò! wǒ qù pá shān le. nǐ ne?"
        - role: partner
          text:
            en: "I just lazed around at home and binge-watched a show all day."
            zh: "我都在家耍廢，看了一整天的劇。"
          pinyin: "wǒ dōu zài jiā shuǎ fèi, kàn le yì zhěng tiān de jù."
        - role: user
          text:
            en: "So jealous! I'm so tired after the hike."
            zh: "好羨慕喔！我爬完山好累。"
          pinyin: "hǎo xiàn mù o! wǒ pá wán shān hǎo lèi."
        - role: partner
          text:
            en: "Which mountain did you climb?"
            zh: "你去爬哪座山？"
          pinyin: "nǐ qù pá nǎ zuò shān?"
        - role: user
          text:
            en: "Elephant Mountain. The night view from the top is beautiful."
            zh: "象山。上面的夜景很漂亮。"
          pinyin: "Xiàng shān. shàng miàn de yè jǐng hěn piào liàng."
        - role: partner
          text:
            en: "Really? I want to go next time too."
            zh: "真的嗎？下次我也想去。"
          pinyin: "zhēn de ma? xià cì wǒ yě xiǎng qù."
        - role: user
          text:
            en: "Sure, let's go together next time!"
            zh: "好啊，下次一起去！"
          pinyin: "hǎo a, xià cì yì qǐ qù!"

    - id: weekend-2-friday
      title:
        en: "Friday Plans"
        zh: "週五下班前"
      messages:
        - role: partner
          text:
            en: "Finally, it's Friday! Any plans for the weekend?"
            zh: "終於禮拜五了！你週末有什麼計畫？"
          pinyin: "zhōng yú lǐ bài wǔ le! nǐ zhōu mò yǒu shén me jì huà?"
        - role: user
          text:
            en: "I want to watch a movie with friends. And you?"
            zh: "我想跟朋友去看電影。你呢？"
          pinyin: "wǒ xiǎng gēn péng yǒu qù kàn diàn yǐng. nǐ ne?"
        - role: partner
          text:
            en: "I'm going back to Tainan to see my parents."
            zh: "我要回台南看我爸媽。"
          pinyin: "wǒ yào huí Tái nán kàn wǒ bà mā."
        - role: user
          text:
            en: "Really? The street food in Tainan is so good!"
            zh: "真的嗎？台南的小吃很好吃！"
          pinyin: "zhēn de ma? Tái nán de xiǎo chī hěn hǎo chī!"
        - role: partner
          text:
            en: "Yeah, I eat too much every time I go back."
            zh: "對啊，我每次回去都吃太多。"
          pinyin: "duì a, wǒ měi cì huí qù dōu chī tài duō."
        - role: user
          text:
            en: "So jealous! Eat some extra for me."
            zh: "好羨慕！幫我多吃一點。"
          pinyin: "hǎo xiàn mù! bāng wǒ duō chī yì diǎn."
        - role: partner
          text:
            en: "Ha ha, no problem. Have a nice weekend!"
            zh: "哈哈，沒問題。週末愉快！"
          pinyin: "hā ha, méi wèn tí. zhōu mò yú kuài!"
        - role: user
          text:
            en: "You too. See you next week!"
            zh: "你也是，下禮拜見！"
          pinyin: "nǐ yě shì, xià lǐ bài jiàn!"

    - id: weekend-3-lunch
      title:
        en: "Lunch Invite"
        zh: "約吃午餐"
      messages:
        - role: partner
          text:
            en: "Want to get lunch together?"
            zh: "中午要不要一起去吃飯？"
          pinyin: "zhōng wǔ yào bú yào yì qǐ qù chī fàn?"
        - role: user
          text:
            en: "Sure! Where do you want to eat?"
            zh: "好啊！要去哪裡吃？"
          pinyin: "hǎo a! yào qù nǎ lǐ chī?"
        - role: partner
          text:
            en: "A new ramen place just opened downstairs."
            zh: "公司樓下新開了一家拉麵店。"
          pinyin: "gōng sī lóu xià xīn kāi le yì jiā lā miàn diàn."
        - role: user
          text:
            en: "Great! By the way, where did you go over the long weekend?"
            zh: "讚！對了，連假你去哪裡玩了？"
          pinyin: "zàn! duì le, lián jià nǐ qù nǎ lǐ wán le?"
        - role: partner
          text:
            en: "My whole family went to Hualien. The sea was beautiful, but the drive was so tiring."
            zh: "我們全家去花蓮，海很美，可是開車好累。"
          pinyin: "wǒ men quán jiā qù Huā lián, hǎi hěn měi, kě shì kāi chē hǎo lèi."
        - role: user
          text:
            en: "So jealous! I've never been to Hualien."
            zh: "好羨慕！我還沒去過花蓮。"
          pinyin: "hǎo xiàn mù! wǒ hái méi qù guò Huā lián."
        - role: partner
          text:
            en: "Really? We could go together next time."
            zh: "真的嗎？下次可以一起去啊。"
          pinyin: "zhēn de ma? xià cì kě yǐ yì qǐ qù a."
        - role: user
          text:
            en: "Sure, it's a deal!"
            zh: "好啊，一言為定！"
          pinyin: "hǎo a, yì yán wéi dìng!"

quiz:
  questionsPerRound: 5
  xpReward: 20
  # Fill-in-the-blank questions. Each answer must equal a word.zh above.
  cloze:
    - sentence: "A：你___？ B：還不錯，我去爬山了。"
      options: ["週末過得怎麼樣", "週末有什麼計畫", "去哪裡玩", "真的嗎"]
      answer: "週末過得怎麼樣"
      explain:
        en: "The answer is about a weekend that already happened, so ask 週末過得怎麼樣."
    - sentence: "A：週末有什麼計畫？ B：沒有，我想___。"
      options: ["在家耍廢", "好羨慕", "真的嗎", "下次"]
      answer: "在家耍廢"
      explain:
        en: "No plans, so you'll laze around at home: 在家耍廢."
    - sentence: "A：我去日本玩了一個禮拜。 B：___！"
      options: ["好羨慕", "好累", "在家耍廢", "週末"]
      answer: "好羨慕"
      explain:
        en: "A friendly reaction to someone's great trip: 好羨慕 (so jealous)."
    - sentence: "A：要不要一起去吃飯？ B：___，我也餓了。"
      options: ["好啊", "真的嗎", "下次", "好累"]
      answer: "好啊"
      explain:
        en: "Accepting an invitation: 好啊."
    - sentence: "這次我沒空，___再約吧。"
      options: ["下次", "一起", "真的嗎", "好啊"]
      answer: "下次"
      explain:
        en: "Putting it off politely: 下次再約 (let's make it next time)."
    - sentence: "下班要不要___去看電影？"
      options: ["一起", "下次", "好啊", "真的嗎"]
      answer: "一起"
      explain:
        en: "要不要一起 + verb is the usual invitation."
    - sentence: "我昨天爬了五個小時的山，___喔。"
      options: ["好累", "好羨慕", "好啊", "還不錯"]
      answer: "好累"
      explain:
        en: "Five hours of hiking makes you tired: 好累."
    - sentence: "A：我下個月要結婚了！ B：___？恭喜你！"
      options: ["真的嗎", "好累", "在家耍廢", "週末"]
      answer: "真的嗎"
      explain:
        en: "Surprising news gets 真的嗎 (really?)."
`,Do=`# Pre-Lesson: Chinese Tones
meta:
  id: pinyin-01-tones
  title:
    en: "The Four Tones"
    ja: "四声"
    zh: "四聲"
  description:
    en: "Learn the four tones and the neutral tone of Taiwan Mandarin"
    ja: "中国語の四声と軽声を学びましょう"
    zh: "學習華語的四聲和輕聲"
  icon: "聲"
  order: 0.1
  level: foundation
  type: pre-lesson
  group:
    en: "Pinyin"
    ja: "ピンイン"
    zh: "拼音"
  estimatedMinutes: 15
  prerequisite: null

characters:
  - id: tone1
    char: "ā"
    reading: "First tone (high flat)"
    romaji: "ā"
    tone: 1
    tone_description:
      en: "High and level, like singing a sustained note"
      ja: "高くて平らな音、持続する音符のように"
    audio_hint: "High flat pitch, like 'maaaah'"
    examples:
      - word: "媽"
        reading: "mā"
        meaning: { en: "mother", ja: "お母さん", zh: "媽媽" }
      - word: "他"
        reading: "tā"
        meaning: { en: "he/him", ja: "彼", zh: "他" }

  - id: tone2
    char: "á"
    reading: "Second tone (rising)"
    romaji: "á"
    tone: 2
    tone_description:
      en: "Rising pitch, like asking 'huh?' in surprise"
      ja: "上昇する音、驚いて「え？」と言うように"
    audio_hint: "Rising pitch, like a surprised 'what?'"
    examples:
      - word: "麻"
        reading: "má"
        meaning: { en: "hemp / numb", ja: "麻 / しびれ", zh: "麻" }
      - word: "人"
        reading: "rén"
        meaning: { en: "person", ja: "人", zh: "人" }

  - id: tone3
    char: "ǎ"
    reading: "Third tone (dipping)"
    romaji: "ǎ"
    tone: 3
    tone_description:
      en: "Dips low then rises, like a drawn-out 'well...'"
      ja: "低く下がってから上がる音、「えーと…」のように"
    audio_hint: "Low dipping pitch, like a thoughtful 'hmm'"
    examples:
      - word: "馬"
        reading: "mǎ"
        meaning: { en: "horse", ja: "馬", zh: "馬" }
      - word: "你"
        reading: "nǐ"
        meaning: { en: "you", ja: "あなた", zh: "你" }

  - id: tone4
    char: "à"
    reading: "Fourth tone (falling)"
    romaji: "à"
    tone: 4
    tone_description:
      en: "Sharp falling pitch, like a firm command 'Stop!'"
      ja: "鋭く下降する音、「やめろ！」のような命令口調"
    audio_hint: "Sharp falling pitch, like an angry 'no!'"
    examples:
      - word: "罵"
        reading: "mà"
        meaning: { en: "to scold", ja: "叱る", zh: "罵" }
      - word: "大"
        reading: "dà"
        meaning: { en: "big", ja: "大きい", zh: "大" }

  - id: tone0
    char: "a"
    reading: "Neutral tone (light)"
    romaji: "a"
    tone: 0
    tone_description:
      en: "Light and short, unstressed — like a quick afterthought"
      ja: "軽くて短い、アクセントのない音"
    audio_hint: "Light and quick, no strong pitch"
    examples:
      - word: "嗎"
        reading: "ma"
        meaning: { en: "question particle", ja: "疑問の助詞", zh: "嗎（疑問助詞）" }
      - word: "的"
        reading: "de"
        meaning: { en: "possessive particle", ja: "の（所有格）", zh: "的（助詞）" }

words: []

grid:
  columns: 5
  groupBy: "tone"

matching:
  pairs: 5
  modes:
    - "char_to_reading"
    - "audio_to_char"

quiz:
  questionsPerRound: 10
  xpReward: 15
  questionTypes:
    - "char_to_reading"
    - "reading_to_char"
    - "audio_to_char"
    - "tone_id"
`,Yo=`# Pre-Lesson: Pinyin Initials (Group 1)
meta:
  id: pinyin-02-initials
  title:
    en: "Pinyin Initials: b, p, m, f, d, t, n, l"
    ja: "ピンイン声母：b, p, m, f, d, t, n, l"
    zh: "拼音聲母：b, p, m, f, d, t, n, l"
  description:
    en: "Learn the 8 most common pinyin initials"
    ja: "最も一般的な8つのピンイン声母を学びましょう"
    zh: "學習8個最常見的拼音聲母"
  icon: "b"
  order: 0.2
  level: foundation
  type: pre-lesson
  group:
    en: "Pinyin"
    ja: "ピンイン"
    zh: "拼音"
  estimatedMinutes: 15
  prerequisite: pinyin-01-tones

characters:
  - id: b
    char: "b"
    reading: "b as in 'boy'"
    romaji: "b"
    audio_hint: "Like English 'b' in 'boy', but unaspirated"
    examples:
      - word: "爸"
        reading: "bà"
        meaning: { en: "father", ja: "お父さん", zh: "爸爸" }
      - word: "不"
        reading: "bù"
        meaning: { en: "not / no", ja: "〜ない", zh: "不" }

  - id: p
    char: "p"
    reading: "p as in 'park'"
    romaji: "p"
    audio_hint: "Like English 'p' in 'park', with a puff of air"
    examples:
      - word: "朋"
        reading: "péng"
        meaning: { en: "friend", ja: "友", zh: "朋（友）" }
      - word: "跑"
        reading: "pǎo"
        meaning: { en: "to run", ja: "走る", zh: "跑" }

  - id: m
    char: "m"
    reading: "m as in 'mother'"
    romaji: "m"
    audio_hint: "Like English 'm' in 'mother'"
    examples:
      - word: "媽"
        reading: "mā"
        meaning: { en: "mother", ja: "お母さん", zh: "媽媽" }
      - word: "貓"
        reading: "māo"
        meaning: { en: "cat", ja: "猫", zh: "貓" }

  - id: f
    char: "f"
    reading: "f as in 'fun'"
    romaji: "f"
    audio_hint: "Like English 'f' in 'fun'"
    examples:
      - word: "飛"
        reading: "fēi"
        meaning: { en: "to fly", ja: "飛ぶ", zh: "飛" }
      - word: "飯"
        reading: "fàn"
        meaning: { en: "rice / meal", ja: "ご飯", zh: "飯" }

  - id: d
    char: "d"
    reading: "d as in 'do'"
    romaji: "d"
    audio_hint: "Like English 'd' in 'do', but unaspirated"
    examples:
      - word: "大"
        reading: "dà"
        meaning: { en: "big", ja: "大きい", zh: "大" }
      - word: "的"
        reading: "de"
        meaning: { en: "possessive particle", ja: "の（所有格）", zh: "的" }

  - id: t
    char: "t"
    reading: "t as in 'top'"
    romaji: "t"
    audio_hint: "Like English 't' in 'top', with a puff of air"
    examples:
      - word: "他"
        reading: "tā"
        meaning: { en: "he / him", ja: "彼", zh: "他" }
      - word: "天"
        reading: "tiān"
        meaning: { en: "sky / day", ja: "空／日", zh: "天" }

  - id: "n"
    char: "n"
    reading: "n as in 'no'"
    romaji: "n"
    audio_hint: "Like English 'n' in 'no'"
    examples:
      - word: "你"
        reading: "nǐ"
        meaning: { en: "you", ja: "あなた", zh: "你" }
      - word: "女"
        reading: "nǚ"
        meaning: { en: "woman / female", ja: "女", zh: "女" }

  - id: l
    char: "l"
    reading: "l as in 'love'"
    romaji: "l"
    audio_hint: "Like English 'l' in 'love'"
    examples:
      - word: "老"
        reading: "lǎo"
        meaning: { en: "old", ja: "古い／老いた", zh: "老" }
      - word: "六"
        reading: "liù"
        meaning: { en: "six", ja: "六", zh: "六" }

words: []

grid:
  columns: 4
  groupBy: "row"

matching:
  pairs: 5
  modes:
    - "char_to_reading"
    - "audio_to_char"

quiz:
  questionsPerRound: 8
  xpReward: 15
  questionTypes:
    - "char_to_reading"
    - "reading_to_char"
    - "audio_to_char"
`,Fo=`# Pre-Lesson: Pinyin Finals (Common)
meta:
  id: pinyin-03-finals
  title:
    en: "Pinyin Finals: a, o, e, i, u, ü, ai, ei"
    ja: "ピンイン韻母：a, o, e, i, u, ü, ai, ei"
    zh: "拼音韻母：a, o, e, i, u, ü, ai, ei"
  description:
    en: "Learn the 8 most common pinyin finals"
    ja: "最も一般的な8つのピンイン韻母を学びましょう"
    zh: "學習8個最常見的拼音韻母"
  icon: "a"
  order: 0.3
  level: foundation
  type: pre-lesson
  group:
    en: "Pinyin"
    ja: "ピンイン"
    zh: "拼音"
  estimatedMinutes: 15
  prerequisite: pinyin-02-initials

characters:
  - id: final-a
    char: "a"
    reading: "a as in 'father'"
    romaji: "a"
    audio_hint: "Open mouth wide, like 'ah' at the doctor"
    examples:
      - word: "大"
        reading: "dà"
        meaning: { en: "big", ja: "大きい", zh: "大" }
      - word: "他"
        reading: "tā"
        meaning: { en: "he / him", ja: "彼", zh: "他" }

  - id: final-o
    char: "o"
    reading: "o as in 'more'"
    romaji: "o"
    audio_hint: "Rounded lips, like 'aw' in 'law'"
    examples:
      - word: "多"
        reading: "duō"
        meaning: { en: "many / much", ja: "多い", zh: "多" }
      - word: "我"
        reading: "wǒ"
        meaning: { en: "I / me", ja: "私", zh: "我" }

  - id: final-e
    char: "e"
    reading: "e as in 'duh'"
    romaji: "e"
    audio_hint: "Unrounded, like the 'u' in 'but' — not like English 'e'"
    examples:
      - word: "喝"
        reading: "hē"
        meaning: { en: "to drink", ja: "飲む", zh: "喝" }
      - word: "的"
        reading: "de"
        meaning: { en: "possessive particle", ja: "の（所有格）", zh: "的" }

  - id: final-i
    char: "i"
    reading: "i as in 'see'"
    romaji: "i"
    audio_hint: "Like 'ee' in 'see' — stretch your lips wide"
    examples:
      - word: "你"
        reading: "nǐ"
        meaning: { en: "you", ja: "あなた", zh: "你" }
      - word: "一"
        reading: "yī"
        meaning: { en: "one", ja: "一", zh: "一" }

  - id: final-u
    char: "u"
    reading: "u as in 'food'"
    romaji: "u"
    audio_hint: "Like 'oo' in 'food' — round your lips"
    examples:
      - word: "不"
        reading: "bù"
        meaning: { en: "not / no", ja: "〜ない", zh: "不" }
      - word: "五"
        reading: "wǔ"
        meaning: { en: "five", ja: "五", zh: "五" }

  - id: final-v
    char: "ü"
    reading: "ü as in French 'tu'"
    romaji: "ü"
    audio_hint: "Say 'ee' but round your lips like 'oo' — unique to Chinese"
    examples:
      - word: "女"
        reading: "nǚ"
        meaning: { en: "woman / female", ja: "女", zh: "女" }
      - word: "綠"
        reading: "lǜ"
        meaning: { en: "green", ja: "緑", zh: "綠" }

  - id: final-ai
    char: "ai"
    reading: "ai as in 'eye'"
    romaji: "ai"
    audio_hint: "Like the English word 'eye' — a + i glide"
    examples:
      - word: "愛"
        reading: "ài"
        meaning: { en: "love", ja: "愛", zh: "愛" }
      - word: "太"
        reading: "tài"
        meaning: { en: "too (much)", ja: "〜すぎる", zh: "太" }

  - id: final-ei
    char: "ei"
    reading: "ei as in 'hey'"
    romaji: "ei"
    audio_hint: "Like 'ay' in 'hey' — e + i glide"
    examples:
      - word: "誰"
        reading: "shéi"
        meaning: { en: "who", ja: "誰", zh: "誰" }
      - word: "北"
        reading: "běi"
        meaning: { en: "north", ja: "北", zh: "北" }

words: []

grid:
  columns: 4
  groupBy: "row"

matching:
  pairs: 5
  modes:
    - "char_to_reading"
    - "audio_to_char"

quiz:
  questionsPerRound: 8
  xpReward: 15
  questionTypes:
    - "char_to_reading"
    - "reading_to_char"
    - "audio_to_char"
`;function Bo(t){return t&&t.__esModule&&Object.prototype.hasOwnProperty.call(t,"default")?t.default:t}var F={},Dn={},un={},He;function Tn(){if(He)return un;He=1;function t(c){return typeof c>"u"||c===null}function u(c){return typeof c=="object"&&c!==null}function z(c){return Array.isArray(c)?c:t(c)?[]:[c]}function d(c,p){if(p){const x=Object.keys(p);for(let o=0,a=x.length;o<a;o+=1){const j=x[o];c[j]=p[j]}}return c}function s(c,p){let x="";for(let o=0;o<p;o+=1)x+=c;return x}function y(c){return c===0&&Number.NEGATIVE_INFINITY===1/c}return un.isNothing=t,un.isObject=u,un.toArray=z,un.repeat=s,un.isNegativeZero=y,un.extend=d,un}var Qn,Me;function An(){if(Me)return Qn;Me=1;function t(z,d){let s="";const y=z.reason||"(unknown reason)";return z.mark?(z.mark.name&&(s+='in "'+z.mark.name+'" '),s+="("+(z.mark.line+1)+":"+(z.mark.column+1)+")",!d&&z.mark.snippet&&(s+=`

`+z.mark.snippet),y+" "+s):y}function u(z,d){Error.call(this),this.name="YAMLException",this.reason=z,this.mark=d,this.message=t(this,!1),Error.captureStackTrace?Error.captureStackTrace(this,this.constructor):this.stack=new Error().stack||""}return u.prototype=Object.create(Error.prototype),u.prototype.constructor=u,u.prototype.toString=function(d){return this.name+": "+t(this,d)},Qn=u,Qn}var $n,Oe;function Ko(){if(Oe)return $n;Oe=1;const t=Tn();function u(s,y,c,p,x){let o="",a="";const j=Math.floor(x/2)-1;return p-y>j&&(o=" ... ",y=p-j+o.length),c-p>j&&(a=" ...",c=p+j-a.length),{str:o+s.slice(y,c).replace(/\t/g,"→")+a,pos:p-y+o.length}}function z(s,y){return t.repeat(" ",y-s.length)+s}function d(s,y){if(y=Object.create(y||null),!s.buffer)return null;y.maxLength||(y.maxLength=79),typeof y.indent!="number"&&(y.indent=1),typeof y.linesBefore!="number"&&(y.linesBefore=3),typeof y.linesAfter!="number"&&(y.linesAfter=2);const c=/\r?\n|\r|\0/g,p=[0],x=[];let o,a=-1;for(;o=c.exec(s.buffer);)x.push(o.index),p.push(o.index+o[0].length),s.position<=o.index&&a<0&&(a=p.length-2);a<0&&(a=p.length-1);let j="";const _=Math.min(s.line+y.linesAfter,x.length).toString().length,C=y.maxLength-(y.indent+_+3);for(let M=1;M<=y.linesBefore&&!(a-M<0);M++){const P=u(s.buffer,p[a-M],x[a-M],s.position-(p[a]-p[a-M]),C);j=t.repeat(" ",y.indent)+z((s.line-M+1).toString(),_)+" | "+P.str+`
`+j}const G=u(s.buffer,p[a],x[a],s.position,C);j+=t.repeat(" ",y.indent)+z((s.line+1).toString(),_)+" | "+G.str+`
`,j+=t.repeat("-",y.indent+_+3+G.pos)+`^
`;for(let M=1;M<=y.linesAfter&&!(a+M>=x.length);M++){const P=u(s.buffer,p[a+M],x[a+M],s.position-(p[a]-p[a+M]),C);j+=t.repeat(" ",y.indent)+z((s.line+M+1).toString(),_)+" | "+P.str+`
`}return j.replace(/\n$/,"")}return $n=d,$n}var ne,qe;function K(){if(qe)return ne;qe=1;const t=An(),u=["kind","multi","resolve","construct","instanceOf","predicate","represent","representName","defaultStyle","styleAliases"],z=["scalar","sequence","mapping"];function d(y){const c={};return y!==null&&Object.keys(y).forEach(function(p){y[p].forEach(function(x){c[String(x)]=p})}),c}function s(y,c){if(c=c||{},Object.keys(c).forEach(function(p){if(u.indexOf(p)===-1)throw new t('Unknown option "'+p+'" is met in definition of "'+y+'" YAML type.')}),this.options=c,this.tag=y,this.kind=c.kind||null,this.resolve=c.resolve||function(){return!0},this.construct=c.construct||function(p){return p},this.instanceOf=c.instanceOf||null,this.predicate=c.predicate||null,this.represent=c.represent||null,this.representName=c.representName||null,this.defaultStyle=c.defaultStyle||null,this.multi=c.multi||!1,this.styleAliases=d(c.styleAliases||null),z.indexOf(this.kind)===-1)throw new t('Unknown kind "'+this.kind+'" is specified for "'+y+'" YAML type.')}return ne=s,ne}var ee,Le;function ut(){if(Le)return ee;Le=1;const t=An(),u=K();function z(y,c){const p=[];return y[c].forEach(function(x){let o=p.length;p.forEach(function(a,j){a.tag===x.tag&&a.kind===x.kind&&a.multi===x.multi&&(o=j)}),p[o]=x}),p}function d(){const y={scalar:{},sequence:{},mapping:{},fallback:{},multi:{scalar:[],sequence:[],mapping:[],fallback:[]}};function c(p){p.multi?(y.multi[p.kind].push(p),y.multi.fallback.push(p)):y[p.kind][p.tag]=y.fallback[p.tag]=p}for(let p=0,x=arguments.length;p<x;p+=1)arguments[p].forEach(c);return y}function s(y){return this.extend(y)}return s.prototype.extend=function(c){let p=[],x=[];if(c instanceof u)x.push(c);else if(Array.isArray(c))x=x.concat(c);else if(c&&(Array.isArray(c.implicit)||Array.isArray(c.explicit)))c.implicit&&(p=p.concat(c.implicit)),c.explicit&&(x=x.concat(c.explicit));else throw new t("Schema.extend argument should be a Type, [ Type ], or a schema definition ({ implicit: [...], explicit: [...] })");p.forEach(function(a){if(!(a instanceof u))throw new t("Specified list of YAML types (or a single Type object) contains a non-Type object.");if(a.loadKind&&a.loadKind!=="scalar")throw new t("There is a non-scalar type in the implicit list of a schema. Implicit resolving of such types is not supported.");if(a.multi)throw new t("There is a multi type in the implicit list of a schema. Multi tags can only be listed as explicit.")}),x.forEach(function(a){if(!(a instanceof u))throw new t("Specified list of YAML types (or a single Type object) contains a non-Type object.")});const o=Object.create(s.prototype);return o.implicit=(this.implicit||[]).concat(p),o.explicit=(this.explicit||[]).concat(x),o.compiledImplicit=z(o,"implicit"),o.compiledExplicit=z(o,"explicit"),o.compiledTypeMap=d(o.compiledImplicit,o.compiledExplicit),o},ee=s,ee}var te,Ne;function ct(){if(Ne)return te;Ne=1;const t=K();return te=new t("tag:yaml.org,2002:str",{kind:"scalar",construct:function(u){return u!==null?u:""}}),te}var oe,De;function pt(){if(De)return oe;De=1;const t=K();return oe=new t("tag:yaml.org,2002:seq",{kind:"sequence",construct:function(u){return u!==null?u:[]}}),oe}var ie,Ye;function gt(){if(Ye)return ie;Ye=1;const t=K();return ie=new t("tag:yaml.org,2002:map",{kind:"mapping",construct:function(u){return u!==null?u:{}}}),ie}var ae,Fe;function yt(){if(Fe)return ae;Fe=1;const t=ut();return ae=new t({explicit:[ct(),pt(),gt()]}),ae}var re,Be;function mt(){if(Be)return re;Be=1;const t=K();function u(s){if(s===null)return!0;const y=s.length;return y===1&&s==="~"||y===4&&(s==="null"||s==="Null"||s==="NULL")}function z(){return null}function d(s){return s===null}return re=new t("tag:yaml.org,2002:null",{kind:"scalar",resolve:u,construct:z,predicate:d,represent:{canonical:function(){return"~"},lowercase:function(){return"null"},uppercase:function(){return"NULL"},camelcase:function(){return"Null"},empty:function(){return""}},defaultStyle:"lowercase"}),re}var se,Ke;function wt(){if(Ke)return se;Ke=1;const t=K();function u(s){if(s===null)return!1;const y=s.length;return y===4&&(s==="true"||s==="True"||s==="TRUE")||y===5&&(s==="false"||s==="False"||s==="FALSE")}function z(s){return s==="true"||s==="True"||s==="TRUE"}function d(s){return Object.prototype.toString.call(s)==="[object Boolean]"}return se=new t("tag:yaml.org,2002:bool",{kind:"scalar",resolve:u,construct:z,predicate:d,represent:{lowercase:function(s){return s?"true":"false"},uppercase:function(s){return s?"TRUE":"FALSE"},camelcase:function(s){return s?"True":"False"}},defaultStyle:"lowercase"}),se}var he,Ue;function zt(){if(Ue)return he;Ue=1;const t=Tn(),u=K();function z(o){return o>=48&&o<=57||o>=65&&o<=70||o>=97&&o<=102}function d(o){return o>=48&&o<=55}function s(o){return o>=48&&o<=57}function y(o){if(o===null)return!1;const a=o.length;let j=0,_=!1;if(!a)return!1;let C=o[j];if((C==="-"||C==="+")&&(C=o[++j]),C==="0"){if(j+1===a)return!0;if(C=o[++j],C==="b"){for(j++;j<a;j++){if(C=o[j],C!=="0"&&C!=="1")return!1;_=!0}return _&&isFinite(c(o))}if(C==="x"){for(j++;j<a;j++){if(!z(o.charCodeAt(j)))return!1;_=!0}return _&&isFinite(c(o))}if(C==="o"){for(j++;j<a;j++){if(!d(o.charCodeAt(j)))return!1;_=!0}return _&&isFinite(c(o))}}for(;j<a;j++){if(!s(o.charCodeAt(j)))return!1;_=!0}return _?isFinite(c(o)):!1}function c(o){let a=o,j=1,_=a[0];if((_==="-"||_==="+")&&(_==="-"&&(j=-1),a=a.slice(1),_=a[0]),a==="0")return 0;if(_==="0"){if(a[1]==="b")return j*parseInt(a.slice(2),2);if(a[1]==="x")return j*parseInt(a.slice(2),16);if(a[1]==="o")return j*parseInt(a.slice(2),8)}return j*parseInt(a,10)}function p(o){return c(o)}function x(o){return Object.prototype.toString.call(o)==="[object Number]"&&o%1===0&&!t.isNegativeZero(o)}return he=new u("tag:yaml.org,2002:int",{kind:"scalar",resolve:y,construct:p,predicate:x,represent:{binary:function(o){return o>=0?"0b"+o.toString(2):"-0b"+o.toString(2).slice(1)},octal:function(o){return o>=0?"0o"+o.toString(8):"-0o"+o.toString(8).slice(1)},decimal:function(o){return o.toString(10)},hexadecimal:function(o){return o>=0?"0x"+o.toString(16).toUpperCase():"-0x"+o.toString(16).toUpperCase().slice(1)}},defaultStyle:"decimal",styleAliases:{binary:[2,"bin"],octal:[8,"oct"],decimal:[10,"dec"],hexadecimal:[16,"hex"]}}),he}var de,Ge;function ft(){if(Ge)return de;Ge=1;const t=Tn(),u=K(),z=new RegExp("^(?:[-+]?(?:[0-9]+)(?:\\.[0-9]*)?(?:[eE][-+]?[0-9]+)?|\\.[0-9]+(?:[eE][-+]?[0-9]+)?|[-+]?\\.(?:inf|Inf|INF)|\\.(?:nan|NaN|NAN))$"),d=new RegExp("^(?:[-+]?\\.(?:inf|Inf|INF)|\\.(?:nan|NaN|NAN))$");function s(o){return o===null||!z.test(o)?!1:isFinite(parseFloat(o,10))?!0:d.test(o)}function y(o){let a=o.toLowerCase();const j=a[0]==="-"?-1:1;return"+-".indexOf(a[0])>=0&&(a=a.slice(1)),a===".inf"?j===1?Number.POSITIVE_INFINITY:Number.NEGATIVE_INFINITY:a===".nan"?NaN:j*parseFloat(a,10)}const c=/^[-+]?[0-9]+e/;function p(o,a){if(isNaN(o))switch(a){case"lowercase":return".nan";case"uppercase":return".NAN";case"camelcase":return".NaN"}else if(Number.POSITIVE_INFINITY===o)switch(a){case"lowercase":return".inf";case"uppercase":return".INF";case"camelcase":return".Inf"}else if(Number.NEGATIVE_INFINITY===o)switch(a){case"lowercase":return"-.inf";case"uppercase":return"-.INF";case"camelcase":return"-.Inf"}else if(t.isNegativeZero(o))return"-0.0";const j=o.toString(10);return c.test(j)?j.replace("e",".e"):j}function x(o){return Object.prototype.toString.call(o)==="[object Number]"&&(o%1!==0||t.isNegativeZero(o))}return de=new u("tag:yaml.org,2002:float",{kind:"scalar",resolve:s,construct:y,predicate:x,represent:p,defaultStyle:"lowercase"}),de}var le,Ve;function jt(){return Ve||(Ve=1,le=yt().extend({implicit:[mt(),wt(),zt(),ft()]})),le}var ue,Je;function kt(){return Je||(Je=1,ue=jt()),ue}var ce,Xe;function bt(){if(Xe)return ce;Xe=1;const t=K(),u=new RegExp("^([0-9][0-9][0-9][0-9])-([0-9][0-9])-([0-9][0-9])$"),z=new RegExp("^([0-9][0-9][0-9][0-9])-([0-9][0-9]?)-([0-9][0-9]?)(?:[Tt]|[ \\t]+)([0-9][0-9]?):([0-9][0-9]):([0-9][0-9])(?:\\.([0-9]*))?(?:[ \\t]*(Z|([-+])([0-9][0-9]?)(?::([0-9][0-9]))?))?$");function d(c){return c===null?!1:u.exec(c)!==null||z.exec(c)!==null}function s(c){let p=0,x=null,o=u.exec(c);if(o===null&&(o=z.exec(c)),o===null)throw new Error("Date resolve error");const a=+o[1],j=+o[2]-1,_=+o[3];if(!o[4])return new Date(Date.UTC(a,j,_));const C=+o[4],G=+o[5],M=+o[6];if(o[7]){for(p=o[7].slice(0,3);p.length<3;)p+="0";p=+p}if(o[9]){const H=+o[10],O=+(o[11]||0);x=(H*60+O)*6e4,o[9]==="-"&&(x=-x)}const P=new Date(Date.UTC(a,j,_,C,G,M,p));return x&&P.setTime(P.getTime()-x),P}function y(c){return c.toISOString()}return ce=new t("tag:yaml.org,2002:timestamp",{kind:"scalar",resolve:d,construct:s,instanceOf:Date,represent:y}),ce}var pe,Ze;function xt(){if(Ze)return pe;Ze=1;const t=K();function u(z){return z==="<<"||z===null}return pe=new t("tag:yaml.org,2002:merge",{kind:"scalar",resolve:u}),pe}var ge,Qe;function vt(){if(Qe)return ge;Qe=1;const t=K(),u=`ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=
\r`;function z(c){if(c===null)return!1;let p=0;const x=c.length,o=u;for(let a=0;a<x;a++){const j=o.indexOf(c.charAt(a));if(!(j>64)){if(j<0)return!1;p+=6}}return p%8===0}function d(c){const p=c.replace(/[\r\n=]/g,""),x=p.length,o=u;let a=0;const j=[];for(let C=0;C<x;C++)C%4===0&&C&&(j.push(a>>16&255),j.push(a>>8&255),j.push(a&255)),a=a<<6|o.indexOf(p.charAt(C));const _=x%4*6;return _===0?(j.push(a>>16&255),j.push(a>>8&255),j.push(a&255)):_===18?(j.push(a>>10&255),j.push(a>>2&255)):_===12&&j.push(a>>4&255),new Uint8Array(j)}function s(c){let p="",x=0;const o=c.length,a=u;for(let _=0;_<o;_++)_%3===0&&_&&(p+=a[x>>18&63],p+=a[x>>12&63],p+=a[x>>6&63],p+=a[x&63]),x=(x<<8)+c[_];const j=o%3;return j===0?(p+=a[x>>18&63],p+=a[x>>12&63],p+=a[x>>6&63],p+=a[x&63]):j===2?(p+=a[x>>10&63],p+=a[x>>4&63],p+=a[x<<2&63],p+=a[64]):j===1&&(p+=a[x>>2&63],p+=a[x<<4&63],p+=a[64],p+=a[64]),p}function y(c){return Object.prototype.toString.call(c)==="[object Uint8Array]"}return ge=new t("tag:yaml.org,2002:binary",{kind:"scalar",resolve:z,construct:d,predicate:y,represent:s}),ge}var ye,$e;function It(){if($e)return ye;$e=1;const t=K(),u=Object.prototype.hasOwnProperty,z=Object.prototype.toString;function d(y){if(y===null)return!0;const c={},p=y;for(let x=0,o=p.length;x<o;x+=1){const a=p[x];let j=!1;if(z.call(a)!=="[object Object]")return!1;let _;for(_ in a)if(u.call(a,_))if(!j)j=!0;else return!1;if(!j||u.call(c,_))return!1;Object.defineProperty(c,_,{value:!0})}return!0}function s(y){return y!==null?y:[]}return ye=new t("tag:yaml.org,2002:omap",{kind:"sequence",resolve:d,construct:s}),ye}var me,nt;function _t(){if(nt)return me;nt=1;const t=K(),u=Object.prototype.toString;function z(s){if(s===null)return!0;const y=s,c=new Array(y.length);for(let p=0,x=y.length;p<x;p+=1){const o=y[p];if(u.call(o)!=="[object Object]")return!1;const a=Object.keys(o);if(a.length!==1)return!1;c[p]=[a[0],o[a[0]]]}return!0}function d(s){if(s===null)return[];const y=s,c=new Array(y.length);for(let p=0,x=y.length;p<x;p+=1){const o=y[p],a=Object.keys(o);c[p]=[a[0],o[a[0]]]}return c}return me=new t("tag:yaml.org,2002:pairs",{kind:"sequence",resolve:z,construct:d}),me}var we,et;function Tt(){if(et)return we;et=1;const t=K(),u=Object.prototype.hasOwnProperty;function z(s){if(s===null)return!0;const y=s;for(const c in y)if(u.call(y,c)&&y[c]!==null)return!1;return!0}function d(s){return s!==null?s:{}}return we=new t("tag:yaml.org,2002:set",{kind:"mapping",resolve:z,construct:d}),we}var ze,tt;function Re(){return tt||(tt=1,ze=kt().extend({implicit:[bt(),xt()],explicit:[vt(),It(),_t(),Tt()]})),ze}var ot;function Uo(){if(ot)return Dn;ot=1;const t=Tn(),u=An(),z=Ko(),d=Re(),s=Object.prototype.hasOwnProperty,y=1,c=2,p=3,x=4,o=1,a=2,j=3,_=/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x84\x86-\x9F\uFFFE\uFFFF]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?:[^\uD800-\uDBFF]|^)[\uDC00-\uDFFF]/,C=/[\x85\u2028\u2029]/,G=/[,\[\]{}]/,M=/^(?:!|!!|![0-9A-Za-z-]+!)$/,P=/^(?:!|[^,\[\]{}])(?:%[0-9a-f]{2}|[0-9a-z\-#;/?:@&=+$,_.!~*'()\[\]])*$/i;function H(n){return Object.prototype.toString.call(n)}function O(n){return n===10||n===13}function L(n){return n===9||n===32}function q(n){return n===9||n===32||n===10||n===13}function U(n){return n===44||n===91||n===93||n===123||n===125}function rn(n){if(n>=48&&n<=57)return n-48;const i=n|32;return i>=97&&i<=102?i-97+10:-1}function D(n){return n===120?2:n===117?4:n===85?8:0}function $(n){return n>=48&&n<=57?n-48:-1}function Z(n){switch(n){case 48:return"\0";case 97:return"\x07";case 98:return"\b";case 116:return"	";case 9:return"	";case 110:return`
`;case 118:return"\v";case 102:return"\f";case 114:return"\r";case 101:return"\x1B";case 32:return" ";case 34:return'"';case 47:return"/";case 92:return"\\";case 78:return"";case 95:return" ";case 76:return"\u2028";case 80:return"\u2029";default:return""}}function Q(n){return n<=65535?String.fromCharCode(n):String.fromCharCode((n-65536>>10)+55296,(n-65536&1023)+56320)}function tn(n,i,m){i==="__proto__"?Object.defineProperty(n,i,{configurable:!0,enumerable:!0,writable:!0,value:m}):n[i]=m}const Cn=new Array(256),zn=new Array(256);for(let n=0;n<256;n++)Cn[n]=Z(n)?1:0,zn[n]=Z(n);function Y(n,i){this.input=n,this.filename=i.filename||null,this.schema=i.schema||d,this.onWarning=i.onWarning||null,this.legacy=i.legacy||!1,this.json=i.json||!1,this.listener=i.listener||null,this.maxDepth=typeof i.maxDepth=="number"?i.maxDepth:100,this.maxTotalMergeKeys=typeof i.maxTotalMergeKeys=="number"?i.maxTotalMergeKeys:1e4,this.implicitTypes=this.schema.compiledImplicit,this.typeMap=this.schema.compiledTypeMap,this.length=n.length,this.position=0,this.line=0,this.lineStart=0,this.lineIndent=0,this.depth=0,this.totalMergeKeys=0,this.firstTabInLine=-1,this.documents=[],this.anchorMapTransactions=[]}function Pn(n,i){const m={name:n.filename,buffer:n.input.slice(0,-1),position:n.position,line:n.line,column:n.position-n.lineStart};return m.snippet=z(m),new u(i,m)}function T(n,i){throw Pn(n,i)}function gn(n,i){n.onWarning&&n.onWarning.call(null,Pn(n,i))}function on(n,i,m){const w=n.anchorMapTransactions;if(w.length!==0){const l=w[w.length-1];s.call(l,i)||(l[i]={existed:s.call(n.anchorMap,i),value:n.anchorMap[i]})}n.anchorMap[i]=m}function Kn(n){n.anchorMapTransactions.push(Object.create(null))}function pn(n){const i=n.anchorMapTransactions.pop(),m=n.anchorMapTransactions;if(m.length===0)return;const w=m[m.length-1],l=Object.keys(i);for(let e=0,r=l.length;e<r;e+=1){const h=l[e];s.call(w,h)||(w[h]=i[h])}}function Un(n){const i=n.anchorMapTransactions.pop(),m=Object.keys(i);for(let w=m.length-1;w>=0;w-=1){const l=i[m[w]];l.existed?n.anchorMap[m[w]]=l.value:delete n.anchorMap[m[w]]}}function fn(n){return{position:n.position,line:n.line,lineStart:n.lineStart,lineIndent:n.lineIndent,firstTabInLine:n.firstTabInLine,tag:n.tag,anchor:n.anchor,kind:n.kind,result:n.result}}function yn(n,i){n.position=i.position,n.line=i.line,n.lineStart=i.lineStart,n.lineIndent=i.lineIndent,n.firstTabInLine=i.firstTabInLine,n.tag=i.tag,n.anchor=i.anchor,n.kind=i.kind,n.result=i.result}const Wn={YAML:function(i,m,w){i.version!==null&&T(i,"duplication of %YAML directive"),w.length!==1&&T(i,"YAML directive accepts exactly one argument");const l=/^([0-9]+)\.([0-9]+)$/.exec(w[0]);l===null&&T(i,"ill-formed argument of the YAML directive");const e=parseInt(l[1],10),r=parseInt(l[2],10);e!==1&&T(i,"unacceptable YAML version of the document"),i.version=w[0],i.checkLineBreaks=r<2,r!==1&&r!==2&&gn(i,"unsupported YAML version of the document")},TAG:function(i,m,w){let l;w.length!==2&&T(i,"TAG directive accepts exactly two arguments");const e=w[0];l=w[1],M.test(e)||T(i,"ill-formed tag handle (first argument) of the TAG directive"),s.call(i.tagMap,e)&&T(i,'there is a previously declared suffix for "'+e+'" tag handle'),P.test(l)||T(i,"ill-formed tag prefix (second argument) of the TAG directive");try{l=decodeURIComponent(l)}catch{T(i,"tag prefix is malformed: "+l)}i.tagMap[e]=l}};function V(n,i,m,w){if(i<m){const l=n.input.slice(i,m);if(w)for(let e=0,r=l.length;e<r;e+=1){const h=l.charCodeAt(e);h===9||h>=32&&h<=1114111||T(n,"expected valid JSON character")}else _.test(l)&&T(n,"the stream contains non-printable characters");n.result+=l}}function sn(n){n.totalMergeKeys++,n.maxTotalMergeKeys!==-1&&n.totalMergeKeys>n.maxTotalMergeKeys&&T(n,"merge keys exceeded maxTotalMergeKeys ("+n.maxTotalMergeKeys+")")}function jn(n,i,m,w){t.isObject(m)||T(n,"cannot merge mappings; the provided source object is unacceptable"),sn(n);const l=Object.keys(m);for(let e=0,r=l.length;e<r;e+=1){const h=l[e];sn(n),s.call(i,h)||(tn(i,h,m[h]),w[h]=!0)}}function an(n,i,m,w,l,e,r,h,f){if(Array.isArray(l)){l=Array.prototype.slice.call(l);for(let k=0,b=l.length;k<b;k+=1)Array.isArray(l[k])&&T(n,"nested arrays are not supported inside keys"),typeof l=="object"&&H(l[k])==="[object Object]"&&(l[k]="[object Object]")}if(typeof l=="object"&&H(l)==="[object Object]"&&(l="[object Object]"),l=String(l),i===null&&(i={}),w==="tag:yaml.org,2002:merge")if(Array.isArray(e)){e.length>100&&T(n,"abnormal merge sequence size");for(let k=0,b=e.length;k<b;k+=1)jn(n,i,e[k],m)}else jn(n,i,e,m);else!n.json&&!s.call(m,l)&&s.call(i,l)&&(n.line=r||n.line,n.lineStart=h||n.lineStart,n.position=f||n.position,T(n,"duplicated mapping key")),tn(i,l,e),delete m[l];return i}function kn(n){const i=n.input.charCodeAt(n.position);i===10?n.position++:i===13?(n.position++,n.input.charCodeAt(n.position)===10&&n.position++):T(n,"a line break is expected"),n.line+=1,n.lineStart=n.position,n.firstTabInLine=-1}function N(n,i,m){let w=0,l=n.input.charCodeAt(n.position);for(;l!==0;){for(;L(l);)l===9&&n.firstTabInLine===-1&&(n.firstTabInLine=n.position),l=n.input.charCodeAt(++n.position);if(i&&l===35)do l=n.input.charCodeAt(++n.position);while(l!==10&&l!==13&&l!==0);if(O(l))for(kn(n),l=n.input.charCodeAt(n.position),w++,n.lineIndent=0;l===32;)n.lineIndent++,l=n.input.charCodeAt(++n.position);else break}return m!==-1&&w!==0&&n.lineIndent<m&&gn(n,"deficient indentation"),w}function nn(n){let i=n.position,m=n.input.charCodeAt(i);return!!((m===45||m===46)&&m===n.input.charCodeAt(i+1)&&m===n.input.charCodeAt(i+2)&&(i+=3,m=n.input.charCodeAt(i),m===0||q(m)))}function mn(n,i){i===1?n.result+=" ":i>1&&(n.result+=t.repeat(`
`,i-1))}function En(n,i,m){let w,l,e,r,h,f;const k=n.kind,b=n.result;let g=n.input.charCodeAt(n.position);if(q(g)||U(g)||g===35||g===38||g===42||g===33||g===124||g===62||g===39||g===34||g===37||g===64||g===96)return!1;if(g===63||g===45){const v=n.input.charCodeAt(n.position+1);if(q(v)||m&&U(v))return!1}for(n.kind="scalar",n.result="",w=l=n.position,e=!1;g!==0;){if(g===58){const v=n.input.charCodeAt(n.position+1);if(q(v)||m&&U(v))break}else if(g===35){const v=n.input.charCodeAt(n.position-1);if(q(v))break}else{if(n.position===n.lineStart&&nn(n)||m&&U(g))break;if(O(g))if(r=n.line,h=n.lineStart,f=n.lineIndent,N(n,!1,-1),n.lineIndent>=i){e=!0,g=n.input.charCodeAt(n.position);continue}else{n.position=l,n.line=r,n.lineStart=h,n.lineIndent=f;break}}e&&(V(n,w,l,!1),mn(n,n.line-r),w=l=n.position,e=!1),L(g)||(l=n.position+1),g=n.input.charCodeAt(++n.position)}return V(n,w,l,!1),n.result?!0:(n.kind=k,n.result=b,!1)}function bn(n,i){let m,w,l=n.input.charCodeAt(n.position);if(l!==39)return!1;for(n.kind="scalar",n.result="",n.position++,m=w=n.position;(l=n.input.charCodeAt(n.position))!==0;)if(l===39)if(V(n,m,n.position,!0),l=n.input.charCodeAt(++n.position),l===39)m=n.position,n.position++,w=n.position;else return!0;else O(l)?(V(n,m,w,!0),mn(n,N(n,!1,i)),m=w=n.position):n.position===n.lineStart&&nn(n)?T(n,"unexpected end of the document within a single quoted scalar"):(n.position++,L(l)||(w=n.position));T(n,"unexpected end of the stream within a single quoted scalar")}function Rn(n,i){let m,w,l,e=n.input.charCodeAt(n.position);if(e!==34)return!1;for(n.kind="scalar",n.result="",n.position++,m=w=n.position;(e=n.input.charCodeAt(n.position))!==0;){if(e===34)return V(n,m,n.position,!0),n.position++,!0;if(e===92){if(V(n,m,n.position,!0),e=n.input.charCodeAt(++n.position),O(e))N(n,!1,i);else if(e<256&&Cn[e])n.result+=zn[e],n.position++;else if((l=D(e))>0){let r=l,h=0;for(;r>0;r--)e=n.input.charCodeAt(++n.position),(l=rn(e))>=0?h=(h<<4)+l:T(n,"expected hexadecimal character");n.result+=Q(h),n.position++}else T(n,"unknown escape sequence");m=w=n.position}else O(e)?(V(n,m,w,!0),mn(n,N(n,!1,i)),m=w=n.position):n.position===n.lineStart&&nn(n)?T(n,"unexpected end of the document within a double quoted scalar"):(n.position++,L(e)||(w=n.position))}T(n,"unexpected end of the stream within a double quoted scalar")}function Hn(n,i){let m=!0,w,l,e;const r=n.tag;let h;const f=n.anchor;let k,b,g,v;const I=Object.create(null);let A,S,W,E=n.input.charCodeAt(n.position);if(E===91)k=93,v=!1,h=[];else if(E===123)k=125,v=!0,h={};else return!1;for(n.anchor!==null&&on(n,n.anchor,h),E=n.input.charCodeAt(++n.position);E!==0;){if(N(n,!0,i),E=n.input.charCodeAt(n.position),E===k)return n.position++,n.tag=r,n.anchor=f,n.kind=v?"mapping":"sequence",n.result=h,!0;if(m?E===44&&T(n,"expected the node content, but found ','"):T(n,"missed comma between flow collection entries"),S=A=W=null,b=g=!1,E===63){const ln=n.input.charCodeAt(n.position+1);q(ln)&&(b=g=!0,n.position++,N(n,!0,i))}w=n.line,l=n.lineStart,e=n.position,dn(n,i,y,!1,!0),S=n.tag,A=n.result,N(n,!0,i),E=n.input.charCodeAt(n.position),(g||n.line===w)&&E===58&&(b=!0,E=n.input.charCodeAt(++n.position),N(n,!0,i),dn(n,i,y,!1,!0),W=n.result),v?an(n,h,I,S,A,W,w,l,e):b?h.push(an(n,null,I,S,A,W,w,l,e)):h.push(A),N(n,!0,i),E=n.input.charCodeAt(n.position),E===44?(m=!0,E=n.input.charCodeAt(++n.position)):m=!1}T(n,"unexpected end of the stream within a flow collection")}function hn(n,i){let m,w=o,l=!1,e=!1,r=i,h=0,f=!1,k,b=n.input.charCodeAt(n.position);if(b===124)m=!1;else if(b===62)m=!0;else return!1;for(n.kind="scalar",n.result="";b!==0;)if(b=n.input.charCodeAt(++n.position),b===43||b===45)o===w?w=b===43?j:a:T(n,"repeat of a chomping mode identifier");else if((k=$(b))>=0)k===0?T(n,"bad explicit indentation width of a block scalar; it cannot be less than one"):e?T(n,"repeat of an indentation width identifier"):(r=i+k-1,e=!0);else break;if(L(b)){do b=n.input.charCodeAt(++n.position);while(L(b));if(b===35)do b=n.input.charCodeAt(++n.position);while(!O(b)&&b!==0)}for(;b!==0;){for(kn(n),n.lineIndent=0,b=n.input.charCodeAt(n.position);(!e||n.lineIndent<r)&&b===32;)n.lineIndent++,b=n.input.charCodeAt(++n.position);if(!e&&n.lineIndent>r&&(r=n.lineIndent),O(b)){h++;continue}if(!e&&r===0&&T(n,"missing indentation for block scalar"),n.lineIndent<r){w===j?n.result+=t.repeat(`
`,l?1+h:h):w===o&&l&&(n.result+=`
`);break}m?L(b)?(f=!0,n.result+=t.repeat(`
`,l?1+h:h)):f?(f=!1,n.result+=t.repeat(`
`,h+1)):h===0?l&&(n.result+=" "):n.result+=t.repeat(`
`,h):n.result+=t.repeat(`
`,l?1+h:h),l=!0,e=!0,h=0;const g=n.position;for(;!O(b)&&b!==0;)b=n.input.charCodeAt(++n.position);V(n,g,n.position,!1)}return!0}function Mn(n,i){const m=n.tag,w=n.anchor,l=[];let e=!1;if(n.firstTabInLine!==-1)return!1;n.anchor!==null&&on(n,n.anchor,l);let r=n.input.charCodeAt(n.position);for(;r!==0&&(n.firstTabInLine!==-1&&(n.position=n.firstTabInLine,T(n,"tab characters must not be used in indentation")),r===45);){const h=n.input.charCodeAt(n.position+1);if(!q(h))break;if(e=!0,n.position++,N(n,!0,-1)&&n.lineIndent<=i){l.push(null),r=n.input.charCodeAt(n.position);continue}const f=n.line;if(dn(n,i,p,!1,!0),l.push(n.result),N(n,!0,-1),r=n.input.charCodeAt(n.position),(n.line===f||n.lineIndent>i)&&r!==0)T(n,"bad indentation of a sequence entry");else if(n.lineIndent<i)break}return e?(n.tag=m,n.anchor=w,n.kind="sequence",n.result=l,!0):!1}function On(n,i,m){let w,l,e,r;const h=n.tag,f=n.anchor,k={},b=Object.create(null);let g=null,v=null,I=null,A=!1,S=!1;if(n.firstTabInLine!==-1)return!1;n.anchor!==null&&on(n,n.anchor,k);let W=n.input.charCodeAt(n.position);for(;W!==0;){!A&&n.firstTabInLine!==-1&&(n.position=n.firstTabInLine,T(n,"tab characters must not be used in indentation"));const E=n.input.charCodeAt(n.position+1),ln=n.line;if((W===63||W===58)&&q(E))W===63?(A&&(an(n,k,b,g,v,null,l,e,r),g=v=I=null),S=!0,A=!0,w=!0):A?(A=!1,w=!0):T(n,"incomplete explicit mapping pair; a key node is missed; or followed by a non-tabulated empty line"),n.position+=1,W=E;else{if(l=n.line,e=n.lineStart,r=n.position,!dn(n,m,c,!1,!0))break;if(n.line===ln){for(W=n.input.charCodeAt(n.position);L(W);)W=n.input.charCodeAt(++n.position);if(W===58)W=n.input.charCodeAt(++n.position),q(W)||T(n,"a whitespace character is expected after the key-value separator within a block mapping"),A&&(an(n,k,b,g,v,null,l,e,r),g=v=I=null),S=!0,A=!1,w=!1,g=n.tag,v=n.result;else if(S)T(n,"can not read an implicit mapping pair; a colon is missed");else return n.tag=h,n.anchor=f,!0}else if(S)T(n,"can not read a block mapping entry; a multiline key may not be an implicit key");else return n.tag=h,n.anchor=f,!0}if((n.line===ln||n.lineIndent>i)&&(A&&(l=n.line,e=n.lineStart,r=n.position),dn(n,i,x,!0,w)&&(A?v=n.result:I=n.result),A||(an(n,k,b,g,v,I,l,e,r),g=v=I=null),N(n,!0,-1),W=n.input.charCodeAt(n.position)),(n.line===ln||n.lineIndent>i)&&W!==0)T(n,"bad indentation of a mapping entry");else if(n.lineIndent<i)break}return A&&an(n,k,b,g,v,null,l,e,r),S&&(n.tag=h,n.anchor=f,n.kind="mapping",n.result=k),S}function qn(n){let i=!1,m=!1,w,l,e=n.input.charCodeAt(n.position);if(e!==33)return!1;n.tag!==null&&T(n,"duplication of a tag property"),e=n.input.charCodeAt(++n.position),e===60?(i=!0,e=n.input.charCodeAt(++n.position)):e===33?(m=!0,w="!!",e=n.input.charCodeAt(++n.position)):w="!";let r=n.position;if(i){do e=n.input.charCodeAt(++n.position);while(e!==0&&e!==62);n.position<n.length?(l=n.input.slice(r,n.position),e=n.input.charCodeAt(++n.position)):T(n,"unexpected end of the stream within a verbatim tag")}else{for(;e!==0&&!q(e);)e===33&&(m?T(n,"tag suffix cannot contain exclamation marks"):(w=n.input.slice(r-1,n.position+1),M.test(w)||T(n,"named tag handle cannot contain such characters"),m=!0,r=n.position+1)),e=n.input.charCodeAt(++n.position);l=n.input.slice(r,n.position),G.test(l)&&T(n,"tag suffix cannot contain flow indicator characters")}l&&!P.test(l)&&T(n,"tag name cannot contain such characters: "+l);try{l=decodeURIComponent(l)}catch{T(n,"tag name is malformed: "+l)}return i?n.tag=l:s.call(n.tagMap,w)?n.tag=n.tagMap[w]+l:w==="!"?n.tag="!"+l:w==="!!"?n.tag="tag:yaml.org,2002:"+l:T(n,'undeclared tag handle "'+w+'"'),!0}function Ln(n){let i=n.input.charCodeAt(n.position);if(i!==38)return!1;n.anchor!==null&&T(n,"duplication of an anchor property"),i=n.input.charCodeAt(++n.position);const m=n.position;for(;i!==0&&!q(i)&&!U(i);)i=n.input.charCodeAt(++n.position);return n.position===m&&T(n,"name of an anchor node must contain at least one character"),n.anchor=n.input.slice(m,n.position),!0}function Gn(n){let i=n.input.charCodeAt(n.position);if(i!==42)return!1;i=n.input.charCodeAt(++n.position);const m=n.position;for(;i!==0&&!q(i)&&!U(i);)i=n.input.charCodeAt(++n.position);n.position===m&&T(n,"name of an alias node must contain at least one character");const w=n.input.slice(m,n.position);return s.call(n.anchorMap,w)||T(n,'unidentified alias "'+w+'"'),n.result=n.anchorMap[w],N(n,!0,-1),!0}function Nn(n,i,m,w){const l=fn(n);return Kn(n),yn(n,i),n.tag=null,n.anchor=null,n.kind=null,n.result=null,On(n,m,w)&&n.kind==="mapping"?(pn(n),!0):(Un(n),yn(n,l),!1)}function dn(n,i,m,w,l){let e,r,h=1,f=!1,k=!1,b=null,g,v,I;n.depth>=n.maxDepth&&T(n,"nesting exceeded maxDepth ("+n.maxDepth+")"),n.depth+=1,n.listener!==null&&n.listener("open",n),n.tag=null,n.anchor=null,n.kind=null,n.result=null;const A=e=r=x===m||p===m;if(w&&N(n,!0,-1)&&(f=!0,n.lineIndent>i?h=1:n.lineIndent===i?h=0:n.lineIndent<i&&(h=-1)),h===1)for(;;){const S=n.input.charCodeAt(n.position),W=fn(n);if(f&&(S===33&&n.tag!==null||S===38&&n.anchor!==null)||!qn(n)&&!Ln(n))break;b===null&&(b=W),N(n,!0,-1)?(f=!0,r=A,n.lineIndent>i?h=1:n.lineIndent===i?h=0:n.lineIndent<i&&(h=-1)):r=!1}if(r&&(r=f||l),h===1||x===m)if(y===m||c===m?v=i:v=i+1,I=n.position-n.lineStart,h===1)if(r&&(Mn(n,I)||On(n,I,v))||Hn(n,v))k=!0;else{const S=n.input.charCodeAt(n.position);b!==null&&A&&!r&&S!==124&&S!==62&&Nn(n,b,b.position-b.lineStart,v)||e&&hn(n,v)||bn(n,v)||Rn(n,v)?k=!0:Gn(n)?(k=!0,(n.tag!==null||n.anchor!==null)&&T(n,"alias node should not have any properties")):En(n,v,y===m)&&(k=!0,n.tag===null&&(n.tag="?")),n.anchor!==null&&on(n,n.anchor,n.result)}else h===0&&(k=r&&Mn(n,I));if(n.tag===null)n.anchor!==null&&on(n,n.anchor,n.result);else if(n.tag==="?"){n.result!==null&&n.kind!=="scalar"&&T(n,'unacceptable node kind for !<?> tag; it should be "scalar", not "'+n.kind+'"');for(let S=0,W=n.implicitTypes.length;S<W;S+=1)if(g=n.implicitTypes[S],g.resolve(n.result)){n.result=g.construct(n.result),n.tag=g.tag,n.anchor!==null&&on(n,n.anchor,n.result);break}}else if(n.tag!=="!"){if(s.call(n.typeMap[n.kind||"fallback"],n.tag))g=n.typeMap[n.kind||"fallback"][n.tag];else{g=null;const S=n.typeMap.multi[n.kind||"fallback"];for(let W=0,E=S.length;W<E;W+=1)if(n.tag.slice(0,S[W].tag.length)===S[W].tag){g=S[W];break}}g||T(n,"unknown tag !<"+n.tag+">"),n.result!==null&&g.kind!==n.kind&&T(n,"unacceptable node kind for !<"+n.tag+'> tag; it should be "'+g.kind+'", not "'+n.kind+'"'),g.resolve(n.result,n.tag)?(n.result=g.construct(n.result,n.tag),n.anchor!==null&&on(n,n.anchor,n.result)):T(n,"cannot resolve a node with !<"+n.tag+"> explicit tag")}return n.listener!==null&&n.listener("close",n),n.depth-=1,n.tag!==null||n.anchor!==null||k}function Vn(n){const i=n.position;let m=!1,w;for(n.version=null,n.checkLineBreaks=n.legacy,n.tagMap=Object.create(null),n.anchorMap=Object.create(null);(w=n.input.charCodeAt(n.position))!==0&&(N(n,!0,-1),w=n.input.charCodeAt(n.position),!(n.lineIndent>0||w!==37));){m=!0,w=n.input.charCodeAt(++n.position);let l=n.position;for(;w!==0&&!q(w);)w=n.input.charCodeAt(++n.position);const e=n.input.slice(l,n.position),r=[];for(e.length<1&&T(n,"directive name must not be less than one character in length");w!==0;){for(;L(w);)w=n.input.charCodeAt(++n.position);if(w===35){do w=n.input.charCodeAt(++n.position);while(w!==0&&!O(w));break}if(O(w))break;for(l=n.position;w!==0&&!q(w);)w=n.input.charCodeAt(++n.position);r.push(n.input.slice(l,n.position))}w!==0&&kn(n),s.call(Wn,e)?Wn[e](n,e,r):gn(n,'unknown document directive "'+e+'"')}if(N(n,!0,-1),n.lineIndent===0&&n.input.charCodeAt(n.position)===45&&n.input.charCodeAt(n.position+1)===45&&n.input.charCodeAt(n.position+2)===45?(n.position+=3,N(n,!0,-1)):m&&T(n,"directives end mark is expected"),dn(n,n.lineIndent-1,x,!1,!0),N(n,!0,-1),n.checkLineBreaks&&C.test(n.input.slice(i,n.position))&&gn(n,"non-ASCII line breaks are interpreted as content"),n.documents.push(n.result),n.position===n.lineStart&&nn(n)){n.input.charCodeAt(n.position)===46&&(n.position+=3,N(n,!0,-1));return}n.position<n.length-1&&T(n,"end of the stream or a document separator is expected")}function xn(n,i){n=String(n),i=i||{},n.length!==0&&(n.charCodeAt(n.length-1)!==10&&n.charCodeAt(n.length-1)!==13&&(n+=`
`),n.charCodeAt(0)===65279&&(n=n.slice(1)));const m=new Y(n,i),w=n.indexOf("\0");for(w!==-1&&(m.position=w,T(m,"null byte is not allowed in input")),m.input+="\0";m.input.charCodeAt(m.position)===32;)m.lineIndent+=1,m.position+=1;for(;m.position<m.length-1;)Vn(m);return m.documents}function Jn(n,i,m){i!==null&&typeof i=="object"&&typeof m>"u"&&(m=i,i=null);const w=xn(n,m);if(typeof i!="function")return w;for(let l=0,e=w.length;l<e;l+=1)i(w[l])}function Xn(n,i){const m=xn(n,i);if(m.length!==0){if(m.length===1)return m[0];throw new u("expected a single document in the stream, but found more")}}return Dn.loadAll=Jn,Dn.load=Xn,Dn}var fe={},it;function Go(){if(it)return fe;it=1;const t=Tn(),u=An(),z=Re(),d=Object.prototype.toString,s=Object.prototype.hasOwnProperty,y=65279,c=9,p=10,x=13,o=32,a=33,j=34,_=35,C=37,G=38,M=39,P=42,H=44,O=45,L=58,q=61,U=62,rn=63,D=64,$=91,Z=93,Q=96,tn=123,Cn=124,zn=125,Y={};Y[0]="\\0",Y[7]="\\a",Y[8]="\\b",Y[9]="\\t",Y[10]="\\n",Y[11]="\\v",Y[12]="\\f",Y[13]="\\r",Y[27]="\\e",Y[34]='\\"',Y[92]="\\\\",Y[133]="\\N",Y[160]="\\_",Y[8232]="\\L",Y[8233]="\\P";const Pn=["y","Y","yes","Yes","YES","on","On","ON","n","N","no","No","NO","off","Off","OFF"],T=/^[-+]?[0-9_]+(?::[0-9_]+)+(?:\.[0-9_]*)?$/;function gn(e,r){if(r===null)return{};const h={},f=Object.keys(r);for(let k=0,b=f.length;k<b;k+=1){let g=f[k],v=String(r[g]);g.slice(0,2)==="!!"&&(g="tag:yaml.org,2002:"+g.slice(2));const I=e.compiledTypeMap.fallback[g];I&&s.call(I.styleAliases,v)&&(v=I.styleAliases[v]),h[g]=v}return h}function on(e){let r,h;const f=e.toString(16).toUpperCase();if(e<=255)r="x",h=2;else if(e<=65535)r="u",h=4;else if(e<=4294967295)r="U",h=8;else throw new u("code point within a string may not be greater than 0xFFFFFFFF");return"\\"+r+t.repeat("0",h-f.length)+f}const Kn=1,pn=2;function Un(e){this.schema=e.schema||z,this.indent=Math.max(1,e.indent||2),this.noArrayIndent=e.noArrayIndent||!1,this.skipInvalid=e.skipInvalid||!1,this.flowLevel=t.isNothing(e.flowLevel)?-1:e.flowLevel,this.styleMap=gn(this.schema,e.styles||null),this.sortKeys=e.sortKeys||!1,this.lineWidth=e.lineWidth||80,this.noRefs=e.noRefs||!1,this.noCompatMode=e.noCompatMode||!1,this.condenseFlow=e.condenseFlow||!1,this.quotingType=e.quotingType==='"'?pn:Kn,this.forceQuotes=e.forceQuotes||!1,this.replacer=typeof e.replacer=="function"?e.replacer:null,this.implicitTypes=this.schema.compiledImplicit,this.explicitTypes=this.schema.compiledExplicit,this.tag=null,this.result="",this.duplicates=[],this.usedDuplicates=null}function fn(e,r){const h=t.repeat(" ",r);let f=0,k="";const b=e.length;for(;f<b;){let g;const v=e.indexOf(`
`,f);v===-1?(g=e.slice(f),f=b):(g=e.slice(f,v+1),f=v+1),g.length&&g!==`
`&&(k+=h),k+=g}return k}function yn(e,r){return`
`+t.repeat(" ",e.indent*r)}function Wn(e,r){for(let h=0,f=e.implicitTypes.length;h<f;h+=1)if(e.implicitTypes[h].resolve(r))return!0;return!1}function V(e){return e===o||e===c}function sn(e){return e>=32&&e<=126||e>=161&&e<=55295&&e!==8232&&e!==8233||e>=57344&&e<=65533&&e!==y||e>=65536&&e<=1114111}function jn(e){return sn(e)&&e!==y&&e!==x&&e!==p}function an(e,r,h){const f=jn(e),k=f&&!V(e);return(h?f:f&&e!==H&&e!==$&&e!==Z&&e!==tn&&e!==zn)&&e!==_&&!(r===L&&!k)||jn(r)&&!V(r)&&e===_||r===L&&k}function kn(e){return sn(e)&&e!==y&&!V(e)&&e!==O&&e!==rn&&e!==L&&e!==H&&e!==$&&e!==Z&&e!==tn&&e!==zn&&e!==_&&e!==G&&e!==P&&e!==a&&e!==Cn&&e!==q&&e!==U&&e!==M&&e!==j&&e!==C&&e!==D&&e!==Q}function N(e){return!V(e)&&e!==L}function nn(e,r){const h=e.charCodeAt(r);let f;return h>=55296&&h<=56319&&r+1<e.length&&(f=e.charCodeAt(r+1),f>=56320&&f<=57343)?(h-55296)*1024+f-56320+65536:h}function mn(e){return/^\n* /.test(e)}const En=1,bn=2,Rn=3,Hn=4,hn=5;function Mn(e,r,h,f,k,b,g,v){let I,A=0,S=null,W=!1,E=!1;const ln=f!==-1;let vn=-1,In=kn(nn(e,0))&&N(nn(e,e.length-1));if(r||g)for(I=0;I<e.length;A>=65536?I+=2:I++){if(A=nn(e,I),!sn(A))return hn;In=In&&an(A,S,v),S=A}else{for(I=0;I<e.length;A>=65536?I+=2:I++){if(A=nn(e,I),A===p)W=!0,ln&&(E=E||I-vn-1>f&&e[vn+1]!==" ",vn=I);else if(!sn(A))return hn;In=In&&an(A,S,v),S=A}E=E||ln&&I-vn-1>f&&e[vn+1]!==" "}return!W&&!E?In&&!g&&!k(e)?En:b===pn?hn:bn:h>9&&mn(e)?hn:g?b===pn?hn:bn:E?Hn:Rn}function On(e,r,h,f,k){e.dump=(function(){if(r.length===0)return e.quotingType===pn?'""':"''";if(!e.noCompatMode&&(Pn.indexOf(r)!==-1||T.test(r)))return e.quotingType===pn?'"'+r+'"':"'"+r+"'";const b=e.indent*Math.max(1,h),g=e.lineWidth===-1?-1:Math.max(Math.min(e.lineWidth,40),e.lineWidth-b),v=f||e.flowLevel>-1&&h>=e.flowLevel;function I(A){return Wn(e,A)}switch(Mn(r,v,e.indent,g,I,e.quotingType,e.forceQuotes&&!f,k)){case En:return r;case bn:return"'"+r.replace(/'/g,"''")+"'";case Rn:return"|"+qn(r,e.indent)+Ln(fn(r,b));case Hn:return">"+qn(r,e.indent)+Ln(fn(Gn(r,g),b));case hn:return'"'+dn(r)+'"';default:throw new u("impossible error: invalid scalar style")}})()}function qn(e,r){const h=mn(e)?String(r):"",f=e[e.length-1]===`
`,b=f&&(e[e.length-2]===`
`||e===`
`)?"+":f?"":"-";return h+b+`
`}function Ln(e){return e[e.length-1]===`
`?e.slice(0,-1):e}function Gn(e,r){const h=/(\n+)([^\n]*)/g;let f=(function(){let v=e.indexOf(`
`);return v=v!==-1?v:e.length,h.lastIndex=v,Nn(e.slice(0,v),r)})(),k=e[0]===`
`||e[0]===" ",b,g;for(;g=h.exec(e);){const v=g[1],I=g[2];b=I[0]===" ",f+=v+(!k&&!b&&I!==""?`
`:"")+Nn(I,r),k=b}return f}function Nn(e,r){if(e===""||e[0]===" ")return e;const h=/ [^ ]/g;let f,k=0,b,g=0,v=0,I="";for(;f=h.exec(e);)v=f.index,v-k>r&&(b=g>k?g:v,I+=`
`+e.slice(k,b),k=b+1),g=v;return I+=`
`,e.length-k>r&&g>k?I+=e.slice(k,g)+`
`+e.slice(g+1):I+=e.slice(k),I.slice(1)}function dn(e){let r="",h=0;for(let f=0;f<e.length;h>=65536?f+=2:f++){h=nn(e,f);const k=Y[h];!k&&sn(h)?(r+=e[f],h>=65536&&(r+=e[f+1])):r+=k||on(h)}return r}function Vn(e,r,h){let f="";const k=e.tag;for(let b=0,g=h.length;b<g;b+=1){let v=h[b];e.replacer&&(v=e.replacer.call(h,String(b),v)),(i(e,r,v,!1,!1)||typeof v>"u"&&i(e,r,null,!1,!1))&&(f!==""&&(f+=","+(e.condenseFlow?"":" ")),f+=e.dump)}e.tag=k,e.dump="["+f+"]"}function xn(e,r,h,f){let k="";const b=e.tag;for(let g=0,v=h.length;g<v;g+=1){let I=h[g];e.replacer&&(I=e.replacer.call(h,String(g),I)),(i(e,r+1,I,!0,!0,!1,!0)||typeof I>"u"&&i(e,r+1,null,!0,!0,!1,!0))&&((!f||k!=="")&&(k+=yn(e,r)),e.dump&&p===e.dump.charCodeAt(0)?k+="-":k+="- ",k+=e.dump)}e.tag=b,e.dump=k||"[]"}function Jn(e,r,h){let f="";const k=e.tag,b=Object.keys(h);for(let g=0,v=b.length;g<v;g+=1){let I="";f!==""&&(I+=", "),e.condenseFlow&&(I+='"');const A=b[g];let S=h[A];e.replacer&&(S=e.replacer.call(h,A,S)),i(e,r,A,!1,!1)&&(e.dump.length>1024&&(I+="? "),I+=e.dump+(e.condenseFlow?'"':"")+":"+(e.condenseFlow?"":" "),i(e,r,S,!1,!1)&&(I+=e.dump,f+=I))}e.tag=k,e.dump="{"+f+"}"}function Xn(e,r,h,f){let k="";const b=e.tag,g=Object.keys(h);if(e.sortKeys===!0)g.sort();else if(typeof e.sortKeys=="function")g.sort(e.sortKeys);else if(e.sortKeys)throw new u("sortKeys must be a boolean or a function");for(let v=0,I=g.length;v<I;v+=1){let A="";(!f||k!=="")&&(A+=yn(e,r));const S=g[v];let W=h[S];if(e.replacer&&(W=e.replacer.call(h,S,W)),!i(e,r+1,S,!0,!0,!0))continue;const E=e.tag!==null&&e.tag!=="?"||e.dump&&e.dump.length>1024;E&&(e.dump&&p===e.dump.charCodeAt(0)?A+="?":A+="? "),A+=e.dump,E&&(A+=yn(e,r)),i(e,r+1,W,!0,E)&&(e.dump&&p===e.dump.charCodeAt(0)?A+=":":A+=": ",A+=e.dump,k+=A)}e.tag=b,e.dump=k||"{}"}function n(e,r,h){const f=h?e.explicitTypes:e.implicitTypes;for(let k=0,b=f.length;k<b;k+=1){const g=f[k];if((g.instanceOf||g.predicate)&&(!g.instanceOf||typeof r=="object"&&r instanceof g.instanceOf)&&(!g.predicate||g.predicate(r))){if(h?g.multi&&g.representName?e.tag=g.representName(r):e.tag=g.tag:e.tag="?",g.represent){const v=e.styleMap[g.tag]||g.defaultStyle;let I;if(d.call(g.represent)==="[object Function]")I=g.represent(r,v);else if(s.call(g.represent,v))I=g.represent[v](r,v);else throw new u("!<"+g.tag+'> tag resolver accepts not "'+v+'" style');e.dump=I}return!0}}return!1}function i(e,r,h,f,k,b,g){e.tag=null,e.dump=h,n(e,h,!1)||n(e,h,!0);const v=d.call(e.dump),I=f;f&&(f=e.flowLevel<0||e.flowLevel>r);const A=v==="[object Object]"||v==="[object Array]";let S,W;if(A&&(S=e.duplicates.indexOf(h),W=S!==-1),(e.tag!==null&&e.tag!=="?"||W||e.indent!==2&&r>0)&&(k=!1),W&&e.usedDuplicates[S])e.dump="*ref_"+S;else{if(A&&W&&!e.usedDuplicates[S]&&(e.usedDuplicates[S]=!0),v==="[object Object]")f&&Object.keys(e.dump).length!==0?(Xn(e,r,e.dump,k),W&&(e.dump="&ref_"+S+e.dump)):(Jn(e,r,e.dump),W&&(e.dump="&ref_"+S+" "+e.dump));else if(v==="[object Array]")f&&e.dump.length!==0?(e.noArrayIndent&&!g&&r>0?xn(e,r-1,e.dump,k):xn(e,r,e.dump,k),W&&(e.dump="&ref_"+S+e.dump)):(Vn(e,r,e.dump),W&&(e.dump="&ref_"+S+" "+e.dump));else if(v==="[object String]")e.tag!=="?"&&On(e,e.dump,r,b,I);else{if(v==="[object Undefined]")return!1;if(e.skipInvalid)return!1;throw new u("unacceptable kind of an object to dump "+v)}if(e.tag!==null&&e.tag!=="?"){let E=encodeURI(e.tag[0]==="!"?e.tag.slice(1):e.tag).replace(/!/g,"%21");e.tag[0]==="!"?E="!"+E:E.slice(0,18)==="tag:yaml.org,2002:"?E="!!"+E.slice(18):E="!<"+E+">",e.dump=E+" "+e.dump}}return!0}function m(e,r){const h=[],f=[];w(e,h,f);const k=f.length;for(let b=0;b<k;b+=1)r.duplicates.push(h[f[b]]);r.usedDuplicates=new Array(k)}function w(e,r,h){if(e!==null&&typeof e=="object"){const f=r.indexOf(e);if(f!==-1)h.indexOf(f)===-1&&h.push(f);else if(r.push(e),Array.isArray(e))for(let k=0,b=e.length;k<b;k+=1)w(e[k],r,h);else{const k=Object.keys(e);for(let b=0,g=k.length;b<g;b+=1)w(e[k[b]],r,h)}}}function l(e,r){r=r||{};const h=new Un(r);h.noRefs||m(e,h);let f=e;return h.replacer&&(f=h.replacer.call({"":f},"",f)),i(h,0,f,!0,!0)?h.dump+`
`:""}return fe.dump=l,fe}var at;function Vo(){if(at)return F;at=1;const t=Uo(),u=Go();function z(d,s){return function(){throw new Error("Function yaml."+d+" is removed in js-yaml 4. Use yaml."+s+" instead, which is now safe by default.")}}return F.Type=K(),F.Schema=ut(),F.FAILSAFE_SCHEMA=yt(),F.JSON_SCHEMA=jt(),F.CORE_SCHEMA=kt(),F.DEFAULT_SCHEMA=Re(),F.load=t.load,F.loadAll=t.loadAll,F.dump=u.dump,F.YAMLException=An(),F.types={binary:vt(),float:ft(),map:gt(),null:mt(),pairs:_t(),set:Tt(),timestamp:bt(),bool:wt(),int:zt(),merge:xt(),omap:It(),seq:pt(),str:ct()},F.safeLoad=z("safeLoad","load"),F.safeLoadAll=z("safeLoadAll","loadAll"),F.safeDump=z("safeDump","dump"),F}var Jo=Vo();const At=Bo(Jo),{Type:gi,Schema:yi,FAILSAFE_SCHEMA:mi,JSON_SCHEMA:wi,CORE_SCHEMA:zi,DEFAULT_SCHEMA:fi,load:ji,loadAll:ki,dump:bi,YAMLException:xi,types:vi,safeLoad:Ii,safeLoadAll:_i,safeDump:Ti}=At,Xo=Object.assign({"./chapters/en/beginner/city-and-transportation.yml":Bt,"./chapters/en/beginner/clothes-and-shopping.yml":Kt,"./chapters/en/beginner/family-and-friends.yml":Ut,"./chapters/en/beginner/food-and-eating.yml":Gt,"./chapters/en/beginner/health-and-body.yml":Vt,"./chapters/en/beginner/hobbies-and-free-time.yml":Jt,"./chapters/en/beginner/home-and-living.yml":Xt,"./chapters/en/beginner/morning-routine.yml":Zt,"./chapters/en/beginner/time-and-schedules.yml":Qt,"./chapters/en/beginner/weather-and-seasons.yml":$t,"./chapters/en/intermediate/03-future-and-plans.yml":no,"./chapters/en/intermediate/04-experiences-and-achievements.yml":eo,"./chapters/en/intermediate/05-travel-problems.yml":to,"./chapters/en/intermediate/06-opinions-and-disagreement.yml":oo,"./chapters/en/intermediate/07-describing-personality.yml":io,"./chapters/en/intermediate/08-entertainment-and-reviews.yml":ao,"./chapters/en/intermediate/09-giving-reasons.yml":ro,"./chapters/en/intermediate/10-status-updates.yml":so,"./chapters/en/intermediate/11-asking-for-clarification.yml":ho,"./chapters/en/intermediate/12-small-talk.yml":lo,"./chapters/en/intermediate/13-making-requests.yml":uo,"./chapters/en/intermediate/14-feedback.yml":co,"./chapters/en/intermediate/15-phone-video-calls.yml":po,"./chapters/en/intermediate/16-negotiating-deadlines.yml":go,"./chapters/en/intermediate/17-explaining-a-problem.yml":yo,"./chapters/en/intermediate/18-presenting-numbers.yml":mo,"./chapters/en/intermediate/identity-and-background.yml":wo,"./chapters/en/intermediate/telling-stories.yml":zo,"./chapters/ja/beginner/comprehension-check.yml":fo,"./chapters/ja/beginner/me-and-you.yml":jo,"./chapters/ja/beginner/me-you-and-professionals.yml":ko,"./chapters/ja/beginner/mixed-practice-dialogue-flow.yml":bo,"./chapters/ja/beginner/negative-not-x.yml":xo,"./chapters/ja/beginner/shadowing-speed-rhythm.yml":vo,"./chapters/ja/beginner/stating-facts.yml":Io,"./chapters/ja/beginner/yes-no-questions.yml":_o,"./chapters/ja/foundation/hiragana-01-vowels-k.yml":To,"./chapters/ja/foundation/hiragana-02-s-t.yml":Ao,"./chapters/ja/foundation/hiragana-03-n-h.yml":So,"./chapters/ja/foundation/hiragana-04-m-y-r-w.yml":Co,"./chapters/ja/foundation/hiragana-05-dakuten.yml":Po,"./chapters/ja/intermediate/discussing-movies.yml":Wo,"./chapters/zh/beginner/01-self-introduction.yml":Eo,"./chapters/zh/beginner/02-ordering-food-and-drinks.yml":Ro,"./chapters/zh/beginner/03-mrt-and-bus.yml":Ho,"./chapters/zh/beginner/04-convenience-store.yml":Mo,"./chapters/zh/beginner/05-asking-the-way.yml":Oo,"./chapters/zh/beginner/06-renting-an-apartment.yml":qo,"./chapters/zh/beginner/07-seeing-a-doctor.yml":Lo,"./chapters/zh/beginner/08-weekend-small-talk.yml":No,"./chapters/zh/foundation/pinyin-01-tones.yml":Do,"./chapters/zh/foundation/pinyin-02-initials.yml":Yo,"./chapters/zh/foundation/pinyin-03-finals.yml":Fo});function Zo(t){try{return At.load(t)}catch(u){return console.error("Failed to parse chapter YAML:",u),null}}function Qo(t){const u=t.match(/\.\/chapters\/([a-z]{2})\//);return u?u[1]:null}function $o(t,u,z="en"){return t?.words?t.words.map((d,s)=>{const y=d.word[u]||d.word.en,c=d.word[z]||d.word.en;return{id:`${t.meta.id}_${d.id}`,word:y,nativeWord:c,meaning:d.description[u]||d.description.en,nativeMeaning:d.description[z]||d.description.en,example:d.sentence[u]||d.sentence.en,nativeExample:d.sentence[z]||d.sentence.en,phonetic:u==="en"?d.phonetic:void 0,reading:u==="ja"?d.reading:void 0,...u==="zh"?{pinyin:d.pinyin,sentencePinyin:d.sentencePinyin}:{}}}):[]}function ni(){const t={};for(const[u,z]of Object.entries(Xo)){const d=Qo(u);if(!d)continue;const s=Zo(z);s?.meta&&(s.meta.targetLanguage=d,t[d]||(t[d]=[]),t[d].push(s))}for(const u of Object.keys(t))t[u].sort((z,d)=>(z.meta.order||999)-(d.meta.order||999));return t}let je=null;function ei(){return je||(je=ni()),je}function St(t="ja"){return ei()[t]||[]}function Ct(t="ja",u="en"){return St(t).map(d=>({id:d.meta.id,title:d.meta.title[u]||d.meta.title.en,description:d.meta.description[u]||d.meta.description.en,icon:d.meta.icon,level:d.meta.level,type:d.meta.type||"chapter",targetLanguage:d.meta.targetLanguage,wordCount:d.words?.length||0,characterCount:d.characters?.length||0,order:d.meta.order}))}function ti(t="ja",u="beginner",z="en"){return Ct(t,z).filter(d=>d.level===u)}function Sn(t,u="ja"){return St(u).find(d=>d.meta.id===t)}function Ai(t,u="ja",z="en"){const d=Sn(t,u);return d?$o(d,u,z):[]}function Si(t,u="ja",z="en"){return oi(Sn(t,u),u,z)}function oi(t,u,z="en"){return t?.chat?.conversations?t.chat.conversations.map(d=>({id:d.id,title:d.title[u]||d.title.en,messages:d.messages.map(s=>({role:s.role,text:s.text[u]||s.text.en,nativeText:s.text[z]||s.text.en,...u==="zh"?{pinyin:s.pinyin}:{}}))})):[]}function ii(t){return String(t||"").replace(/\s*\(.*?\)\s*/g," ").trim().toLowerCase()}function Ci(t,u="ja",z="en"){const d=Sn(t,u),s=d?.quiz?.cloze;return!Array.isArray(s)||s.length===0?[]:s.map((y,c)=>{const p=String(y.answer),x=(d.words||[]).find(o=>ii(o.word?.[u]||o.word?.en)===p.toLowerCase());return{id:`${d.meta.id}_cloze_${c}`,type:"cloze",sentence:y.sentence,answer:p,options:(y.options||[]).map(String),explain:y.explain?.[z]||y.explain?.en||"",targetId:x?`${d.meta.id}_${x.id}`:null}})}function Pi(t,u="ja"){const z=Sn(t,u);return z?.words?z.words.map(d=>({id:`${z.meta.id}_${d.id}`,raw:String(d.word?.[u]||d.word?.en||"")})).filter(d=>d.raw&&!d.raw.includes("→")&&!/\(.*\)/.test(d.raw)).map(d=>({id:d.id,phrase:d.raw.replace(/[?!.]+$/,"")})):[]}function rt(t="ja",u="en"){return Ct(t,u).filter(z=>z.level==="foundation")}function Wi(t,u="ja",z="en"){const d=Sn(t,u);return d?.characters?d.characters.map(s=>({id:`${d.meta.id}_${s.id}`,char:s.char,reading:s.reading,romaji:s.romaji,strokeCount:s.stroke_count,mnemonic:s.mnemonic?.[z]||s.mnemonic?.en,audioHint:s.audio_hint,tone:s.tone,toneDescription:s.tone_description?.[z]||s.tone_description?.en,row:s.row,examples:(s.examples||[]).map(y=>({word:y.word,reading:y.reading,meaning:y.meaning[z]||y.meaning.en}))})):[]}const Pt="chatmate_learningProgress",st={chapters:{},stats:{totalQuizzesPassed:0,totalConversationsCompleted:0}};function ai(){try{const t=localStorage.getItem(Pt);return t?JSON.parse(t):{...st}}catch(t){return console.error("Failed to load learning progress:",t),{...st}}}function ri(t){try{localStorage.setItem(Pt,JSON.stringify(t))}catch(u){console.error("Failed to save learning progress:",u)}}const X=en(ai());function ht(t){return X.value.chapters[t]||(X.value.chapters[t]={quizCompleted:!1,quizScore:0,quizBestScore:0,conversationCompleted:!1}),X.value.chapters[t]}function ke(){ri(X.value)}function si(){function t(o,a,j){const _=ht(o),C=Math.round(a/j*100);return C>_.quizBestScore&&(_.quizBestScore=C),_.quizScore=C,C>=60&&!_.quizCompleted&&(_.quizCompleted=!0,X.value.stats.totalQuizzesPassed++),ke(),{percentage:C,passed:C>=60}}function u(o){return X.value.chapters[o]?.quizCompleted||!1}function z(o){return X.value.chapters[o]?.quizBestScore||0}function d(o){const a=ht(o);a.conversationCompleted||(a.conversationCompleted=!0,X.value.stats.totalConversationsCompleted++,ke())}function s(o){return X.value.chapters[o]?.conversationCompleted||!1}function y(o){const a=X.value.chapters[o];return a?a.quizCompleted&&a.conversationCompleted:!1}function c(o){const a=X.value.chapters[o];return a?{quiz:a.quizCompleted,conversation:a.conversationCompleted,complete:a.quizCompleted&&a.conversationCompleted,quizBestScore:a.quizBestScore||0}:{quiz:!1,conversation:!1,complete:!1,quizBestScore:0}}const p=cn(()=>X.value.stats);function x(){X.value={chapters:{},stats:{totalQuizzesPassed:0,totalConversationsCompleted:0}},ke()}return{markQuizCompleted:t,isQuizCompleted:u,getQuizBestScore:z,markConversationCompleted:d,isConversationCompleted:s,isChapterCompleted:y,getChapterCompletionStatus:c,stats:p,resetProgress:x}}const Wt="chatmate_preLessonProgress",Yn={lessons:{},stats:{totalCharactersLearned:0,totalPreLessonsCompleted:0}};function hi(){try{const t=localStorage.getItem(Wt);return t?JSON.parse(t):{...Yn,stats:{...Yn.stats},lessons:{}}}catch(t){return console.error("Failed to load pre-lesson progress:",t),{...Yn,stats:{...Yn.stats},lessons:{}}}}function di(t){try{localStorage.setItem(Wt,JSON.stringify(t))}catch(u){console.error("Failed to save pre-lesson progress:",u)}}const B=en(hi());let be=null;function xe(t){return B.value.lessons[t]||(B.value.lessons[t]={charactersLearned:[],quizCompleted:!1,quizBestScore:0,matchingCompleted:!1}),B.value.lessons[t]}function Fn(){di(B.value)}function li(){function t(P,H){const O=xe(P);O.charactersLearned.includes(H)||(O.charactersLearned.push(H),B.value.stats.totalCharactersLearned++,Fn(),be&&be(P,H))}function u(P,H){return B.value.lessons[P]?.charactersLearned?.includes(H)||!1}function z(P){return B.value.lessons[P]?.charactersLearned||[]}function d(P,H,O){if(O===0)return{percentage:0,passed:!1};const L=xe(P),q=Math.round(H/O*100);if(q>L.quizBestScore&&(L.quizBestScore=q),q>=70){const U=!L.quizCompleted;L.quizCompleted=!0,U&&o()}return Fn(),{percentage:q,passed:q>=70}}function s(P){return B.value.lessons[P]?.quizCompleted||!1}function y(P){return B.value.lessons[P]?.quizBestScore||0}function c(P){const H=xe(P);H.matchingCompleted||(H.matchingCompleted=!0,Fn())}function p(P){return B.value.lessons[P]?.matchingCompleted||!1}function x(P){const H=B.value.lessons[P];return H?H.quizCompleted:!1}function o(){const P=Object.values(B.value.lessons).filter(H=>H.quizCompleted).length;B.value.stats.totalPreLessonsCompleted=P}function a(P="ja"){const H=rt(P);return H.length===0?!0:H.every(O=>x(O.id))}function j(P="ja"){const{getChapterCompletionStatus:H}=si();return ti(P,"beginner").some(U=>{const rn=H(U.id);return rn.quiz||rn.conversation})||rt(P).length===0?!1:!a(P)}function _(P){const H=B.value.lessons[P];return H?{charactersLearned:H.charactersLearned.length,quizCompleted:H.quizCompleted,quizBestScore:H.quizBestScore,matchingCompleted:H.matchingCompleted,complete:H.quizCompleted}:{charactersLearned:0,quizCompleted:!1,quizBestScore:0,matchingCompleted:!1,complete:!1}}const C=cn(()=>B.value.stats);function G(){B.value={lessons:{},stats:{totalCharactersLearned:0,totalPreLessonsCompleted:0}},Fn()}function M(P){be=P}return{markCharacterLearned:t,isCharacterLearned:u,getLearnedCharacters:z,markQuizCompleted:d,isQuizCompleted:s,getQuizBestScore:y,markMatchingCompleted:c,isMatchingCompleted:p,isPreLessonCompleted:x,arePreLessonsComplete:a,areChaptersLocked:j,getLessonStatus:_,stats:C,setOnCharacterLearnedCallback:M,resetProgress:G}}const Et="chatmate_userProgress";function Ee(){return{totalXP:0,messagesSent:0,messagesReceived:0,articlesStarted:[],articlesCompleted:[],currentStreak:0,longestStreak:0,lastActiveDate:null,totalSessionMinutes:0,wordsLearned:[],characterStats:{},claimedMilestones:[],unlockedAchievements:[],diaryEntries:0,diaryStreak:0,longestDiaryStreak:0,diaryVocabUsed:0,hasWrittenLongEntry:!1,lastDiaryDate:null,activityLog:{}}}function Rt(t=new Date){const u=t.getFullYear(),z=String(t.getMonth()+1).padStart(2,"0"),d=String(t.getDate()).padStart(2,"0");return`${u}-${z}-${d}`}function Ht(t,u=90){const z=Object.keys(t||{}).sort();if(z.length<=u)return t;const d=z.slice(0,z.length-u);for(const s of d)delete t[s];return t}function ve(t,u,z=0){const d=Rt();t.activityLog||(t.activityLog={});const s=t.activityLog[d]||{messages:0,xp:0,diary:0};u==="message"&&(s.messages+=1),u==="diary"&&(s.diary+=1),z&&(s.xp+=z),t.activityLog[d]=s,Ht(t.activityLog)}function ui(){try{const t=localStorage.getItem(Et);if(t)return{...Ee(),...JSON.parse(t)}}catch{}return Ee()}const R=en(ui());let Ie=!1;function J(){Ie||(Ie=!0,queueMicrotask(()=>{localStorage.setItem(Et,JSON.stringify(R.value)),Ie=!1}))}let dt=!1;function Ei(){const{stats:t,setOnCharacterLearnedCallback:u}=li();R.value.preLessonStats=t.value,dt||(dt=!0,Mt(t,D=>{R.value.preLessonStats=D},{deep:!0}));const{currentRank:z,nextRank:d,xpToNextRank:s,progressToNextRank:y,addXP:c,dismissLevelUp:p,getAllRanks:x}=qt(R,J),{updateStreak:o,dismissStreakMilestone:a}=Lt(R,J,c,wn),{unlockedAchievements:j,lockedAchievements:_,checkAchievements:C,dismissAchievementUnlock:G}=Ft(R,J);u(()=>{c(2,"characterLearned"),R.value.preLessonStats=t.value,J(),C()});function M(D="core-practice",{mode:$}={}){if(o(),D==="core-practice"){const Z=Rt();R.value.activityLog||(R.value.activityLog={});const Q=R.value.activityLog[Z]||{messages:0,xp:0,diary:0};Q.corePractice=1,($==="voice"||!Q.coreMode)&&(Q.coreMode=$==="voice"?"voice":"text"),R.value.activityLog[Z]=Q,Ht(R.value.activityLog)}J()}function P(){M("message"),R.value.messagesSent+=1,c(wn.userMessage,"userMessage"),ve(R.value,"message",wn.userMessage),J(),C()}function H(){R.value.messagesReceived+=1,c(wn.systemMessage,"systemMessage"),ve(R.value,"message",wn.systemMessage),J(),C()}function O(D){R.value.articlesStarted.includes(D)||(R.value.articlesStarted.push(D),J())}function L(D){R.value.wordsLearned.includes(D)||(R.value.wordsLearned.push(D),J())}function q(D){R.value.characterStats[D]||(R.value.characterStats[D]={messages:0}),R.value.characterStats[D].messages+=1,J()}function U({wordCount:D=0,vocabWordsUsed:$=0}={}){const Z=new Date().toDateString(),Q=R.value.lastDiaryDate;if(Q===Z){D>=200&&(R.value.hasWrittenLongEntry=!0),J(),C();return}R.value.diaryEntries+=1;{const tn=new Date;tn.setDate(tn.getDate()-1),Q===tn.toDateString()?R.value.diaryStreak+=1:R.value.diaryStreak=1,R.value.lastDiaryDate=Z}R.value.diaryStreak>R.value.longestDiaryStreak&&(R.value.longestDiaryStreak=R.value.diaryStreak),$>0&&(R.value.diaryVocabUsed+=$),D>=200&&(R.value.hasWrittenLongEntry=!0),ve(R.value,"diary",0),J(),C()}function rn(){R.value=Ee(),J()}return{progress:R,recentXPGain:_e,showLevelUp:Te,newRank:Ae,showStreakMilestone:Se,currentMilestone:Ce,showAchievementUnlock:Pe,newAchievement:We,currentRank:z,nextRank:d,xpToNextRank:s,progressToNextRank:y,unlockedAchievements:j,lockedAchievements:_,addXP:c,markPracticeDay:M,onMessageSent:P,onMessageReceived:H,onArticleStarted:O,onWordLearned:L,trackCharacterInteraction:q,onDiarySubmitted:U,dismissLevelUp:p,dismissStreakMilestone:a,dismissAchievementUnlock:G,checkAchievements:C,getAllRanks:x,resetProgress:rn,RANKS:_n,XP_REWARDS:wn,STREAK_MILESTONES:lt,ACHIEVEMENTS:Bn}}export{si as a,Wi as b,Ai as c,Si as d,Ci as e,rt as f,Sn as g,ti as h,li as i,Pi as j,Ei as u,At as y};
