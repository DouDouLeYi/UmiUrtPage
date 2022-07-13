import React, { Fragment } from 'react';
import styles from './style.less';
import { currency } from '@/pages/CentralizedControl/js/currency';
import ResizeObserver from 'resize-observer-polyfill';
import _ from 'lodash';
import emitter from '#/utils/events';
import ModSingel from '@/pages/CentralizedControl/components/ModSingel';
import { itemSize, selectDeptMenuCodeModal, REVEAL_DATA } from '@/pages/CentralizedControl/helper';
import { ImageRes } from '@/assets/img/control';
import Empty from '#/components/Empty';
import GridCom from '@/pages/CentralizedControl/components/Grid';
import SpinLoading from '@/pages/CentralizedControl/components/SpinLoading';
import AutoSizer from 'react-virtualized/dist/commonjs/AutoSizer';
import VCellMeasurer from 'react-virtualized/dist/commonjs/CellMeasurer';
import VCellMeasurerCache from 'react-virtualized/dist/commonjs/CellMeasurer/CellMeasurerCache';
import VList from 'react-virtualized/dist/commonjs/List';
import WeatherInformation from '@/pages/CentralizedControl/components/Weather/weatherInformation';
import { OnHistory } from '#/utils/interactive';
import { Spin } from 'antd';

const cache = new VCellMeasurerCache({
  defaultHeight: 50,
  fixedWidth: true,
});

class Photovoltaic extends React.Component {
  size = 3;
  currentPage = 1;
  photovoltaicListRef = React.createRef();
  resizeTime = null;
  createTime = new Date() * 1;
  JDXLKeyList = [
    { label: 'P', name: '总有功功率', unitName: 'MW', divisor: 1000, toFixed: 100 },
    { label: 'Q', name: '总无功功率', unitName: 'MVar', divisor: 1000, toFixed: 100 },
    {
      label: 'Production_day',
      name: '总日发电量',
      unitName: '万kWh',
      divisor: 10000,
      toFixed: 10000,
    },
  ];
  constructor(props) {
    super(props);
    const { menuCode = '', sizeCount = 0, deptShowNumList = [] } = this.props;
    this.isAll = selectDeptMenuCodeModal.checkbox?.includes(menuCode);
    const partsData = this.setPartsData();
    let deptObj = this.setDeptObj();
    this.state = {
      activeParts: { code: partsData[0]?.assetType || '', statusObj: {} },
      partsData,
      assetObj: currency?.assetObj || {},
      deptObj: { ...deptObj },
      size: {},
      sizeCount,
      contentLoading: false,
      selectAsset: '',
      isChoice: props?.isChoice,
      isScrollLoading: false,
      deptNumList: [...(deptShowNumList || [])],
    };
    this._photovoltaicGetData = this.photovoltaicGetData.bind(this);
    this._onResize = this.onResize.bind(this);
    this.myObserver = new ResizeObserver((entries, observer) => {
      for (let entrie of entries) {
        this._onResize();
      }
    });
  }

  async componentDidMount() {
    cache.clearAll();
    emitter.on('onDeptDatas', this._photovoltaicGetData);

    this.myObserver.observe(document.getElementById('photovoltaicList'));
    await this.onInit();
  }

  componentWillUnmount() {
    cache.clearAll();
    clearTimeout(this.resizeTime);
    this.resizeTime = null;
    emitter.off('onDeptDatas', this._photovoltaicGetData);
  }

  setPartsData = () => {
    const { selectDeptObj = {} } = this.props;
    let arr =
      Object.values(
        this.isAll
          ? currency.statusObj?.all || {}
          : currency.statusObj[Object.keys(selectDeptObj)[0] || ''] || {},
      )?.sort((a, b) => a?.sort - b?.sort) || [];
    return arr;
  };

  onResize = () => {
    if (this.resizeTime) return;
    const { deptObj = {} } = this.state;
    this.resizeTime = setTimeout(() => {
      const { clientWidth, clientHeight } = this.photovoltaicListRef?.current || {};
      this.setState({
        size: { width: clientWidth, height: clientHeight },
      });
      Object.keys(deptObj)?.forEach((d, i) => {
        cache.clear(i);
      });
      clearTimeout(this.resizeTime);
      this.resizeTime = null;
    }, 500);
  };

