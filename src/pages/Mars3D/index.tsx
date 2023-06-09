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
    /*  map.addEffect(
      new mars3d.effect.BrightnessEffect({
        brightness: 2,
      }),
    ); */

    // map.addEffect(new mars3d.effect.RainEffect());
    // map事件
    map.on(mars3d.EventType.click, function (event) {
      // console.log('监听map，单击了矢量对象', event);
      const { assetNum = '', assetName = '', type = '' } = event?.graphic?.options?.attr;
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
