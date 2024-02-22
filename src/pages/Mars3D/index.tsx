import { useSetState } from 'ahooks';
import { Space, message } from 'antd';
import React, { useEffect, useRef } from 'react';
import styles from './index.less';
import { ReactComponent as SvgGoldWind } from '@/assets/gold_wind.svg';
import _ from 'lodash';
import { MarsButton, MarsPannel } from './components';
const configUrl = `${window.publicPath ?? '/'}config/config.json`;

let mapInstance = null;
let mars3dWindow = null;
let graphicLayer = null;
let rotatePoint = null;
let eventTarget = null;
let BrightnessEffect = null;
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
      rotatePoint = null;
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
    map.bindContextMenu([
      ...defaultContextmenuItems,
      {
        text: '关闭飞行',
        callback: (e) => {
          rotatePoint.stop();
        },
      },
    ]); // 可以删减defaultContextmenuItems数组内值
  }

  function startAnimation(map, mars3d) {
    map.flyHome({ duration: 0 });
    // 开场动画
    map.openFlyAnimation({
      // duration1:4,
      // easingFunction1: Cesium.EasingFunction.QUINTIC_IN_OUT,
      callback: function () {
        // 动画播放完成后回调
        showFenliDemo(mars3d);
        // 开启旋转
        rotatePoint.start();
      },
    });
  }

  function initMars3d(mars3d: any, data: any) {
    // 创建三维地球场景
    const map = new mars3d.Map('mars3dContainer', {
      ...data,
    });
    eventTarget = new mars3d.BaseClass();
    window.mapWork = map;
    // 自定义window.mars3d上的方法
    window.mars3d.getOptions = () => {
      return map.getOptions();
    };
    window.mars3d.getEffect = (key: string) => {
      return map.getEffect(key)._map._effects;
    };
    // 背景图
    map.container.style.backgroundImage = 'url(/img/tietu/bg4.jpg)';
    map.basemap = 21; // 切换底图 window.mars3d.getOptions().basemaps
    mapInstance = map;
    bindMapDefault(map);
    // bindMapDemo(mars3d, map);
    setState({ map, loaded: true });
    // // 创建DIV数据图层
    // graphicLayer = new mars3d.layer.GraphicLayer();
    // // 初始加载
    // map.addLayer(graphicLayer);
    // 特效 mars3d.Map.effectOptions
    map.addEffect(
      new mars3d.effect.OutlineEffect({
        color: 'red',
      }),
    );
    (BrightnessEffect = new mars3d.effect.BrightnessEffect({
      brightness: 2,
    })),
      // 飞行
      (rotatePoint = new mars3d.thing.RotatePoint({
        direction: false, // 方向 true逆时针，false顺时针
        time: 50, // 给定飞行一周所需时间(单位 秒)，控制速度
        // autoStopAngle: 360, //到达指定角度后自动停止
      }));
    map.addThing(rotatePoint);

    // map.addEffect(new mars3d.effect.RainEffect());
    // map事件
    map.on(mars3d.EventType.click, function (event) {
      // console.log('监听map，单击了矢量对象', event);
      const { assetNum = '', assetName = '', type = '' } = event?.graphic?.options?.attr ?? {};
      if (type === 'fj') {
        message.info('点击了风机' + assetNum + ':' + assetName);
      }
    });
    startAnimation(map, mars3d);
    return map;
  }

  function getAttrForEvent(event) {
    if (event?.graphic?.attr) {
      return event.graphic.attr;
    }
    if (!event.czmObject) {
      return {};
    }

    let attr = event.czmObject._attr || event.czmObject.properties || event.czmObject.attribute;
    if (attr && attr.type && attr.attr) {
      attr = attr.attr; // 兼容历史数据,V2内部标绘生产的geojson
    }
    return attr ?? {};
  }

  function getManagerLayer() {
    if (mapInstance.getManagerLayer) {
      return mapInstance.getManagerLayer();
    }
    return mapInstance.graphicLayer;
  }

  // 在图层绑定Popup弹窗 http://mars3d.cn/api/GraphicLayer.html?classFilter=graphicLayer
  function bindLayerPopup(mars3d) {
    const layer = getManagerLayer();
    // graphicLayer.bindPopup
    graphicLayer.bindTooltip(
      function (event) {
        const attr = getAttrForEvent(event);
        const { type, position } = event.graphic?.options || {};
        attr['类型'] = type;
        attr['风速'] = `${position?.extData?.speed} m/s`;

        return `<div style="color: red">自定义</div>`;
        // return mars3d.Util.getTemplateHtml({
        //   title: `${position?.extData?.assetName}`,
        //   template: 'all',
        //   attr: attr,
        // });

        // return new Promise((resolve) => {
        //   //这里可以进行后端接口请求数据，setTimeout测试异步
        //   setTimeout(() => {
        //     resolve('Promise异步回调显示的弹窗内容信息')
        //   }, 2000)
        // })
      },
      // http://mars3d.cn/api/Popup.html#.StyleOptions
      { pointerEvents: true, scaleByDistance: true },
    );
  }

  function showFenliDemo(mars3d) {
    mapInstance.addEffect(BrightnessEffect);
    removeLayer();
    const positions = [
      // { lng: 116.53184339, lat: 39.75990865, alt: 1815 },
      {
        lng: 117.227081,
        lat: 31.827282,
        alt: 1827,
        extData: {
          speed: 12,
          assetName: '风机1',
        },
      },
      {
        lng: 117.220417,
        lat: 31.828525,
        alt: 1849,
        extData: {
          speed: 13,
          assetName: '风机2',
        },
      },
      {
        lng: 117.232722,
        lat: 31.826902,
        alt: 1866,
        extData: {
          speed: 14,
          assetName: '风机3',
        },
      },
      {
        lng: 117.224497,
        lat: 31.852488,
        alt: 1866,
        extData: {
          speed: 15,
          assetName: '风机4',
        },
      },
      // { lng: 112.229302206, lat: 39.0579481036999, alt: 1827 },
      // { lng: 112.226596341, lat: 39.0584773033999, alt: 1849 },
      // { lng: 112.22511174, lat: 39.0574840383999, alt: 1866 },
      // { lng: 112.225476722, lat: 39.0550566812, alt: 1866 },
      // { lng: 112.225643865, lat: 39.0532631538, alt: 1899 },
      // { lng: 112.229228645, lat: 39.0525930380999, alt: 1880 },
      // { lng: 112.224976033, lat: 39.0502488098, alt: 1926 },
      // { lng: 112.225661372999, lat: 39.0484097539999, alt: 1948 },
      // { lng: 112.229409737, lat: 39.0474211486, alt: 1910 },
      // { lng: 112.224894212, lat: 39.0464248147999, alt: 1983 },
      // { lng: 112.224022809, lat: 39.0436919592999, alt: 2036 },
      // { lng: 112.224492463, lat: 39.0413040158, alt: 2036 },
      // { lng: 112.223470676999, lat: 39.0381470684, alt: 2038 },
      // { lng: 112.220336836, lat: 39.039450506, alt: 2071 },
      // { lng: 112.221019662, lat: 39.0367113260999, alt: 2063 },
      // { lng: 112.221282611, lat: 39.045567662, alt: 2026 },
      // { lng: 112.221147308, lat: 39.0439265946, alt: 2048 },
      // { lng: 112.2216533, lat: 39.041840792, alt: 2056 },
      // { lng: 112.222813848, lat: 39.0343489941, alt: 2075 },
      // { lng: 112.225573092, lat: 39.0307660108, alt: 2015 },
      // { lng: 112.220069655, lat: 39.0323883292, alt: 2022 },
      // { lng: 112.217448043999, lat: 39.0310627231, alt: 2021 },
      // { lng: 112.230322327, lat: 39.0281575923999, alt: 1965 },
    ];
    const arr: any[] = [];
    positions.forEach((item) => {
      arr.push({
        type: 'modelP',
        position: item,
        style: {
          url: '//data.mars3d.cn/gltf/mars/fengche.gltf',
          scale: 100,
          heading: 135,
          minimumPixelSize: 30,
          clampToGround: true,
        },
      });
    });

    // 创建gltf模型
    graphicLayer = new mars3d.layer.GraphicLayer({
      name: '风力发电机',
      data: arr,
      // center: {
      //   lat: 39.783722,
      //   lng: 116.519262,
      //   alt: 1217.1,
      //   heading: 158.8,
      //   pitch: -18.7,
      //   roll: 0,
      // },
      // center: { lat: 39.066518, lng: 112.245269, alt: 2913, heading: 226, pitch: -21, roll: 0 },
      center: {
        lat: 31.789068,
        lng: 117.254486,
        alt: 1844.5,
        heading: 334.1,
        pitch: -16,
      },
      flyTo: true,
    });
    mapInstance.addLayer(graphicLayer);

    // 绑定事件
    graphicLayer.on(mars3d.EventType.click, function (event) {
      // console.log('单击了图层', event);
    });
    divGraphicYellow(mars3d);
    bindLayerPopup(mars3d);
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
    mars3dWindow = mars3d;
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

  function removeLayer() {
    mapInstance.trackedEntity = null;
    if (graphicLayer) {
      mapInstance.removeLayer(graphicLayer, true);
      graphicLayer = null;
    }
    // 重置状态
    eventTarget.fire('defuatData', {
      enabledShowHide: true,
      enabledPopup: true,
      enabledTooltip: false,
      enabledRightMenu: false,
    });
  }

  // 光伏电场
  function showGuangfu() {
    mapInstance.removeEffect(BrightnessEffect);
    rotatePoint.stop();
    removeLayer();
    // 创建图层
    graphicLayer = new mars3dWindow.layer.GraphicLayer({
      name: '光伏电场',
      center: { lat: 42.781579, lng: 93.125526, alt: 930.7, heading: 336.7, pitch: -15 },
      flyTo: true,
    });
    mapInstance.addLayer(graphicLayer);

    // 绑定事件
    graphicLayer.on(mars3dWindow.EventType.click, function (event) {});

    // 构造数据
    const longitudeString = 93.1214;
    const latitudeString = 42.7863;
    const height = 678;
    const heading = 0;
    // 光伏电厂位置太阳能电池板位置
    for (let i = 0; i < 120; i++) {
      let point;
      if (i < 20) {
        point = { lng: longitudeString, lat: latitudeString + i / 1000, alt: height };
      } else if (i < 40) {
        point = {
          lng: longitudeString - 0.00082,
          lat: latitudeString + (i - 20) / 1000,
          alt: height,
        };
      } else if (i < 60) {
        point = {
          lng: longitudeString - 0.00164,
          lat: latitudeString + (i - 40) / 1000,
          alt: height,
        };
      } else if (i < 80) {
        point = {
          lng: longitudeString - 0.00256,
          lat: latitudeString + (i - 60) / 1000,
          alt: height,
        };
      } else if (i < 100) {
        point = {
          lng: longitudeString - 0.00338,
          lat: latitudeString + (i - 80) / 1000,
          alt: height,
        };
      } else if (i < 120) {
        point = {
          lng: longitudeString - 0.0042,
          lat: latitudeString + (i - 100) / 1000,
          alt: height,
        };
      }

      const graphic = new mars3dWindow.graphic.ModelPrimitive({
        name: '风机',
        position: point,
        style: {
          url: '//data.mars3d.cn/gltf/mars/taiyang/taiyang.gltf',
          scale: 1,
          heading: heading,
          minimumPixelSize: 30,
          clampToGround: true,
        },
      });
      // const divGraphic = new mars3dWindow.graphic.DivGraphic({
      //   position: point,
      //   style: {
      //     heading: heading,
      //     minimumPixelSize: 30,
      //     clampToGround: true,
      //     html: `<div class="marsBlackPanel  animation-spaceInDown">
      //           <div class="marsBlackPanel-text" style="">
      //             ${'风机'} <span class="temperature">--</span> m/s
      //           </div>
      //         </div>`,
      //     horizontalOrigin: window.Cesium.HorizontalOrigin.LEFT,
      //     verticalOrigin: window.Cesium.VerticalOrigin.CENTER,
      //   },
      //   attr: {
      //     index: i + 1,
      //     duNum: 0,
      //   },
      // });
      // graphicLayer.addGraphic(divGraphic);
      graphicLayer.addGraphic(graphic);
    }
    bindLayerPopup();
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
      <MarsPannel visible={true} right={10} top={10} width={'fit-content'} height={'fit-content'}>
        <Space>
          <MarsButton onClick={() => showFenliDemo(mars3dWindow)}>风力发电机</MarsButton>
          <MarsButton onClick={() => showGuangfu()}>光伏电场</MarsButton>
          {/* <MarsButton onClick={() => mapWork.removeLayer()}>清除</MarsButton> */}
        </Space>
      </MarsPannel>
    </div>
  );
};

export default Container;
