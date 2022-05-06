// @ts-nocheck
import React, { useEffect, useRef } from 'react';
import _ from 'lodash';
import type { Pen } from '@topology/core';

interface IProcessCircleProps {
  style: object;
}

const Circle: React.FunctionComponent<IProcessCircleProps> = (props) => {
  const { style } = props;
  const canvasRef = useRef<HTMLCanvasElement>(null);

  function drawV(ctx) {
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';

    ctx.beginPath();
    ctx.moveTo(60, 86);
    ctx.lineTo(100, 50);
    ctx.moveTo(60, 86);
    ctx.lineTo(46, 60);
    ctx.stroke();
  }

  function circle(ratioStr: string) {
    const canvas = canvasRef.current;
    const { height, width } = canvas;
    const ctx: CanvasRenderingContext2D = canvas?.getContext('2d');

    draw(ctx, height / 2, width / 2, 55, '#333333', 15, 1.5 * Math.PI, 30, 30);
    drawV(ctx);
    return;
    /*填充百分比*/
    ctx.font = '40px Microsoft YaHei';
    ctx.fillStyle = '#333333';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(ratioStr, width / 2, height / 2);

    /*开始圆环*/
    const circleObj = {
      ctx: ctx,
      /*圆心*/
      x: width / 2,
      y: height / 2,
      /*半径*/
      radius: 55,
      /*环的宽度*/
      lineWidth: 15,
    };

    /*灰色的圆环*/
    /*开始的度数-从上一个结束的位置开始*/
    circleObj.startAngle = -0.5 * Math.PI;
    /*结束的度数*/
    circleObj.endAngle = -(Math.PI * ((((Number(ratioStr) / 100) * 360) / 90) * 0.5 + 0.5));
    circleObj.color = '#333333';
    if (ratioStr === '0') {
      circleObj.endAngle = -2.5 * Math.PI;
      circleObj.color = '#F5F5F5';
    }
    drawCircle(circleObj);
  }
  /*画曲线*/
  function drawCircle(circleObj) {
    const ctx = circleObj.ctx;
    ctx.beginPath();
    ctx.arc(
      circleObj.x,
      circleObj.y,
      circleObj.radius,
      circleObj.startAngle,
      circleObj.endAngle,
      true,
    );
    //设定曲线粗细度
    ctx.lineWidth = circleObj.lineWidth;
    //给曲线着色
    ctx.strokeStyle = circleObj.color;
    //连接处样式
    ctx.lineCap = 'round';
    //给环着色
    ctx.stroke();
    ctx.closePath();
  }

  function draw(ctx, x, y, r, lineColor, lineWidth, alpha, h1, h2) {
    ctx.beginPath();
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = lineWidth;
    ctx.arc(x, y, r, 0.5 * Math.PI, -1.5 * Math.PI, true);
    ctx.stroke();
  }

  useEffect(() => {
    circle('75');
    return () => {};
  }, []);
  return (
    <div style={style}>
      <canvas ref={canvasRef} height="132px" width="132px" />
    </div>
  );
};

export default function ProcessCircle(ctx: CanvasRenderingContext2D, pen: Pen) {
  const { height = 132, width = 132, x, y, innerText, iconColor } = pen;
  if (innerText) {
    /*填充百分比*/
    ctx.font = `${(1 / 3) * height}px Microsoft YaHei`;
    ctx.fillStyle = iconColor;
    if (innerText === '0') {
      ctx.fillStyle = 'gray';
    }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(innerText, x + width / 2, y + height / 2);
  } else {
    drawV(ctx, x, y, width, height);
  }
  /*开始圆环*/
  const circleObj = {
    ctx: ctx,
    /*圆心*/
    x: x + width / 2,
    y: y + height / 2,
    /*半径*/
    radius: height / 2,
    /*环的宽度*/
    lineWidth: height / 7,
  };

  /*灰色的圆环*/
  /*开始的度数-从上一个结束的位置开始*/
  circleObj.startAngle = -0.5 * Math.PI;
  /*结束的度数*/
  circleObj.endAngle = -(Math.PI * ((((Number(innerText) / 100) * 360) / 90) * 0.5 + 0.5));
  circleObj.color = iconColor;
  if (innerText === '0') {
    circleObj.endAngle = -2.5 * Math.PI;
    circleObj.color = 'gray';
  }
  drawCircle(circleObj);
}

/*画曲线*/
function drawCircle(circleObj) {
  const ctx = circleObj.ctx;
  ctx.beginPath();
  ctx.arc(
    circleObj.x,
    circleObj.y,
    circleObj.radius,
    circleObj.startAngle,
    circleObj.endAngle,
    true,
  );
  //设定曲线粗细度
  ctx.lineWidth = circleObj.lineWidth;
  //给曲线着色
  ctx.strokeStyle = circleObj.color;
  //连接处样式
  ctx.lineCap = 'round';
  //给环着色
  ctx.stroke();
  ctx.closePath();
}

function draw(ctx, x, y, r, lineColor, lineWidth) {
  ctx.beginPath();
  ctx.strokeStyle = lineColor;
  ctx.lineWidth = lineWidth;
  ctx.arc(x, y, r, 0.5 * Math.PI, -1.5 * Math.PI, true);
  ctx.stroke();
}
function drawV(ctx, x, y, width, height) {
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + width / 2, y + height / 2 + 20);
  ctx.lineTo(x + width - 20, y + height / 2 - 10);
  ctx.moveTo(x + width / 2, y + height / 2 + 20);
  ctx.lineTo(x + width / 2 - 20, y + height / 2);
  ctx.stroke();
}
