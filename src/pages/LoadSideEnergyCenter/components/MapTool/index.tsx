import React, { useEffect, useState } from 'react';
// @ts-ignore
import { createFromIconfontCN } from '#/utils/antdIcons';
// @ts-ignore
import { EyeOutlined, PushpinOutlined } from '#/utils/antdIcons';
import { iconUrl } from './helper';
import hand from '@/assets/icon/icon-hand.svg';
import { isFullscreen, toggleFull } from '#/utils/useFullscreen';
// @ts-ignore
import emitter from '#/utils/events';
import _ from 'lodash';
import styles from './index.less';
// @ts-ignore
import { useMap } from '@/pages/TRMap';
import { useStaticState } from '#/utils/trHooks.jsx';
import { setScreenLock, setScreenLockLock } from '@/pages/LoadSideEnergyCenter/service.js';
import { MENU_TYPE_CODE } from '@/pages/LoadSideEnergyCenter/helper';
interface IProps {
  mapPosition: any;
  zoom: number;
  center: [number, number];
  menuCode: string;
}
const MyIcon = createFromIconfontCN({ scriptUrl: iconUrl });
const MapTool = (props: IProps) => {
  const { mapPosition, zoom, center, menuCode } = props;
  const ICON_LIST = useStaticState({
    eyes: {
      isClick: false,
    },
    pushpin: {
      isClick: false,
    },
    iconminus: {
      isClick: false,
    },
    iconplus: {
      isClick: false,
    },
    iconfangda: {
      isClick: false,
    },
    iconfuwei: {
      isClick: false,
    },
    iconshou: {
      isClick: false,
    },
  });
  const [iconInfo, setIconInfo] = useState<Record<string, { isClick: boolean }>>(ICON_LIST);
  const { map, AMap } = useMap();
  const FS_CHANGE = ['fullscreenchange', 'webkitfullscreenchange', 'mozfullscreenchange'];
  const [isFullScreen, setIsFullScreen] = useState<boolean>(false);

  // const [isFullscreen, { toggleFullscreen }] = useFullscreen(() =>
  //   document.getElementById('load--source--energy--center'),
  // );
  useEffect(() => {
    FS_CHANGE.forEach((item) => {
      window.addEventListener(item, setFullscreen);
    });
    return () => {
      FS_CHANGE.forEach((item) => {
        window.removeEventListener(item, setFullscreen);
      });
    };
  }, []);

  useEffect(() => {
    if (!_.isEmpty(mapPosition)) {
      setIconInfo({
        ...ICON_LIST,
        pushpin: {
          isClick: true,
        },
      });
    }
  }, [mapPosition]);

  // 是否全屏
  const setFullscreen = () => {
    setIsFullScreen(isFullscreen());
    emitter.emit('fullscreenchange');
    const qy_data_btn = document.getElementById('qy_data_btn');
    if (qy_data_btn) {
      qy_data_btn.style.display = !isFullscreen() ? 'flex' : 'none';
    }
  };
  // 全屏
  const fullScreenChange = () => {
    const isFullsc = toggleFull();
    setIsFullScreen(isFullsc);
    emitter.emit('fullscreenchange');
    const qy_data_btn = document.getElementById('qy_data_btn');
    if (qy_data_btn) {
      qy_data_btn.style.display = !isFullsc ? 'flex' : 'none';
    }
  };
  const isClickStyle = {
    color: '#26cbff',
    fontSize: 18,
  };
  const renderIcon = (item: string) => {
    const iconStyle = iconInfo[item].isClick
      ? isClickStyle
      : {
          fontSize: 18,
        };
    switch (item) {
      case 'eyes':
        return <EyeOutlined style={iconStyle} />;
      case 'pushpin':
        return <PushpinOutlined style={iconStyle} />;
      case 'iconshou':
        return (
          <img
            className={styles.icon}
            src={hand}
            alt=""
            style={{ width: '14px', height: '14px', userSelect: 'none' }}
          />
        );
      default:
        return (
          <MyIcon
            // style={iconStyle}
            type={item === 'iconfangda' ? (isFullScreen ? 'iconshouhui' : 'iconfangda') : item}
          />
        );
    }
  };

  const _saveMapPosition = async (isLock: boolean) => {
    const center = map.getCenter();
    const zoom = map.getZoom();
    switch (menuCode) {
      case MENU_TYPE_CODE.ENERAY_CENTER:
        await setScreenLock({
          isLock,
          data: { data: JSON.stringify({ center, zoom }) },
        });
        break;
      case MENU_TYPE_CODE.CLOUD_CONTROL:
        await setScreenLockLock({
          isLock,
          data: { data: JSON.stringify({ center, zoom }) },
        });
        break;
      default:
        await setScreenLockLock({
          isLock,
          data: { data: JSON.stringify({ center, zoom }) },
        });
        break;
    }
  };

  const _handleClick = (type: string) => {
    const _iconInfo = iconInfo;
    _iconInfo[type].isClick = !_iconInfo[type].isClick;
    switch (type) {
      case 'iconfangda':
        fullScreenChange();
        break;
      case 'eyes':
        // 获取覆盖物
        const allMarkers = map && map.getAllOverlays('marker');
        if (!_.isEmpty(allMarkers)) {
          map.panBy(0.01, 0.01);
          emitter.emit('__showMarkerLabel__', 'emitid-maptool', _iconInfo[type].isClick);
        }
        break;
      case 'iconplus':
        // map.zoomIn(); 一个等级
        map.setZoom(map.getZoom() + 1);
        break;
      case 'iconminus':
        // map.zoomOut(); 一个等级
        map.setZoom(map.getZoom() - 1);
        break;
      case 'iconfuwei':
        if (map) {
          map.setZoomAndCenter(zoom, center, false, 1);
        }
        break;
      case 'iconshou':
        const mouseTool = new AMap.MouseTool(map);
        map.setDefaultCursor('pointer');
        mouseTool.rectZoomIn({
          strokeOpacity: 0.5,
          strokeWeight: 1,
          fillColor: 'transparent',
          fillOpacity: 0.5,
          // strokeStyle还支持 solid
          strokeStyle: 'solid',
        });
        map.on('zoomend', function () {
          mouseTool.close(true);
          map.setDefaultCursor('default');
          map.setStatus({
            dragEnable: true,
          });
        });
        break;
      case 'pushpin':
        _saveMapPosition(_iconInfo[type].isClick);
        break;
      default:
        break;
    }
    setIconInfo(_.cloneDeep(_iconInfo));
  };

  return (
    <div className={styles.mapTool}>
      {Object.keys(iconInfo).map((item) => {
        return (
          <div
            key={item}
            className={`${item === 'iconplus' ? styles.palusIcon : styles.oneIcon} ${
              item === 'iconminus' && styles.minusIcon
            }`}
            onClick={() => _handleClick(item)}
          >
            <div className={styles.innerIcon}>{renderIcon(item)}</div>
          </div>
        );
      })}
    </div>
  );
};

export default MapTool;
