import { useEffect, useState } from 'react';
import styles from './index.less';
import { getCanvas } from '@/pages/Sugar/candy/utils';
import type { UserConfig } from '@/pages/Sugar/config';
import { operation, operationType, arrowTypes, lineNames } from './helper';
import type { OPERATION_TYPE } from '@/pages/Sugar/helper';
import { fileTempData, saveFileTempData } from '@/pages/Sugar/helper';
import classnames from 'classnames';
import emitter from '#/utils/events';
import message from '#/components/Message';
import { Dropdown, Upload, Divider } from 'antd';
import Alert from '#/components/Alert';
import { getDvaApp } from 'umi';

interface IHeaderProps {
  HeaderHeight: string | number;
  config: UserConfig;
  operationType?: OPERATION_TYPE;
}

export default function CandyHeader(props: IHeaderProps) {
  const { config, HeaderHeight } = props;
  const [isHasPen, setIsHasPen] = useState<boolean>(false);
  const [startArrow, setStartArrow] = useState('');
  const [endArrow, setEndArrow] = useState('');
  const [drawingLine, setDrawingLine] = useState('');
  const [isDrawingPen, setIsDrawingPen] = useState<boolean>(false);
  const [isEditing, setIsEditing] = useState<boolean>(false);

  useEffect(() => {
    const topology = getCanvas();
    topology?.on('hasPens', hasPens);
    const option = topology?.getOptions();
    setStartArrow(option?.fromArrow || '');
    setEndArrow(option?.toArrow || '');
    setDrawingLine(option?.drawingLineName || '');
    window.addEventListener('keyup', onKeyUpHandle);
    emitter.addListener('TRQuitStuitState', onQuitStuitState);
    return () => {
      emitter.removeListener('TRQuitStuitState', onQuitStuitState);
      topology?.off('hasPens', hasPens);
      window.removeEventListener('keyup', onKeyUpHandle);
    };
  }, [config.topology]);
  const onKeyUpHandle = (event) => {
    if (event.code === 'Escape') {
      setIsDrawingPen(false);
    }
  };
  const hasPens = () => {
    const topology = getCanvas();
    setIsHasPen(topology?.hasView() || false);
  };

  // 保存
  const handleSave = async () => {
    if (fileTempData === undefined) return message.info('请选择需要添加的文件夹');
    if (!isHasPen) return message.info('内容不能为空');
    emitter.emit('TRMemberSave');
  };
  const onQuitStuitState = () => {
    if (fileTempData?.parentId) {
      setIsEditing(true);
    } else {
      setIsEditing(false);
    }
  };
  // 退出编辑
  const quitEditing = async () => {
    const res = await Alert.show(`当前工作将不被保存，继续执行此操作？`);
    if (res.index === 0) return;
    config.isOtherSave = true;
    config.topology?.delete(config.topology?.store?.data?.pens || [], true);
    saveFileTempData(undefined);
    setIsEditing(false);
    setTimeout(() => {
      config.isOtherSave = false;
    }, 500);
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
  return (
    <div className={styles.header} style={{ height: HeaderHeight }}>
      <div className={styles.header_candy_left}>
        {[
          '18628158938',
          '15910880233',
          '18612113419',
          '18611757735',
          '14740562507',
          '13688349023',
        ].includes(getDvaApp()?._store?.getState()?.global?.configure?.currentUser?.mobile) ? (
          <Dropdown overlay={fileMenu} overlayClassName={styles.header_dropdown}>
            <span className={styles.header_left_text}>文件</span>
          </Dropdown>
        ) : null}
        <a
          style={{ color: '#000000' }}
          className={classnames(styles.header_left_text, isHasPen ? styles.header_left_active : '')}
          onClick={handleSave}
        >
          保存
        </a>
        {isEditing ? (
          <a style={{ color: '#000000' }} className={styles.header_left_text} onClick={quitEditing}>
            退出编辑
          </a>
        ) : null}
      </div>
      <div className={styles.header_right}>
        <div
          className={styles.header_right_preview}
          onClick={handleCurve}
          style={isDrawingPen ? { color: '#1890ff' } : undefined}
        >
          钢笔
        </div>
        <div
          className={styles.header_right_preview}
          onClick={() => operation(operationType.center)}
        >
          居中
        </div>
        <>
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
      </div>
    </div>
  );
}
