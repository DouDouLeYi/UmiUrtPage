import React from 'react';
import styles from './index.less';
import { FudgeTool } from '@/Fudge';
import { useStaticState, useTRState } from '#/utils/trHooks';
import { EyeOutlined, PushpinOutlined } from '#/utils/antdIcons';
import { Map_Icon_Url } from '@/Fudge/assembly/FudgeMap/config';
import emitter from '#/utils/events';
import { PolygonLayer, ImageLayer } from '@antv/l7';
import _ from 'lodash';
import chinaData from '@/Fudge/utils/district/china.json';
import QDFudgeMap from '../../utils/QDFudge.js';
import cls from 'classnames';
import { MOVE_UP_DATA_LIST_LABEL } from './helper.js';
import moment from 'moment';
import chinaPng from '@/assets/china.png';

const CapitalManagementScreen = React.forwardRef((props, ref) => {
  const { mapData, menuCode, mapPosition } = props;
  const mapRef = React.useRef(null);
  const [mapLoaded, setMapLoaded] = React.useState(false);
  const [movePopup, setMovePopup] = useTRState({
    isShow: false,
    x: 0,
    y: 0,
    data: {},
  });
  const mapToolRef = React.useRef(null);
  const isDoubleTimeoutRef = React.useRef();
  const staticState = useStaticState({
    fudgeMap: new QDFudgeMap(),
    sceneEventList: ['selectend'],
    showMarker: false,
    isPosition: false,
    animationIndex: 0,
    animationList: ['wave', 'breathe', 'icon'],
    selectDeptNum: '',
    projectType: '',
    positionIndex: -1,
    positionList: [
      {
        pitch: 10,
      },
      {
        pitch: 35,
      },
      {
        pitch: 75,
      },
    ],
    fontList: [
      {
        fontFamily: 'iconfont',
        fontPath: Map_Icon_Url.replace('.js', '.woff2'),
        iconList: [
          {
            name: '风机',
            code: 'fengji',
            icon: '&#xe715;',
          },
          {
            name: '光伏',
            code: 'photovoltaicIcon',
            icon: '&#xe714;',
          },
        ],
      },
    ],
    externalObj: {
      Cloudmonitor: [
        [
          {
            icon: EyeOutlined,
            type: 'eyes',
            isHighlight: true,
          },
          {
            icon: 'iconbubble',
            type: 'animation',
            iconType: 'url',
          },
        ],
        [
          {
            icon: PushpinOutlined,
            type: 'position',
            isHighlight: true,
          },
          {
            icon: 'iconswitch',
            type: 'changePosition',
            iconType: 'url',
          },
        ],
      ],
      NewEnergyCNCPlatform: [
        [
          {
            icon: EyeOutlined,
            type: 'eyes',
            isHighlight: true,
          },
          {
            icon: 'iconbubble',
            type: 'animation',
            iconType: 'url',
          },
        ],
        [
          {
            icon: PushpinOutlined,
            type: 'position',
            isHighlight: true,
          },
        ],
      ],
      DEFAULT: [
        [
          {
            icon: EyeOutlined,
            type: 'eyes',
            isHighlight: true,
          },
        ],
        [
          {
            icon: PushpinOutlined,
            type: 'position',
            isHighlight: true,
          },
          {
            icon: 'iconswitch',
            type: 'changePosition',
            iconType: 'url',
          },
        ],
      ],
    },
  });

  React.useEffect(() => {
    onInitMap();
    return () => {
      staticState.fudgeMap?.clear();
      clearTimeout(isDoubleTimeoutRef.current);
    };
  }, []);

  React.useEffect(() => {
    const { center, zoom } = mapPosition ?? {};
    if (center && zoom) {
      const { lng, lat } = center ?? {};
      staticState.fudgeMap?.scene?.setCenter([lng, lat]);
      staticState.fudgeMap?.scene?.setZoom(zoom);
      staticState.isPosition = true;
      mapToolRef.current?.onChangeHighlight('position', false);
    }
  }, [mapPosition]);

  React.useEffect(() => {
    if (mapData.length) {
      staticState.fudgeMap?.removeBubbleTextLayer();
      addPopLayer();
      emitter.on('__showMarkerLabel__', showMarkerLabel);
    }
    return () => {
      emitter.off('__showMarkerLabel__', showMarkerLabel);
    };
  }, [mapData, mapLoaded]);
  const onClearProjectType = () => {
    staticState.projectType = '';
  };
  React.useImperativeHandle(ref, () => {
    return {
      onClearProjectType,
      setZoomAndCenter,
      setHighlightMap,
    };
  });

  const getArrayDepth = (arr) => {
    if (!_.isArray(arr)) {
      return 0;
    }

    let maxDepth = 1;
    for (let item of arr) {
      const subDepth = getArrayDepth(item) + 1;
      maxDepth = Math.max(maxDepth, subDepth);
    }

    return maxDepth;
  };

  const filterDataList = () => {
    let list = [];
    const cKey = staticState.projectTypeKey ?? 'projectType';
    mapData.forEach((m) => {
      let isTrue = !isNaN(m.longitude) && !isNaN(m.latitude);
      if (isTrue && (Number(m.latitude) < -90 || Number(m.latitude) > 90)) {
        isTrue = false;
      }
      if (isTrue) {
        let obj = {};
        if (['EnergyStorageScreenMonitor'].includes(menuCode)) {
          obj.projectType = m.deptFlag;
        }
        list.push({ ...m, ...obj });
      }
    });
    return staticState.projectType === ''
      ? list
      : list.filter((m) => m[cKey] === staticState.projectType);
  };
  const bubbleEventHandler = (type, data) => {
    if (type === 'click') {
      isDoubleTimeoutRef.current = setTimeout(() => {}, 200);
    } else if (type === 'dblclick') {
      clearTimeout(isDoubleTimeoutRef.current);
      if (!staticState.showMarker || staticState.selectDeptNum.length > 0) {
        staticState.selectDeptNum = data.feature?.deptNum;
      }
      staticState.showMarker = true;
      staticState.fudgeMap?.updateBubbleTextLayer({
        list: staticState.selectDeptNum.length > 0 ? [staticState.selectDeptNum] : [],
        showMarker: staticState.showMarker,
      });
      emitter.emit('__showStationMap__', { show: true, data: data.feature });
    } else if (type === 'mouseenter') {
      const { x, y, feature } = data;
      setMovePopup({
        x,
        y: y - 220,
        isShow: true,
        data: {
          ...feature,
          allOnGridTime: feature.allOnGridTime
            ? moment(feature.allOnGridTime).format('yyyy-MM-DD')
            : '',
        },
      });
    } else if (type === 'mouseout') {
      setMovePopup({ isShow: false });
    }
  };
  const addPopLayer = () => {
    if (!staticState.fudgeMap.isLoaded()) return;
    const layerId = 'popLayer';
    const list = filterDataList();
    staticState.fudgeMap?.addBubbleLayer(
      layerId,
      {
        list,
        markerConf: {
          markerShowId: 'deptNum',
          markerContentKey: 'deptName',
          boxShadowColorId: 'deptState',
          boxShadowColor: {
            1: 'rgb(48 212 133) 0 0 4px',
            2: 'rgba(255, 0, 0, 0.7) 0 0 4px',
            3: 'rgba(198, 198, 198, 0.7) 0 0 4px',
          },
        },
        bubbleConf: {
          bubbleColorId: 'projectType',
          bubbleSizeId: 'capacity',
          bubbleStaticSize: 38,
          bubbleColor: {
            风电: 'rgb(48, 212, 133)',
            光伏: 'rgb(250,117,43)',
            储能: 'rgb(255,255,255)',
            DY_STATION_CODE: 'rgb(250,117,43)',
            FH_STATION_CODE: 'rgb(48, 212, 133)',
          },
          bubbleStaticIcon: {
            风电: 'fengji',
            光伏: 'photovoltaicIcon',
          },
          waveSizeId: 'power',
          waveColorId: 'deptState',
          waveColor: {
            1: 'rgb(48, 212, 133)',
            2: 'rgb(255, 0, 0)',
            3: 'rgb(120, 114, 114)',
          },
        },
        selectMarkerList: staticState.selectDeptNum.length > 0 ? [staticState.selectDeptNum] : [],
        showMarker: staticState.showMarker,
        eventList: ['click', 'dblclick', 'mouseenter', 'mouseout'],
        clickHandler: bubbleEventHandler,
      },
      staticState.animationList[staticState.animationIndex],
    );
  };

  const showMarkerLabel = (type, data) => {
    if (type === 'clearClickState') {
      if (staticState.selectDeptNum.length > 0) {
        staticState.selectDeptNum = '';
        staticState.showMarker = false;
        staticState.fudgeMap?.updateBubbleTextLayer({
          list: [],
          showMarker: staticState.showMarker,
        });
      }
    } else if (['projectType', 'deptState'].includes(type)) {
      staticState.projectTypeKey = type;
      staticState.projectType = data;
      addPopLayer();
    } else if (['clearProjectType'].includes(type)) {
      staticState.projectType = '';
    }
  };
  const setZoomAndCenter = (zoom, center) => {
    staticState.fudgeMap?.scene?.setCenter(center);
    staticState.fudgeMap?.scene?.setZoom(zoom);
  };
  const setHighlightMap = (data, item) => {
    const { center, zoom, pitch, rotation } = item;
    staticState.fudgeMap?.scene?.setCenter(center);
    staticState.fudgeMap?.scene?.setZoom(zoom);
    staticState.fudgeMap?.scene?.setPitch(pitch);
    staticState.fudgeMap?.scene?.setRotation(rotation);
    staticState.fudgeMap.addWallLayer('wallLayer', {
      codeKey: 'adcode',
      list: data,
      otherLayers: [
        {
          id: 'line',
          layerType: 'LineLayer',
        },
      ],
    });
  };
  const onMapEvent = (eventObj, data) => {
    if (eventObj.type === 'dragend') {
      staticState.fudgeMap.handleTool('onBoxSelection', { eventObj, data });
      mapToolRef.current?.onChangeHighlight('boxSelection');
    }
  };
  const onInitMap = async () => {
    await staticState.fudgeMap.onInitMap(mapRef.current, {
      mapConfig: {
        pitch: 22,
        rotation: 8,
        center: [105.5, 34],
        zoom: 4.5,
        zooms: [4.5, 8.5],
        rotateEnable: true, // 地图是否可旋转
        features: ['bg'],
      },
      l7Config: {
        zIndex: 1, // 设置层级
      },
      fontList: staticState.fontList,
      mapBgList: [{ type: 'world' }, { type: 'country' }],
    });

    const mainMapImage = new ImageLayer({ zIndex: -2, name: 'mainMapImage' }).source(chinaPng, {
      parser: {
        type: 'image',
        extent: [73.55, 18.13, 135.083, 53.55],
      },
    });

    const mainMapFill = new PolygonLayer({ zIndex: 0, name: 'mainMapFill' })
      .source({ type: 'FeatureCollection', features: chinaData.features })
      .color('#00142F')
      .style({
        opacity: 0.6,
      });

    const mainMapLine = new PolygonLayer({ zIndex: -1, name: 'mainMapLine' })
      .source({ type: 'FeatureCollection', features: chinaData.features })
      .color('#6CF9F9')
      .shape('line')
      .style({
        opacity: 1,
      });

    staticState.fudgeMap.scene.addLayer(mainMapFill);
    staticState.fudgeMap.scene.addLayer(mainMapImage);
    staticState.fudgeMap.scene.addLayer(mainMapLine);

    // 创建三个阴影图层
    const shadowLayers = [
      new PolygonLayer({ zIndex: -3, name: 'shadow1' }),
      new PolygonLayer({ zIndex: -4, name: 'shadow2' }),
      new PolygonLayer({ zIndex: -5, name: 'shadow3' }),
    ];

    // 定义偏移量和透明度
    const offsets = [0.5, 1, 1.5]; // 假设这是x和y轴的偏移量
    const opacities = [0.4, 0.3, 0.2]; // 不同层级阴影的透明度

    // 分别处理每个阴影图层
    for (let i = 0; i < 3; i++) {
      const shadowLayer = shadowLayers[i];

      // 转换原始地形数据并应用偏移
      const shiftedData = chinaData.features.map((feature) => ({
        ...feature,
        geometry: {
          ...feature.geometry,
          coordinates: feature.geometry.coordinates.map((polygon) =>
            polygon.map((point) =>
              getArrayDepth(feature.geometry.coordinates) == 3
                ? [point[0], point[1] - offsets[i]]
                : point.map((item) => [item[0], item[1] - offsets[i]]),
            ),
          ),
        },
      }));

      // 设置图层样式
      shadowLayer
        .source({ type: 'FeatureCollection', features: shiftedData })
        .color('#6CF9F9')
        .shape('fill')
        .style({
          opacity: opacities[i],
        });
      // 添加阴影图层到场景
      staticState.fudgeMap.scene.addLayer(shadowLayer);
    }

    staticState.fudgeMap.eventCallBack = onMapEvent;
    staticState.fudgeMap.onAddEvent(staticState.sceneEventList);
    staticState.fudgeMap.scene.render();
    setMapLoaded(true);
  };

  const onFudgeHandle = (type, obj) => {
    if (type === 'eyes') {
      if (staticState.selectDeptNum.length > 0) {
        staticState.selectDeptNum = '';
        staticState.showMarker = true;
      } else {
        staticState.showMarker = !staticState.showMarker;
      }
      staticState.fudgeMap?.updateBubbleTextLayer({
        list: [],
        showMarker: staticState.showMarker,
      });
    } else if (type === 'position') {
      staticState.isPosition = !staticState.isPosition;
    } else if (type === 'changePosition') {
      if (staticState.positionIndex === -1) {
        const pitch = staticState.fudgeMap?.scene.getPitch();
        staticState.positionList.push({ pitch });
      }
      staticState.positionIndex++;
      if (staticState.positionIndex >= staticState.positionList.length) {
        staticState.positionIndex = 0;
      }
      const item = staticState.positionList[staticState.positionIndex];
      const { pitch } = item;
      staticState.fudgeMap?.scene?.setPitch(pitch);
    } else if (type === 'animation') {
      staticState.animationIndex++;
      if (staticState.animationIndex >= staticState.animationList.length) {
        staticState.animationIndex = 0;
      }
      staticState.fudgeMap?.removeBubbleTextLayer();
      addPopLayer();
    }
  };

  return (
    <div className={cls([styles.container], [styles.container2])} id={'fudge_map'}>
      <div className={styles.container_map} ref={mapRef} />
      <div className={styles.toolStyle}>
        <FudgeTool
          ref={mapToolRef}
          mapConfig={staticState.fudgeMap}
          options={['zoom', 'fullscreen', 'resetZoom', 'boxSelection']}
          external={staticState.externalObj[menuCode] ?? staticState.externalObj.DEFAULT}
          onFudgeHandle={onFudgeHandle}
          isHorizontal={true}
          toolStyle={{ bottom: 0, left: 0 }}
        />
      </div>
      {movePopup.isShow ? (
        <div className={styles.container_moveUp} style={{ left: movePopup.x, top: movePopup.y }}>
          <div className={styles.moveUp_body}>
            <h4>{movePopup?.data.deptName || '-'}</h4>
            <ul>
              {MOVE_UP_DATA_LIST_LABEL.map((li) => {
                return (
                  <li
                    key={li.key}
                    style={
                      movePopup?.data.projectType === '光伏' && li.key === 'power'
                        ? { display: 'none' }
                        : {}
                    }
                  >
                    <span>{li.label}</span>
                    <span>{movePopup?.data[li.key] || '-'}</span>
                  </li>
                );
              })}
            </ul>
            <div className={styles.moveUp_closed} onClick={() => setMovePopup({ isShow: false })} />
          </div>
        </div>
      ) : (
        ''
      )}
    </div>
  );
});
export default CapitalManagementScreen;
