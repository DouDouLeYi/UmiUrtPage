import React from 'react';
import _ from 'lodash';
import styles from './index.less';
import SpinLoading from '@/pages/CentralizedControl/components/SpinLoading';
import * as echarts from 'echarts';
import { getOptions } from './helper';
import { listLoadCures } from '@/services/centralizedControl';
import { HttpCode } from '#/utils/contacts';
import { ThemeContext } from '@/pages/CentralizedControl/helper';
React.createContext(ThemeContext);

class Echarts extends React.Component {
  echartsRef = React.createRef();
  myChart = null;
  timer = null;
  loadCureData = {};
  constructor(props) {
    super(props);
    this.state = {
      spinLoading: true,
      errorMessage: '',
      loadCureData: {},
      loadCureTabs: {},
      activeTabs: {},
    };
  }

  async componentDidMount() {
    window.addEventListener('resize', this.onResizeChange, false);
    if (!this.props.data) {
      await this.getLoadCures();
    }
    this.initEcharts();
  }

  componentWillUnmount() {
    window.removeEventListener('resize', this.onResizeChange, false);
    clearTimeout(this.timer);
  }

  onResizeChange = () => {
    this.timer = setTimeout(() => {
      this.myChart && this.myChart?.resize();
      clearTimeout(this.timer);
    }, 100);
  };

  initEcharts = () => {
    const { showPageDeptObj = {} } = this.props || {};
    const { loadCureData = {} } = this.state;
    if (this.myChart) {
      this.myChart?.dispose();
    }
    this.myChart = echarts.init(this.echartsRef?.current);
    let deptN = '';
    if (Array.isArray(showPageDeptObj?.deptNum)) deptN = 'all';
    else deptN = showPageDeptObj?.deptNum || '';
    this.setOption(loadCureData[deptN] || {});
  };

  setOption = (obj = {}) => {
    let options = getOptions(obj);
    this.myChart && this.myChart?.setOption(options, true);
  };

  getLoadCures = async () => {
    const { selectDeptObj = {}, menuCode = '' } = this.props || {};
    let params = {
      modularCode: 'loadCure',
      deptNumList: Object.keys(selectDeptObj || {}),
      assetNumList: [],
      menuCode,
    };
    let res = await listLoadCures(params);
    if (res?.statusCode === HttpCode.SUCCESS) {
      let loadCureTabs = { all: {} },
        loadCureData = { all: {} };
      res?.dataList?.forEach(l => {
        const { nowNodeList = [], curvelist = [] } = l?.deptData;
        let nodeObj = {},
          dataObj = {};
        nowNodeList?.forEach(n => {
          const s = { ...n, value: Number(n?.value || 0) };
          nodeObj[n?.businessKey] = { ...s };
          if (loadCureTabs.all[n?.businessKey]) {
            loadCureTabs.all[n?.businessKey].value += s?.value || 0;
          } else {
            loadCureTabs.all[n?.businessKey] = { ...s };
          }
        });

        curvelist?.forEach(n => {
          let timeObj = {};
          n?.curveNodeDataList?.forEach(
            t => (timeObj[t?.title] = { ...t, value: Number(t?.value || 0) }),
          );
          const s = { ...n, listObj: { ...timeObj } };
          dataObj[n?.businessKey] = { ...s };
          if (loadCureData.all[n?.businessKey]) {
            n?.curveNodeDataList?.forEach(tl => {
              if (loadCureData.all[n?.businessKey]?.listObj[tl?.title]) {
                loadCureData.all[n?.businessKey].listObj[tl?.title].value += Number(tl?.value || 0);
              } else {
                loadCureData.all[n?.businessKey].listObj[tl?.title] = { ...n };
              }
            });
          } else {
            loadCureData.all[n?.businessKey] = JSON.parse(JSON.stringify(s));
          }
        });
        loadCureTabs[l?.deptNum] = { ...nodeObj };
        loadCureData[l?.deptNum] = { ...dataObj };
      });
      this.loadCureData = loadCureData;
      this.setState({
        spinLoading: false,
        loadCureTabs,
        loadCureData,
      });
    } else {
      this.setState({
        spinLoading: false,
        errorMessage: res?.message || '请求接口失败',
      });
    }
  };

  echartsChange = (slide = {}) => {
    const { showPageDeptObj = {} } = this.props || {};
    let activeTabs = { ...this.state.activeTabs },
      deptN = '',
      loadCureData = JSON.parse(JSON.stringify(this.loadCureData));
    if (Array.isArray(showPageDeptObj?.deptNum)) deptN = 'all';
    else deptN = showPageDeptObj?.deptNum || '';

    if (activeTabs[slide?.businessKey]) {
      delete activeTabs[slide?.businessKey];
      loadCureData[deptN][slide?.businessKey] = this.state.loadCureData[deptN][slide?.businessKey];
    } else {
      activeTabs[slide?.businessKey] = { ...slide };
      delete loadCureData[deptN][slide?.businessKey];
    }
    this.loadCureData = loadCureData;
    this.setOption(loadCureData[deptN] || {});
    this.setState({
      activeTabs,
    });
  };

  render() {
    const { loadCureTabs = {}, spinLoading, activeTabs = {} } = this.state;
    const { showPageDeptObj = {} } = this.props || {};
    let deptN = '';
    if (Array.isArray(showPageDeptObj?.deptNum)) deptN = 'all';
    else deptN = showPageDeptObj?.deptNum || '';
    if (spinLoading) return <SpinLoading />;
    return (
      <div className={styles.container}>
        <div className={styles.container_tabs}>
          {_.map(Object.values(loadCureTabs[deptN] || {}), l => {
            return (
              <div
                className={`${styles.container_tabs_slide} ${
                  activeTabs[l?.businessKey] ? styles.container_tabs_activeSlide : ''
                }`}
                key={l?.businessKey}
                onClick={() => this.echartsChange(l)}
              >
                <div className={styles.cts_title}>
                  <span style={{ background: l?.curveStyle?.color }} />
                  {l?.name || ''}({l?.unitName || ''})
                </div>
                <div className={styles.cts_val}>{l?.value?.toFixed(2)}</div>
              </div>
            );
          })}
        </div>
        <div className={styles.container_echarts} ref={this.echartsRef} />
      </div>
    );
  }
}
Echarts.contextType = ThemeContext;

export default Echarts;
