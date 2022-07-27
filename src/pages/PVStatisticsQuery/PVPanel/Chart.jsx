import React from 'react';
import Placeholder from './Placeholder';
import styles from './index.less';
import { getOptions } from './helper';
import { Progress } from 'antd';
import * as echarts from 'echarts';

export default class Chart extends React.Component {
  curveRef = React.createRef();
  myCurve = null;
  echartsTime = null;
  constructor(props) {
    super(props);
    this.state = {
      loading: false,
      dataList: [],
      errorMessage: '',
      percent: 0,
      loadCureObj: {},
      selectLabelObj: {},
    };
  }

  componentDidMount() {
    if (this.props?.dataList?.length) this.setDataList(this.props?.dataList);
    if (this.props?.percent) this.setPercent(this.props?.percent);
    if (this.props?.loading) this.setLoading(this.props?.loading);
    if (this.props?.errMsg) this.setErrMsg(this.props?.errMsg);
  }

  componentWillUnmount() {
    this.myCurve?.dispose();
    clearTimeout(this.echartsTime);
    this.echartsTime = null;
  }

  setErrMsg = (err = '') => {
    this.setState({
      errorMessage: err,
    });
  };
  // 进度条
  setPercent = (num = 0) => {
    this.setState({
      percent: num,
    });
  };

  // loading
  setLoading = async (bool, msg = '', list = []) => {
    if (list?.length) this.setDataList(list);
    this.setState({
      loading: bool,
      errorMessage: msg,
    });
  };

  // 自定义echarts的legend
  loadCureTabsClick = (text = '') => {
    const { selectLabelObj, loadCureObj } = this.state;
    const newSelectLabelObj = { ...selectLabelObj };
    if (newSelectLabelObj[text]) {
      delete newSelectLabelObj[text];
    } else {
      newSelectLabelObj[text] = { ...loadCureObj[text] };
    }
    this.setState(
      {
        selectLabelObj: newSelectLabelObj,
      },
      () => {
        this.initEcharts(true);
      },
    );
  };

  initEcharts = (bool = false) => {
    const { dataList, selectLabelObj } = this.state;
    const { filterObj } = this.props;
    if (!bool) {
      this.myCurve = echarts.init(this.curveRef.current);
      let option = getOptions(dataList, filterObj, selectLabelObj);
      this.myCurve.setOption(option);
    } else {
      let series = getOptions(dataList, filterObj, selectLabelObj)?.series || [],
        seriesData = [];
      series?.forEach((s) => {
        seriesData.push({ data: !selectLabelObj[s?.name] ? [] : s?.data || [] });
      });
      this.myCurve.setOption({ series: seriesData });
    }
  };

  setDataList(dataList) {
    const { filterObj = {} } = this.props,
      labelObj = {},
      selectLabelObj = {};
    const COLOR_MODAL = [
      '#5b8ff9',
      '#67DCAB',
      '#64779B',
      '#F5BE15',
      '#E86452',
      '#76D4F9',
      '#9562BF',
      '#F4903D',
      '#078588',
      '#EE8CB7',
    ];
    dataList?.forEach((d) => {
      const timeName = `${d?.assetNum}${d?.label}`,
        filterSlide = Object.values(filterObj?.deviceFilter || {})[0],
        titleName = `${filterSlide?.selectedKeysPointObj?.[d?.assetNum]}-${
          filterSlide?.selectedPointKeysPointObj?.[d?.label]
        }`;
      labelObj[titleName] = {
        key: timeName,
        color: '',
      };
      selectLabelObj[titleName] = {
        key: timeName,
        color: '',
      };
    });
    Object.keys(labelObj || {})?.forEach((s, i) => {
      labelObj[s].color = COLOR_MODAL[i];
    });
    Object.keys(selectLabelObj || {})?.forEach((s, i) => {
      selectLabelObj[s].color = COLOR_MODAL[i];
    });
    this.setState(
      {
        dataList,
        loadCureObj: labelObj,
        selectLabelObj,
      },
      () => {
        this.echartsTime = setTimeout(() => {
          if (this.curveRef?.current) this.initEcharts();
        }, 200);
      },
    );
  }

  render() {
    const { loading, dataList, selectLabelObj, loadCureObj, percent, errorMessage } = this.state;
    const isShowTips = Object.values(this.props?.filterObj?.deviceFilter || {})[0]?.selectedKeys
      ?.length;
    if (loading)
      return (
        <div className={styles.loadingcon}>
          <Progress width={78} type="circle" strokeColor="#18A0FB" percent={percent} />
          <span>数据加载中...</span>
        </div>
      );
    if (!dataList?.length || errorMessage)
      return <Placeholder errMsg={errorMessage} isShowTips={isShowTips} />;
    return (
      <div className={styles.chart}>
        <div className={styles.echartsCon}>
          <div ref={this.curveRef} className={styles.reactEcharts} />
          <div className={styles.label}>
            {Object.keys(loadCureObj || {})?.map((l) => {
              return (
                <div
                  className={`${styles.label_slide} ${
                    !selectLabelObj[l] ? styles.label_slideOpc : ''
                  }`}
                  key={l}
                  onClick={this.loadCureTabsClick.bind(this, l)}
                >
                  <div className={styles.label_slide_icon}>
                    <span
                      className={styles.lsi_line}
                      style={{ background: loadCureObj[l]?.color || '' }}
                    />
                    <span
                      className={styles.lsi_cen}
                      style={{ borderColor: loadCureObj[l]?.color || '' }}
                    />
                    <span
                      className={styles.lsi_line}
                      style={{ background: loadCureObj[l]?.color || '' }}
                    />
                  </div>
                  <span>{l}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }
}
