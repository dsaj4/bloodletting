// Generated from sample.cjs and the read-only first-playable prototype.
const specimen = {
  "start": {
    "at": "1A",
    "screen": "map",
    "next": [
      "2A",
      "2B"
    ],
    "heartL": 51.33,
    "gold": 12,
    "stash": [
      "VSL-0003"
    ]
  },
  "shop": {
    "shelf": [
      {
        "id": "VSL-0005",
        "name": "重击骨锤",
        "cost": 14,
        "unit": "凝血",
        "enabled": false
      },
      {
        "id": "VSL-0011",
        "name": "血壁琥珀杯",
        "cost": 12,
        "unit": "凝血",
        "enabled": true
      },
      {
        "id": "VSL-0004",
        "name": "震响碎铃杯",
        "cost": 8,
        "unit": "凝血",
        "enabled": true
      },
      {
        "id": "RLC-0003",
        "name": "沉底血祭碑",
        "cost": 16,
        "unit": "凝血",
        "enabled": false
      },
      {
        "id": "VSL-0008",
        "name": "嗜血獠牙杯",
        "cost": 7,
        "unit": "L",
        "enabled": true
      }
    ],
    "denied": "VSL-0005",
    "bought": {
      "at": "2A",
      "screen": "shop",
      "next": [
        "3A",
        "3B"
      ],
      "heartL": 51.33,
      "gold": 4,
      "stash": [
        "VSL-0003",
        "VSL-0004"
      ]
    },
    "returned": {
      "at": "2A",
      "screen": "map",
      "next": [
        "3A",
        "3B"
      ],
      "heartL": 51.33,
      "gold": 4,
      "stash": [
        "VSL-0003",
        "VSL-0004"
      ]
    }
  },
  "pact": {
    "paid": {
      "at": "2B",
      "screen": "map",
      "next": [
        "3A",
        "3C"
      ],
      "heartL": 45.33,
      "gold": 12,
      "stash": [
        "VSL-0003",
        "VSL-0009"
      ]
    },
    "declined": {
      "at": "2B",
      "screen": "map",
      "next": [
        "3A",
        "3C"
      ],
      "heartL": 51.33,
      "gold": 12,
      "stash": [
        "VSL-0003"
      ]
    },
    "syntheticLowBalance": {
      "at": "2B",
      "screen": "blade",
      "next": [
        "3A",
        "3C"
      ],
      "heartL": 6,
      "gold": 12,
      "stash": [
        "VSL-0003"
      ]
    }
  },
  "nodes": {
    "1A": {
      "type": "left",
      "next": [
        "2A",
        "2B"
      ]
    },
    "1B": {
      "type": "right",
      "next": [
        "2B",
        "2C"
      ]
    },
    "2A": {
      "type": "shop",
      "next": [
        "3A",
        "3B"
      ]
    },
    "2B": {
      "type": "blade",
      "next": [
        "3A",
        "3C"
      ]
    },
    "2C": {
      "type": "left",
      "next": [
        "3B",
        "3C"
      ]
    },
    "3A": {
      "type": "right",
      "next": [
        "4A"
      ]
    },
    "3B": {
      "type": "elite",
      "next": [
        "4A",
        "4B"
      ]
    },
    "3C": {
      "type": "rest",
      "next": [
        "4B"
      ]
    },
    "4A": {
      "type": "temple",
      "next": [
        "5A",
        "5B"
      ]
    },
    "4B": {
      "type": "temple",
      "next": [
        "5B",
        "5C"
      ]
    },
    "5A": {
      "type": "shop",
      "next": [
        "6A",
        "6B"
      ]
    },
    "5B": {
      "type": "rush",
      "next": [
        "6B",
        "6C"
      ]
    },
    "5C": {
      "type": "tide",
      "next": [
        "6B"
      ]
    },
    "6A": {
      "type": "rush",
      "next": [
        "7A"
      ]
    },
    "6B": {
      "type": "elite",
      "next": [
        "7A"
      ]
    },
    "6C": {
      "type": "shop",
      "next": [
        "7A"
      ]
    },
    "7A": {
      "type": "rest",
      "next": [
        "8A"
      ]
    },
    "8A": {
      "type": "boss",
      "next": []
    }
  },
  "threats": {
    "left": {
      "name": "狂血客 · 左刃",
      "tag": "双刃快攻"
    },
    "right": {
      "name": "狂血客 · 右盾",
      "tag": "快攻护盾"
    },
    "rush": {
      "name": "割喉狂血客",
      "tag": "快攻割裂"
    },
    "elite": {
      "name": "圣坛巨坝",
      "tag": "高防圣坝"
    },
    "boss": {
      "name": "深渊巨潮兽",
      "tag": "重炮浸潮"
    }
  },
  "contents": {
    "VSL-0003": {
      "name": "斜嘴导流皿",
      "cap": 4,
      "desc": "创击 2，敌心减流 0.4 L/s，持续 4 秒。旋转改变导流方向。",
      "hit": 2
    },
    "VSL-0004": {
      "name": "震响碎铃杯",
      "cap": 4,
      "desc": "创击 2。震洒敌器 3 L，优先打断预警。受震件稳固 3 秒。",
      "hit": 2
    },
    "VSL-0005": {
      "name": "重击骨锤",
      "cap": 8,
      "desc": "创击 14。横放可跨列接血，竖放可给侧面留出水路。",
      "hit": 14
    },
    "VSL-0008": {
      "name": "嗜血獠牙杯",
      "cap": 4,
      "desc": "创击 2。全炉实伤的 50% 回心，至多为炉容量的 90%。",
      "hit": 2
    },
    "VSL-0009": {
      "name": "破甲骨锥皿",
      "cap": 4,
      "desc": "创击 3。整炉创击穿过护盾，直达敌心。",
      "hit": 3
    },
    "VSL-0011": {
      "name": "血壁琥珀杯",
      "cap": 4,
      "desc": "护盾 2。再获得等同整炉容量的护盾。"
    },
    "RLC-0003": {
      "name": "沉底血祭碑",
      "cap": 0,
      "desc": "四向各照第一炉。淹顶点亮后，照到的炉浸没抽满再触发，额外创击 3。退到底缘下熄灭。"
    }
  },
  "upgrade": {
    "id": "VSL-0003",
    "cost": 6,
    "hit": 2
  },
  "limit": 4,
  "pactCost": 6
};
