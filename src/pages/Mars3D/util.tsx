export const contextMenu = [
  {
    text: '查看此处坐标',
    icon: 'fa fa-info-circle',
  },
  {
    text: '查看当前视角',
    icon: 'fa fa-camera-retro',
  },
  {
    text: '视角切换',
    icon: 'fa fa-street-view',
    children: [
      {
        text: '允许进入地下',
        icon: 'fa fa-sort-amount-desc',
      },
      {
        text: '禁止进入地下',
        icon: 'fa fa-ban',
      },
      {
        text: '绕此处环绕飞行',
        icon: 'fa fa-retweet',
      },
      {
        text: '关闭环绕飞行',
        icon: 'fa fa-remove',
      },
      {
        text: '移动到此处',
        icon: 'fa fa-send-o',
      },
      {
        text: '第一视角站到此处',
        icon: 'fa fa-male',
      },
      {
        text: '开启键盘漫游',
        icon: 'fa fa-keyboard-o',
      },
      {
        text: '关闭键盘漫游',
        icon: 'fa fa-keyboard-o',
      },
      {
        text: '跟踪锁定',
        icon: 'fa fa-lock',
      },
      {
        text: '取消锁定',
        icon: 'fa fa-unlock-alt',
      },
    ],
  },
  {
    text: '三维模型',
    icon: 'fa fa-building-o',
    children: [
      {
        text: '显示三角网',
        icon: 'fa fa-connectdevelop',
      },
      {
        text: '关闭三角网',
        icon: 'fa fa-connectdevelop',
      },
      {
        text: '显示包围盒',
        icon: 'fa fa-codepen',
      },
      {
        text: '关闭包围盒',
        icon: 'fa fa-codepen',
      },
    ],
  },
  {
    text: '地形服务',
    icon: 'fa fa-globe',
    children: [
      {
        text: '开启地形',
        icon: 'fa fa-medium',
      },
      {
        text: '关闭地形',
        icon: 'fa fa-medium',
      },
      {
        text: '显示三角网',
        icon: 'fa fa-connectdevelop',
      },
      {
        text: '关闭三角网',
        icon: 'fa fa-connectdevelop',
      },
    ],
  },
  {
    text: '图上量算',
    icon: 'fa fa-share-alt',
    children: [
      {
        text: '距离',
        icon: 'fa fa-minus',
      },
      {
        text: '面积',
        icon: 'fa fa-medium',
      },
      {
        text: '高度差',
        icon: 'fa fa-sort-amount-asc',
      },
      {
        text: '角度',
        icon: 'fa fa-road',
      },
      {
        text: '删除测量',
        icon: 'fa fa-trash-o',
      },
    ],
  },
  {
    text: '图上标记',
    icon: 'fa fa-eyedropper',
    children: [
      {
        text: '标记点',
        icon: 'fa fa-map-marker',
      },
      {
        text: '标记线',
        icon: 'fa fa-reorder',
      },
      {
        text: '标记面',
        icon: 'fa fa-medium',
      },
      {
        text: '标记圆',
        icon: 'fa fa-genderless',
      },
      {
        text: '标记矩形',
        icon: 'fa fa-retweet',
      },
      {
        text: '允许编辑',
        icon: 'fa fa-pencil',
      },
      {
        text: '禁止编辑',
        icon: 'fa fa-pencil-square',
      },
      {
        text: '导出GeoJSON',
        icon: 'fa fa-file-text-o',
      },
      {
        text: '清除所有标记',
        icon: 'fa fa-trash-o',
      },
    ],
  },
  {
    text: '特效效果',
    icon: 'fa fa-rss',
    children: [
      {
        text: '开启下雨',
        icon: 'fa fa-tint',
      },
      {
        text: '关闭下雨',
        icon: 'fa fa-tint',
      },
      {
        text: '开启下雪',
        icon: 'fa fa-yelp',
      },
      {
        text: '关闭下雪',
        icon: 'fa fa-yelp',
      },
      {
        text: '开启雾天气',
        icon: 'fa fa-spinner',
      },
      {
        text: '关闭雾天气',
        icon: 'fa fa-spinner',
      },
      {
        text: '开启泛光',
        icon: 'fa fa-bullseye',
      },
      {
        text: '关闭泛光',
        icon: 'fa fa-bullseye',
      },
      {
        text: '开启亮度',
        icon: 'fa fa-trello',
      },
      {
        text: '关闭亮度',
        icon: 'fa fa-trello',
      },
      {
        text: '开启夜视',
        icon: 'fa fa-dashboard',
      },
      {
        text: '关闭夜视',
        icon: 'fa fa-dashboard',
      },
      {
        text: '开启黑白',
        icon: 'fa fa-star-half-full',
      },
      {
        text: '关闭黑白',
        icon: 'fa fa-star-half-full',
      },
      {
        text: '开启拾取高亮',
        icon: 'fa fa-ticket',
      },
      {
        text: '关闭拾取高亮',
        icon: 'fa fa-ticket',
      },
    ],
  },
  {
    text: '场景设置',
    icon: 'fa fa-gear',
    children: [
      {
        text: '开启深度监测',
        icon: 'fa fa-eye-slash',
      },
      {
        text: '关闭深度监测',
        icon: 'fa fa-eye',
      },
      {
        text: '显示星空背景',
        icon: 'fa fa-moon-o',
      },
      {
        text: '关闭星空背景',
        icon: 'fa fa-moon-o',
      },
      {
        text: '开启日照阴影',
        icon: 'fa fa-sun-o',
      },
      {
        text: '关闭日照阴影',
        icon: 'fa fa-sun-o',
      },
      {
        text: '开启大气渲染',
        icon: 'fa fa-soundcloud',
      },
      {
        text: '关闭大气渲染',
        icon: 'fa fa-soundcloud',
      },
      {
        text: '场景出图',
        icon: 'fa fa-download',
      },
    ],
  },
];
