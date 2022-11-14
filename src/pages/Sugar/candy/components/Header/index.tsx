import { useEffect, useMemo, useState } from 'react';
import styles from './index.less';
import { Divider, Dropdown, Select, Upload, Popover } from 'antd';
import { getCanvas } from '@/pages/Sugar/candy/utils';
import {
  EnvironmentOutlined,
  LockOutlined,
  MinusOutlined,
  PlusOutlined,
  SearchOutlined,
  UnlockOutlined,
  CaretDownOutlined,
} from '@ant-design/icons';
import type { UserConfig } from '@/pages/Sugar/config';
import { arrowTypes, lineNames, LOCK_TYPE, operation, operationType } from './helper';
import { PAGE_TYPE } from '@/pages/Sugar/helper';
import { showLineStyle, addOrUpdateDrawInfo, processData } from '@/services/sugar';
import { HttpCode } from '#/utils/contacts.js';
import { history } from 'umi';
import tMessage from '#/components/Message/index.jsx';
import alert from '#/components/Alert';
import _ from 'lodash';
import classnames from 'classnames';
import { newAddLedger } from '@/pages/Sugar/config/helper';
import { _onAloneCircleItem } from '@/pages/Sugar/candy/core/crossDrag/helper';
import pLoading from '#/components/PLoading';
import { deepClone } from '@topology/core';
import chartModal from '../relationalTree';
import { useStaticState } from '#/utils/trHooks';
import type { Handler } from 'mitt';

interface IState {
  deptNum?: string | undefined;
  action?: string | undefined;
  id?: number | undefined;
  description?: string | undefined;
  isLoading?: boolean | undefined;
}
interface IHeaderProps {
  HeaderHeight: string | number;
  config: UserConfig;
  changePageState: Function;
  pageState?: PAGE_TYPE;
  state: IState | null | undefined;
  handleLoading: Function;
}

