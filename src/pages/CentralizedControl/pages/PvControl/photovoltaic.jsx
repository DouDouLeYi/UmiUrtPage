import React, { Fragment } from 'react';
import styles from './style.less';
import { currency } from '@/pages/CentralizedControl/js/currency';
import { EQUIPMENT_STATUS_INFO } from '@/pages/helper';
import _ from 'lodash';
import emitter from '#/utils/events';
import ModSingel from '@/pages/CentralizedControl/components/ModSingel';
import { itemSize, selectDeptMenuCodeModal } from '@/pages/CentralizedControl/helper';
import { ImageRes } from '@/assets/img/control';
import Empty from '#/components/Empty';
import GridCom from '@/pages/CentralizedControl/components/Grid';
import SpinLoading from '@/pages/CentralizedControl/components/SpinLoading';
import { InfiniteLoader, AutoSizer } from 'react-virtualized';
import VCellMeasurer from 'react-virtualized/dist/commonjs/CellMeasurer';
import VCellMeasurerCache from 'react-virtualized/dist/commonjs/CellMeasurer/CellMeasurerCache';
import VList from 'react-virtualized/dist/commonjs/List';

const cache = new VCellMeasurerCache({
  defaultHeight: 50,
  fixedWidth: true,
});

class Photovoltaic extends React.Component {
  size = 10;
  photovoltaicListRef = React.createRef();
  constructor(props) {
    super(props);
    const { menuCode = '', selectDeptObj = {} } = this.props;
    this.isAll = selectDeptMenuCodeModal.checkbox?.includes(menuCode);
    const partsData =
      Object.values(
        this.isAll
          ? currency.statusObj?.all || {}
          : currency.statusObj[Object.keys(selectDeptObj)[0] || ''] || {},
      )?.sort((a, b) => a?.sort - b?.sort) || [];
    let deptObj = this.setDeptObj();
    this.state = {
      activeParts: { code: partsData[0]?.assetType || '', statusObj: {} },
      partsData,
      currentPage: 1,
      assetObj: currency?.assetObj || {},
      deptObj,
      size: {},
      contentLoading: false,
      selectAsset: '',
    };
    this._photovoltaicGetData = this.photovoltaicGetData.bind(this);
    this._onResize = this.onResize.bind(this);
  }

  async componentDidMount() {
    emitter.on('onDeptDatas', this._photovoltaicGetData);
    window.addEventListener('resize', this._onResize, false);
    await this.onInit();
  }

  componentWillUnmount() {
    window.removeEventListener('resize', this._onResize, false);
    emitter.off('onDeptDatas', this._photovoltaicGetData);
  }

  onResize = () => {
    const { clientWidth, clientHeight } = this.photovoltaicListRef?.current || {};
    this.setState({
      size: { width: clientWidth, height: clientHeight },
    });
  };

  setDeptObj = () => {
    const { selectDeptObj = {} } = this.props;
    let deptObj = {},
      selectDeptKeys = Object.keys(selectDeptObj || {});
    if (this.isAll) {
      selectDeptKeys?.forEach((d) => {
        if (currency?.deptObj[d]) deptObj[d] = currency?.deptObj[d] || {};
      });
    } else if (currency?.deptObj[selectDeptKeys[0]]) {
      deptObj[selectDeptKeys[0]] = currency?.deptObj[selectDeptKeys[0]] || {};
    }
    return deptObj;
  };

  photovoltaicGetData = () => {
    this.setState({
      assetObj: currency?.assetObj || {},
    });
  };

  onInit = () => {
    this.onResize();
  };

  // 选择设备类型
  choiceParts = async (obj = {}) => {
    this.setState({
      contentLoading: true,
      activeParts: { code: obj?.assetType || '', statusObj: {} },
    });
    const { isChoice, menuCode = '', selectDeptObj = {} } = this.props;
    const { activeParts = {}, currentPage = 1 } = this.state;
    if (!isChoice || obj?.assetType === activeParts?.code) return;
    if (obj?.assetType === 'E02L1') {
      await currency.getDeptZuChuanData({
        states: [],
        deptNums: Object.keys(selectDeptObj),
        thirdClass: obj?.assetType || '',
        menuCode,
        size: this.size,
        currentPage,
      });
    } else {
      await currency?.getDeptList({
        deptNumList: Object.keys(selectDeptObj),
        thirdClassList: [obj?.assetType],
        menuCode,
        size: this.size,
        currentPage,
        modularCode: 'assetMatrix',
      });
    }
    let deptObj = await this.setDeptObj();
    this.setState({
      contentLoading: false,
      deptObj,
    });
  };

  // 选择设备状态
  statusChoice = (partsObj = {}, statusObj = {}) => {
    const { isChoice, menuCode = '', selectDeptObj = {} } = this.props;
    const { activeParts = {}, currentPage = 1 } = this.state;
    if (!isChoice) return;
    const obj =
      partsObj?.assetType === activeParts?.code ? { ...this.state.activeParts?.statusObj } : {};
    if (obj[statusObj?.status]) delete obj[statusObj?.status];
    else obj[statusObj?.status] = statusObj?.status || '';
    if (partsObj?.assetType === 'E02L1') {
      currency.getDeptZuChuanData({
        states: Object.keys(obj || {}),
        deptNums: Object.keys(selectDeptObj),
        thirdClass: partsObj?.assetType || '',
        menuCode,
        size: this.size,
        currentPage,
      });
    } else {
      currency?.getDeptList({
        stateList: [...Object.keys(obj || {})],
        deptNumList: Object.keys(selectDeptObj),
        thirdClassList: [partsObj?.assetType],
        menuCode,
        size: this.size,
        currentPage,
        modularCode: 'assetMatrix',
      });
    }
    this.setState({
      activeParts: { code: partsObj?.assetType || '', statusObj: { ...obj } },
    });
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
    deptObj[obj?.deptNum].isOpen = !deptObj[obj?.deptNum].isOpen;
    this.setState({
      deptObj,
    });
  };

