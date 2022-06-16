import type { PropsWithChildren } from 'react';
import React, { useEffect, useState } from 'react';
import type { PanelProps } from '@/pages/Sugar/candy/components/filePanel';
import FoldPanel from './foldPanel';
import type { Pen } from '@topology/core';
const positionData = [
  {
    title: 'x (px)',
    type: 'inputNumber',
    span: 12,
    id: 'x',
    joinCalc: true,
  },
  {
    title: 'y (px)',
    type: 'inputNumber',
    span: 12,
    id: 'y',
    joinCalc: true,
  },
  {
    title: '宽 (px)',
    type: 'inputNumber',
    span: 12,
    id: 'width',
    joinCalc: true,
  },
  {
    title: '高 (px)',
    type: 'inputNumber',
    span: 12,
    id: 'height',
    joinCalc: true,
  },
  {
    title: '圆角 (0-1)',
    type: 'inputNumber',
    span: 12,
    id: 'borderRadius',
  },
  {
    title: '旋转 (°)',
    type: 'inputNumber',
    span: 12,
    id: 'rotate',
  },
  {
    title: '内边距-左',
    type: 'inputNumber',
    span: 12,
    id: 'paddingLeft',
  },
  {
    title: '内边距-右',
    type: 'inputNumber',
    span: 12,
    id: 'paddingRight',
  },
  {
    title: '内边距-上',
    type: 'inputNumber',
    span: 12,
    id: 'paddingTop',
  },
  {
    title: '内边距-下',
    type: 'inputNumber',
    span: 12,
    id: 'paddingBottom',
  },
];
const styleData = [
  {
    title: '线条样式',
    type: 'dash',
    span: 24,
    id: 'dash',
  },
  {
    title: '线条颜色',
    type: 'colorInput',
    span: 12,
    id: 'color',
  },
  {
    title: '线条宽度',
    type: 'inputNumber',
    span: 12,
    id: 'lineWidth',
  },
  {
    title: '背景',
    type: 'select',
    span: 24,
    option: [
      { label: '纯色背景', value: 0 },
      { label: '线性渐变', value: 1 },
      { label: '径向渐变', value: 2 },
    ],
    id: 'bkType',
    defaultValue: 0,
  },
  {
    title: '背景颜色',
    type: 'colorInput',
    span: 24,
    id: 'background',
  },
  {
    title: '透明度 (0-1)',
    type: 'inputNumber',
    span: 24,
    id: 'globalAlpha',
  },
];
const fontData = [
  {
    title: '内容',
    type: 'textArea',
    span: 24,
    row: 3,
    id: 'text',
  },
  {
    title: '字体',
    type: 'select',
    span: 12,
    option: [
      { label: 'serif', value: 'serif' },
      { label: 'sans-serif', value: 'sans-serif' },
      { label: 'monospace', value: 'monospace' },
      { label: 'cursive', value: 'cursive' },
      { label: 'fantasy', value: 'fantasy' },
      { label: 'system-ui', value: 'system-ui' },
      { label: 'emoji', value: 'emoji' },
      { label: 'math', value: 'math' },
      { label: 'fangsong', value: 'fangsong' },
      { label: '宋体', value: '宋体' },
      { label: '微软雅黑', value: '微软雅黑' },
      { label: '黑体', value: '黑体' },
      { label: '楷体', value: '楷体' },
    ],
    defaultValue: '宋体',
    id: 'fontFamily',
  },
  {
    title: '大小',
    type: 'inputNumber',
    span: 12,
    id: 'fontSize',
  },
  {
    title: '颜色',
    type: 'colorInput',
    span: 12,
    id: 'textColor',
  },
  {
    title: '背景',
    type: 'colorInput',
    span: 12,
    id: 'textBackground',
  },
  {
    title: '倾斜',
    type: 'select',
    span: 12,
    option: [
      { label: '正常', value: 'normal' },
      { label: '倾斜', value: 'italic' },
    ],
    id: 'fontStyle',
    defaultValue: 'normal',
  },
  {
    title: '加粗',
    type: 'select',
    span: 12,
    option: [
      { label: '正常', value: 'normal' },
      { label: '加粗', value: 'bold' },
    ],
    id: 'fontWeight',
    defaultValue: 'normal',
  },
  {
    title: '水平对齐',
    type: 'select',
    span: 12,
    option: [
      { label: '左对齐', value: 'left' },
      { label: '居中', value: 'center' },
      { label: '右对齐', value: 'right' },
    ],
    id: 'textAlign',
    defaultValue: 'center',
  },
  {
    title: '垂直对齐',
    type: 'select',
    span: 12,
    option: [
      { label: '顶部对齐', value: 'top' },
      { label: '居中', value: 'middle' },
      { label: '底部对齐', value: 'bottom' },
    ],
    id: 'textBaseline',
    defaultValue: 'middle',
  },
  {
    title: '行高',
    type: 'inputNumber',
    span: 12,
    id: 'lineHeight',
  },
];
const iconData = [
  {
    title: '图片颜色',
    type: 'colorInput',
    span: 12,
    id: 'iconColor',
  },
  {
    title: '图片大小',
    type: 'inputNumber',
    span: 12,
    id: 'iconSize',
  },
];

// const iconFontData = [
//   {
//     title: '字体图标',
//     type: 'iconFont',
//     span: 12,
//     id: 'icon',
//     noWrap: true,
//   },
// ];
const panel = [
  {
    title: '位置大小',
    data: positionData,
    tips: ' 内边距：输入数字表示像素；输入%表示百分比 ',
  },
  {
    title: '图片',
    data: iconData,
  },
  {
    title: '文字',
    data: fontData,
  },
  {
    title: '样式',
    data: styleData,
  },
  // {
  //   title: '字体图标',
  //   data: iconFontData,
  // },
];
export default function StyleTab(props: PropsWithChildren<PanelProps>) {
  const [pen, setPen] = useState<Pen>({});

  useEffect(() => {
    setPen((props.config.getTopology()?.store.active || [])[0]);
  }, [props.config.getTopology()?.store.active || []]);

  const updateValue = (obj: Pen) => {
    if (pen.id) {
      props?.config?.topology?.setValue({ id: pen.id, ...obj });
    }
  };
  const updatePenRect = (obj: Pen) => {
    const oldObj = ['width', 'height', 'x', 'y'].reduce((pre, cur) => {
      if (pen[cur] !== undefined) {
        pre[cur] = pen[cur];
      }
      return pre;
    }, {});
    if (pen.id) {
      props?.config?.topology?.setPenRect(pen, { ...oldObj, ...obj });
    }
  };
  return (
    <div>
      {panel.map((item, index) => {
        return (
          //@ts-ignore
          <FoldPanel
            {...item}
            key={index}
            updateValue={updateValue}
            updatePenRect={updatePenRect}
            initData={pen}
          />
        );
      })}
    </div>
  );
}
