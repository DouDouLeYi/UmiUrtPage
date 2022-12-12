import NP from '@/utils/NP';
import { useCreation, useReactive } from 'ahooks';
import type { CSSProperties } from 'react';
import { useEffect, useMemo } from 'react';
import React from 'react';
import type IStationObj from '../../type';
import type { TMapObj } from '../../type';
import { HEADER_LIST } from './helper';
import styles from './index.less';
import emitter from '#/utils/events';
import _ from 'lodash';
interface IAppProps {
  mapData: IStationObj[];
  mapObj: TMapObj;
  mainWidth: number;
  style: CSSProperties;
}

const VW = 56;

const MapHeader: React.FunctionComponent<IAppProps> = (props) => {
  const { mainWidth, style, mapObj, mapData } = props;
  const state = useReactive({
    currentType: '',
  });

  const headerWidth = useCreation(() => {
    let vwOrigin = VW;
    if (mainWidth) {
      vwOrigin = NP.times(NP.divide(mainWidth, 1920), VW);
    }
    if (vwOrigin > 56) {
      vwOrigin = VW;
    }
    return vwOrigin;
  }, [mainWidth]);

  const _changeCurrentType = (type: string) => {
    state.currentType = type;
  };

  useEffect(() => {
    emitter.addListener('__changeHeaderCurrentType__', _changeCurrentType);
    return () => {
      emitter.removeListener('__changeHeaderCurrentType__', _changeCurrentType);
    };
  }, []);

  const memoData = useMemo(() => {
    let projectTotal = 0;
    let capacityTotal = 0;
    let productionDayAll = 0;
    if (!state.currentType) {
      projectTotal = mapData.length;
      capacityTotal = _.sum(mapObj.capacityTotal);
      productionDayAll = _.sum(mapObj.productionDayAll);
    } else {
      const TYPE = ['风电', '光伏', '储能'];
      const indexNumber = _.findIndex(TYPE, (o: string) => {
        return state.currentType === o;
      });
      projectTotal = mapData.filter((item) => item.projectType === state.currentType)?.length;
      capacityTotal = mapObj.capacityTotal[indexNumber];
      productionDayAll = mapObj.productionDayAll[indexNumber];
    }
    return {
      projectTotal,
      capacityTotal,
      productionDayAll,
      safeOperationDay: mapObj.safeOperationDay,
    };
  }, [state.currentType, mapObj]);

  return (
    <header className={styles.mapHeader} style={{ width: `${headerWidth}vw`, ...style }}>
      <div className={styles.innerWrap}>
        {HEADER_LIST.map((x) => {
          const { key, icon, title, unit } = x;
          return (
            <div className={styles.item} key={key}>
              <img className={styles.icon} src={icon} alt="" />
              <div className={styles.right}>
                <div className={styles.title}>{title}</div>
                <div>
                  <span className={styles.value}>{Number(memoData[key] ?? 0).toFixed(0)}</span>
                  <span className={styles.unit}>{unit}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </header>
  );
};

export default MapHeader;
