import React from 'react';
import { Progress } from 'antd';
import { useInterval, useTimeout } from 'ahooks';
import styles from './index.less';

export default function CircleProgress({ total = 500, currentNumber = 0, onEnd }) {
  const data = React.useRef({
    flag: 4.0,
    dataTimer: 6,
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
    setCount(data.current.flag);
    setNumber(Math.ceil((total ?? 0) / 100) * 100);
  }, [total]);
  useInterval(() => {
    if (preCount > data.current.flag) {
      setCount(count + data.current.step);
      const currentFlag = count / Math.max(number, 1).toFixed(1);
      if ([0.2, 0.4, 0.6, 0.8].includes(currentFlag)) {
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
    } else {
      setPreCount(preCount + data.current.preStep);
      if (total > 0) {
        data.current.preStep = Math.max(data.current.preStep * 2, data.current.flag);
      }
    }
  }, interval);
  const percent =
    preCount > data.current.flag
      ? Math.max(preCount, (count / Math.max(number, 1)) * 100).toFixed(2)
      : preCount.toFixed(2);
  return (
    <div className={styles.progress}>
      <Progress
        width={78}
        type="circle"
        strokeColor="#18A0FB"
        percent={Math.min(currentNumber > 0 ? 100 : 99, percent)}
      />
      <span>数据加载中...</span>
    </div>
  );
}
