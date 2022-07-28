import React from 'react';
import { Progress } from 'antd';
import { useInterval, useTimeout } from 'ahooks';
import styles from './index.less';

export default function CircleProgress({ total = 500, currentNumber = 0, onEnd }) {
  const data = React.useRef({
    flag: 4.0,
    dataTimer: Infinity,
    lastNumber: 0,
    step: 6,
    preStep: 0.2,
    originStep: 6,
  });
  const [preCount, setPreCount] = React.useState(0);
  const [count, setCount] = React.useState(0);
  const [interval, setInterval] = React.useState(200);
  const [number, setNumber] = React.useState(0);
  React.useEffect(() => {
    data.current.lastNumber = 0;
  }, [currentNumber]);
  useInterval(() => {
    data.current.lastNumber = data.current.lastNumber + 1;
  }, 1000);
  React.useEffect(() => {
    data.current.step = data.current.originStep;
    setCount(0);
    setNumber(Math.ceil((total ?? 0) / 100) * 100);
  }, [total]);
  useInterval(() => {
    const currentFlag = Number((count / Math.max(number, 1)).toFixed(2));
    if (total > 0) {
      setCount(count + data.current.step);
      if (['0.2', '0.4', '0.6', '0.8'].includes(currentFlag.toFixed(1))) {
        data.current.step = Math.max(
          2,
          currentNumber / total < currentFlag ? data.current.step - 1 : data.current.step + 1,
        );
      }
      if (
        data.current.lastNumber > data.current.dataTimer ||
        (data.current.lastNumber < data.current.dataTimer && currentNumber >= total)
      ) {
        data.current.step = Math.max(data.current.originStep, data.current.step * 3);
      }
      if (
        currentFlag > 0.9 &&
        data.current.lastNumber < data.current.dataTimer &&
        currentNumber < total
      ) {
        data.current.step = data.current.originStep;
      }
      if (count >= number) {
        if (data.current.lastNumber < data.current.dataTimer) {
          if (currentNumber >= total) {
            setInterval(undefined);
            onEnd && onEnd('');
          }
        } else {
          setInterval(undefined);
          onEnd && onEnd('获取数据失败');
        }
      }
    }
    if (preCount >= currentFlag) {
      const rN = (Math.random() * data.current.preStep).toFixed(2);
      setPreCount(preCount + 0.11 + Number(rN));
    }
  }, interval);
  const nextPer = (count / Math.max(number, 1)) * 100;
  const percent = Math.max(preCount, nextPer).toFixed(2);
  return (
    <div className={styles.progress}>
      <Progress
        width={78}
        type="circle"
        strokeColor="#18A0FB"
        percent={Math.min(currentNumber >= total ? 100 : 99, percent)}
      />
      <span className={styles.progress_text}>数据加载中...</span>
    </div>
  );
}
