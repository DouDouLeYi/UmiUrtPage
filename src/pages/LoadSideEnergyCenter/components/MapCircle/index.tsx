import _ from 'lodash';
import React, { useEffect, useMemo } from 'react';
import Circle from '../Circle';
//@ts-ignore
import { Marker } from '@/pages/TRMap';
import emitter from '#/utils/events';
import './index.less';
import { useSetState } from 'ahooks';
import type IStationObj from '../../type';
interface IMapCircleProps {
  mapData: IStationObj[];
  menuCode?: string;
}

const MapCircle = (props: IMapCircleProps) => {
  const { mapData: stationData, menuCode } = props;
  const [state, setState] = useSetState({
    visible: false,
    clickDeptNum: '',
  });

  const _showMarkerLabel = (id: string, show: boolean) => {
    if (id === 'emitid-maptool') {
      setState({ visible: show });
    }
    if (id === 'clearClickState') {
      setState({ clickDeptNum: '' });
    }
  };

  useEffect(() => {
    emitter.addListener('__showMarkerLabel__', _showMarkerLabel);
    return () => {
      emitter.removeListener('__showMarkerLabel__', _showMarkerLabel);
    };
  }, []);

  const numberAver = useMemo(() => {
    const powerList: number[] = [];
    const capList: number[] = [];
    if (stationData.length > 0) {
      stationData.forEach((item) => {
        if (item.power) {
          powerList.push(item.power);
        }
        if (item.capacity) {
          capList.push(item.capacity);
        }
      });
    }

    const base_one_aver = _.round(_.mean(powerList.filter((num) => num < 1)), 2);
    const base_two_aver = _.round(_.mean(powerList.filter((num) => num >= 1 && num < 10)), 2);
    const base_thr_aver = _.round(_.mean(powerList.filter((num) => num >= 10 && num < 100)), 2);
    const base_for_aver = _.round(_.mean(powerList.filter((num) => num >= 100 && num < 1000)), 2);
    const base_fiv_aver = _.round(_.mean(powerList.filter((num) => num >= 1000 && num < 10000)), 2);
    const max = _.max(powerList?.map((p) => Math.abs(p)));
    const maxCap = _.max(capList);
    return {
      base_one_aver,
      base_two_aver,
      base_thr_aver,
      base_for_aver,
      base_fiv_aver,
      max,
      maxCap,
    };
  }, [stationData]);

  const _handleCircleClick = (e: any, item: IStationObj) => {
    setState({ clickDeptNum: item.deptNum });
    emitter.emit('__showStationMap__', { show: true, data: item });
  };

  const _getOffsetAndDic = (item: IStationObj) => {
    const direction: string = 'right';
    const offset = [18, -20];
    const baseObj = {
      '01003334': {
        direction: 'left',
        offset: [-20, 20],
      },
      '01003043': {
        direction: 'left',
        offset: [-20, 15],
      },
      '01003211': {
        direction: 'left',
      },
      '01003333': {
        direction: 'left',
        offset: [-15, 10],
      },
      '01003382': {
        direction: 'right',
        offset: [20, 30],
      },
      '01003221': {
        direction: 'left',
        offset: [-15, 20],
      },
      '01003118': {
        direction: 'bottom',
        offset: [20, 20],
      },
      '01003219': {
        direction: 'bottom',
        offset: [-30, 40],
      },
      '01003347': {
        direction: 'bottom',
        offset: [-60, 25],
      },
      '01003065': {
        direction: 'left',
        offset: [-20, 10],
      },
      '01003228': {
        direction: 'left',
        offset: [-20, 0],
      },
      '01003332': {
        direction: 'left',
        offset: [-20, 0],
      },
      '01003068': {
        direction: 'left',
        offset: [-20, 10],
      },
      '01003336': {
        direction: 'bottom',
        offset: [70, 20],
      },
      '01003210': {
        direction: 'right',
        offset: [60, 0],
      },
      '01003204': {
        direction: 'bottom',
        offset: [10, 20],
      },
      '01003069': {
        direction: 'right',
        offset: [20, 0],
      },
      '01003218': {
        direction: 'left',
        offset: [-20, 10],
      },
      '01003200': {
        direction: 'left',
        offset: [-20, -10],
      },
      '01003226': {
        direction: 'left',
        offset: [-20, -10],
      },
      '01003216': {
        direction: 'bottom',
        offset: [18, -20],
      },
      '01003389': {
        direction: 'left',
        offset: [-20, 10],
      },
      '01003331': {
        direction: 'right',
        offset: [10, -42],
      },
      '01003205': {
        direction: 'bottom',
        offset: [0, 15],
      },
      '01003202': {
        direction: 'left',
        offset: [-30, -15],
      },
      '01003203': {
        direction: 'left',
        offset: [-10, -35],
      },
      '01003223': {
        direction: 'right',
        offset: [40, 0],
      },
      '01003422': {
        direction: 'right',
        offset: [110, -30],
      },
      '01003217': {
        direction: 'right',
        offset: [30, -50],
      },
      '01003206': {
        direction: 'right',
        offset: [18, -15],
      },
      '01003229': {
        direction: 'right',
        offset: [90, 0],
      },
      '01003062': {
        direction: 'right',
        offset: [25, 0],
      },
      '01003208': {
        direction: 'top',
        offset: [-30, -5],
      },
      '01003214': {
        direction: 'left',
        offset: [-20, 0],
      },
      '01003388': {
        direction: 'left',
        offset: [-20, 0],
      },
      '01003391': {
        direction: 'right',
        offset: [18, 0],
      },
      '01003215': {
        direction: 'right',
        offset: [18, 0],
      },
      '01003061': {
        direction: 'right',
        offset: [20, -60],
      },
      '01003209': {
        direction: 'left',
        offset: [-20, 20],
      },
      '01003343': {
        direction: 'top',
        offset: [-200, 0],
      },
      '01003227': {
        direction: 'right',
        offset: [60, 0],
      },
      '01003088': {
        direction: 'right',
        offset: [80, -40],
      },
      '01003430': {
        direction: 'bottom',
        offset: [80, 40],
      },
      '01003015': {
        direction: 'bottom',
        offset: [80, 40],
      },
      '01003433': {
        direction: 'bottom',
        offset: [60, 40],
      },
      '01003429': {
        direction: 'left',
        offset: [-20, 40],
      },
      '01003421': {
        direction: 'bottom',
        offset: [40, 30],
      },
      '01003060': {
        direction: 'right',
        offset: [20, -40],
      },
      '01003058': {
        direction: 'right',
        offset: [20, -80],
      },
      '01003412': {
        direction: 'right',
        offset: [98, -20],
      },
      '01003085': {
        direction: 'bottom',
        offset: [18, 20],
      },
    };
    return {
      direction: baseObj[item.deptNum]?.direction || direction,
      offset: baseObj[item.deptNum]?.offset || offset,
    };
  };

  return stationData.map((item: IStationObj) => {
    return (
      <Marker
        position={{ longitude: item?.longitude, latitude: item?.latitude }}
        events={{
          click: (e: any) => {
            _handleCircleClick(e, item);
          },
        }}
        extData={item} // 存取数据obj
        label={{
          direction: _getOffsetAndDic(item)?.direction,
          offset: _getOffsetAndDic(item)?.offset, //设置文本标注偏移量
          content: `<div className="info" data-project-key=${item?.deptState}  data-deptNum-key=${
            item?.deptNum
          } data-item-show=${state.visible || item?.deptNum === state.clickDeptNum}>
                    ${item?.deptName ?? '--'}
                  </div>`, //设置文本标注内容
        }}
        key={item.deptNum}
        offset={
          item.deptNum === '01003061' ? [2, 1] : item.deptNum === '01003058' ? [1, 2] : [0, 0]
        }
      >
        <Circle cItem={item} numberAver={numberAver} />
      </Marker>
    );
  });
};

export default MapCircle;
