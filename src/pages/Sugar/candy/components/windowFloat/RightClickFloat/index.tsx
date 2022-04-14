import type { PropsWithChildren } from 'react';
import React, { useMemo, useState } from 'react';
import type { FloatMenuProps } from './helper';
import { FLOAT_ENUM, FLOAT_CANVAS, FLOAT_ONE, FLOAT_OR, FLOAT_ID_ENUM } from './helper';
import type { PanelProps } from '../../filePanel';
import styles from './index.less';
import type { Pen } from '@topology/core';
import { s8, deepClone } from '@topology/core';
import SavaCutomModal from '../savaCutom';
import { setCutom, getCutom } from '@/services/sugar.js';
import { HttpCode } from '#/utils/contacts.js';

function RightClickFloat(props: PropsWithChildren<PanelProps>) {
  const [isShow, setShow] = useState(false);
  const [bounds, setBounds] = useState<any>({});
  const [float, setFloat] = useState([]);

  useMemo(() => {
    props.config.onContextmenu = () => {
      const { config = { bounding: {} } } = props;
      let floatArr: any = [...FLOAT_ENUM];
      const topology: any = props?.config?.topology;
      const activeArr = topology?.store?.active || [];
      const activeLen = activeArr?.length;
      const activeChildrenL = topology?.store?.active[0]?.children?.length > 1;
      const floatMenuEnum = !activeLen
        ? FLOAT_CANVAS
        : activeLen === 1
        ? activeChildrenL
          ? [...FLOAT_ONE, FLOAT_ID_ENUM.combine, FLOAT_ID_ENUM.custom]
          : FLOAT_ONE
        : FLOAT_OR;

      if (activeLen < 2) {
        if (activeChildrenL)
          floatArr = floatArr?.filter(
            (f: FloatMenuProps) =>
              ![FLOAT_ID_ENUM.makeupStatus, FLOAT_ID_ENUM.custom].includes(f?.id),
          );
        else
          floatArr = floatArr?.filter(
            (f: FloatMenuProps) =>
              ![FLOAT_ID_ENUM.combine, FLOAT_ID_ENUM.custom, FLOAT_ID_ENUM.makeupStatus].includes(
                f?.id,
              ),
          );
      }

      floatArr.map((f: FloatMenuProps) => {
        f.noDrop = false;
        if (f?.id === FLOAT_ID_ENUM.combine) f.left = activeChildrenL ? '取消组合' : '组合';
        if (activeLen && f?.id === FLOAT_ID_ENUM.lock)
          f.left = activeArr[0]?.locked ? '解锁' : '锁定';
        if (
          floatMenuEnum?.includes(f?.id) ||
          (Object.keys(topology?.store?.pens)?.length && f?.id === FLOAT_ID_ENUM.undo) ||
          (topology?.store?.histories?.length && f?.id === FLOAT_ID_ENUM.redo)
        )
          f.noDrop = true;
      });

      setFloat(floatArr);
      setBounds(config?.bounding?.e || {});
      setShow(true);
    };

    props.config.onClick = () => {
      setShow(false);
    };
  }, [props.config]);

  const pensList = async (type: string = '', propsType: string = '') => {
    const { config } = props;
    const topology: any = config?.topology;
    let pens: Pen[] = topology?.store?.data?.pens || [];
    if (
      [
        FLOAT_ID_ENUM.uncombinem,
        FLOAT_ID_ENUM.combine,
        FLOAT_ID_ENUM.lock,
        FLOAT_ID_ENUM.delete,
        FLOAT_ID_ENUM.top,
        FLOAT_ID_ENUM.bottom,
        FLOAT_ID_ENUM.up,
        FLOAT_ID_ENUM.down,
        FLOAT_ID_ENUM.cut,
        FLOAT_ID_ENUM.copy,
        FLOAT_ID_ENUM.paste,
        FLOAT_ID_ENUM.custom,
      ].includes(type)
    ) {
      pens = topology?.store?.active || [];
    }
    if (!pens?.length) return;
    if (propsType === 'many') {
      topology[type](pens);
    } else if (propsType === 'single') {
      for (const item of pens) {
        topology[type](item);
      }
    } else if (propsType === 'attribute') {
      const lockInfo: FloatMenuProps = float?.filter(
        (f: FloatMenuProps) => f?.id === FLOAT_ID_ENUM.lock,
      )[0];
      for (const item of pens) {
        switch (type) {
          case FLOAT_ID_ENUM.lock:
            item.locked = lockInfo?.left === '解锁' ? 0 : 2;
            break;
        }
      }
    } else if (propsType === 'custom') {
      const obj = await SavaCutomModal.show();
      const deepPens = deepClone(pens);
      if ((obj as any).index === 1) {
        const pen = deepPens.map((item: Pen) => {
          delete item.calculative;
          delete item.anchors;
          return item;
        });
        const res = await setCutom({
          ...((obj as any)?.values || {}),
          pen,
          type: 'cutom',
          icon: s8(),
        });
        if (res?.statusCode === HttpCode.SUCCESS) {
          console.log('first');
        }
      }
    } else {
      topology[type]();
    }
  };

  const menuClick = (slide: FloatMenuProps) => {
    const { config } = props;
    const topology: any = config?.topology,
      activeChildrenL = topology?.store?.active[0]?.children?.length > 1,
      activeL = topology?.store?.active?.length < 2;
    switch (slide?.id) {
      case FLOAT_ID_ENUM.top:
        pensList(FLOAT_ID_ENUM.top, 'single');
        break;
      case FLOAT_ID_ENUM.bottom:
        pensList(FLOAT_ID_ENUM.bottom, 'single');
        break;
      case FLOAT_ID_ENUM.up:
        pensList(FLOAT_ID_ENUM.up, 'single');
        break;
      case FLOAT_ID_ENUM.down:
        pensList(FLOAT_ID_ENUM.down, 'single');
        break;
      case FLOAT_ID_ENUM.delete:
        pensList(FLOAT_ID_ENUM.delete, 'many');
        break;
      case FLOAT_ID_ENUM.undo:
        pensList(FLOAT_ID_ENUM.undo);
        break;
      case FLOAT_ID_ENUM.redo:
        pensList(FLOAT_ID_ENUM.redo);
        break;
      case FLOAT_ID_ENUM.paste:
        pensList(FLOAT_ID_ENUM.paste);
        break;
      case FLOAT_ID_ENUM.cut:
        pensList(FLOAT_ID_ENUM.cut, 'many');
        break;
      case FLOAT_ID_ENUM.copy:
        pensList(FLOAT_ID_ENUM.copy, 'many');
        break;
      case FLOAT_ID_ENUM.combine:
        pensList(
          activeL && activeChildrenL ? FLOAT_ID_ENUM.uncombine : FLOAT_ID_ENUM.combine,
          activeL && activeChildrenL ? 'single' : 'many',
        );
        break;
      case FLOAT_ID_ENUM.lock:
        pensList(FLOAT_ID_ENUM.lock, 'attribute');
        break;
      case FLOAT_ID_ENUM.custom:
        pensList(FLOAT_ID_ENUM.custom, 'custom');
        break;
      default:
        break;
    }
    topology.render(Infinity);
    setShow(false);
  };

  return isShow ? (
    <div className={styles.float}>
      <div className={styles.float_mask} onClick={() => setShow(false)} />
      <div className={styles.float_info} style={{ top: bounds?.y || 0, left: bounds?.x || 0 }}>
        {float.map((f: FloatMenuProps, i) => {
          switch (f?.type) {
            case 'line':
              return <div key={i} className={styles.float_info_line} />;
            case 'text':
              return (
                <div
                  key={i}
                  onClick={() => menuClick(f)}
                  className={`${styles.float_info_slide} ${
                    f?.noDrop ? styles.float_info_noDrop : ''
                  }`}
                >
                  {f?.left ? <span>{f?.left}</span> : null}
                  {f?.right ? <span>{f?.right}</span> : null}
                </div>
              );
            default:
              break;
          }
          return null;
        })}
      </div>
    </div>
  ) : null;
}

export default RightClickFloat;