  subscribeReconnectFun = (obj = {}) => {
    if (!Object.keys(obj)?.length) return;
    cache.clearAll();
    this.currentPage = 1;
    let isLoadData = this.currentPage < Math.ceil(obj?.sizeCount / this.size);
    this.setState(
      {
        deptNumList: obj?.deptShowNumList || [],
        isScrollLoading: isLoadData,
      },
      () => {
        if (isLoadData) {
          this.loadMoreRows();
        }
      },
    );
  };

  setDeptObj = (bool = false) => {
    const { selectDeptObj = {} } = this.props;
    let _deptObj = {},
      deptObj = bool ? {} : this.state?.deptObj || {},
      selectDeptKeys = Object.keys(selectDeptObj || {});
    if (this.isAll) {
      selectDeptKeys?.forEach((d) => {
        if (currency?.deptObj[d])
          _deptObj[d] = {
            ...(currency?.deptObj[d] || {}),
            isOpen: deptObj[d] ? deptObj[d]?.isOpen : currency?.deptObj[d]?.isOpen,
            projectType: selectDeptObj[d]?.projectType || '',
          };
      });
    } else if (currency?.deptObj[selectDeptKeys[0]]) {
      _deptObj[selectDeptKeys[0]] = {
        ...(currency?.deptObj[selectDeptKeys[0]] || {}),
        isOpen: deptObj[selectDeptKeys[0]]
          ? deptObj[selectDeptKeys[0]]?.isOpen
          : currency?.deptObj[selectDeptKeys[0]]?.isOpen,
        projectType: selectDeptObj[0]?.projectType || '',
      };
    }
    return _deptObj;
  };

  photovoltaicGetData = async () => {
    const { deptObj = {}, deptNumList = [], contentLoading } = this.state;
    if (contentLoading) return;
    let newDeptObj = await this.setDeptObj(),
      showDeptObj = {},
      newDeptNumList = [...deptNumList];

    const partsData = this.setPartsData();
    Object.values(newDeptObj)?.forEach((nos) => {
      if (nos?.children?.length) {
        showDeptObj[nos?.deptNum] = { ...nos };
        if (!newDeptNumList?.includes(nos?.deptNum)) newDeptNumList.push(nos?.deptNum);
      } else {
        newDeptNumList = newDeptNumList?.filter((s) => s !== nos?.deptNum);
      }
    });
    this.setState(
      {
        assetObj: currency?.assetObj || {},
        deptObj: showDeptObj,
        deptNumList: newDeptNumList,
        selectAsset: currency?.activeAsset?.assetNum || '',
        partsData,
      },
      () => {
        if (this.vlistTime) return;
        this.vlistTime = setTimeout(() => {
          // console.log(deptNumList, newDeptObj)
          Object.keys(newDeptObj)?.forEach((k) => {
            if (newDeptObj[k]?.children?.length !== deptObj[k]?.children?.length) {
              cache.clear(deptNumList?.indexOf(k));
            }
          });
          clearTimeout(this.vlistTime);
          this.vlistTime = null;
        }, 500);
      },
    );
  };

  onInit = () => {
    this.onResize();
  };