export default function Header(props: IHeaderProps) {
  const { config, changePageState, HeaderHeight, pageState } = props;
  const staticState = useStaticState({
    cEventList: ['scaleFn', 'hasPens', 'isRevise'],
    wEventList: ['keyup'],
  });

  const [showMagnifier, setShowMagnifier] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [scaleNum, setScaleNum] = useState(1);
  const [startArrow, setStartArrow] = useState('');
  const [__, setForce] = useState(0);
  const [endArrow, setEndArrow] = useState('');
  const [lock, setLock] = useState(false);
  const [drawingLine, setDrawingLine] = useState('');
  const [isDrawingPen, setIsDrawingPen] = useState<boolean>(false);
  const [isHasPen, setIsHasPen] = useState<boolean>(false);
  const [isRevise, setIsRevise] = useState<boolean>(false);
  useEffect(() => {
    const topology = getCanvas();
    if (topology) {
      staticState.cEventList.forEach((k) => {
        topology?.on(k, onCEventHandle as Handler);
      });
      const option = topology?.getOptions();
      setStartArrow(option?.fromArrow || '');
      setEndArrow(option?.toArrow || '');
      setDrawingLine(option?.drawingLineName || '');
      const lockValue = topology?.data()?.locked;
      if (lockValue === LOCK_TYPE.LOCK) {
        setLock(true);
      }
    }
    if (staticState.cEventList.includes('hasPens')) {
      onCEventHandle(undefined, 'hasPens');
    }
    return () => {
      const topology = getCanvas();
      staticState.cEventList.forEach((k) => {
        topology?.off(k, onCEventHandle as Handler);
      });
    };
  }, [config.topology]);
  useEffect(() => {
    staticState.wEventList.forEach((j) => {
      window.addEventListener(j, onWindowHandle);
    });
    if (props?.state?.isLoading) {
      feachDetail(props.state.deptNum);
    }
    return () => {
      staticState.wEventList.forEach((j) => {
        window.removeEventListener(j, onWindowHandle);
      });
    };
  }, []);
  useMemo(() => {
    config.onHeaderForceUpdate = () => {
      setForce((v) => v + 1);
    };
  }, [config]);
  const onWindowHandle = (event) => {
    if (event.code === 'Escape') {
      setIsDrawingPen(false);
    }
  };
  const onCEventHandle = (data, eventType) => {
    if (eventType === 'hasPens') {
      const topology = getCanvas();
      setIsHasPen(topology?.hasView() ?? false);
    } else if (eventType === 'isRevise') {
      if (!isRevise) setIsRevise(data ?? false);
    } else if (eventType === 'scaleFn') {
      const scaleData = getCanvas()?.data()?.scale || 1;
      setScaleNum(scaleData);
    }
  };
  const feachDetail = async (deptNum?: string) => {
    const { handleLoading } = props;
    handleLoading(true);
    const res = await showLineStyle({ deptNum });
    handleLoading(false);
    if (res?.statusCode === HttpCode.SUCCESS) {
      operation(operationType.importString, res.data.jsonText);
      onCEventHandle(undefined, 'hasPens');
    } else {
      tMessage.error(res?.message ?? '请求失败');
    }
  };
  const fileMenu = (
    <div className={styles.fileMenu}>
      <div className={styles.menuItem} onClick={() => operation(operationType.addFile)}>
        新增文件
      </div>
      <Upload
        onChange={(e) => operation(operationType.importFile, e)}
        accept=".json,.svg,.zip"
        showUploadList={false}
        className={styles.menuUploadItem}
      >
        导入文件
      </Upload>
      <Divider style={{ margin: '10px 0', background: '#f5f5f5' }} />
      <div className={styles.menuItem} onClick={() => operation(operationType.downLoadJSON)}>
        下载JSON文件
      </div>
    </div>
  );
  const scale = (e: any, type: string) => {
    e.stopPropagation();
    operation(type);
  };
  const magnifier = () => {
    operation(operationType.magnifier, !showMagnifier);
    setShowMagnifier(!showMagnifier);
  };
  const map = () => {
    operation(operationType.map, !showMap);
    setShowMap(!showMap);
  };
  const changeArrow = (arrowType: string, type: string) => {
    if (type === operationType.startArrow) {
      setStartArrow(arrowType);
    } else if (type === operationType.endArrow) {
      setEndArrow(arrowType);
    } else {
      setDrawingLine(arrowType);
    }
    operation(type, arrowType);
  };
  const arrowMenu = (type: string, title: string, array: string[]) => {
    return (
      <div className={styles.arrowMenu}>
        <span className={styles.header_dropdown_text}>{title}</span>
        {array.map((n) => {
          const iconStart = type === operationType.drawingLineName ? 'icon' : 'icon-to';
          return (
            <i
              key={n + 1}
              className={`iconfont ${iconStart}-${n}`}
              onClick={() => changeArrow(n, type)}
            />
          );
        })}
      </div>
    );
  };
  const handleLock = () => {
    setLock(!lock);
    operation(operationType.lock);
  };
  const handlePreview = () => {
    changePageState();
  };
  // 返回
  const handleCB = async () => {
    let obj: any = { index: 1 };
    if (isRevise) obj = await alert.show('当前工作将不被保存，继续执行此操作？');
    if ((obj as any).index === 1) {
      operation(operationType.empty);
      history.push('/powerDistributionConfig', {
        currentPage: config.globalStaticData.currentPage ?? 1,
      });
    }
  };
  // 保存
  const handleSave = async () => {
    const { handleLoading, state } = props;
    if (state) {
      handleLoading(true);
      config?.getTopology()?.centerView();
      config.onChangeTopologyData('main', true);
      setTimeout(async () => {
        const jsonText = operation(operationType.saveJson);
        const params = {
          deptNum: config.globalStaticData?.deptNum ?? '',
          jsonText,
          description: config.globalStaticData?.description ?? '',
          add: config.globalStaticData?.add ?? false,
        };
        const res = await addOrUpdateDrawInfo(params);
        handleLoading(false);
        if (res?.statusCode === HttpCode.SUCCESS) {
          setIsRevise(false);
          onCEventHandle(undefined, 'hasPens');
          tMessage.success('保存成功');
        } else {
          tMessage.error(res.message || '保存失败');
        }
      }, 1000);
    }
  };
  // 同步
  const onSynchronize = async () => {
    pLoading.show('请求中...');
    let res: any = await newAddLedger(config?.topology?.data()?.pens ?? []);
    if (res?.statusCode === HttpCode.SUCCESS) {
      for (const pen of res.pens) {
        config?.topology?.setValue({ id: pen.id, data: { ...pen.data } });
      }
    }
    const pens = config?.topology?.data()?.pens ?? [];
    const newPens = pens.reduce((pre: any, acc: any) => {
      if (acc?.activeTab) {
        if (acc?.data?.isUpdate || acc?.data?.subDevice?.some((o) => o.isUpdate)) {
          const aData = { ...acc.data };
          if (aData.isLedger) {
            aData.isLedger = '1';
          } else {
            aData.isLedger = '0';
          }
          return [...pre, aData];
        }
      }
      return pre;
    }, []);
    const params = {
      udbelong: config.globalStaticData.deptNum,
      udbelong_desc: config.globalStaticData.deptName,
      addDevices: newPens,
    };
    if (_.isEmpty(newPens)) {
      pLoading.dismiss();
    } else {
      res = await processData(params);
      pLoading.dismiss();
      if (res?.statusCode === HttpCode.SUCCESS) {
        config?.topology?.scale(1);
        await onAloneCircleItem();
        onReduction();
        handleSave();
      } else {
        tMessage.error(res?.message ?? '请求错误');
      }
    }
  };
  /**
   * @description: 为关联了设备更新进度条
   * @return {*}
   */
  const onAloneCircleItem = async () => {
    const pens = config?.topology?.data()?.pens ?? [];
    const { delPens, newPens } = await _onAloneCircleItem(pens);
    config.isSave = true;
    config?.topology?.delete(delPens ?? []);
    config?.topology?.addPens(newPens ?? []);
    setTimeout(() => {
      config.isSave = false;
    }, 500);
    config?.onForceUpdate();
    setForce((v) => v + 1);
  };
  /**
   * @description: 更新数据后修改组件内的更新状态
   * @return {*}
   */
  const onReduction = () => {
    const pens = config?.topology?.data()?.pens ?? [];
    for (const pen of pens) {
      //@ts-ignore
      if (pen?.activeTab && pen?.isUnit) {
        //@ts-ignore
        let penData = { ...pen.data };
        if (penData.isUpdate) {
          penData = _.omit(penData, ['isUpdate', 'initState']);
          if (penData?.subDevice?.length) {
            penData.subDevice = penData?.subDevice?.reduce((pre, acc) => {
              return [...pre, _.omit(acc, ['isUpdate'])];
            }, []);
          }
        }
        config?.topology?.setValue(
          { id: pen.id, data: { ...deepClone(penData) } },
          { render: false },
        );
      }
    }
    setForce((v) => v + 1);
    config?.topology?.render();
  };
  //钢笔
  const handleCurve = () => {
    const topology = getCanvas();
    if (isDrawingPen === false) {
      topology?.setOptions({ toArrow: '' });
      topology?.drawLine('curve');
      setIsDrawingPen(true);
    } else {
      setIsDrawingPen(false);
      topology?.drawLine();
    }
  };
  const viewContent = (
    <div onClick={() => operation(operationType.center)} className={styles.viewContent}>
      <PlusOutlined
        className={styles.scaleMenu_icon}
        onClick={(e) => scale(e, operationType.plus)}
      />
      {pageState === PAGE_TYPE.EDIT ? (
        <span className={styles.scaleMenu_text}>视图：{(scaleNum * 100).toFixed()}%</span>
      ) : (
        <span style={{ width: 20 }} />
      )}
      <MinusOutlined
        className={styles.scaleMenu_icon}
        onClick={(e) => scale(e, operationType.reduce)}
      />
      <span onClick={() => operation(operationType.reset)} className={styles.reset}>
        重置
      </span>
    </div>
  );
  // 设备关系图
  const onRelationChart = async () => {
    const pens = config.topology?.data()?.pens;
    chartModal.show({ pens });
  };
  return (
    <div className={styles.header} style={{ height: HeaderHeight }}>
      {pageState === PAGE_TYPE.EDIT ? (
        <div className={styles.header_left}>
          <Dropdown overlay={fileMenu} overlayClassName={styles.header_dropdown}>
            <span className={styles.header_left_text}>文件</span>
          </Dropdown>
          <a
            style={{ color: '#000000' }}
            className={classnames(
              styles.header_left_text,
              isHasPen ? styles.header_left_active : '',
            )}
            onClick={handleSave}
          >
            保存
          </a>
          {/* 屏蔽新建台账 */}
          {/* <a
            style={{ color: '#000000' }}
            className={classnames(styles.header_left_text)}
            onClick={onSynchronize}
          >
            同步设备/位置
          </a> */}
          {pageState === PAGE_TYPE.EDIT && props?.state ? (
            <a
              style={{ color: '#000000' }}
              className={classnames(styles.header_left_text)}
              onClick={handleCB}
            >
              返回
            </a>
          ) : null}
        </div>
      ) : (
        <div />
      )}
      <div className={styles.header_right}>
        {pageState === PAGE_TYPE.EDIT ? (
          <div className={styles.header_right_preview}>
            <span>分图列表:</span>
            <Select
              placeholder={'请选择分图'}
              value={config.currentId}
              onChange={(event: string) => {
                // config?.getTopology()?.centerView();
                config.onChangeTopologyData(event);
              }}
              style={{ minWidth: '120px', marginLeft: '10px' }}
              size={'small'}
            >
              {_.unionBy(
                Object.values(config.partitionData).concat([
                  { id: 'main', label: '主页', value: 'main', formType: '' },
                ]),
                'value',
              ).map((m) => {
                return (
                  <Select.Option key={m.value} value={m.value}>
                    {m.label}
                  </Select.Option>
                );
              })}
            </Select>
          </div>
        ) : null}
        {pageState === PAGE_TYPE.EDIT ? (
          <div className={styles.header_right_preview} onClick={onRelationChart}>
            设备关系图
          </div>
        ) : null}
        <div className={styles.header_right_preview} onClick={handlePreview}>
          {pageState === PAGE_TYPE.EDIT ? '预览' : '返回'}
        </div>
        {pageState === PAGE_TYPE.EDIT ? (
          <div
            className={styles.header_right_preview}
            onClick={handleCurve}
            style={isDrawingPen ? { color: '#1890ff' } : undefined}
          >
            钢笔
          </div>
        ) : null}
        {pageState === PAGE_TYPE.EDIT ? (
          <div
            className={styles.header_right_icon}
            onClick={magnifier}
            style={{ color: showMagnifier ? '#1890ff' : '' }}
          >
            <SearchOutlined className={styles.header_right_icon_item} />
            {/*放大镜*/}
          </div>
        ) : null}
        <div
          className={styles.header_right_icon}
          onClick={map}
          style={{ color: showMap ? '#1890ff' : '' }}
        >
          <EnvironmentOutlined className={styles.header_right_icon_item} />
          {/*地图*/}
        </div>
        {pageState === PAGE_TYPE.EDIT ? (
          <Popover content={viewContent}>
            <div className={styles.header_right_viewdrowp}>
              <div className={styles.header_right_viewdrowp_box}>
                {(scaleNum * 100).toFixed()}%
                <CaretDownOutlined style={{ fontSize: '10px' }} />
              </div>
              <div className={styles.header_right_viewdrowp_box}>视图</div>
            </div>
          </Popover>
        ) : null}
        <div
          className={styles.header_right_preview}
          onClick={() => operation(operationType.fitView)}
        >
          自适应
        </div>
        <div
          className={styles.header_right_preview}
          onClick={() => operation(operationType.center)}
        >
          居中
        </div>
        {pageState === PAGE_TYPE.EDIT ? (
          <>
            <div
              onClick={handleLock}
              className={styles.header_right_lock}
              style={{ cursor: 'pointer' }}
            >
              {lock ? (
                <LockOutlined className={styles.lock} />
              ) : (
                <UnlockOutlined className={styles.unlock} />
              )}
            </div>
            <Dropdown
              overlay={arrowMenu(operationType.startArrow, '默认起点箭头', arrowTypes)}
              overlayClassName={`${styles.header_dropdown} ${styles.header_dropdownNoPadding}`}
            >
              <div className={styles.arrow}>
                <i style={{ fontSize: 30 }} className={`iconfont icon-to-${startArrow}`} />
              </div>
            </Dropdown>
            <Dropdown
              overlay={arrowMenu(operationType.drawingLineName, '默认连线', lineNames)}
              overlayClassName={`${styles.header_dropdown} ${styles.header_dropdownNoPadding}`}
            >
              <div className={styles.arrow}>
                <i style={{ fontSize: 30 }} className={`iconfont icon-${drawingLine}`} />
              </div>
            </Dropdown>
            <Dropdown
              overlay={arrowMenu(operationType.endArrow, '默认终点箭头', arrowTypes)}
              overlayClassName={`${styles.header_dropdown} ${styles.header_dropdownNoPadding}`}
            >
              <div className={styles.arrow}>
                <i style={{ fontSize: 30 }} className={`iconfont icon-to-${endArrow}`} />
              </div>
            </Dropdown>
          </>
        ) : null}
      </div>
    </div>
  );
}
