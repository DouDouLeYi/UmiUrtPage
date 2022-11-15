import React, { useEffect, useMemo, useState } from 'react';
import {
  AssetCount,
  AssetOverview,
  GreenAssetOverview,
  ProjectList,
  ScrollTask,
  SocialContribution,
} from './components';
import { Table } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import styles from './index.less';
import type IStationObj from '../../type';
import emitter from '#/utils/events';
import { TYPE, MENU_TYPE_CODE, DYFH_LIST } from '@/pages/LoadSideEnergyCenter/helper.js';
import iconLeft from '@/assets/icon/icon_left.svg';
import iconBottom from '@/assets/icon/icon_screen_bottom.png';

interface dataListType {
  name: string;
  unit: string;
  key: string;
}
const dataList: dataListType[] = [
  {
    name: '总装机容量(kWh)',
    key: 'capacity',
    unit: '',
    code: 'DY_STATION_CODE',
    codeTitle: '电源侧',
    codeColor: '#FA752B',
    codeList: [
      {
        code: 'capacity',
        unit: 'kWh',
      },
      {
        code: 'installedPower',
        unit: 'kW',
      },
    ],
  },
  {
    name: '总装机功率(kW)',
    key: 'installedPower',
    unit: '',
    code: 'FH_STATION_CODE',
    codeTitle: '负荷侧',
    codeColor: '#18A0FB',
    codeList: [
      {
        code: 'capacity',
        unit: 'kWh',
      },
      {
        code: 'installedPower',
        unit: 'kW',
      },
    ],
  },
];
interface DataType {
  key: string;
  name: string;
  age: number;
  address: string;
  tags: string[];
}
const columns: ColumnsType<DataType> = [
  {
    title: '',
    dataIndex: 'title',
    key: 'title',
  },
  {
    title: '充电量(kWh)',
    dataIndex: 'charge',
    key: 'charge',
    render: (val) => {
      return Number(val.toFixed(2));
    },
  },
  {
    title: '放电量(kWh)',
    dataIndex: 'discharge',
    key: 'discharge',
    render: (val) => {
      return Number(val.toFixed(2));
    },
  },
];
interface IAppProps {
  mainSize: number;
  mapData: IStationObj[];
  otherMapData?: IStationObj[];
  currentLayer: number;
  taskObj: Record<string, unknown>;
  compKey: 'layer_one' | 'layer_two';
  style: React.CSSProperties;
  menuCode: string;
}
const LeftCard: React.FC<IAppProps> = (props) => {
  const { mainSize, mapData, currentLayer, taskObj, style, menuCode, otherMapData } = props;
  const [currentType, setCurrentType] = useState<string>('');
  const _changeCurrentType = (type: string) => {
    setCurrentType(type);
  };

  useEffect(() => {
    emitter.addListener('__changeCurrentType__', _changeCurrentType);
    return () => {
      emitter.removeListener('__showMarkerLabel__', _changeCurrentType);
    };
  }, []);

  const filterData = useMemo(() => {
    if (['EnergyStorageScreenMonitor'].includes(menuCode)) {
      return (
        (currentType &&
          mapData.filter((item: IStationObj) => {
            return item.deptFlag === currentType;
          })) ||
        mapData.filter((item: IStationObj) => {
          return DYFH_LIST.includes(item.deptFlag);
        })
      );
    }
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

  const totalData = useMemo(() => {
    const list = ['installedPower', 'capacity'];
    const obj = {},
      fdObj = {};
    filterData?.forEach((f) => {
      list?.forEach((l) => {
        if (f[l]) {
          obj[l] = obj[l] || 0;
          obj[l] += f[l];
          fdObj[f?.deptFlag] = fdObj[f?.deptFlag] || {};
          fdObj[f?.deptFlag][l] = fdObj[f?.deptFlag][l] || 0;
          fdObj[f?.deptFlag][l] += f[l];
        }
      });
    });
    return { totalObj: obj, fdObj };
  }, [filterData]);

  const tableData = useMemo(() => {
    const everyList = [
      { key: 'day', title: '日', sort: 1 },
      { key: 'month', title: '月', sort: 2 },
      { key: 'year', title: '年', sort: 3 },
      { key: 'dept', title: '累计', sort: 4 },
    ];
    const objData = {},
      arr = [];
    everyList?.forEach((e) => {
      objData[e.key] = {
        key: e.key,
        discharge: 0,
        charge: 0,
        title: e.title || '',
      };
    });
    Object.values(objData)?.forEach((l) => {
      const slide = { ...l };
      filterData?.forEach((f) => {
        slide.discharge += f[`${l.key}Discharge`];
        slide.charge += f[`${l.key}Charge`];
      });
      arr.push({
        ...slide,
      });
    });
    return arr;
  }, [filterData]);

  const NAV_COMP = [
    {
      name: '资产概览',
      navKey: 'assetOverview',
      comp: () =>
        ['EnergyStorageScreenMonitor'].includes(menuCode) ? (
          <div className={styles.social_row}>
            {dataList.map((item) => {
              return (
                <div className={styles.social_row_slide} key={item.key}>
                  <div key={item.name} className={styles.social_row_dec_box}>
                    <div className={styles.social_row_dec_box_top}>
                      <img src={iconLeft} width={'18px'} />
                      <div className={styles.social_row_dec_box_top_right}>
                        <div className={styles.social_row_dec_box_top_right_text}>
                          <div className={styles.social_row_dec_box_top_right_value}>
                            {totalData?.totalObj[item.key] ?? 0}
                          </div>
                          <span className={styles.unit}>{item.unit ?? ''}</span>
                        </div>
                        <div className={styles.social_row_dec_box_top_right_title}>{item.name}</div>
                      </div>
                    </div>
                    <img className={styles.social_row_dec_box_bottom} src={iconBottom} />
                  </div>
                  {Object.keys(totalData?.fdObj || {})?.length > 1 ? (
                    <div className={styles.social_row_slide_df} style={{ color: item.codeColor }}>
                      <span>{item.codeTitle}</span>
                      <div>
                        {item.codeList?.map((cs, csi) => {
                          return (
                            <span key={cs.code}>
                              {totalData?.fdObj?.[item?.code]?.[cs.code] ?? 0}
                              {cs.unit}
                              {csi === item.codeList.length - 1 ? '' : '/'}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        ) : (
          <AssetOverview stationData={filterData} currentType={currentType} />
        ),
    },
    {
      name: ['EnergyStorageScreenMonitor'].includes(menuCode) ? '电量信息' : '社会贡献',
      navKey: 'socialContribution',
      comp: () =>
        ['EnergyStorageScreenMonitor'].includes(menuCode) ? (
          <div className={styles.table}>
            <Table columns={columns} dataSource={tableData} bordered={true} pagination={false} />
          </div>
        ) : (
          <SocialContribution stationData={filterData} />
        ),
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
      name: '资产概览',
      navKey: 'assetOverview_two',
      comp: () => (
        <AssetCount
          stationData={filterData}
          originStationData={mapData}
          menuCode={menuCode}
          currentType={currentType}
        />
      ),
    },
    {
      name: [MENU_TYPE_CODE.ENERAY_CENTER, MENU_TYPE_CODE.STORAGE_MONITOR].includes(menuCode)
        ? '计划任务'
        : '计划工作',
      navKey: 'planTask',
      comp: () => (
        <ScrollTask
          mainSize={mainSize}
          taskList={taskObj?.otherData}
          currentType={currentType}
          taskKey="planTask"
          menuCode={menuCode}
        />
      ),
    },
    {
      name: [MENU_TYPE_CODE.ENERAY_CENTER, MENU_TYPE_CODE.STORAGE_MONITOR].includes(menuCode)
        ? '故障任务'
        : '故障工作',
      navKey: 'faultTask',
      comp: () => (
        <ScrollTask
          mainSize={mainSize}
          taskList={taskObj?.faultData}
          currentType={currentType}
          taskKey="faultTask"
          menuCode={menuCode}
        />
      ),
    },
  ];

  const NAV_COMP_THR = [
    {
      name: '资产概览',
      navKey: 'assetOverview',
      comp: () => <GreenAssetOverview stationData={filterData} currentType={currentType} />,
    },
    {
      name: '社会贡献',
      navKey: 'socialContribution',
      comp: () => <SocialContribution stationData={otherMapData} menuCode={menuCode} />,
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

  const LAYER_COMP = {
    0: NAV_COMP,
    1: NAV_COMP_TWO,
    3: NAV_COMP_THR,
  };

  return (
    <div className={styles.leftCard} key="load-source-leftCard" style={style}>
      <div className={styles.innerLeftCard}>
        {LAYER_COMP[currentLayer].map((item) => {
          return (
            <div key={item.navKey}>
              <div className={styles.title}>
                <div className={styles.title_word}>{item.name}</div>
                <div className={styles.title_icon} />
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
