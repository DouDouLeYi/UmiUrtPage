import cls from 'classnames';
import { useHeader } from '.';
import filterheaderIcon from '@/assets/img/pVStatisticsQuery/filterheaderIcon.png';
import deviceTitleIcon from '@/assets/img/pVStatisticsQuery/deviceTitleIcon.png';
import { Radio, DatePicker, Tree, Button } from 'antd';
import { useStaticState } from '#/utils/trHooks';
import type { Moment } from 'moment';
import styles from '../index.less';
import { DownOutlined, FileAddOutlined, FileTextOutlined } from '@ant-design/icons';

const { RangePicker } = DatePicker;
const AnyRangePicker = RangePicker as any;

interface FilterSilderProps {
  filterObj: Record<string, any>;
  onChangeFilter: (val: any) => void;
  treeData: any[];
}

export default function FilterSilder(props: FilterSilderProps) {
  const { filterObj, onChangeFilter, treeData } = props;
  const { fold, Header } = useHeader();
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

  const onSelect = (selectedKeys: any) => {};

  const onTimeChange = (dates: Moment[]) => {
    onChangeFilter({
      startTime: dates?.[0],
      endTime: dates?.[1],
    });
  };

  return (
    <div
      className={cls({
        [styles.left]: true,
        [styles.fold]: fold,
      })}
    >
      {Header}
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
        <div className={styles.filterCriteria}>
          {filterObj.totalTimeType === 'totalTime' && (
            <AnyRangePicker onChange={onTimeChange} style={{ width: '100%' }} showTime />
          )}
          {filterObj.totalTimeType === 'year' && (
            <AnyRangePicker onChange={onTimeChange} style={{ width: '100%' }} />
          )}
          {filterObj.totalTimeType === 'month' && (
            <AnyRangePicker onChange={onTimeChange} style={{ width: '100%' }} />
          )}
          {filterObj.totalTimeType === 'day' && (
            <AnyRangePicker onChange={onTimeChange} style={{ width: '100%' }} />
          )}
          {filterObj.totalTimeType === 'hours' && (
            <AnyRangePicker onChange={onTimeChange} style={{ width: '100%' }} />
          )}
        </div>
      </div>

      <div className={cls(styles.filterBlock, styles.filterBlockTreeFilter)}>
        <div className={styles.title}>
          <img src={deviceTitleIcon} className={styles.img} />
          <div>设备及测点</div>
        </div>
        <div className={styles.filterCriteria}>
          <Tree
            showLine
            switcherIcon={<DownOutlined />}
            defaultExpandedKeys={['0-0-0']}
            onSelect={onSelect}
            treeData={treeData}
          />
        </div>
      </div>
      <div className={cls(styles.filterBlock, styles.filterBlockFooter)}>
        <div style={{ marginLeft: -15 }}>
          <Button type="link" icon={<FileTextOutlined />}>
            使用模板
          </Button>
          <Button type="link" icon={<FileAddOutlined />}>
            保存模板
          </Button>
        </div>
        <div>
          <Button>重置</Button>
          <Button type="primary" style={{ marginLeft: 10 }}>
            查询
          </Button>
        </div>
      </div>
    </div>
  );
}
