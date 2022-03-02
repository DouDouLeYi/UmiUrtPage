import { setElemPosition } from '@topology/core';
import { Table } from 'antd';
import ReactDOM from 'react-dom';
export const echartsList = {};
const dataSource = [
  {
    key: '1',
    name: '胡彦斌',
    age: 32,
    address: '西湖区湖底公园1号',
  },
  {
    key: '2',
    name: '胡彦祖',
    age: 42,
    address: '西湖区湖底公园1号',
  },
];

const columns = [
  {
    title: '姓名',
    dataIndex: 'name',
    key: 'name',
  },
  {
    title: '年龄',
    dataIndex: 'age',
    key: 'age',
  },
  {
    title: '住址',
    dataIndex: 'address',
    key: 'address',
  },
];
export const registerNode = (Comp) => (pen) => {
  if (!pen.onDestroy) {
    pen.onDestroy = destory;
    pen.onMove = move;
    pen.onResize = resize;
    pen.onRotate = move;
  }
  const path = new Path2D();
  const worldRect = pen.calculative.worldRect;
  if (!echartsList[pen.id] || !echartsList[pen.id].div) {
    // 1. 创建父容器
    const div = document.createElement('div');
    div.style.position = 'absolute';
    div.style.outline = 'none';
    div.style.left = '-9999px';
    div.style.top = '-9999px';
    div.style.width = worldRect.width + 'px';
    div.style.height = worldRect.height + 'px';

    ReactDOM.render(<Comp dataSource={dataSource} columns={columns} />, div);
    document.body.appendChild(div);
    echartsList[pen.id] = {
      div: div,
    };
    pen.calculative.canvas.externalElements &&
      pen.calculative.canvas.externalElements.appendChild(div);
    setElemPosition(pen, div);
    path.rect(worldRect.x, worldRect.y, worldRect.width, worldRect.height);
  }
  return path;
};

function destory(pen) {
  echartsList[pen.id].div.remove();
  echartsList[pen.id] = undefined;
}
function move(pen) {
  if (!echartsList[pen.id]) {
    return;
  }
  setElemPosition(pen, echartsList[pen.id].div);
}
function resize(pen) {
  if (!echartsList[pen.id]) {
    return;
  }
  setElemPosition(pen, echartsList[pen.id].div);
  echartsList[pen.id].chart.resize();
}
