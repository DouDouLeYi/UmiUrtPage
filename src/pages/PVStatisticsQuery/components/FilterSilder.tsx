import cls from 'classnames';
import { useHeader } from '.';
import filterheaderIcon from '@/assets/img/pVStatisticsQuery/filterheaderIcon.png';
import deviceTitleIcon from '@/assets/img/pVStatisticsQuery/deviceTitleIcon.png';
import { Radio, DatePicker, Tree, Button, Input, message } from 'antd';
import { useStaticState } from '#/utils/trHooks';
import type { Moment } from 'moment';
import {
  CaretDownOutlined,
  FileAddOutlined,
  FileTextOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import addComponent from '../Model';
import useTemplateModalTitle from '@/assets/img/pVStatisticsQuery/useTemplateModalTitle.png';
import saveTemplateModalTitleIcon from '@/assets/img/pVStatisticsQuery/saveTemplateModalTitleIcon.png';
import { debounce } from 'lodash';
import styles from '../index.less';
import { useCallback } from 'react';
import { HttpCode } from '#/utils/contacts';
import { useTemplate, saveTemplate } from '@/services/pVStatisticsQuery';

const { RangePicker } = DatePicker;
const AnyRangePicker = RangePicker as any;

interface FilterSilderProps {
  filterObj: Record<string, any>;
  onChangeFilter: (val: any) => void;
  treeData: any[];
  onSearch: () => void;
}

export default function FilterSilder(props: FilterSilderProps) {
  const { filterObj, onChangeFilter, treeData, onSearch = () => { } } = props;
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
  const showUseTemplateModal = async () => {
    const res: any = await addComponent.show({
      title: (
        <div className={styles.modalTitle}>
          <img src={useTemplateModalTitle} width={30} height={30} alt="" />
          <span style={{ marginLeft: 10 }}>使用模板</span>
        </div>
      ),
      type: 'useTemplate',
    });
    // console.log(res);
    if (res.index === 1) {
      const data = await useTemplate({ selectedRowKeys: res.data });
      if (data?.statusCode === HttpCode.SUCCESS) {
        message.success(data.message || '使用模板成功');
      } else {
        message.error(data.message || '使用模板失败');
      }
    }
  };

  const showSaveTemplateModal = async () => {
    const res: any = await addComponent.show({
      title: (
        <div className={styles.modalTitle}>
          <img src={saveTemplateModalTitleIcon} width={30} height={30} alt="" />
          <span style={{ marginLeft: 10 }}>保存模板</span>
        </div>
      ),
      type: 'saveTemplate',
      width: 408
    });
    // console.log(res);
    if (res.index === 1) {
      if (!res.data) return message.warning('请填写模板名称')
      const data = await saveTemplate({ templateName: res.data })
      if (data?.statusCode === HttpCode.SUCCESS) {
        message.success(data.message || '保存模板成功');
      } else {
        message.error(data.message || '保存模板失败');
      }
    }
  };

  const onSelect = (selectedKeys: any) => { };

  const onTimeChange = (dates: Moment[]) => {
    onChangeFilter({
      startTime: dates?.[0],
      endTime: dates?.[1],
    });
  };

  const onSerchDebounce = useCallback(debounce(onSearch), []);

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
            blockNode
            switcherIcon={<CaretDownOutlined />}
            defaultExpandedKeys={['0-0-0']}
            onSelect={onSelect}
            treeData={treeData}
            titleRender={(nodeData) => {
              return (
                <div>
                  <span>{nodeData.title}</span>
                  <div style={{ marginLeft: -20, marginTop: 5 }}>
                    <Input placeholder="请输入关键字" suffix={<SearchOutlined />} />
                    <div>
                      <Radio.Group
                        buttonStyle="solid"
                        style={{ borderRadius: 5, overflow: 'hidden', marginTop: 15 }}
                      >
                        <Radio.Button key={'馈线'} value={'馈线'}>
                          馈线
                        </Radio.Button>
                        <Radio.Button key={'型号'} value={'型号'}>
                          型号
                        </Radio.Button>
                        <Radio.Button key={'标杆'} value={'标杆'}>
                          标杆
                        </Radio.Button>
                      </Radio.Group>
                    </div>
                    <div>
                      {/* <Tree
                        blockNode
                        height={300}
                        switcherIcon={<CaretDownOutlined />}
                        defaultExpandedKeys={['0-0-0']}
                        treeData={treeData}
                        checkable
                      /> */}
                    </div>
                  </div>
                </div>
              );
            }}
          />
        </div>
      </div>
      <div className={cls(styles.filterBlock, styles.filterBlockFooter)}>
        <div style={{ marginLeft: -15 }}>
          <Button type="link" onClick={() => showUseTemplateModal()} icon={<FileTextOutlined />}>
            使用模板
          </Button>
          <Button type="link" onClick={() => showSaveTemplateModal()} icon={<FileAddOutlined />}>
            保存模板
          </Button>
        </div>
        <div>
          <Button>重置</Button>
          <Button type="primary" onClick={onSerchDebounce} style={{ marginLeft: 10 }}>
            查询
          </Button>
        </div>
      </div>
    </div>
  );
}
