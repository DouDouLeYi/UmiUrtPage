import type { PropsWithChildren } from 'react';
import { useMemo, useState, useRef } from 'react';
import { floatEnum, FLOAT_ID_ENUM } from './helper';
import type { FloatMenuProps } from './helper';
import type { PanelProps } from '../../filePanel';
import styles from './index.less';
import { deepClone } from '@topology/core';
import { useClickAway } from 'ahooks';

function PreviewFloat(props: PropsWithChildren<PanelProps>) {
  const [isShow, setShow] = useState(false);
  const [bounds, setBounds] = useState<any>({});
  const [boundData, setBoundData] = useState<any>({});
  const [float, setFloat] = useState([]);

  useMemo(() => {
    props.config.onPreviewContextmenu = () => {
      const { config = { bounding: {}, e: {} } } = props;
      let floatArr: any = [];
      // @ts-ignore
      const activeData = config?.boundData ?? {};
      switch (activeData.govType) {
        case 'breaker':
          // @ts-ignore
          floatArr = floatEnum(activeData?.govType, activeData?.data?.defaultValue);
          break;
        default:
          return;
      }
      floatArr = floatArr?.filter((d) => !!d?.noDrop);
      setFloat(floatArr);
      setBounds(deepClone(config?.bounding?.e ?? {}));
      // @ts-ignore
      setBoundData(config?.boundData ?? {});
      setShow(true);
    };

    props.config.onPeClick = () => {
      setShow(false);
    };
  }, [props.config]);
  useClickAway(
    () => {
      setShow(false);
      props.config.boundData = {};
    },
    () => document.getElementById('preview-float'),
  );
  const onPenHandle = async (slide, propsType: string = '') => {
    const { config } = props;
    if (propsType === 'single') {
      config.onControlChange({ ...boundData, ...slide });
    }
  };

  const menuClick = (slide) => {
    const { config } = props;
    const topology: any = config?.topology;
    switch (slide?.id) {
      case FLOAT_ID_ENUM.opening:
      case FLOAT_ID_ENUM.closing:
        onPenHandle(slide, 'single').then();
        break;
      default:
        break;
    }
    topology.render(Infinity);
    setShow(false);
    props.config.boundData = {};
  };
  return isShow ? (
    <div className={styles.float}>
      <div
        className={styles.float_info}
        id={'preview-float'}
        style={{
          top: bounds?.y || 0,
          left: bounds?.x || 0,
        }}
      >
        {float.map((f: FloatMenuProps, i) => {
          switch (f?.type) {
            case 'line':
              return <div key={i} className={styles.float_info_line} />;
            case 'text':
              return (
                <div
                  key={i}
                  onClick={() => {
                    if (f?.noDrop === false) return;
                    menuClick(f);
                  }}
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

export default PreviewFloat;