  isRowLoaded = ({ index }) => {
    const { deptObj = {} } = this.state;
    // console.log(index, 1)
    return !!Object.keys(deptObj || {})[index];
  };
  loadMoreRows = () => {
    // console.log(startIndex, stopIndex, 2)
    // 加载更多数据
    return new Promise(async (resolve) => {
      // let res = await axios.get('houses', {
      //   params: {
      //     ...this.state.conditions,
      //     cityId: this.state.city.value,
      //     start: startIndex,
      //     end: stopIndex
      //   }
      // })
      resolve();
      // this.setState({
      //   total: res.body.count,
      //   // 获取到新的数据后进行累加操作
      //   listData: [...this.state.listData, ...res.body.list]
      // }, () => {
      //   // 此次加载数据已经完成
      //   resolve()
      // })
    });
  };

  // 设备状态
  renderStatus = () => {
    const { pagesType = '', isChoice } = this.props;
    const { activeParts = {}, partsData = [] } = this.state;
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
                    _enums = EQUIPMENT_STATUS_INFO[slide?.status];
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
                            ? `${_enums?.statusColor}50` || ''
                            : '',
                      }}
                      onClick={this.statusChoice.bind(this, d, slide)}
                    >
                      <i
                        className={styles.pss_circular}
                        style={{
                          background: _enums?.statusColor || '',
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

  // 矩阵
  renderMatrix = (deptInfo = {}) => {
    const { assetObj = {}, selectAsset = '', size = {} } = this.state,
      { height, width } = itemSize({ ...size, oW: 210 });
    return deptInfo?.children?.map((c) => {
      const itemData = assetObj[c] || {};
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
          />
        </Fragment>
      );
    });
  };

  // 场头标题
  renderDeptHeader = (deptInfo = {}) => {
    const deptTotalList = Object.values(deptInfo?.deptTotalObj || {});
    return (
      <div className={styles.pds_header}>
        <div className={styles.pds_header_title}>
          <div className={styles.phd_name}>{deptInfo?.deptName || ''}</div>
          <span onClick={this.showFun.bind(this, deptInfo)}>
            <img
              className={styles.chn_img}
              src={deptInfo?.isOpen ? ImageRes.warning_sq : ImageRes.warning_zk}
            />
            {deptInfo?.isOpen ? '收起' : '展开'} ({deptInfo?.children?.length || 0})
          </span>
          {deptTotalList?.length ? (
            <div className={styles.pht_total}>
              {deptTotalList?.map((dt) => {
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
      </div>
    );
  };

  // 场
  renderDept = (obj = {}) => {
    const { index, key, parent, style } = obj,
      { deptObj = {}, activeParts = {}, selectAsset = '' } = this.state,
      deptInfo = deptObj[Object.keys(deptObj)[index]] || {};

    if (deptInfo?.children?.length || Object.keys(deptInfo?.childObj)?.length)
      return (
        <VCellMeasurer cache={cache} columnIndex={0} key={key} parent={parent} rowIndex={index}>
          {({ measure, registerChild }) => (
            <div ref={registerChild} style={style} onLoad={measure}>
              {this.renderDeptHeader(deptInfo)}
              <div className={styles.pds_list}>
                {deptInfo?.isOpen ? (
                  activeParts?.code === 'E02L1' ? (
                    <GridCom
                      dataObj={deptInfo}
                      selectAsset={selectAsset}
                      handleClick={this.handleTab.bind(this)}
                    />
                  ) : (
                    this.renderMatrix(deptInfo)
                  )
                ) : null}
              </div>
            </div>
          )}
        </VCellMeasurer>
      );
  };

  // 虚拟列表
  renderVList = () => {
    const { assetObj = {}, size = {}, contentLoading, deptObj = {} } = this.state;
    const { selectDeptObj = {} } = this.props;
    if (contentLoading) return <SpinLoading />;
    if (!Object.keys(assetObj || {})?.length || !Object.keys(deptObj || {})?.length)
      return (
        <Empty isLight={true} isBorder={false} icon={ImageRes.work_empty} description="暂无数据" />
      );

    return (
      <InfiniteLoader
        isRowLoaded={this.isRowLoaded.bind(this)}
        loadMoreRows={this.loadMoreRows.bind(this)}
        rowCount={Object.keys(selectDeptObj)?.length}
      >
        {({ onRowsRendered, registerChild }) => (
          <AutoSizer>
            {({ width, height }) => (
              <VList
                onRowsRendered={onRowsRendered}
                ref={registerChild}
                overscanRowCount={3}
                className={styles.BodyGrid}
                height={height || size?.height || 0}
                width={width || size?.width || 0}
                rowHeight={cache.rowHeight}
                deferredMeasurementCache={cache}
                rowCount={Object.keys(deptObj || {})?.length}
                rowRenderer={this.renderDept.bind(this)}
                onScroll={() => {
                  // if (obj?.scrollHeight < obj?.clientHeight) return;
                  // scrollObj = { ...(obj || {}) };
                  // scrollChange();
                }}
              />
            )}
          </AutoSizer>
        )}
      </InfiniteLoader>
    );
  };

  render() {
    const { size = {} } = this.state;
    return (
      <div className={styles.photovoltaic}>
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
