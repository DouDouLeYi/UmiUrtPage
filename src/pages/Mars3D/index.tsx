import { useSetState } from 'ahooks';
import { message } from 'antd';
import React, { useEffect, useRef } from 'react';
import styles from './index.less';
import { ReactComponent as SvgGoldWind } from '@/assets/gold_wind.svg';
import _ from 'lodash';
const configUrl = `${window.publicPath ?? '/'}config/config.json`;

let mapInstance = null;
let graphicLayer = null;
const Container = () => {
  const [state, setState] = useSetState({
    map: null,
    loaded: false,
    addDivLayer: false,
  });
  const timeRef = useRef(null);
  useEffect(() => {
    initMap();
    return () => {
      if (mapInstance) {
        mapInstance?.destroy();
      }
      graphicLayer?.remove();
      graphicLayer = null;
    };
  }, []);

  async function init() {
    // 数据
    initData();
  }

  useEffect(() => {
    state.addDivLayer && init();
    return () => {
      timeRef.current = null;
    };
  }, [state.addDivLayer]);

  function initData() {
    timeRef.current = setInterval(() => {
      arrData.forEach((item) => {
        const temperatureDom = document.getElementById(item.id);
        if (temperatureDom) {
          temperatureDom.innerHTML = _.round(_.random(5, true), 2) + '';
        }
      });
    }, 2000);
  }

  // 在map地图上绑定右键菜单
  function bindMapDemo(mars3d: any, map: any) {
    const mapContextmenuItems = [
      {
        text: '显示此处经纬度',
        icon: `<svg class="iconsvg" aria-hidden="true">
                <use xlink:href="#marsgis-qjsjdb"></use>
              </svg>`, // 支持iconfont的symbol方式图标（svg）
        show: function (e) {
          return window.Cesium.defined(e.cartesian);
        },
        callback: (e) => {
          const mpt = mars3d.LngLatPoint.fromCartesian(e.cartesian);
        },
      },
      {
        text: '视角切换',
        // 也支持直接的svg代码
        icon: `<svg t="1651975482546" class="iconsvg" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="2783" width="200" height="200"><path d="M714.4 300.3L419.6 104.1 125 300.3l-28.7 19.2L391 515.8l28.7 19.2 28.7-19.2 294.8-196.3-28.8-19.2zM419.6 496.7L153.7 319.5l265.9-177.1 266 177.1-266 177.2z m0 0" p-id="2784"></path><path d="M685.6 319.5l-266 177.2-265.9-177.2 265.9-177.1 266 177.1z m0 0" p-id="2785"></path><path d="M830.3 958.3h-63.8V830.7H638.9v-63.9h127.7V639.2h63.8v127.6h127.7v63.9H830.3v127.6z m0 0" p-id="2786"></path><path d="M742.8 279.7L419.4 64.2 95.9 279.7 64 300.9v357.3l323.5 215.4 31.9 21.3 31.9-21.3L575 791.2v-76.6L451.3 797V550.6l259.6-173v197.8h63.8V300.9l-31.9-21.2zM387.5 797.2l-259.7-173V377.6l259.6 172.9 0.1 246.7z m31.9-302L153.4 318l265.9-177.1 266 177.1-265.9 177.2zM702.7 703v-73.3l-110 73.3h110z m0 0" p-id="2787"></path><path d="M830.3 958.3h-63.8V830.7H638.9v-63.9h127.7V639.2h63.8v127.6h127.7v63.9H830.3v127.6z m0 0" p-id="2788"></path></svg>`,
        children: [
          {
            text: '移动到此处',
            icon: 'fa fa-send-o',
            show: 'flyToForContextmenuShow',
            callback: 'flyToForContextmenuClick', // 也支持“方法名称”方式(如config.json中配置时)
          },
        ],
      },
    ];
    map.bindContextMenu(mapContextmenuItems);
  }

  // 在map地图上绑定右键菜单
  function bindMapDefault(map: any) {
    const defaultContextmenuItems = map.getDefaultContextMenu(); // 内置的默认右键菜单获取方法
    map.bindContextMenu(defaultContextmenuItems); // 可以删减defaultContextmenuItems数组内值
  }

  function initMars3d(mars3d: any, data: any) {
    // 创建三维地球场景
    const map = new mars3d.Map('mars3dContainer', {
      ...data,
    });
    // 自定义window.mars3d上的方法
    window.mars3d.getOptions = () => {
      return map.getOptions();
    };
    window.mars3d.getEffect = (key: string) => {
      return map.getEffect(key)._map._effects;
    };
    map.basemap = 21; // 切换底图 window.mars3d.getOptions().basemaps
    mapInstance = map;
    // bindMapDefault(map)
    // bindMapDemo(mars3d, map);
    setState({ map, loaded: true });
    // 创建DIV数据图层
    graphicLayer = new mars3d.layer.GraphicLayer();
    // 初始加载
    map.addLayer(graphicLayer);
    // 特效 mars3d.Map.effectOptions

    map.addEffect(
      new mars3d.effect.OutlineEffect({
        color: 'red',
      }),
    );
    map.addEffect(
      new mars3d.effect.BrightnessEffect({
        brightness: 2,
      }),
    );

    // map.addEffect(new mars3d.effect.RainEffect());
    // map事件
    map.on(mars3d.EventType.click, function (event) {
      // console.log('监听map，单击了矢量对象', event);
      const { assetNum = '', assetName = '', type = '' } = event?.graphic?.options?.attr ?? {};
      if (type === 'fj') {
        message.info('点击了风机' + assetNum + ':' + assetName);
      }
    });
    setTimeout(() => {
      divGraphicYellow(mars3d);
    }, 1000);
    return map;
  }
  const arrData = [
    { name: '风机1一风速', position: [117.220417, 31.828525, 100], id: '001' },
    { name: '风机2一风速', position: [117.227081, 31.827282, 100], id: '002' },
    { name: '风机3一风速', position: [117.232722, 31.826902, 100], id: '003' },
    { name: '风机4一风速', position: [117.224497, 31.852488, 100], id: '004' },
  ];
  // 效果一 DIV矢量对象
  function divGraphicYellow(mars3d: any) {
    // graphicLayer.clear();

    for (let i = 0; i < arrData.length; i++) {
      const item = arrData[i];

      const divGraphic = new mars3d.graphic.DivGraphic({
        position: item.position,
        style: {
          html: `<div class="marsBlackPanel  animation-spaceInDown">
                <div class="marsBlackPanel-text" style="">
                  ${item.name} <span class="temperature" id=${item.id}>--</span> m/s
                </div>
              </div>`,
          horizontalOrigin: window.Cesium.HorizontalOrigin.LEFT,
          verticalOrigin: window.Cesium.VerticalOrigin.CENTER,
        },
        attr: {
          index: i + 1,
          duNum: 0,
        },
      });
      graphicLayer.addGraphic(divGraphic);
      setState({ addDivLayer: true });

      // 刷新局部DOM, 不影响popup面板的其他控件操作;
      /* divGraphic.on(mars3d.EventType.postRender, function (event) {
        console.log(event);

        const container = event.container; // popup对应的DOM
        const graphic = event.target;

        const oldVal = graphic.attr.duNum;

        const newVal = Number(mars3d.Util.formatDate(new Date(), 'ss')) + graphic.attr.index;
        if (oldVal !== newVal) {
          graphic.attr.duNum = newVal;
          const temperatureDom = container.querySelector('.temperature');
          if (temperatureDom) {
            temperatureDom.innerHTML = newVal;
          }
        }
      }); */
    }
  }

  function initMap() {
    const mars3d = window?.mars3d;
    if (!mars3d) {
      return message.warning('暂无mars3d,请加载');
    }
    mars3d.Util.fetchJson({ url: configUrl }).then((data: any) => {
      initMars3d(mars3d, {
        // 合并配置项
        ...data.map3d,
        // ...props.options
      });
    });
  }
  return (
    <div id="mars3dContainer" className={styles.mars3dContainer}>
      <div
        style={{
          position: 'absolute',
          zIndex: '1000',
          bottom: '2px',
          width: '90px',
          left: '10px',
          background: '#222629',
        }}
      >
        <SvgGoldWind style={{ width: '100%', height: '18px' }} />
      </div>
    </div>
  );
};

export default Container;
