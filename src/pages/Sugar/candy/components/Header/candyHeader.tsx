import React, { useEffect, useMemo, useState } from 'react';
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
import {
  arrowTypes,
  lineNames,
  LOCK_TYPE,
  operation,
  operationType,
  dataURLtoFile,
} from './helper';
import type { CANDY_TYPE } from '@/pages/Sugar/helper';
import { PAGE_TYPE } from '@/pages/Sugar/helper';
import {
  showLineStyle,
  addOrUpdateDrawInfo,
  setCutom,
  memberAddOrUpdate,
} from '@/services/sugar.js';
import { HttpCode } from '#/utils/contacts.js';
import { history } from 'umi';
import tMessage from '#/components/Message/index.jsx';
import alert from '@/pages/TransformerDistribution/components/Alert';
import type { Pen } from '@topology/core';
import { deepClone } from '@topology/core';
import _ from 'lodash';
import NewFolder from '../newFolder';
import classnames from 'classnames';

interface IHeaderProps {
  HeaderHeight: string | number;
  config: UserConfig;
  changePageState: Function;
  pageState?: PAGE_TYPE;
  handleLoading: Function;
  hanldeFolder?: Function;
  candyType?: CANDY_TYPE;
}

export default function CandyHeader(props: IHeaderProps) {
  const { config, changePageState, HeaderHeight, pageState } = props;
  const [showMagnifier, setShowMagnifier] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [scaleNum, setScaleNum] = useState(1);
  const [startArrow, setStartArrow] = useState('');
  const [force, setForce] = useState(0);
  const [endArrow, setEndArrow] = useState('');
  const [lock, setLock] = useState(false);
  const [drawingLine, setDrawingLine] = useState('');
  const [isDrawingPen, setIsDrawingPen] = useState<boolean>(false);
  const [isHasPen, setIsHasPen] = useState<boolean>(false);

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
  }, [config.topology]);
  useEffect(() => {
    window.addEventListener('keyup', onKeyUpHandle);
    return () => {
      const topology = getCanvas();
      topology?.off('scaleFn', scaleChange);
      window.removeEventListener('keyup', onKeyUpHandle);
      topology?.off('hasPens', hasPens);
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
  const feachDetail = async (deptNum?: string, id?: number) => {
    const { handleLoading } = props;
    handleLoading(true);
    const res = await showLineStyle({ deptNum, id });
    handleLoading(false);
    if (res?.statusCode === HttpCode.SUCCESS) {
      operation(operationType.importString, res.data.jsonText);
    } else {
      tMessage.error(res.message || '请求失败');
    }
  };
  const hasPens = () => {
    const topology = getCanvas();
    setIsHasPen(topology?.hasView() || false);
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
    const obj = await alert.show('当前工作将不被保存，继续执行此操作？');
    if ((obj as any).index === 1) {
      operation(operationType.empty);
      history.push('/candy');
    }
  };
  function convertBase64UrlToBlob(base64) {
    const urlData = base64.dataURL;
    const type = base64.type;
    let bytes = '';
    if (urlData.split(',').length > 1) {
      //是否带前缀
      bytes = window.atob(urlData.split(',')[1]); // 去掉url的头，并转换为byte
    } else {
      bytes = window.atob(urlData);
    }
    // 处理异常,将ascii码小于0的转换为大于0
    const ab = new ArrayBuffer(bytes.length);
    const ia = new Uint8Array(ab);
    for (let i = 0; i < bytes.length; i++) {
      ia[i] = bytes.charCodeAt(i);
    }
    return new Blob([ab], { type: type });
  }

  // 保存
  const handleSave = async () => {
    const { handleLoading } = props;
    const pens: Pen[] = props?.config?.topology?.store?.data?.pens || [];
    const newPens = deepClone(pens).map((item) => {
      delete item.calculative;
      return item;
    });
    const folder = history.location.query;
    if (_.isEmpty(folder)) return tMessage.error('请选择需要添加的文件夹');
    if (_.isEmpty(pens)) return tMessage.error('接线图不能为空');
    const coutomRes: { index: number } | any = await NewFolder.show({
      ...folder,
      name: 'memberName',
    });
    if (coutomRes?.index === 0) return;
    const blob = props.config.topology?.toPng();
    const file = dataURLtoFile(blob, `${coutomRes.memberName}.png`);
    // 创建上传文件的FormData格式
    const formData = new window.FormData();
    formData.append('file', file);
    //@ts-ignore
    Object.keys(folder).forEach((key) => {
      //@ts-ignore
      formData.append(key, folder[key]);
    });
    formData.append('pens', JSON.stringify(newPens));
    formData.append('memberName', coutomRes.memberName);
    const request = await memberAddOrUpdate(formData);
    if (request?.statusCode === HttpCode.SUCCESS) {
      tMessage.success('保存成功');
      props?.hanldeFolder?.();
      history.push({
        pathname: history.location.pathname,
      });
    } else {
      tMessage.error(request.message || '保存失败');
    }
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
  return (
    <div className={styles.header} style={{ height: HeaderHeight }}>
      {pageState === PAGE_TYPE.EDIT ? (
        <div className={styles.header_left}>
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
          <Dropdown overlay={fileMenu} overlayClassName={styles.header_dropdown}>
            <span className={styles.header_left_text}>文件</span>
          </Dropdown>
          <a style={{ color: '#000000' }} className={styles.header_left_text}>
            编辑
          </a>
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
        <div className={styles.header_right_preview} onClick={handleCB}>
          返回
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
        <Popover content={viewContent}>
          <div className={styles.header_right_viewdrowp}>
            <div className={styles.header_right_viewdrowp_box}>
              {(scaleNum * 100).toFixed()}%
              <CaretDownOutlined style={{ fontSize: '10px' }} />
            </div>
            <div className={styles.header_right_viewdrowp_box}>视图</div>
          </div>
        </Popover>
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
