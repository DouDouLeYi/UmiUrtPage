import cls from 'classnames';
import time from '@/assets/img/pVStatisticsQuery/time.png';
import { Radio, DatePicker } from 'antd';
import { useStaticState } from '#/utils/trHooks';
import type { Moment } from 'moment';
import styles from '../../index.less';

const { RangePicker } = DatePicker;
const AnyRangePicker = RangePicker as any;

export default function HistoricalFilter(props) {
  const { filterObj, onChangeFilter } = props;
  const staticData = useStaticState({
    totalTimeList: [
      { label: '1小时', value: 3600 },
      { label: '3小时', value: 3600 * 3 },
      { label: '1天', value: 24 * 60 * 60 },
      { label: '3天', value: 24 * 60 * 60 * 3 },
    ],
  });

  const onTimeChange = (dates: Moment[]) => {
    onChangeFilter({
      startTime: dates?.[0],
      endTime: dates?.[1],
    });
  };

  return (
    <div className={cls(styles.filterBlock, styles.filterBlockHis)}>
      <div className={styles.filterCriteria}>
        <div className={styles.label}>
          <img src={time} width={16} height={16} alt="" />
          <span>时间</span>
        </div>
        <Radio.Group
          value={filterObj.totalTimeType}
          buttonStyle="solid"
          onChange={(e) => onChangeFilter({ totalTimeType: e.target.value })}
          style={{ borderRadius: 5, overflow: 'hidden' }}
        >
          {staticData.totalTimeList.map((item: any) => {
            return (
              <Radio.Button key={item.value} value={item.value}>
                {item.label}
              </Radio.Button>
            );
          })}
        </Radio.Group>
      </div>
      <div className={styles.filterCriteria}>
        <AnyRangePicker onChange={onTimeChange} style={{ width: '100%' }} showTime />
      </div>
    </div>
  );
}
