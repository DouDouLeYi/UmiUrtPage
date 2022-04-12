import React, { useEffect } from 'react';
import _ from 'lodash';
import styles from './index.less';

const TableLine: React.FunctionComponent = (props) => {
  function tableLine(
    id: string,
    coordinate = [
      {
        x: 1,
        y: 1,
      },
    ],
    lineLength = 1,
  ) {
    // 获取DOM节点
    const canvas: any = document.getElementById(id);
    // 构建二维画布
    const context = canvas?.getContext('2d');
    // 获取画布的宽高
    // 画布尺寸，用以后面连线定位坐标
    const caWidth: number = canvas?.width,
      caHeight: number = canvas?.height;
    // 每次执行方法之前，先清除画布
    context.clearRect(0, 0, 500, 500);
    const x1 = 0,
      y1 = 0; // 起始点坐标

    // 只有一条对角线的情况
    // width 和 height 应该都是乘以需要定位到的 宽高比例
    let x2: number, y2: number;

    // 判断有几条连线
    if (lineLength === 1) {
      x2 = caWidth * coordinate[0].x;
      y2 = caHeight * coordinate[0].y;

      // 确定坐标以后还是连线
      context.moveTo(x1, y1);
      context.lineTo(x2, y2);
    } else {
      // 循环连线
      for (let i = 0; i < lineLength; i++) {
        x2 = caWidth * coordinate[i].x;
        y2 = caHeight * coordinate[i].y;
        // 确定坐标以后还是连线
        context.moveTo(x1, y1);
        context.lineTo(x2, y2);
      }
    }

    // 设置连线的颜色
    context.strokeStyle = 'red';
    // 连线
    context.stroke();
    // 头尾相接
    context.closePath();

    // 虽然没什么用，但是清空画布很有用，没有他清空不了。
    context.beginPath();
    // 画布背景色
    context.fillStyle = 'rgb(255,233,217)';
    // api (x, y, width, height)
    context.fillRect(0, 0, 1, 1);
    context.closePath();
  }

  function table() {
    tableLine('myCanvas');
  }

  useEffect(() => {
    window.addEventListener('resize', _.throttle(table, 300));
    tableLine('myCanvas');
    return () => {
      window.removeEventListener('resize', _.throttle(table, 300));
    };
  }, []);

  return (
    <div className={styles.textwrap}>
      <span className={styles.lefttext}>姓名</span>
      <span className={styles.righttext}>性别</span>
      <canvas id="myCanvas" className={styles.canvas} />
    </div>
  );
};

export default TableLine;
