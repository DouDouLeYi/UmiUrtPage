import React from 'react';
import moment from 'moment';
import ReactDOM from 'react-dom';
import styles from './index.less';

type trFontFamily = 'DIN-Light' | 'DIN-Medium';

interface TRCalendarProps {
  isWeek: boolean;
  separator: string;
  formatStr: string;
  fontSize: number;
  fontFamily: trFontFamily;
  weekPrefix: boolean;
  color: string;
}

const TRCalendar: React.FC<TRCalendarProps> = ({
  isWeek = true,
  weekPrefix = true,
  separator = '|',
  fontFamily,
  fontSize = 18,
  color = 'white',
  formatStr = 'yyyy-MM-DD',
}) => {
  const WeekData = React.useRef(['日', '一', '二', '三', '四', '五', '六']);
  const onRefresh = () => {
    const nowMoment = moment();
    return {
      dataStr: nowMoment.format(formatStr),
      weekStr: `${weekPrefix ? '星期' : ''}${WeekData.current[nowMoment.day()] || ''}`,
    };
  };
  const [timeOutNumber, setTimeOutNumber] = React.useState(() => {
    return moment().add(1, 'day').startOf('day').valueOf() - moment().valueOf() + 1;
  });
  React.useEffect(() => {
    const timerOut = setTimeout(() => {
      ReactDOM.unstable_batchedUpdates(() => {
        setTimeOutNumber(moment().add(1, 'day').startOf('day').valueOf() - moment().valueOf() + 1);
        setCalendarData(onRefresh());
      });
    }, timeOutNumber);
    return () => {
      clearTimeout(timerOut);
    };
  }, [timeOutNumber]);
  React.useEffect(() => {
    setCalendarData(onRefresh());
  }, [formatStr, weekPrefix]);

  const [calendarData, setCalendarData] = React.useState(() => onRefresh());
  return (
    <div tr-font-family={fontFamily} className={styles.container} style={{ color, fontSize }}>
      <div>{calendarData.dataStr}</div>
      {isWeek ? <div className={styles.container_separator}>{separator}</div> : null}
      {isWeek ? <div>{calendarData.weekStr}</div> : null}
    </div>
  );
};
TRCalendar.displayName = 'TRCalendar';

export default React.memo(TRCalendar, (props, express) => {
  return props === express;
});
