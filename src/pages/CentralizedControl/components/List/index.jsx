import React from 'react';
import styles from './index.less';
import SpinLoading from '@/pages/CentralizedControl/components/SpinLoading';
import { listBusinessValues } from '@/services/centralizedControl';
import { HttpCode } from '#/utils/contacts';
import { currency } from '@/pages/CentralizedControl/js/currency';
import {
  DEPT_CODE_ENUM,
  REVEAL_DATA,
  selectDeptMenuCodeModal,
} from '@/pages/CentralizedControl/helper';
import { ImageRes } from '@/assets/img/control';
import { Empty } from 'antd';
import emitter from '#/utils/events';

class List extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      spinLoading: true,
      errorMessage: '',
      flex: this.props?.flex || 'initial',
      data: [...(this.props.data || [])],
      selectDeptObj: props.selectDeptObj ?? {},
      assetNumList: currency?.activeAsset?.assetNum ? [currency?.activeAsset?.assetNum] : [],
    };
  }

  shouldComponentUpdate(nextProps, nextState) {
    if (nextProps.selectDeptObj !== nextState.selectDeptObj) {
      nextState.selectDeptObj = nextProps.selectDeptObj;
      nextState.spinLoading = true;
      this.getDeptMqttData();
    }
    return true;
  }

  componentDidMount() {
    emitter.on('onDeptDatas', this.getListMqttDataSide.bind(this));
    if (!this.props?.data) {
      this.getDeptMqttData();
    }
  }

  componentWillUnmount() {
    emitter.off('onDeptDatas', this.getListMqttDataSide.bind(this));
  }

  getListMqttDataSide = () => {
    if (currency?.activeAsset?.assetNum === this.state.assetNumList[0]) return;
    this.setState(
      {
        assetNumList: currency?.activeAsset?.assetNum ? [currency?.activeAsset?.assetNum] : [],
        spinLoading: true,
      },
      () => {
        this.getDeptMqttData();
      },
    );
  };

  getDeptMqttData = () => {
    let deptNumList = [];
    if (!this.props?.asset) {
      deptNumList = Object.keys(this.props?.selectDeptObj || {});
    }
    this.init(deptNumList);
  };

  init = async (deptNumList, obj = {}) => {
    const params = {
      modularCode: this.props?.apiParams?.modularCode || '',
      assetNumList: this.state.assetNumList,
      deptNumList,
      menuCode: this.props?.menuCode || '',
      ...obj,
    };

    let res = await listBusinessValues(params);
    if (res?.statusCode === HttpCode.SUCCESS) {
      let objd = { all: {} };
      res?.dataList?.forEach((d) => {
        let o = {};
        d?.deptDataList?.forEach((s) => {
          o[s?.businessKey] = { ...s };
          if (this.props?.apiParams?.modularCode === 'operationIndex') {
            if (objd.all[s?.businessKey]) {
              objd.all[s?.businessKey].value += Number(s?.value);
            } else {
              objd.all[s?.businessKey] = { ...s, value: Number(s?.value || 0) };
            }
          }
        });
        objd[d?.deptNum] = { ...o };
      });

      this.setState({
        spinLoading: false,
        data: objd,
      });
    } else {
      this.setState({
        spinLoading: false,
        errorMessage: res?.message || '请求接口失败',
      });
    }
  };

  renderSlide = (slide = {}) => {
    const { flex = '' } = this.state;
    return (
      <>
        <span className={styles.list_slide_tit}>
          {slide?.name || ''}
          {flex !== 'column-reverse' || slide?.businessKey !== DEPT_CODE_ENUM.state
            ? `(${slide?.unitName || ''})`
            : null}
        </span>
        {/* TODO*/}
        {slide.state === 'lamp' ? (
          <img
            src={slide?.deFaultVvalue === slide?.value ? ImageRes.blub_false : ImageRes.blub_true}
            className={styles.img}
          />
        ) : null}
        <span className={styles.list_slide_val}>
          {slide?.businessKey === DEPT_CODE_ENUM.status ? (
            <span
              className={styles.lsv_c}
              style={{ background: REVEAL_DATA[slide?.state]?.color || REVEAL_DATA.run.color }}
            />
          ) : null}
          {slide?.value || '--'}
        </span>
      </>
    );
  };

  render() {
    const { data = {}, flex = '', spinLoading } = this.state;
    const { selectDeptObj = {}, menuCode = '' } = this.props || {};
    let deptN = selectDeptMenuCodeModal.checkbox?.includes(menuCode)
      ? 'all'
      : Object.keys(selectDeptObj)[0] || '';
    if (spinLoading) return <SpinLoading />;
    const showData = Object.keys(data[deptN] || {});
    return (
      <div
        className={`${styles.list} ${!showData?.length ? styles.centerList : ''} ${
          showData?.length === 0 ? styles.list_empty : ''
        }`}
      >
        {showData?.length ? (
          showData?.map((d) => {
            const slide = data[deptN][d] || {},
              styleName = `list_slide${flex}`;
            return (
              <div key={d} className={styles[styleName]} style={{ flexDirection: flex }}>
                {this.renderSlide(slide)}
              </div>
            );
          })
        ) : (
          <Empty
            imageStyle={{ height: '80px' }}
            image={ImageRes.work_empty}
            description="暂无数据"
          />
        )}
      </div>
    );
  }
}
export default List;
