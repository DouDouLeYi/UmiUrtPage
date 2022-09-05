import React, { useEffect, useRef } from 'react';
import useRem from './useRem';
import style from './index.less';
import VisualMap from '#/components/VisualMap';
import { useSetState, useInterval } from 'ahooks';
import { useStaticState } from '#/utils/trHooks';
import { createFromIconfontCN } from '#/utils/antdIcons';
import { isFullscreen, toggleFull } from '#/utils/useFullscreen';
import { energyStorageRequest } from './service';
import { queryDataPower } from '@/services/user';
import { useResize } from '#/utils/trHooks';
import { OnHistory } from '#/utils/interactive';

import { PlusOutlined, MinusOutlined } from '#/utils/antdIcons';
import {
  adcodeColor,
  adcodeObj,
  ELECTRIC_QUANTITY_ENUM,
  ASSET_TYPE_ENUM,
  FS_CHANGE,
  iconUrl,
  TOTAL_MESSAGE,
  TOTAL_OTHER_MESSAGE,
  REQUEST_ENUM,
  _renderMarkerContent,
  _renderMarkerInfo,
  getOption,
  scrollTableConfig,
} from './helper';
import ReactEcharts from 'echarts-for-react';
import Decoration2 from '@jiaminghi/data-view-react/es/decoration2';
import ScrollTable from './ScrollTable';
import { getDvaApp } from 'umi';
import { HttpCode } from '#/utils/contacts';
import { powersDataType } from '#/utils/userHelper';
const MyIcon = createFromIconfontCN({ scriptUrl: iconUrl });

const LeftTitle = ({ title, other }) => {
  return (
    <div>
      <div className={style.container_bottom_left_title}>
        {title || ''}
        <span>{other || ''}</span>
      </div>

      <Decoration2 style={{ width: '85%', height: '5px' }} />
    </div>
  );
};