  // 选择设备类型
  choiceParts = async (obj = {}) => {
    const { menuCode = '', selectDeptObj = {} } = this.props;
    const { activeParts = {}, isChoice } = this.state;
    if (!isChoice || obj?.assetType === activeParts?.code) return;
    this.createTime = new Date() * 1;
    this.props.setChoice && this.props.setChoice(false);
    currency.setActiveAsset();
    this.currentPage = 1;
    this.setState(
      {
        contentLoading: true,
        isChoice: false,
        deptNumList: [],
        activeParts: { code: obj?.assetType || '', statusObj: {} },
      },
      () => {
        this.props.setPartsAndStatus && this.props.setPartsAndStatus(this.state.activeParts);
      },
    );
    let res = {};
    if (obj?.assetType === 'E02L1') {
      res = await currency.getDeptZuChuanData({
        states: [],
        deptNums: Object.keys(selectDeptObj),
        thirdClass: obj?.assetType || '',
        menuCode,
        size: this.size,
        currentPage: 1,
        createTime: this.createTime,
      });
    } else {
      res = await currency?.getDeptList(
        {
          deptNumList: Object.keys(selectDeptObj),
          thirdClassList: [obj?.assetType],
          menuCode,
          size: this.size,
          currentPage: 1,
          modularCode: 'assetMatrix',
          createTime: this.createTime,
        },
        false,
        this.JDXLKeyList,
      );
    }
    this.handleTab();
    cache.clearAll();
    let deptObj = await this.setDeptObj(true);
    this.setState({
      contentLoading: false,
      isChoice: true,
      deptObj,
      deptNumList: res?.deptShowNumList || [],
      sizeCount: res?.sizeCount || 0,
    });
    this.props.setChoice && this.props.setChoice(true);
  };

  // 选择设备状态
  statusChoice = async (partsObj = {}, statusObj = {}) => {
    const { menuCode = '', selectDeptObj = {} } = this.props;
    const { activeParts = {}, isChoice } = this.state;
    if (!isChoice) return;
    this.createTime = new Date() * 1;
    this.props.setChoice && this.props.setChoice(false);
    const obj =
      partsObj?.assetType === activeParts?.code ? { ...this.state.activeParts?.statusObj } : {};
    if (obj[statusObj?.manageStatus]) delete obj[statusObj?.manageStatus];
    else obj[statusObj?.manageStatus] = statusObj?.manageStatus || '';
    currency.setActiveAsset();
    this.currentPage = 1;
    this.setState(
      {
        contentLoading: true,
        isChoice: false,
        deptNumList: [],
        activeParts: { code: partsObj?.assetType || '', statusObj: { ...obj } },
      },
      () => {
        this.props.setPartsAndStatus && this.props.setPartsAndStatus(this.state.activeParts);
      },
    );
    let res = {};
    if (partsObj?.assetType === 'E02L1') {
      res = await currency.getDeptZuChuanData({
        states: Object.keys(obj || {}),
        deptNums: Object.keys(selectDeptObj),
        thirdClass: partsObj?.assetType || '',
        menuCode,
        size: this.size,
        currentPage: 1,
        createTime: this.createTime,
      });
    } else {
      res = await currency?.getDeptList(
        {
          stateList: [...Object.keys(obj || {})],
          deptNumList: Object.keys(selectDeptObj),
          thirdClassList: [partsObj?.assetType],
          menuCode,
          size: this.size,
          currentPage: 1,
          modularCode: 'assetMatrix',
          createTime: this.createTime,
        },
        false,
        this.JDXLKeyList,
      );
    }
    cache.clearAll();
    let deptObj = await this.setDeptObj(true);
    this.handleTab();
    this.setState({
      isChoice: true,
      contentLoading: false,
      deptObj,
      deptNumList: res?.deptShowNumList || [],
      sizeCount: res?.sizeCount || 0,
    });
    this.props.setChoice && this.props.setChoice(true);
  };

  // 设备选择
  handleTab = (obj = {}) => {
    this.setState({
      selectAsset: currency?.activeAsset?.assetNum === obj?.assetNum ? '' : obj?.assetNum,
    });
    currency.setActiveAsset(obj);
  };

  // 展开收起
  showFun = (obj = {}) => {
    const deptObj = { ...this.state.deptObj };
    if (!obj?.deptNum) {
      deptObj[Object.keys(deptObj)[0]].line[obj?.key].isOpen = !deptObj[Object.keys(deptObj)[0]]
        ?.line[obj?.key]?.isOpen;
    } else {
      deptObj[obj?.deptNum].isOpen = !deptObj[obj?.deptNum].isOpen;
    }
    this.setState({
      deptObj,
    });
  };

