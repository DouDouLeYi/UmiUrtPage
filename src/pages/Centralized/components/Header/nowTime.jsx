import React, { useEffect, useState, memo } from 'react';
import moment from 'moment';
import styles from './style.less';
function NowTime() {
  const [year, setYear] = useState('');
  const [week, setWeek] = useState('');
  const [minute, setMinute] = useState('');
  const getTime = () => {
    setYear(moment().format('YYYY.MM.DD'));
    setWeek(moment().format('dddd'));
    setMinute(
      moment()
        .local()
        .format('HH:mm:ss'),
    );
  };

  useEffect(() => {
    moment.locale('zh-cn', {
      weekdays: '星期日_星期一_星期二_星期三_星期四_星期五_星期六'.split('_'),
    });
    getTime();
    const now_time = setInterval(() => {
      getTime();
    }, 1000);
    return () => {
      clearInterval(now_time);
    };
  }, []);

  return (
    <div className={styles.time_wrap}>
      {year}
      <span>|</span>
      {week}
      <span>|</span>
      {minute}
    </div>
  );
}
export default memo(NowTime);
