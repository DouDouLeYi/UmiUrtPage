import cls from 'classnames';
import filterheaderIcon from '@/assets/img/pVStatisticsQuery/filterheaderIcon.png';
import { Radio, DatePicker } from 'antd';
import { useStaticState } from '#/utils/trHooks';
import type { Moment } from 'moment';
import styles from '../../index.less';
import moment from 'moment';

const { RangePicker } = DatePicker;
const AnyDatePicker: any = DatePicker;
const AnyRangePicker: any = RangePicker;

export default function DataFilter(props) {
  const { filterObj, onChangeFilter } = props;
  const staticData = useStaticState({
    totalObjList: [
      { label: '集团', value: '集团' },
      { label: '区域', value: '区域' },
      { label: '电场', value: '电场' },
      { label: '期', value: '期' },
      { label: '馈线', value: '馈线' },
      { label: '设备', value: '设备' },
    ],
    totalTimeList: [
      { label: '统计时间', value: 'totalTime' },
      { label: '年', value: 'year' },
      { label: '月', value: 'month' },
      { label: '日', value: 'day' },
      { label: '时', value: 'hours' },
    ],
  });

  const onTimeChange = (dates: Moment[] | Moment) => {
    if (Array.isArray(dates)) {
      onChangeFilter({
        startTime: dates?.[0],
        endTime: dates?.[1],
      });
    } else {
      onChangeFilter({
        startTime: dates,
        endTime: moment(dates).add(1, filterObj.totalTimeType),
      });
    }
  };

  return (
    <div className={cls(styles.filterBlock, styles.filterBlockTotalFilter)}>
      <div className={styles.title}>
        <img src={filterheaderIcon} className={styles.img} />
        <div>汇总选项</div>
      </div>
      <div className={styles.filterCriteria}>
        <div>汇总对象</div>
        <Radio.Group
          value={filterObj.totalObj}
          buttonStyle="solid"
          onChange={(e) => onChangeFilter({ totalObj: e.target.value })}
          style={{ borderRadius: 5, overflow: 'hidden' }}
        >
          {staticData.totalObjList.map((item: any) => {
            return (
              <Radio.Button key={item.value} value={item.value}>
                {item.label}
              </Radio.Button>
            );
          })}
        </Radio.Group>
      </div>
      <div className={styles.filterCriteria}>
        <div>汇总时间</div>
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
      <div className={cls(styles.filterCriteria, styles.filterCriteriaTime)}>
        {filterObj.totalTimeType === 'totalTime' && (
          <AnyRangePicker onChange={onTimeChange} style={{ width: '100%' }} showTime />
        )}
        {['year', 'month', 'day'].includes(filterObj.totalTimeType) && (
          <AnyDatePicker onChange={onTimeChange} picker={filterObj.totalTimeType} />
        )}
        {filterObj.totalTimeType === 'hours' && (
          <AnyDatePicker onChange={onTimeChange} picker={'time'} />
        )}
      </div>
    </div>
  );
}
