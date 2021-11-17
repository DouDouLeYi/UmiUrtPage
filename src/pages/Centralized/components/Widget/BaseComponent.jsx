import React, { Component } from 'react';
import styles from './index.less';
import { WIDGET_ENUM } from './helper';
import { ImageRes } from '@/assets/img/control/index';
import { isArray } from 'lodash';
import PropTypes from 'prop-types';
import BoosterStationModal from '@/pages/Centralized/AirForce/components/BoosterStationModal';
import StationSecond from '@/pages/Centralized/components/StationSecond';
import FanDetail from '@/pages/Centralized/AirForce/components/FanDetail';
import hocModal from '@/components/ModalHoc';
import { CONTROL_EVENT_ENUM, EQUIPMENT_ENUM } from '@/pages/Centralized/helper';

const TITLE_OBJ = {
  [WIDGET_ENUM.WIDGET_REAL_TIME]: { name: '实时数据' },
  [WIDGET_ENUM.WIDGET_WORK_TAIL]: { name: '工作跟踪' },
  [WIDGET_ENUM.WIDGET_PROP_MESG]: { name: '资产信息', isMap: true },
  [WIDGET_ENUM.WIDGET_OPER_MESG]: { name: '运行指标' },
  [WIDGET_ENUM.WIDGET_LOAD_FORE]: { name: '功率曲线' },
  [WIDGET_ENUM.WIDGET_STAT_MESG]: { name: '场站信息', isMap: true },
};
const OVERVIEW_BRE = {
  [WIDGET_ENUM.WIDGET_STAT_MESG]: '场站信息',
  [WIDGET_ENUM.WIDGET_PROP_MESG]: '资产信息',
};

let selectType = '';
export default class BaseComponent extends Component {
  static defaultProps = {
    type: '',
    isLast: false,
    isShowModal: true,
    isOverflowHidden: false,
    isShowAdd: false,
  };

  constructor(props) {
    super(props);
    this.state = {
      isMap: false,
    };
  }

  onHeaderClick = () => {
    const { isShowAdd } = this.props;
    if (!isShowAdd) return;
  };

  _onContentRender() {
    return null;
  }

  changeSelectType = type => {
    selectType = type;
  };

  headFn = key => {
    const {
      deviceStatus,
      title,
      _eventSelectData,
      _otherParams,
      _props,
      displaySelectList,
      fanSlide,
    } = this.props;
    if (deviceStatus === EQUIPMENT_ENUM.EQUIPMENT_BOOST) {
      //升压站
      // this.props.rightClick({ parentTagName: selectType, secondaryHeadState: 'notEliminated', type: 'tabs' })
      hocModal.show(
        {
          title: '升压站',
          closeIcon: ImageRes.close,
          type: key,
          _eventSelectData: {
            ..._eventSelectData,
            eventState: 'notEliminated',
            eventType: CONTROL_EVENT_ENUM[selectType],
          },
          _otherParams,
          _props,
          displaySelectList,
        },
        BoosterStationModal,
      );
    } else if (deviceStatus === EQUIPMENT_ENUM.EQUIPMENT_FAN) {
      //风机
      // this.props.rightClick({ parentTagName: selectType, secondaryHeadState: 'notEliminated', type: 'tabs' })
      hocModal.show(
        {
          title: title + '风机',
          closeIcon: ImageRes.close,
          fanSlide,
          type: key,
          _eventSelectData: {
            ..._eventSelectData,
            eventState: 'notEliminated',
            eventType: CONTROL_EVENT_ENUM[selectType],
          },
          _otherParams,
          _props,
          displaySelectList,
        },
        FanDetail,
      );
    } else {
      //场站信息
      hocModal.show(
        {
          title: '',
          closeIcon: ImageRes.close,
          type: key,
          _otherParams,
          _props,
        },
        StationSecond,
      );
    }
  };

  handerMapFn = () => {
    const { isMap } = this.state;
    this.setState(
      {
        isMap: !isMap,
      },
      () => {
        this.props.setAMapInfo();
      },
    );
  };

  handerOverViewFn = isMap => {
    this.setState({
      isMap: !isMap,
    });
  };

  render() {
    const {
      type,
      isShowAdd,
      isLast,
      isShowModal,
      isOverflowHidden,
      data = [],
      refSource = '',
      deptViewType = '',
    } = this.props;
    const { isMap } = this.state;
    const mapArr = Object.values(TITLE_OBJ).filter(val => val.isMap);
    return (
      <div
        className={`${styles.container} ${isLast ? styles.isLast : null} ${
          isOverflowHidden > 0 ? styles.overflowHidden : null
        }`}
      >
        <div className={styles.header} onClick={this.onHeaderClick}>
          <div className={styles.title}>
            {`${isMap ? '地图缩略图' : TITLE_OBJ[type]?.name || ''}`}
            {deptViewType !== 'DeptFanView' &&
            mapArr.filter(val => val.name === TITLE_OBJ[type]?.name)?.length ? (
              refSource == 'diagramInformation' ? null : (
                <span className={styles.handelMap} onClick={this.handerMapFn}>
                  <span />
                  <font>{!isMap ? '地图缩略图' : OVERVIEW_BRE[type]}</font>
                </span>
              )
            ) : null}
            {isShowAdd ? (
              <div className={styles.addbutton}>
                <img src={ImageRes.add_ope} />{' '}
              </div>
            ) : null}
          </div>
          {isShowModal && !isMap ? (
            <div className={styles.button}>
              <img src={ImageRes.back} onClick={() => this.headFn(type)} />{' '}
            </div>
          ) : null}
        </div>
        {(isArray(data) ? (
          data.length > 0
        ) : (
          data
        )) ? (
          this._onContentRender(isMap)
        ) : isMap ? (
          this._onContentRender(isMap)
        ) : (
          <div
            className={[
              styles.emptyPadding,
              isOverflowHidden > 0 ? styles.centerEmpty : styles.topEmpty,
            ].join(' ')}
          >
            <div>
              <img src={ImageRes.work_empty} />
              <p>暂无数据</p>
            </div>
          </div>
        )}
      </div>
    );
  }
}

BaseComponent.propTypes = {
  type: PropTypes.string,
  isShowAdd: PropTypes.bool,
  isShowModal: PropTypes.bool,
  isLast: PropTypes.bool,
  isOverflowHidden: PropTypes.bool,
  data: PropTypes.array,
  deviceStatus: PropTypes.string,
  refSource: PropTypes.string,
  title: PropTypes.string,
  rightClick: PropTypes.func,
  _otherParams: PropTypes.object,
  _props: PropTypes.object,
  _eventSelectData: PropTypes.object,
  displaySelectList: PropTypes.array,
  fanSlide: PropTypes.object,
  deptViewType: PropTypes.string,
  setAMapInfo: PropTypes.func,
};
