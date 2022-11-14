import type { PropsWithChildren } from 'react';
import { useMemo, useState } from 'react';
import { floatEnum, FLOAT_ID_ENUM } from './helper';
import type { FloatMenuProps } from './helper';
import type { PanelProps } from '../../filePanel';
import styles from './index.less';
import { deepClone } from '@topology/core';
import { useClickAway } from 'ahooks';
import { OnHistory } from '#/utils/interactive';
import emitter from '#/utils/events';
import { listBusinessValues } from '@/services/centralizedControl';

function PreviewFloat(props: PropsWithChildren<PanelProps>) {
  const [isShow, setShow] = useState(false);
  const [bounds, setBounds] = useState<any>({});
  const [boundData, setBoundData] = useState<any>({});
  const [activeData, setActiveData] = useState<any>({});
  const [float, setFloat] = useState([]);

  useMemo(() => {
    props.config.onPreviewContextmenu = () => {
      const { config = { bounding: {}, e: {} } } = props;
      let floatArr: any = [];
      // @ts-ignore
      const activeData = config?.boundData ?? {};
      // @ts-ignore
      setActiveData(deepClone(config?.boundData ?? {}));
      if (activeData.govType === 'breaker') {
        // @ts-ignore
        floatArr = floatEnum(activeData?.govType, activeData?.iconColor);
      } else if (['battery', 'terminal'].includes(activeData?.name)) {
        // @ts-ignore
        floatArr = floatEnum(activeData?.name);
      } else {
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

  const menuClick = async (slide) => {
    const { config } = props;
    let res: any = {};
    const topology: any = config?.topology;
    const deptNum = config.globalStaticData.deptNum;
    switch (slide?.id) {
      case FLOAT_ID_ENUM.opening:
      case FLOAT_ID_ENUM.closing:
        onPenHandle(slide, 'single').then();
        break;
      case FLOAT_ID_ENUM.checkDetail:
        res = await listBusinessValues({
          assetNumList: [activeData?.data?.deviceList?.[0]?.deviceId ?? ''],
          deptNumList: [],
          menuCode: 'EnergyStorageMonitor',
          modularCode: 'status',
        });
        const assInfo = res?.dataList
          ?.find((v) => v.deptNum === deptNum)
          ?.deptDataList?.find((d) => d.assetNum === activeData?.data?.deviceList?.[0]?.deviceId);
        emitter.emit('topologyOfsideContainer', {
          deptNum: config.globalStaticData.deptNum,
          deptName: config.globalStaticData.deptName,
          assetName: activeData?.data?.deviceList?.[0]?.deviceId_desc ?? '',
          assetNum: activeData?.data?.deviceList?.[0]?.deviceId ?? '',
          battary_run: activeData?.data?.status ?? '非充非放',
          // thirdClass: 'E1311',
          status: assInfo?.value ?? '',
          statusDesc: assInfo?.description ?? '',
        });
        break;
      case FLOAT_ID_ENUM.dataQuery:
        if (activeData?.data?.deviceId || activeData?.data?.isHandle) {
          const deviceId_desc = activeData?.data?.isHandle
            ? activeData?.data?.deviceList[0]?.deviceId_desc
            : activeData?.data?.deviceId_desc;
          OnHistory({
            path: `/EnergyStorageHistoryDataQuery`,
            params: {
              deptNum: config.globalStaticData.deptNum,
              deviceId_desc: encodeURIComponent(deviceId_desc),
              thirdClass: activeData?.data?.isHandle ? 'E1311' : 'E0371',
              deviceId: activeData?.data?.isHandle
                ? activeData?.data?.deviceList[0]?.deviceId
                : activeData?.data?.deviceId,
            },
            openType: 1,
          });
        }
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
