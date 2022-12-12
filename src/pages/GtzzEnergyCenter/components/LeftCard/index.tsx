import React, { useEffect, useMemo, useState } from 'react';
import { MapChart, ParkManage, ProjectList, SocialContribution } from './components';
import styles from './index.less';
import type IStationObj from '../../type';
import emitter from '#/utils/events';
import { TYPE } from '@/pages/GtzzEnergyCenter/helper.js';
import right_arrow from '@/assets/img/right_arrow.svg';
import { useReactive } from 'ahooks';
import type { TMapObj } from '../../type';
import { MAP_OBJ } from './components/SocialContribution/helper';
import _ from 'lodash';
interface IAppProps {
  mainSize: number;
  mapData: IStationObj[];
  otherMapData?: IStationObj[];
  currentLayer: number;
  style: React.CSSProperties;
  menuCode: string;
  handleOperate: (value: any) => void;
  deptPower?: TMapObj['deptPower'];
  chartMap?: TMapObj['chartMap'];
  lineData?: TMapObj['lineData'];
}

type TNavComp = {
  name: React.ReactNode | string;
  navKey: string;
  comp: (value: any) => void;
  rightRender?: () => void;
  funcEvent?: (value: any) => void;
};
const LeftCard: React.FC<IAppProps> = (props) => {
  const {
    mainSize,
    mapData,
    currentLayer,
    style,
    menuCode,
    handleOperate,
    deptPower,
    chartMap,
    lineData,
  } = props;
  const [currentType, setCurrentType] = useState<string>('');
  const _changeCurrentType = (type: string) => {
    setCurrentType(type);
  };

  const state = useReactive({
    activeTab: 'fan',
  });

  useEffect(() => {
    emitter.addListener('__changeCurrentType__', _changeCurrentType);
    return () => {
      emitter.removeListener('__changeCurrentType__', _changeCurrentType);
    };
  }, []);

  const filterData = useMemo(() => {
    return (
      (currentType &&
        mapData.filter((item: IStationObj) => {
          return item.projectType === currentType;
        })) ||
      mapData.filter((item: IStationObj) => {
        return TYPE.includes(item.projectType);
      })
    );
  }, [currentType, mapData]);

  const socialContriObj = useMemo(() => {
    if (deptPower) {
      // 累计发电量
      const totalPower = currentType ? deptPower[MAP_OBJ[currentType]] : deptPower.all;
      const carbonDioxideCers = totalPower * 6.101;
      const saveStandardCoal = totalPower * 4;
      const treePlantingAmount = totalPower * 0.87;
      const numberObj = {
        deptPower: totalPower,
        carbonDioxideCers: carbonDioxideCers,
        saveStandardCoal: saveStandardCoal,
        treePlantingAmount: treePlantingAmount,
      };
      Object.keys(numberObj).forEach((i) => (numberObj[i] = _.round(numberObj[i])));
      return numberObj;
    }
  }, [deptPower, currentType]);

  const arrowComp = <img src={right_arrow} style={{ cursor: 'pointer', marginRight: '-7px' }} />;

  const FilterTab = () => {
    const TabList = [
      { name: '风电', valueKey: 'fan' },
      { name: '光伏', valueKey: 'pv' },
    ];
    return TabList.map((item) => {
      return (
        <div
          className={styles.filterTab}
          key={item.valueKey}
          data-isactive={state.activeTab === item.valueKey}
          onClick={() => {
            if (state.activeTab !== item.valueKey) {
              state.activeTab = item.valueKey;
            }
          }}
        >
          {item.name}
        </div>
      );
    });
  };
  const NAV_COMP = [
    {
      name: '社会贡献',
      navKey: 'socialContribution',
      comp: () => <SocialContribution socialContriObj={socialContriObj} />,
      rightRender: () => {
        return arrowComp;
      },
    },
    {
      name: '园区管理',
      navKey: 'assetOverview',
      comp: () => <ParkManage stationData={filterData} />,
      /* rightRender: () => {
        return arrowComp;
      }, */
    },
    {
      name: '项目列表',
      navKey: 'projectList',
      comp: () => (
        <ProjectList
          mainSize={mainSize}
          stationData={!currentType ? mapData : filterData}
          menuCode={menuCode}
        />
      ),
    },
  ];

  const NAV_COMP_TWO = [
    {
      name: FilterTab(),
      navKey: 'winAndPv',
      comp: () => <MapChart activeTab={state.activeTab} chartMap={chartMap} lineData={lineData} />,
      rightRender: () => {
        return arrowComp;
      },
    },
    {
      name: '储能',
      navKey: 'energyStorage',
      comp: () => <MapChart activeTab="cn" chartMap={chartMap} lineData={lineData} />,
      /* rightRender: () => {
        return arrowComp;
      }, */
    },
  ];

  const LAYER_COMP: any = {
    0: NAV_COMP,
    1: NAV_COMP_TWO,
  };

  return (
    <div className={styles.leftCard} key="load-source-leftCard" style={style}>
      <div className={styles.innerLeftCard}>
        {LAYER_COMP[currentLayer].map((item: TNavComp) => {
          return (
            <div key={item.navKey} data-itemKey={item.navKey}>
              <div className={styles.title} data-itemKey={item.navKey}>
                <div className={styles.title_word}>{item.name}</div>
                <span
                  onClick={() =>
                    (item.funcEvent && item.funcEvent(item)) ||
                    (handleOperate &&
                      handleOperate({
                        ...item,
                        type: item.navKey,
                        currentType,
                        filterData,
                        socialContriObj,
                      }))
                  }
                >
                  {item.rightRender ? item.rightRender() : <div className={styles.title_icon} />}
                </span>
              </div>
              {item.comp(item)}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default LeftCard;
