import cls from 'classnames';
import filterheaderIcon from '@/assets/img/pVStatisticsQuery/filterheaderIcon.png';
import filterheaderSelectedIcon from '@/assets/img/pVStatisticsQuery/filterheaderSelectedIcon.png';
import deviceTitleIcon from '@/assets/img/pVStatisticsQuery/deviceTitleIcon.png';
import deviceTitleUnSelectedIcon from '@/assets/img/pVStatisticsQuery/deviceTitleUnSelectedIcon.png';
import deviceTitleSelectedIcon from '@/assets/img/pVStatisticsQuery/deviceTitleSelectedIcon.png';
import { Radio, Tree, Button, Input, message, Tooltip, Divider, Typography } from 'antd';
import {
  CaretDownOutlined,
  FileAddOutlined,
  FileTextOutlined,
  SearchOutlined,
} from '#/utils/antdIcons';
import addComponent from '../Model';
import useTemplateModalTitle from '@/assets/img/pVStatisticsQuery/useTemplateModalTitle.png';
import saveTemplateModalTitleIcon from '@/assets/img/pVStatisticsQuery/saveTemplateModalTitleIcon.png';
import { debounce } from 'lodash';
import type { ReactNode } from 'react';
import { useMemo } from 'react';
import { HttpCode } from '#/utils/contacts';
import DataFilter from './DataFilter';
import HistoricalFilter from './HistoricalFilter';
import { useTemplate, saveTemplate } from '@/services/pVStatisticsQuery';
import styles from '../../index.less';

interface FilterSilderProps {
  filterObj: Record<string, any>;
  onChangeFilter: (val: any) => void;
  treeData: any[];
  onSearch: (filterObj: any) => void;
  onReset: () => void;
  path: string;
  fold: boolean;
  Header: ReactNode;
}

export default function FilterSilder(props: FilterSilderProps) {
  const {
    fold,
    Header,
    path,
    filterObj,
    onChangeFilter,
    treeData,
    onSearch = () => {},
    onReset = () => {},
  } = props;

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
      const close = message.loading('使用中...');
      const data = await useTemplate({ selectedRowKeys: res.data });
      close();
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
      width: 408,
    });
    // console.log(res);
    if (res.index === 1) {
      if (!res.data) return message.warning('请填写模板名称');
      const data = await saveTemplate({ templateName: res.data });
      if (data?.statusCode === HttpCode.SUCCESS) {
        message.success(data.message || '保存模板成功');
      } else {
        message.error(data.message || '保存模板失败');
      }
    }
  };

  const onSelect = (selectedKeys: any) => {};

  const onSerchDebounce = useMemo(() => debounce(onSearch), []);

  const onResetDebounce = useMemo(() => debounce(onReset), []);

  return (
    <div
      className={cls({
        [styles.left]: true,
        [styles.fold]: fold,
      })}
    >
      {Header}
      {path === '/pvStatisticsQuery/dataStatistics' && (
        <DataFilter filterObj={filterObj} onChangeFilter={onChangeFilter} />
      )}
      {path === '/pvStatisticsQuery/historicalData' && (
        <HistoricalFilter filterObj={filterObj} onChangeFilter={onChangeFilter} />
      )}
      <div
        className={cls(
          styles.filterBlock,
          styles.filterBlockTreeFilter,
          path === '/pvStatisticsQuery/historicalData' && styles.filterBlockTreeFilterByHis,
        )}
      >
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
          <Button onClick={() => onResetDebounce()}>重置</Button>
          <Button
            type="primary"
            onClick={() => onSerchDebounce(filterObj)}
            style={{ marginLeft: 10 }}
          >
            查询
          </Button>
        </div>
      </div>

      <div
        className={cls({
          [styles.foldShow]: true,
          [styles.hide]: !fold,
        })}
      >
        <div
          className={cls({
            [styles.item]: true,
            [styles.selected]: filterObj.totalObj || filterObj.totalTimeType,
          })}
        >
          {(filterObj.totalObj || filterObj.totalTimeType) && (
            <>
              <Tooltip
                overlayClassName={styles.tooltipOverlayClassName}
                title={
                  <div className={styles.tooltipContainer}>
                    <Typography.Title level={5}>汇总选项</Typography.Title>
                    <p className={cls(styles.justifyBetween, styles.font14)}>
                      <span>汇总对象： </span>
                      <span>集团</span>
                    </p>
                    <p className={cls(styles.justifyBetween, styles.font14)}>
                      <span>汇总时间： </span>
                      <span>统计</span>
                    </p>
                    <p className={cls(styles.font14)}>2020.01.01 10:00 - 2020.01.01 13:00</p>
                  </div>
                }
                placement="right"
              >
                <img src={filterheaderSelectedIcon} className={styles.img} />
                <div>已选择</div>
              </Tooltip>
            </>
          )}
          {!filterObj.totalObj && !filterObj.totalTimeType && (
            <>
              <img src={filterheaderIcon} className={styles.img} />
              <div>未选择</div>
            </>
          )}
        </div>
        <div
          className={cls({
            [styles.item]: true,
            [styles.selected]: filterObj.deviceFilter,
          })}
        >
          {filterObj.deviceFilter && (
            <>
              <Tooltip
                overlayClassName={styles.tooltipOverlayClassName}
                title={
                  <div className={styles.tooltipContainer}>
                    <Typography.Title level={5}>风机</Typography.Title>
                    <div className={cls(styles.justifyBetween, styles.font14)}>
                      <span>测点： </span>
                      <div>
                        <p>F16-风速 / F16-发电时间</p>
                        <p>F17-风速 / F17-发电时间</p>
                      </div>
                    </div>
                    <Divider />
                    <Typography.Title level={5}>逆变器</Typography.Title>
                    <p className={cls(styles.justifyBetween, styles.font14)}>
                      <span>测点： </span>
                      <span>#1-环境温度</span>
                    </p>
                  </div>
                }
                placement="right"
              >
                <img src={deviceTitleSelectedIcon} className={styles.img} />
                <div>已选择</div>
              </Tooltip>
            </>
          )}
          {!filterObj.deviceFilter && (
            <>
              <img src={deviceTitleUnSelectedIcon} className={styles.img} />
              <div>未选择</div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
