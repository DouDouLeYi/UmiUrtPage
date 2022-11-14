/*
 * @Autor: zhangzhihao
 * @Date: 2022-10-24 10:00:20
 * @LastEditors: zhangzhihao
 * @LastEditTime: 2022-10-26 15:38:54
 * @FilePath: /src/pages/Diagram/components/header/index.tsx
 * @Description: 储能、光伏 接线图 头部栏
 */
import { useEffect, useMemo, useState } from 'react';
import styles from './index.less';
import { Divider, Dropdown, Upload, Popover } from 'antd';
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
import {
  arrowTypes,
  lineNames,
  LOCK_TYPE,
  operation,
  operationType,
} from '@/pages/Sugar/candy/components/Header/helper';
import { PAGE_TYPE } from '@/pages/Sugar/helper';
import { showLineStyle, addOrUpdateDrawInfo } from '@/services/sugar';
import { HttpCode } from '#/utils/contacts.js';
import tMessage from '#/components/Message/index.jsx';
import _ from 'lodash';
import { _onAloneCircleItem } from '@/pages/Sugar/candy/core/crossDrag/helper';
import classnames from 'classnames';
import alert from '#/components/Alert';
import { history } from 'umi';
import pLoading from '#/components/PLoading';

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
}

export default function Header(props: IHeaderProps) {
  const { config, changePageState, HeaderHeight, pageState } = props;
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
      topology?.on('scaleFn', scaleChange);
      const option = topology?.getOptions();
      setStartArrow(option?.fromArrow || '');
      setEndArrow(option?.toArrow || '');
      setDrawingLine(option?.drawingLineName || '');
      const lockValue = topology?.data()?.locked;
      if (lockValue === LOCK_TYPE.LOCK) {
        setLock(true);
      }
    }
    topology?.on('hasPens', hasPens);
    topology?.on('isRevise', onRevise);
    hasPens();
  }, [config.topology]);
  useEffect(() => {
    window.addEventListener('keyup', onKeyUpHandle);
    return () => {
      const topology = getCanvas();
      topology?.off('scaleFn', scaleChange);
      window.removeEventListener('keyup', onKeyUpHandle);
      topology?.off('isRevise', onRevise);
    };
  }, []);
  useMemo(() => {
    config.onHeaderForceUpdate = () => {
      setForce((v) => v + 1);
    };
  }, [config]);
  const onKeyUpHandle = (event) => {
    if (event.code === 'Escape') {
      setIsDrawingPen(false);
    }
  };
  const scaleChange = () => {
    const scaleData = getCanvas()?.data()?.scale || 1;
    setScaleNum(scaleData);
  };
  useEffect(() => {
    if (props?.state?.isLoading) {
      feachDetail(props.state.deptNum);
    }
  }, []);
  const feachDetail = async (deptNum?: string) => {
    pLoading.show('请求中...');
    const res = await showLineStyle({ deptNum });
    pLoading.dismiss();
    if (res?.statusCode === HttpCode.SUCCESS) {
      operation(operationType.importString, res.data.jsonText);
      hasPens();
    } else {
      tMessage.error(res?.message ?? '请求失败');
    }
  };
  const hasPens = () => {
    const topology = getCanvas();
    setIsHasPen(topology?.hasView() ?? false);
  };
  const onRevise = (revise = false) => {
    if (!isRevise) setIsRevise(revise);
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
      <div className={styles.menuItem} onClick={() => operation(operationType.downLoadScaleJSON)}>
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
  // 保存
  const handleSave = () => {
    const { state } = props;
    if (state) {
      pLoading.show('请求中...');
      config?.getTopology()?.centerView();
      config.onChangeTopologyData('main', true);
      setTimeout(async () => {
        const jsonText = operation(operationType.saveControlJson);
        const params = {
          deptNum: config.globalStaticData?.deptNum ?? '',
          jsonText,
          description: config.globalStaticData?.description ?? '',
          add: config.globalStaticData?.add ?? false,
          projectType: config.globalStaticData?.projectType ?? '',
        };
        const res = await addOrUpdateDrawInfo(params);
        pLoading.dismiss();
        if (res?.statusCode === HttpCode.SUCCESS) {
          setIsRevise(false);
          hasPens();
          tMessage.success('保存成功');
        } else {
          tMessage.error(res.message || '保存失败');
        }
      }, 1000);
    }
  };
  // 返回列表
  const handleCB = async () => {
    let obj: any = { index: 1 };
    if (isRevise) obj = await alert.show('当前工作将不被保存，继续执行此操作？');
    if ((obj as any).index === 1) {
      operation(operationType.empty);
      history.push('/powerDistributionConfig');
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
  const isAutoAnchor = config?.topology?.store?.options?.autoAnchor ?? false;
  return (
    <div className={styles.header} style={{ height: HeaderHeight }}>
      {pageState === PAGE_TYPE.EDIT ? (
        <div className={styles.header_left}>
          <Dropdown overlay={fileMenu} overlayClassName={styles.header_dropdown}>
            <span className={styles.header_left_text}>文件</span>
          </Dropdown>
          <a
            style={{ color: '#000000' }}
            className={classnames(styles.header_left_text)}
            onClick={handleSave}
          >
            保存
          </a>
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
        <div
          className={styles.header_right_preview}
          onClick={() => {
            if (config?.topology?.store.options.autoAnchor !== undefined) {
              config.topology.store.options.autoAnchor = !isAutoAnchor;
              setForce((v) => v + 1);
            }
          }}
          style={isAutoAnchor ? { color: '#1890ff' } : undefined}
        >
          切换自动锚点
        </div>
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