  loadMoreRows = async () => {
    const { selectDeptObj = {}, menuCode = '' } = this.props;
    const { activeParts = {}, deptNumList = [] } = this.state;
    let pageSize = this.currentPage + 1,
      newDeptNums = [...deptNumList],
      res = {};

    this.currentPage = pageSize;
    // 加载更多数据
    if (activeParts?.code === 'E02L1') {
      res = await currency.getDeptZuChuanData({
        deptNums: Object.keys(selectDeptObj),
        thirdClass: activeParts?.code || '',
        states: [...Object.values(activeParts?.statusObj || {})],
        menuCode,
        size: this.size,
        currentPage: pageSize,
        merge: true,
      });
    } else {
      res = await currency?.getDeptList(
        {
          deptNumList: Object.keys(selectDeptObj),
          stateList: [...Object.values(activeParts?.statusObj || {})],
          thirdClassList: [activeParts?.code],
          menuCode,
          size: this.size,
          currentPage: pageSize,
          modularCode: 'assetMatrix',
          merge: true,
        },
        false,
        this.JDXLKeyList,
      );
    }

    res?.deptShowNumList?.forEach((deppN) => {
      if (!newDeptNums?.includes(deppN)) newDeptNums.push(deppN);
    });
    this.setState(
      {
        isScrollLoading: false,
        isChoice: true,
        deptNumList: newDeptNums,
      },
      () => {
        cache.clear(newDeptNums?.length - 1, 0);
        this.props.setChoice && this.props.setChoice(true);
      },
    );
  };

  deptChange = (obj = {}) => {
    const { deptNum = '', projectType = '' } = obj;
    if (!deptNum) return;

    OnHistory({
      path: projectType === '光伏' ? '/photovoltaic/PVMonitor' : '/photovoltaic/StationMonitor',
      params: { qid: deptNum || '' },
      openType: 1,
    });
  };

