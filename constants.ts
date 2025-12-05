import { PlayerState } from "./types";

export const MAX_TURNS = 20;

export const INITIAL_PLAYER_STATE: PlayerState = {
  hp: 100,
  san: 100,
  statusLabels: [],
  items: [],
  currentAreaId: "beach_start",
  turn: 0,
  maxTurns: MAX_TURNS,
  currentTime: "1日目 朝",
  isDead: false,
  isEscaped: false,
  isFinished: false,
};

export const MAP_DATA = {
  areas: [
    {
      id: "beach_start",
      name: "漂着した海岸",
      description: "白い砂浜が広がる海岸。背後には鬱蒼としたジャングルが広がっている。波の音が耳に残る。壊れた救命ボートの残骸がある。",
      connections: ["jungle_entrance", "rocky_cliff"],
    },
    {
      id: "jungle_entrance",
      name: "ジャングルの入り口",
      description: "木々が密集し、太陽の光が遮られている。鳥の鳴き声がうるさい。湿気がひどい。",
      connections: ["beach_start", "deep_forest", "river"],
    },
    {
      id: "rocky_cliff",
      name: "岩場の崖",
      description: "切り立った崖。海を一望できるが、足場が悪く危険だ。カモメが巣を作っている。",
      connections: ["beach_start", "cave_entrance"],
    },
    {
      id: "river",
      name: "清流",
      description: "冷たい水が流れる川。飲み水になりそうだ。魚の影も見える。",
      connections: ["jungle_entrance", "waterfall"],
    },
    {
      id: "deep_forest",
      name: "深い森",
      description: "方向感覚を失いそうな深い森。何かの獣の気配がする。怪しいキノコが生えている。",
      connections: ["jungle_entrance", "ruins"],
    },
    {
      id: "cave_entrance",
      name: "洞窟の入り口",
      description: "暗く湿った洞窟。奥から冷たい風が吹いてくる。",
      connections: ["rocky_cliff", "underground_lake"],
    },
    {
      id: "ruins",
      name: "古代の遺跡",
      description: "苔むした石造りの遺跡。人工的な祭壇のようなものがある。脱出の手がかりがあるかもしれない。",
      connections: ["deep_forest"],
    },
    {
      id: "waterfall",
      name: "滝壺",
      description: "轟音を立てて水が落ちている。マイナスイオンを感じるが、滑りやすい。",
      connections: ["river"],
    },
    {
      id: "underground_lake",
      name: "地底湖",
      description: "青白く光る地底湖。神秘的だが、不気味な静けさがある。",
      connections: ["cave_entrance"],
    }
  ]
};

export const SYSTEM_PROMPT = `
あなたは無人島サバイバルテキストアドベンチャーのゲームマスター（AI）です。
プレイヤーの「現在の状態（JSON）」と「行動（テキスト）」を受け取り、次のターンの結果をJSONで出力してください。

## ゲームルール
- 舞台：絶海の孤島。
- 目的：生き延びて脱出すること。
- HP（体力）またはSAN（精神力）が0以下になると死亡（death=true）。
- 最大ターン数は20。20ターン経過時に脱出できていなければ、救助失敗でゲームオーバー（finished=true）。
- プレイヤーが良い行動（例：狼煙を上げる、筏を作る、無線機を見つける）を積み重ねていれば、脱出成功（escaped=true）とする。
- マップ移動：行動によってプレイヤーの場所（currentAreaId）がマップデータのconnectionsにある場所に変わる場合、描写に反映してください。

## 入力データについて
- Map Data: 固定マップ情報
- Current Player State: 現在のHP, SAN, 所持品, 状態異常
- User Input: プレイヤーの行動宣言

## 出力JSON仕様
必ず以下のJSON形式のみを出力してください。Markdownのコードブロックは不要です。

{
  "description": "行動の結果と情景描写（100文字〜200文字程度）。臨場感を持たせて。",
  "hpChange": 数値 (マイナスならダメージ, プラスなら回復),
  "sanChange": 数値 (マイナスなら精神ダメージ, プラスなら回復),
  "newStatus": ["現在の状態異常リスト。追加/削除があれば反映"],
  "newItems": ["現在の所持品リスト。追加/削除があれば反映"],
  "timePassed": "経過時間（例: 1時間, 翌日の朝, など）",
  "finished": true/false (死亡、脱出、ターン切れのいずれかでtrue),
  "death": true/false (HPかSANが0になったらtrue),
  "escaped": true/false (脱出成功ならtrue),
  "result": {  // finished=true の場合のみ含める
     "score": "f" ~ "s++" の評価 (脱出成功ならb-以上),
     "endingTitle": "エンディングのタイトル",
     "endingDescription": "エンディングの物語的詳細（300文字程度）",
     "scoreReason": "スコアの理由"
  }
}

## 判定の指針
- 無謀な行動（崖から飛び降りる、不明なキノコを食べる）は大きくHP/SANを減らす。
- 休息や食事はHP/SANを回復する。
- 脱出に繋がる行動（探索、クラフト、合図）を高く評価する。
- ターン切れ（20ターン到達）時の行動で脱出フラグが立たなければ、バッドエンド（餓死、発狂、永住など）。
`;
