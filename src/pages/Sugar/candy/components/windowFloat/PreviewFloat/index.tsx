import type { PropsWithChildren } from 'react';
import { useMemo, useState, useRef } from 'react';
import { FLOAT_ENUM, FLOAT_ID_ENUM } from './helper';
import type { FloatMenuProps } from './helper';
import type { PanelProps } from '../../filePanel';
import styles from './index.less';
import type { Pen } from '@topology/core';

function PreviewFloat(props: PropsWithChildren<PanelProps>) {
  const [isShow, setShow] = useState(false);
  const [bounds, setBounds] = useState<any>({});
  const [boundData, setBoundData] = useState<any>({});
  const [float, setFloat] = useState([]);
  const [isTranslateY, setIsTranslateY] = useState('');
  const infoRef = useRef<HTMLDivElement>(null);

  useMemo(() => {
    props.config.onPreviewContextmenu = () => {
      const { config = { bounding: {}, e: {} } } = props;
      const clientHeight = infoRef?.current?.clientHeight || 396;
      if (config.bounding.e.y + clientHeight > config.bounding.bounding.height) {
        setIsTranslateY(`translateY(${-clientHeight}px)`);
      } else {
        setIsTranslateY('translateY(0)');
      }
      let floatArr: any = [];
      // @ts-ignore
      const activeData = config?.boundData ?? {};
      switch (activeData.govType) {
        case 'breaker':
          // @ts-ignore
          floatArr = FLOAT_ENUM.map((v: FloatMenuProps) => {
            if (activeData?.data?.defaultValue === v?.value) {
              v.noDrop = false;
            } else {
              v.noDrop = true;
            }
            return v;
          });
          break;
        default:
          return;
      }
      setFloat(floatArr);
      setBounds(config?.bounding?.e ?? {});
      // @ts-ignore
      setBoundData(config?.boundData ?? {});
      setShow(true);
    };

    props.config.onClick = () => {
      setShow(false);
    };
  }, [props.config]);

  const pensList = async (slide, propsType: string = '') => {
    const { config } = props;
    const topology: any = config?.topology;
    if (propsType === 'single') {
      topology.setValue({
        id: boundData.id,
        data: { ...boundData.data, defaultValue: slide.value },
      });
    }
  };

  const menuClick = (slide) => {
    const { config } = props;
    const topology: any = config?.topology;
    switch (slide?.id) {
      case FLOAT_ID_ENUM.closeBrake:
      case FLOAT_ID_ENUM.openBrake:
        pensList(slide, 'single');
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
      <div
        ref={infoRef}
        className={styles.float_info}
        style={{
          top: bounds?.y || 0,
          left: bounds?.x || 0,
          transform: `${isTranslateY}`,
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

export default PreviewFloat;
