import { setElemPosition, deepClone } from '@topology/core';
import ReactDOM from 'react-dom';
import React from 'react';
import { config } from '@/layouts/SugarLayout';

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
  const penId = getPenId(pen);
  if (!reactNodesData[penId] || !reactNodesData[penId].div) {
    const worldRect = pen.calculative.worldRect;
    // 1. 创建父容器
    const div = document.createElement('div');
    div.style.position = 'absolute';
    div.style.outline = 'none';
    div.style.left = '-9999px';
    div.style.top = '-9999px';
    div.style.width = worldRect.width + 'px';
    div.style.height = worldRect.height + 'px';

    reactNodesData[penId] = {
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

function getPenId(pen) {
  if (config.context === 'preview') return pen.id;
  return pen.id.includes('-moving') ? pen.id : `${pen.id}-moving`;
}

function destory(pen) {
  const penId = getPenId(pen);
  reactNodesData[penId]?.div?.remove();
  reactNodesData[penId] = undefined;
}
function move(pen) {
  const penId = pen.id;
  if (!reactNodesData[penId]) {
    return;
  }
  setElemPosition(pen, reactNodesData[penId].div);
}
function resize(pen) {
  const penId = getPenId(pen);
  if (!reactNodesData[penId]) {
    return;
  }
  setElemPosition(pen, reactNodesData[penId].div);
}
function value(pen) {
  const penId = getPenId(pen);
  if (!reactNodesData[penId]) {
    return;
  }
  if (pen.data === reactNodesData[penId].tempData) return;
  reactNodesData[penId].tempData = deepClone(pen.data);
  const Comp = reactNodesData[penId]?.component;
  ReactDOM.render(
    <Comp
      {...deepClone(reactNodesData[penId].tempData || {})}
      style={{ height: `${100}%`, width: `${100}%` }}
    />,
    reactNodesData[penId]?.div,
  );
}
