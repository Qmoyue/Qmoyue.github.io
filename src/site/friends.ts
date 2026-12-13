import type { ImageMetadata } from 'astro'
import nick from '../assets/friends/nick-chen.avif'
import wuye from '../assets/friends/wuye.jpg'
import jsnow from '../assets/friends/jsnow.jpg'
import snowcat from '../assets/friends/snowcat.jpg'
import duxing from '../assets/friends/duxing.jpg'
import maxton from '../assets/friends/maxton.jpg'
import amour from '../assets/friends/amour.jpg'

export interface Friend<Avatar = { src: string; srcset: string }> {
  name: string
  url: string
  avatar?: Avatar
  signature?: string
  tags?: string[]
}

export const friends: Friend<ImageMetadata>[] = [
  { name: 'Nick Chen', url: 'https://www.nickchen.top/', avatar: nick, signature: '越平静，越汹涌。' },
  { name: 'wuye', url: 'https://www.mgoyy.cn/', avatar: wuye, signature: '我能学一辈子网安吗' },
  { name: 'jsnow', url: 'https://j5now.github.io/', avatar: jsnow, signature: '北美大豆包，超级基米王' },
  { name: 'snowcat', url: 'https://www.sadsnowcat.com/', avatar: snowcat, signature: '为了没有泪水的明天' },
  { name: 'duxing', url: 'https://s0lowalker.github.io/', avatar: duxing, signature: '世界既不黑也不白，而是一道精致的灰' },
  { name: 'Maxton‘s Blog', url: 'https://zh.maxtonniu.com/', avatar: maxton, signature: 'Attention Is All You Need.' },
  { name: 'AMOUR', url: 'https://changee25.github.io/', avatar: amour, signature: '雾失楼台，月迷津渡' },
]
