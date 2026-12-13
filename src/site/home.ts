export type Favorite = {
  name: string
  lines: [string, string]
  art: 'mic' | 'lyre' | 'tree' | 'amp' | 'heart' | 'moon' | 'pendant'
  kind: 'Anime' | 'Game'
  year: number
  note: string
  shortName?: string
}

// 按首播或首发时间排，2022 年先是 2 月的法环，再是 10 月的孤独摇滚！
export const favorites: Favorite[] = [
  {
    name: 'EVA', lines: ['Neon Genesis', 'Evangelion'], art: 'moon', kind: 'Anime', year: 1995,
    note: '我最初的二次元启蒙',
  },
  {
    name: 'Fate/stay night [Unlimited Blade Works]', shortName: 'FSN · UBW',
    lines: ['Fate/stay night', 'UBW'], art: 'pendant', kind: 'Anime', year: 2014,
    note: '最早让我追番入宅的一部',
  },
  {
    name: '原神', lines: ['Genshin', 'Impact'], art: 'lyre', kind: 'Game', year: 2020,
    note: '最早让我从手游转战端游的一作',
  },
  {
    name: '艾尔登法环', lines: ['Elden', 'Ring'], art: 'tree', kind: 'Game', year: 2022,
    note: '最先让我爱上魂游的一作',
  },
  {
    name: '孤独摇滚！', lines: ['Bocchi', 'the Rock!'], art: 'amp', kind: 'Anime', year: 2022,
    note: '最让我喜悦的少女乐队番',
  },
  {
    name: 'MyGO!!!!!', lines: ["It's", 'MyGO!!!!!'], art: 'mic', kind: 'Anime', year: 2023,
    note: '对我影响最深的乐队',
  },
  {
    name: 'Girls Band Cry', lines: ['Girls', 'Band Cry'], art: 'heart', kind: 'Anime', year: 2024,
    note: '最让我共情的乐队',
  },
]

export interface Project {
  name: string
  repo: string
  language: string
  license: string
  tags: string[]
  summary: string
}

export const projects: Project[] = [
  {
    name: 'JustSimple', repo: 'Qmoyue/JustSimple',
    language: 'Java', license: 'GPL-3.0', tags: ['Java', 'Agent'],
    summary: 'Java 反序列化识别工具',
  },
  {
    name: 'JYFF Agent', repo: 'JNSEC-OpenSource-Community/jyff-agent',
    language: 'TypeScript', license: 'GPL-3.0', tags: ['InfoSec', 'CTF', 'Agent'],
    summary: '面向信息安全的轻量智能体',
  },
]