  // 设备状态
  renderStatus = () => {
    const { pagesType = '' } = this.props;
    const { activeParts = {}, partsData = [], isChoice } = this.state;
    return (
      <div
        className={`${styles.photovoltaic_status} ${
          pagesType === 'energyScreen' ? styles.photovoltaic_status_linebox : ''
        }`}
      >
        {_.map(partsData || [], (d) => {
          return (
            <div className={styles.photovoltaic_status_slide} key={d?.assetType}>
              <div className={styles.pss_parts}>
                <div
                  className={`
                  ${styles.pss_parts_name}
                  ${activeParts?.code === d?.assetType ? styles.pss_parts_nameActived : ''}
                  ${!isChoice ? styles.pss_parts_noActived : ''}
                `}
                  onClick={this.choiceParts.bind(this, d)}
                >
                  {d?.assetTypeDesc || ''}
                </div>
                <div className={styles.pss_parts_num}>({d?.count || 0})</div>
              </div>
              <div className={styles.pss_status}>
                {_.map(Object.keys({ ...(d?.statusObj || {}) }) || [], (s) => {
                  const slide = d?.statusObj[s],
                    _enums = REVEAL_DATA[slide?.manageStatus];
                  return (
                    <div
                      className={`
                      ${styles.pss_status_slide}
                      ${!isChoice ? styles.pss_status_noActived : ''}
                    `}
                      key={s}
                      style={{
                        background:
                          activeParts?.code === d?.assetType && activeParts?.statusObj[s]
                            ? `${_enums?.color}50` || ''
                            : '',
                      }}
                      onClick={this.statusChoice.bind(this, d, slide)}
                    >
                      <i
                        className={styles.pss_circular}
                        style={{
                          background: _enums?.color || '',
                        }}
                      />
                      <span>
                        {slide?.description || ''} {slide?.count}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  renderTotalCount = (lineSlide = {}) => {
    return (
      <div className={styles.mlh_count}>
        {Object?.keys(lineSlide?.theSum || {}).map((t) => {
          const sumSlide = lineSlide?.theSum[t] || {};
          return (
            <div key={t} className={styles.mlh_count_slide}>
              {sumSlide?.name || t}:{' '}
              <span className={styles.mcs_num}>
                {sumSlide?.average
                  ? Math.floor((sumSlide?.sum / lineSlide?.children?.length) * sumSlide?.toFixed) /
                    sumSlide?.toFixed
                  : Math.floor((sumSlide?.sum / sumSlide?.divisor || 0) * sumSlide?.toFixed) /
                    sumSlide?.toFixed}
                {sumSlide?.unitName || ''}
              </span>
            </div>
          );
        })}
      </div>
    );
  };

  // 矩阵
  renderMatrix = (deptInfo = {}) => {
    const { assetObj = {}, selectAsset = '', size = {}, deptObj = {} } = this.state,
      { selectDeptObj = {}, menuCode = '' } = this.props,
      { height, width } = itemSize({ ...size, oW: 210 });
    const selectDeptLeng = Object.values(selectDeptObj || {});
    if (selectDeptLeng?.length === 1 && selectDeptLeng[0]?.projectType === '风电') {
      return Object.keys(deptObj[selectDeptLeng[0]?.deptNum]?.line || {})
        ?.sort()
        ?.map((d) => {
          const lineSlide = deptObj[selectDeptLeng[0]?.deptNum]?.line[d];
          if (!lineSlide || !lineSlide?.children?.length) return;
          return (
            <div className={styles.matrix_line} key={d}>
              <div className={styles.matrix_line_header}>
                <span className={styles.mlh_name}>
                  {lineSlide?.name || ''}
                  <span onClick={this.showFun.bind(this, lineSlide)}>
                    <img
                      className={styles.chn_img}
                      src={lineSlide?.isOpen ? ImageRes.warning_sq : ImageRes.warning_zk}
                    />
                    {lineSlide?.isOpen ? '收起' : '展开'} ({lineSlide?.children?.length || 0})
                  </span>
                  {menuCode === 'CenterMonitor' ? this.renderTotalCount(lineSlide) : null}
                </span>
                {menuCode === 'StationMonitor' ? this.renderTotalCount(lineSlide) : null}
              </div>
              <div className={styles.matrix_line_list}>
                {lineSlide?.isOpen
                  ? lineSlide?.children?.map((val) => {
                      const itemData = assetObj[val];
                      if (!itemData) return;
                      return (
                        <Fragment key={val}>
                          <ModSingel
                            val={itemData}
                            height={height}
                            width={width}
                            key={val}
                            handelTab={this.handleTab.bind(this)}
                            isShowFloat={true}
                            singelShow={selectAsset}
                            popupContainer={document.getElementById(
                              'centralizedControlPhotovoltaic',
                            )}
                          />
                        </Fragment>
                      );
                    })
                  : null}
              </div>
            </div>
          );
        });
    } else {
      return deptInfo?.children?.map((c) => {
        const itemData = assetObj[c];
        if (!itemData) return;
        return (
          <Fragment key={c}>
            <ModSingel
              val={itemData}
              height={height}
              width={width}
              key={c}
              handelTab={this.handleTab.bind(this)}
              isShowFloat={true}
              singelShow={selectAsset}
              popupContainer={document.getElementById('centralizedControlPhotovoltaic')}
            />
          </Fragment>
        );
      });
    }
  };

  // 场头标题
  renderDeptHeader = (deptInfo = {}) => {
    const deptTotalList = Object.values(deptInfo?.deptTotalObj || {});
    return (
      <div className={styles.pds_header}>
        <div className={styles.pds_header_title}>
          <div className={styles.phd_name} onClick={this.deptChange.bind(this, deptInfo)}>
            {deptInfo?.deptName || ''}
          </div>
          <span onClick={this.showFun.bind(this, deptInfo)}>
            <img
              className={styles.chn_img}
              src={deptInfo?.isOpen ? ImageRes.warning_sq : ImageRes.warning_zk}
            />
            {deptInfo?.isOpen ? '收起' : '展开'} (
            {deptInfo?.children?.length || deptInfo?.column?.length || 0})
          </span>
          {deptTotalList?.length ? (
            <div className={styles.pht_total}>
              {deptTotalList
                ?.sort((a, b) => a?.sort - b?.sort)
                ?.map((dt) => {
                  return (
                    <div className={styles.pht_total_slide} key={dt?.label}>
                      {dt?.name || ''}：<span className={styles.pts_count}>{dt?.val || '--'}</span>
                      <span>{dt?.unitName || ''}</span>
                    </div>
                  );
                })}
            </div>
          ) : null}
        </div>
        <WeatherInformation stationInf={{ deptNum: deptInfo?.deptNum || '' }} />
      </div>
    );
  };

  // 场
  renderDept = (obj = {}) => {
    const { index, key, parent, style } = obj,
      {
        deptObj = {},
        activeParts = {},
        selectAsset = '',
        deptNumList = [],
        isScrollLoading,
      } = this.state,
      { selectDeptObj = {} } = this.props,
      deptInfo = deptObj[deptNumList[index]] || {};

    if (deptInfo?.children?.length || Object.keys(deptInfo?.childObj || {})?.length)
      return (
        <VCellMeasurer cache={cache} columnIndex={0} key={key} parent={parent} rowIndex={index}>
          {({ measure, registerChild }) => (
            <div ref={registerChild} style={style} onLoad={measure}>
              {Object.keys(selectDeptObj)?.length <= 1 &&
              Object.values(selectDeptObj)[0]?.projectType === '风电'
                ? null
                : this.renderDeptHeader(deptInfo)}
              <div className={styles.pds_list}>
                {deptInfo?.isOpen ? (
                  activeParts?.code === 'E02L1' ? (
                    <GridCom
                      dataObj={deptInfo}
                      selectAsset={selectAsset}
                      handleClick={this.handleTab.bind(this)}
                      showKey={'DC'}
                    />
                  ) : (
                    this.renderMatrix(deptInfo)
                  )
                ) : null}
              </div>
              {index === deptNumList?.length - 1 && isScrollLoading ? (
                <div className={styles.pds_list_loading}>
                  <Spin />
                </div>
              ) : null}
            </div>
          )}
        </VCellMeasurer>
      );
  };

  // 虚拟列表
  renderVList = () => {
    const {
      assetObj = {},
      size = {},
      contentLoading,
      deptObj = {},
      deptNumList = [],
      sizeCount = 0,
      isScrollLoading,
    } = this.state;
    if (contentLoading) return <SpinLoading />;
    if (!Object.keys(assetObj || {})?.length || !Object.keys(deptObj || {})?.length)
      return (
        <Empty isLight={true} isBorder={false} icon={ImageRes.work_empty} description="暂无数据" />
      );

    return (
      <AutoSizer>
        {({ width, height }) => (
          <VList
            overscanRowCount={3}
            className={styles.BodyGrid}
            height={height || size?.height || 0}
            width={width || size?.width || 0}
            rowHeight={cache.rowHeight}
            deferredMeasurementCache={cache}
            rowCount={deptNumList?.length}
            rowRenderer={this.renderDept.bind(this)}
            onScroll={(obj) => {
              if (this.currentPage >= Math.ceil(sizeCount / this.size) || isScrollLoading) return;
              if (obj?.scrollTop + obj?.clientHeight >= obj?.scrollHeight) {
                this.props.setChoice && this.props.setChoice(false);
                this.setState(
                  {
                    isScrollLoading: true,
                    isChoice: false,
                  },
                  () => {
                    cache.clear(deptNumList?.length - 1, 0);
                    this.loadMoreRows();
                  },
                );
              }
            }}
          />
        )}
      </AutoSizer>
    );
  };

  render() {
    const { size = {} } = this.state;
    return (
      <div className={styles.photovoltaic} id={'centralizedControlPhotovoltaic'}>
        {this.renderStatus()}
        <div
          ref={this.photovoltaicListRef}
          className={styles.photovoltaic_list}
          id={'photovoltaicList'}
        >
          {size?.width ? this.renderVList() : null}
        </div>
      </div>
    );
  }
}

export default Photovoltaic;
