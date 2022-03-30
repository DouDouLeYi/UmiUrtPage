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
import SpinLoading from '@/pages/CentralizedControl/components/SpinLoading';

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
  }

  async componentDidMount() {
    emitter.on('onDeptDatas', this._photovoltaicGetData);
    const { clientWidth, clientHeight } = this.photovoltaicListRef?.current || {};
    this.setState({
      size: { width: clientWidth, height: clientHeight },
    });
    await this.onInit();
  }

  componentWillUnmount() {
    emitter.off('onDeptDatas', this._photovoltaicGetData);
  }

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

  onInit = () => {};

  choiceParts = async (obj = {}) => {
    this.setState({
      contentLoading: true,
      activeParts: { code: obj?.assetType || '', statusObj: {} },
    });
    const { isChoice, menuCode = '', selectDeptObj = {} } = this.props;
    const { activeParts = {}, currentPage = 1 } = this.state;
    if (!isChoice || obj?.assetType === activeParts?.code) return;
    await currency?.getDeptList({
      deptNumList: Object.keys(selectDeptObj),
      thirdClassList: [obj?.assetType],
      menuCode,
      size: this.size,
      currentPage,
      modularCode: 'assetMatrix',
    });
    let deptObj = await this.setDeptObj();
    this.setState({
      contentLoading: false,
      deptObj,
    });
  };

  statusChoice = (partsObj = {}, statusObj = {}) => {
    const { isChoice, menuCode = '', selectDeptObj = {} } = this.props;
    const { activeParts = {}, currentPage = 1 } = this.state;
    if (!isChoice) return;
    const obj =
      partsObj?.assetType === activeParts?.code ? { ...this.state.activeParts?.statusObj } : {};
    if (obj[statusObj?.status]) delete obj[statusObj?.status];
    else obj[statusObj?.status] = statusObj?.status || '';
    currency?.getDeptList({
      stateList: [...Object.keys(obj || {})],
      deptNumList: Object.keys(selectDeptObj),
      thirdClassList: [partsObj?.assetType],
      menuCode,
      size: this.size,
      currentPage,
      modularCode: 'assetMatrix',
    });
    this.setState({
      activeParts: { code: partsObj?.assetType || '', statusObj: { ...obj } },
    });
  };

  handelDoubleTab = () => {};

  handelTab = (obj = {}) => {
    this.setState({
      selectAsset: currency?.activeAsset?.assetNum === obj?.assetNum ? '' : obj?.assetNum,
    });
    currency.setActiveAsset(obj);
  };

  showFun = (obj = {}) => {
    const deptObj = { ...this.state.deptObj };
    deptObj[obj?.deptNum].isOpen = !deptObj[obj?.deptNum].isOpen;
    this.setState({
      deptObj,
    });
  };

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

  renderDept = () => {
    const { assetObj = {}, selectAsset = '', size = {}, deptObj = {}, contentLoading } = this.state;
    const { height, width } = itemSize({ ...size, oW: 210 });
    if (contentLoading) return <SpinLoading />;
    if (!Object.keys(deptObj || {})?.length)
      return (
        <Empty isLight={true} isBorder={false} icon={ImageRes.work_empty} description="暂无数据" />
      );
    return (
      <div className={styles.photovoltaic_dept}>
        {Object.keys(deptObj || {})?.map((d) => {
          const dSlide = deptObj[d] || {};
          if (!dSlide?.children?.length) return null;
          return (
            <div key={d} className={styles.photovoltaic_dept_slide}>
              <div className={styles.pds_header}>
                <div className={styles.pds_header_title}>
                  <div className={styles.phd_name}>{d}</div>
                  <span onClick={this.showFun.bind(this, dSlide)}>
                    <img
                      className={styles.chn_img}
                      src={dSlide?.isOpen ? ImageRes.warning_sq : ImageRes.warning_zk}
                    />
                    {dSlide?.isOpen ? '收起' : '展开'} ({dSlide?.children?.length || 0})
                  </span>
                </div>
                <div />
              </div>
              <div className={styles.pds_list}>
                {dSlide?.isOpen
                  ? dSlide?.children?.map((c) => {
                      const itemData = assetObj[c] || {};
                      return (
                        <Fragment key={c}>
                          <ModSingel
                            val={itemData}
                            height={height}
                            width={width}
                            handelDoubleTab={this.handelDoubleTab.bind(this)}
                            key={c}
                            handelTab={this.handelTab.bind(this)}
                            isShowFloat={true}
                            singelShow={selectAsset}
                          />
                        </Fragment>
                      );
                    })
                  : null}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  render() {
    const { size = {}, assetObj = {} } = this.state;
    return (
      <div className={styles.photovoltaic}>
        {this.renderStatus()}
        {Object.keys(assetObj || {})?.length ? (
          <div ref={this.photovoltaicListRef} className={styles.photovoltaic_list}>
            {size?.width ? this.renderDept() : null}
          </div>
        ) : (
          <Empty
            isLight={true}
            isBorder={false}
            icon={ImageRes.work_empty}
            description="暂无数据"
          />
        )}
      </div>
    );
  }
}

export default Photovoltaic;