export default function EnergyEquipment(props) {
  useRem(1920);
  const VisualMapRef = useRef(null);
  const staticState = useStaticState({
    deptList: [],
  });
  const [state, setState] = useSetState({
    isFullScreen: false,
    subComponents: {
      districtLayerCountry: {
        name: 'districtLayerCountry',
        data: { adcodeColor: adcodeColor, adcodeObj: adcodeObj },
        options: {
          styles: {
            'province-stroke': '#3ca6fa',
            'nation-stroke': '#3ca6fa',
          },
        },
        isBasics: true,
      },
    },
  });

  useResize(() => {
    if (!isFullscreen()) {
      VisualMapRef?.current?.upDateZoom(0.42, [108, 35.5]);
    }
    VisualMapRef?.current?.upDateZoom(0.42, [108, 35.5]);
  });

  // 全屏
  const fullScreenChange = () => {
    let content = document.getElementById('EnergyEquipment');
    if (content) {
      const isFullsc = toggleFull(content);
      setState({
        isFullScreen: isFullsc,
      });
    }
  };

  // 是否全屏
  const setFullscreen = () => {
    setState({
      isFullScreen: isFullscreen(),
    });
  };

  const pushAllAsset = (data = {}) => {
    OnHistory({
      path: '/EnergyStorageMonitor',
      params: {
        deptNum: data?.deptNum || '',
      },
      openType: 0,
    });
    props.handleOptionPageType &&
      props.handleOptionPageType({ type: 'MatrixView', deptNum: data?.deptNum || '' });
  };
  const onFetchPower = async () => {
    if (staticState.deptList.length > 0) {
      onInit();
    } else {
      let res = await queryDataPower(getDvaApp()?._store?.getState()?.global?.configure?.menuCode);
      if (res?.statusCode === HttpCode.SUCCESS) {
        let powerObj = {};
        Object.keys(powersDataType).forEach((item) => {
          const array = res.powers.filter((n) => n.type === powersDataType[item]);
          if (array.length > 0) {
            powerObj[item] = array[0].json || [];
          }
        });
        staticState.deptList = powerObj?.dept?.manageList ?? [];
        onInit();
      }
    }
  };
  const onInit = () => {
    let _subComponents = { ...(state.subComponents || {}) };
    const deptList = staticState.deptList.map((n) => n.deptNum);
    Object.values(REQUEST_ENUM).forEach(async (_r) => {
      let res = await energyStorageRequest(_r.url, {
        code: _r.code,
        deptInfoList: deptList,
      });
      if (res?.statusCode === HttpCode.SUCCESS) {
        if (_r?.name === REQUEST_ENUM.stationInformation.name) {
          _subComponents.markersAttribute = {
            name: 'markersAttribute',
            data: res?.data?.stations || [],
            render: _renderMarkerContent,
            maskInfoRender: _renderMarkerInfo,
            pushAllAsset: pushAllAsset,
          };
          VisualMapRef?.current?.upDataMarkers(_subComponents?.markersAttribute || {});
        }
        setState({
          [_r?.name]: res,
          subComponents: _subComponents,
        });
      }
    });
  };
  useInterval(() => {
    onFetchPower();
  }, 20000);

  useEffect(() => {
    const mapRef = VisualMapRef.current?.getVisualMapRef();
    if (mapRef) {
      mapRef.subComponents = Object.values(state.subComponents) || [];
      mapRef.setMarkersAttribute(state.subComponents.markersAttribute);
    }
  }, [state.subComponents]);

  useEffect(() => {
    onFetchPower();
    setFullscreen();
    FS_CHANGE.forEach((item) => {
      window.addEventListener(item, setFullscreen);
    });
    return () => {
      FS_CHANGE.forEach((item) => {
        window.removeEventListener(item, setFullscreen);
      });
    };
  }, []);

  const renderAmap = () => {
    return (
      <div className={style.container_bottom_right} id="EnergyEquipment">
        <div className={style.cbr_top}>
          {Object.keys(ELECTRIC_QUANTITY_ENUM).map((_t) => {
            const slide = ELECTRIC_QUANTITY_ENUM[_t] || {};
            const slideD = state.chargeDischargeCapacity?.[_t] ?? null;
            return (
              <div key={_t} className={style.cbr_top_slide}>
                <img src={slide?.src || ''} className={style.cts_img} />
                <div className={style.cts_nian}>
                  <p className={style.cts_nian_name}>
                    {slide?.name || ''}
                    {slide?.unit ? `(${slide?.unit})` : ''}
                  </p>
                  <span className={style.cts_nian_num}>{(slideD && slideD[slide?.code]) || 0}</span>
                </div>
                <div className={style.cts_yr}>
                  {slide?.children?.map((_c) => {
                    return (
                      <div key={_c?.name} className={style.cts_yr_slide}>
                        <span className={style.cys_name}>{_c?.name || ''}</span>
                        <span className={style.cys_num}>{(slideD && slideD[_c?.code]) || 0}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
        <div className={style.cbr_amap}>
          <VisualMap
            subComponents={Object.values(state.subComponents)}
            viewMode={'2D'}
            multiple={0.35}
            isBasics={true}
            ref={VisualMapRef}
            AMapAttribute={{
              center: [108, 35.5],
              mapStyle: 'amap://styles/6926852d3d531d88c62ec66d3d166e2c',
              features: ['bg', 'road'],
              dragEnable: false,
              keyboardEnable: false,
              scrollWheel: false,
            }}
          />
          <img className={style.cbr_amap_gif} src={require('./asset/volume.gif')} />
          <div className={style.cbr_amap_num}>
            {Object.keys(ASSET_TYPE_ENUM).map((_a) => {
              const slide = ASSET_TYPE_ENUM[_a] || {};
              return (
                <p className={style.can_asset} key={_a} style={{ color: slide?.color || '' }}>
                  <img src={slide?.src || ''} className={style.can_asset_img} />
                  {slide?.name}：{state?.stationInformation?.data?.[slide?.code] || 0}
                </p>
              );
            })}
          </div>
        </div>
      </div>
    );
  };
  return (
    <div className={style.container}>
      <div className={style.container_shadow}>
        <div className={style.container_shadow_c} />
      </div>
      <div className={style.container_top}>
        <div className={style.container_top_title}>
          <img className={style.ctt_img} src={require('./asset/title.png')} />
          储能监控平台
        </div>
        <div className={style.container_top_bg}>
          <img className={style.ctb_img} src={require('./asset/top_bg1.png')} />
          <div className={style.ctb_r} />
        </div>
      </div>
      <div className={style.container_bottom}>
        <div className={style.container_bottom_left}>
          <LeftTitle title={'资产概览'} other={'Asset overview'} />
          <div className={style.cbl_total}>
            {Object.keys(TOTAL_MESSAGE).map((key) => {
              let item = TOTAL_MESSAGE[key];
              const allData = state?.stationInformation?.data || {};
              const showData = allData.total || {};
              const bottom = allData[item.bottom.key] || {};
              return (
                <div className={style.cblt_item} key={key}>
                  <div className={style.cblt_item_top}>
                    <div>
                      {item.title}({item.unit})
                    </div>
                    <div className={style.cblt_item_top_value}>{showData[key]}</div>
                  </div>
                  <div style={{ color: item.bottom.color }} className={style.cblt_item_bottom}>
                    {item.bottom.title} {(bottom.capacity || 0).toFixed(2)}kWh/
                    {(bottom.power || 0).toFixed(2)}kW
                  </div>
                </div>
              );
            })}
          </div>
          <img src={require('./asset/total_bg.png')} className={style.cbl_division} />
          <div className={style.cbl_list}>
            {Object.keys(TOTAL_OTHER_MESSAGE).map((key) => {
              let item = TOTAL_OTHER_MESSAGE[key];
              const showData = state?.deviceState?.data || {};
              const percentage = showData.total
                ? ((showData[key] / showData.total) * 100).toFixed(2)
                : 0.0;
              return (
                <div className={style.cbll_item} key={key}>
                  <div className={style.cbll_item_imgbox}>
                    <img className={style.cbll_item_imgbox_img} src={item.img} />
                  </div>
                  <div className={style.cbll_item_message}>
                    <div className={style.cbll_item_message_top}>
                      <span>{showData[key] || 0}</span>
                      {item.percentage ? <span>({percentage}%)</span> : ''}
                    </div>
                    {item.title}
                  </div>
                </div>
              );
            })}
          </div>
          <LeftTitle title={'近12个月充放电量'} other={'12 Months electric quantity'} />
          <div style={{ height: '25%' }}>
            <ReactEcharts
              option={getOption(state?.chargeDischargeCapacity || {})}
              style={{ height: '100%', marginTop: 10 }}
            />
          </div>
          <LeftTitle title={'项目信息'} other={'Project information'} />
          <div className={style.container_bottom_left_list}>
            <ScrollTable
              headerColor={'rgb(0, 32, 64)'}
              config={scrollTableConfig}
              startIcon={'circular'}
              oddRowBGC={'rgba(0, 93, 126, 0.1)'}
              data={state?.stationInformation?.data?.stations || []}
            />
          </div>
        </div>
        {renderAmap()}
      </div>
      <div className={style.container_chart} onClick={fullScreenChange}>
        <MyIcon
          style={{
            fontSize: 18,
          }}
          type={state.isFullScreen ? 'iconshouhui' : 'iconfangda'}
        />
      </div>
      <div
        className={style.container_chart}
        style={{ top: '1.7rem' }}
        onClick={() => {
          VisualMapRef?.current?.setZoom({ type: 'Enlarge' });
        }}
      >
        <PlusOutlined style={{ fontSize: 18 }} />
      </div>
      <div
        className={style.container_chart}
        style={{ top: '2.2rem' }}
        onClick={() => {
          VisualMapRef?.current?.setZoom();
        }}
      >
        <MinusOutlined style={{ fontSize: 18 }} />
      </div>
    </div>
  );
}
