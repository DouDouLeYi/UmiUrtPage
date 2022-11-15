import React from 'react';
import moment from 'moment';
import styles from './index.less';

type trFontFamily = 'DIN-Light' | 'DIN-Medium';

interface TRDateProps {
  formatStr: string;
  fontSize: number;
  fontFamily?: trFontFamily;
  color: string;
}

const TRDate: React.FC<TRDateProps> = ({
  formatStr = 'HH:mm:ss',
  fontSize = 18,
  fontFamily,
  color = 'white',
}) => {
  const [timerStr, setTimerStr] = React.useState(moment().format(formatStr));
  React.useEffect(() => {
    const timerInterval = setInterval(() => {
      setTimerStr(moment().format(formatStr));
    }, 1000);
    return () => {
      clearInterval(timerInterval);
    };
  }, [formatStr]);
  return (
    <div tr-font-family={fontFamily} className={styles.container} style={{ color, fontSize }}>
      {timerStr}
    </div>
  );
};

TRDate.displayName = 'TRDate';

export default React.memo(TRDate, (props, express) => {
  return props === express;
});
