import _ from 'lodash';
import React, { useEffect, useMemo } from 'react';
import Circle from '../Circle';
//@ts-ignore
import { Marker } from '@/pages/TRMap';
import emitter from '#/utils/events';
import './index.less';
import { useSetState } from 'ahooks';
import type IStationObj from '../../type';
import moment from 'moment';
import styles from './index.less';
import { DEPT_STATE_ENUM, DEPT_TYPE_ENUM } from './helper';
import { turnToPage } from '../helper';

interface IMapCircleProps {
  mapData: IStationObj[];
}

const MapCircle = (props: IMapCircleProps) => {
  const { mapData: stationData } = props;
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
    const capList: number[] = [];
    if (stationData.length > 0) {
      stationData.forEach((item: IStationObj) => {
        if (item.contractCapacity) {
          capList.push(item.contractCapacity);
        }
      });
    }
    const maxCap = _.max(capList);
    return {
      maxCap,
    };
  }, [stationData]);

  const _handleCircleOver = (e: any, item: IStationObj) => {
    setState({ clickDeptNum: `${item.deptNum ?? '-'}__${item.deptName ?? '-'}` });
  };

  const renderMaskInfo = (obj: IStationObj) => {
    const enumList = [
      {
        key: 'equipmentCount',
        name: '设备台数',
        unit: '台',
      },
      {
        key: 'projectType',
        name: '项目类型',
        unit: '',
        render: (val: any) => {
          return (val && DEPT_TYPE_ENUM[val]?.name) || '--';
        },
      },
      {
        key: 'state',
        name: '项目状态',
        unit: '',
        render: (val: any) => {
          return (val && DEPT_STATE_ENUM[val]) || '--';
        },
      },
      {
        key: 'capacity',
        name: '装机容量',
        unit: 'MW',
      },
      {
        key: 'reversePowerTime',
        name: '倒送电时间',
        unit: '',
        render: (val: any) => {
          return (val && moment(val).format('YYYY-MM-DD')) || '--';
        },
      },
    ];
    return `<div class="${styles.marker_info}"
    style="border-color: ${DEPT_TYPE_ENUM[obj?.projectType]?.style?.color || ''}40;">
    <div class="${styles.marker_info_wrap}" style="background: ${
      DEPT_TYPE_ENUM[obj?.projectType]?.style?.background || ''
    }"></div>
<div class="${styles.marker_info_header}"
    style="color: ${DEPT_TYPE_ENUM[obj?.projectType]?.style?.color || ''};">${
      obj?.deptName || '- -'
    }</div>
<div class="${styles.marker_info_content}">
${enumList
  ?.map((e) => {
    const val = obj[e?.key];
    return `<div key="${e?.key}" class="${styles.mic_slide}">
<span class="${styles.mic_slide_name}">${e?.name}</span>
<span class="${styles.mic_slide_val}"><span>${(e.render && e.render(val)) || val}</span> ${
      e?.unit
    }</span>
</div>`;
  })
  ?.join('')}
</div>
</div>`;
  };

  const _renderLabel = (item: IStationObj) => {
    if (state.visible) {
      return `<div className="info" data-project-key=${item.projectType}  data-deptNum-key=${
        item?.deptNum
      } data-item-show=${state.visible}>
                  ${item?.deptName ?? '--'}
                </div>`;
    }
    if (`${item.deptNum ?? '-'}__${item.deptName ?? '-'}` === state.clickDeptNum) {
      return renderMaskInfo(item);
    }
  };

  return stationData.map((item: IStationObj) => {
    return (
      <Marker
        position={{ longitude: item?.longitude, latitude: item?.latitude }}
        events={{
          mouseover: (e: any) => {
            _handleCircleOver(e, item);
          },
          mouseout: () => {
            setState({ clickDeptNum: '' });
          },
          click: () => {
            turnToPage(item.projectType, item.deptNum);
          },
        }}
        extData={item} // 存取数据obj
        label={{
          direction: 'right',
          content: _renderLabel(item),
          offset: [20, -20],
        }}
        key={`${item.deptNum ?? '-'}${item.deptName ?? '-'}`}
        offset={[0, 0]}
      >
        <Circle cItem={item} numberAver={numberAver} />
      </Marker>
    );
  });
};

export default MapCircle;
