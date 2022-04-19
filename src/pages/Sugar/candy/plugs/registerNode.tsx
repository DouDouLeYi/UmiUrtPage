import { setElemPosition, deepClone } from '@topology/core';
import ReactDOM from 'react-dom';
import React from 'react';
import _ from 'lodash';
export const reactNodesData = {};

const registerNode = (Comp) => (pen) => {
  if (!pen.onDestroy) {
    pen.onDestroy = destory;
    pen.onMove = move;
    pen.onResize = resize;
    pen.onRotate = move;
    pen.onValue = value;
  }
  const path = new Path2D();
  const worldRect = pen.calculative.worldRect;
  if (!reactNodesData[pen.id] || !reactNodesData[pen.id].div) {
    // 1. 创建父容器
    const div = document.createElement('div');
    div.style.position = 'absolute';
    div.style.outline = 'none';
    div.style.left = '-9999px';
    div.style.top = '-9999px';
    div.style.width = worldRect.width + 'px';
    div.style.height = worldRect.height + 'px';

    reactNodesData[pen.id] = {
      div: div,
      component: Comp,
      tempData: pen?.data,
    };
    ReactDOM.render(<Comp {...pen?.data} style={{ height: `${100}%`, width: `${100}%` }} />, div);
    document.body.appendChild(div);

    pen.calculative.canvas.externalElements &&
      pen.calculative.canvas.externalElements.appendChild(div);
    setElemPosition(pen, div);
    path.rect(worldRect.x, worldRect.y, worldRect.width, worldRect.height);
  }
  return path;
};

export default registerNode;

function destory(pen) {
  reactNodesData[pen.id]?.div?.remove();
  reactNodesData[pen.id] = undefined;
}
function move(pen) {
  if (!reactNodesData[pen.id]) {
    return;
  }
  setElemPosition(pen, reactNodesData[pen.id].div);
}
function resize(pen) {
  if (!reactNodesData[pen.id]) {
    return;
  }
  setElemPosition(pen, reactNodesData[pen.id].div);
}
function value(pen) {
  if (!reactNodesData[pen.id]) {
    return;
  }
  if (pen.data === reactNodesData[pen.id].tempData) return;
  reactNodesData[pen.id].tempData = deepClone(pen.data);
  const Comp = reactNodesData[pen.id]?.component;
  ReactDOM.render(
    <Comp
      {...deepClone(reactNodesData[pen.id].tempData || {})}
      style={{ height: `${100}%`, width: `${100}%` }}
    />,
    reactNodesData[pen.id]?.div,
  );
}
