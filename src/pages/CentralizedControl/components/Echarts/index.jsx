import React, { forwardRef, useEffect, useRef } from 'react';
import _ from 'lodash';
import styles from './index.less';
import SpinLoading from '@/pages/CentralizedControl/components/SpinLoading';
import * as echarts from 'echarts';
import { clearMqtt, clientMqtt, iconUrl } from '@/pages/helper';
import { getOptions, getSwiperEcharts, projectTypeCodeModal, echartsMenuCodeModal } from './helper';
import { listLoadCures } from '@/services/centralizedControl';
import { HttpCode } from '#/utils/contacts';
import { createFromIconfontCN } from '#/utils/antdIcons';
import { selectDeptMenuCodeModal } from '@/pages/CentralizedControl/helper';
import ProjectType from '@/pages/CentralizedControl/components/ProjectTypeCom';
import QueueAnim from 'rc-queue-anim';
import { Empty } from 'antd';
import { ImageRes } from '@/assets/img/control';
import { mqttCentre } from '#/utils/mqttCentre';
import { currency } from '@/pages/CentralizedControl/js/currency';
const MyIcon = createFromIconfontCN({ scriptUrl: iconUrl });

//每一个echarts
const CurveEcharts = forwardRef(
  ({ changeEcharts, data = {}, id = '', activeEchartsNum = '', activeDept = {} }) => {
    const curveRef = useRef(null);
    let myCurve = null;

    const getOptionFun = async () => {
      myCurve = echarts.init(curveRef.current);
      let option = getSwiperEcharts(data, activeDept?.deptName || '全部');
      myCurve.setOption(option);
    };

    const _onResize = () => {
      setTimeout(() => {
        myCurve && myCurve.resize();
      }, 500);
    };

    useEffect(() => {
      getOptionFun();
      window.addEventListener('resize', _onResize, false);
      return () => {
        window.removeEventListener('resize', _onResize, false);
      };
    }, []);

    return (
      <div
        className={`${styles.mar_slide} ${
          activeEchartsNum === id ? styles.mar_activedslide : styles.mar_noslide
        }`}
      >
        <div ref={curveRef} onClick={() => changeEcharts(id)} />
      </div>
    );
  },
);

class Echarts extends React.Component {
  echartsRef = React.createRef();
  myChart = null;
  timer = null;
  loadCureData = {};
  loadCureTabs = {};
  loadCureTabsMqtt = false;
  prefix = 'echarts';
  MQTTList = [];
  constructor(props) {
    super(props);
    this.state = {
      spinLoading: true,
      errorMessage: '',
      loadCureData: {}, // echarts数据
      loadCureTabs: {}, //
      activeTabs: {}, // 选中的echarts线条
      selectDeptObj: { ...(props?.selectDeptObj || {}) }, // 选中的场
      activeProject: {}, // 选中的场站类型
      countProgress: 0, // echarts当前在第几页
      projectEcharts: {}, // 按照场站类型分类，用来做echarts翻页
      activeEchartsNum: '', // echarts翻页选中的曲线编码
      activeAsset: props?.activeAsset?.assetNum ? props?.activeAsset : currency?.activeAsset || {},
    };
  }
  shouldComponentUpdate(nextProps, nextState) {
    if (JSON.stringify(nextProps.selectDeptObj) !== JSON.stringify(nextState.selectDeptObj)) {
      nextState.selectDeptObj = nextProps.selectDeptObj;
      nextState.spinLoading = true;
      this.getLoadCures();
    }
    if (nextProps.activeProject !== nextState.activeProject) {
      nextState.activeProject = nextProps.activeProject;
    }
    return true;
  }

  async componentDidMount() {
    window.addEventListener('resize', this.onResizeChange, false);
    if (!this.props.data) {
      await this.getLoadCures();
    }
    await this.onInit();
    this.monitorMqttChange();

    mqttCentre.subscribeReconnect(`${this.prefix}Reconnect`, async () => {
      const { selectDeptObj = {}, menuCode = '', apiParams = {} } = this.props || {};
      const { activeAsset = {} } = this.state || {};
      let params = {
        modularCode: apiParams?.modularCode || 'loadCure',
        deptNumList: activeAsset?.assetNum ? [] : Object.keys(selectDeptObj || {}),
        assetNumList: activeAsset?.assetNum ? [activeAsset?.assetNum] : [],
        menuCode,
      };
      let res = await listLoadCures(params);
      if (res?.statusCode === HttpCode.SUCCESS) {
        let loadCureTabs = { all: {} },
          loadCureData = { all: {} };
        res?.dataList?.forEach((l) => {
          const { nowNodeList = [], curvelist = [], projectType = '', assetNum = '' } =
            l?.deptData || {};
          loadCureTabs[projectTypeCodeModal[projectType]] = {};
          loadCureData[projectTypeCodeModal[projectType]] = {};
          let nodeObj = {},
            dataObj = {};
          nowNodeList?.forEach((n) => {
            const s = { ...n, value: Number(n?.value || 0) };
            nodeObj[n?.label] = { ...s };
            if (!loadCureTabs.all[n?.label]) {
              loadCureTabs.all[n?.label] = { ...s };
            }
            if (loadCureTabs[projectTypeCodeModal[projectType]][n?.label]) {
              loadCureTabs.all[n?.label].value += s?.value || 0;
              loadCureTabs[projectTypeCodeModal[projectType]][n?.label].value += s?.value || 0;
            } else {
              loadCureTabs[projectTypeCodeModal[projectType]][n?.label] = { ...s };
            }
          });

          curvelist?.forEach((n) => {
            let timeObj = {};
            n?.curveNodeDataList?.forEach(
              (t) => (timeObj[t?.title] = { ...t, value: Number(t?.value || 0) }),
            );
            const s = { ...n, listObj: { ...timeObj } };
            dataObj[n?.label] = { ...s };
            if (!loadCureData.all[n?.label]) {
              loadCureData.all[n?.label] = JSON.parse(JSON.stringify(s));
              n?.curveNodeDataList?.forEach((tl) => {
                if (!loadCureData.all[n?.label]?.listObj[tl?.title]) {
                  loadCureData.all[n?.label].listObj[tl?.title] = { ...n };
                }
              });
            }
            if (loadCureData[projectTypeCodeModal[projectType]][n?.label]) {
              n?.curveNodeDataList?.forEach((tl) => {
                if (loadCureData[projectTypeCodeModal[projectType]][n?.label]?.listObj[tl?.title]) {
                  loadCureData.all[n?.label].listObj[tl?.title].value += Number(tl?.value || 0);
                  loadCureData[projectTypeCodeModal[projectType]][n?.label].listObj[
                    tl?.title
                  ].value += Number(tl?.value || 0);
                } else {
                  loadCureData[projectTypeCodeModal[projectType]][n?.label].listObj[tl?.title] = {
                    ...n,
                  };
                }
              });
            } else {
              loadCureData[projectTypeCodeModal[projectType]][n?.label] = JSON.parse(
                JSON.stringify(s),
              );
            }
          });
          loadCureTabs[l?.deptNum || assetNum] = { ...nodeObj };
          loadCureData[l?.deptNum || assetNum] = { ...dataObj };
        });
        this.loadCureData = loadCureData;

        this.setState(
          {
            loadCureTabs,
            loadCureData,
          },
          () => {
            this.initEcharts();
          },
        );
      }
    });
  }

  componentWillUnmount() {
    clearTimeout(this.loadCureTabsTimer);
    this.loadCureTabsTimer = null;
    mqttCentre.unsubscribeReconnect(`${this.prefix}Reconnect`);
    clearMqtt({ list: this.MQTTList, prefix: this.prefix });
    window.removeEventListener('resize', this.onResizeChange, false);
    clearTimeout(this.timer);
    this.myChart?.dispose();
  }

  monitorMqttChange = () => {
    const { selectDeptObj = {}, menuCode = '', apiParams = {}, activeTab = {} } = this.props;
    Object.keys(selectDeptObj || {})?.forEach((s) => {
      this.MQTTList.push({
        key: `${activeTab?.key || ''}${apiParams?.modularCode || ''}Echarts`,
        side: 'web',
        value: '/#',
        mqttType: 'common',
        menuCode,
        deptNum: s,
      });
    });

    clientMqtt({
      list: this.MQTTList,
      callBack: this.clientMessage.bind(this),
      prefix: this.prefix,
    });
  };

  clientMessage = (res, key, topic = '') => {
    const {
      loadCureTabs = {},
      loadCureData = {},
      selectDeptObj = {},
      activeTabs = {},
      activeAsset = {},
      activeEchartsNum,
      activeProject = {},
    } = this.state;
    const { menuCode = '' } = this.props || {};
    let _loadCureTabs = { ...(loadCureTabs || {}) },
      _loadCureData = { ...(loadCureData || {}) },
      deptN = selectDeptMenuCodeModal.checkbox?.includes(menuCode)
        ? 'all'
        : Object.keys(selectDeptObj)[0] || '';

    if (topic === 'assetMessage') {
      res?.forEach((r) => {
        if (!_loadCureTabs[r?.deptNum]) return;
        if (this.loadCureTabs[r?.deptNum || r?.assetNum]) {
          this.loadCureTabs[r?.deptNum || r?.assetNum][r?.label] = {
            label: r?.label || '',
            value: Number(r?.value || 0),
          };
        } else {
          this.loadCureTabs[r?.deptNum || r?.assetNum] = {
            [r?.label]: {
              label: r?.label || '',
              value: Number(r?.value || 0),
            },
          };
        }
      });
      if (this.loadCureTabsMqtt) return;
      this.loadCureTabsMqtt = true;

      if (!Object.keys(this.loadCureTabs)?.length) return;
      this.loadCureTabsTimer = setTimeout(() => {
        Object.keys(this.loadCureTabs || {})?.forEach((l) => {
          const tabsSlide = this.loadCureTabs[l] || {},
            deptSlide = selectDeptObj[l] || {};
          Object.keys(tabsSlide)?.forEach((t) => {
            if (!_loadCureTabs.all[t]) return;
            _loadCureTabs.all[t].value -= _loadCureTabs[l][t].value;
            _loadCureTabs.all[t].value += tabsSlide[t]?.value;
            if (selectDeptObj[l]) {
              _loadCureTabs[projectTypeCodeModal[deptSlide?.projectType]][t].value -=
                _loadCureTabs[l][t].value;
              _loadCureTabs[projectTypeCodeModal[deptSlide?.projectType]][t].value +=
                tabsSlide[t]?.value;
            }
            _loadCureTabs[l][t].value = tabsSlide[t]?.value;
          });
        });
        clearTimeout(this.loadCureTabsTimer);
        this.loadCureTabsTimer = null;
        this.loadCureTabs = {};
        this.loadCureTabsMqtt = false;
        this.setState({
          loadCureTabs: _loadCureTabs,
        });
      }, 500);
    } else if (topic === 'loadCurve') {
      res?.forEach((r) => {
        const deptSlide = selectDeptObj[r?.deptNum] || {};
        if (!_loadCureData.all[r?.label]) return;
        if (_loadCureData.all[r?.label].listObj[r?.title]) {
          _loadCureData.all[r?.label].listObj[r?.title].value += Number(r?.value || 0);
        } else {
          _loadCureData.all[r?.label].listObj[r?.title] = {
            title: r?.title || '',
            value: Number(r?.value || 0),
          };
        }
        if (Object.keys(deptSlide)?.length) {
          if (
            _loadCureData[projectTypeCodeModal[deptSlide?.projectType]][r?.label].listObj[r?.title]
          ) {
            _loadCureData[projectTypeCodeModal[deptSlide?.projectType]][r?.label].listObj[
              r?.title
            ].value += Number(r?.value || 0);
          } else {
            _loadCureData[projectTypeCodeModal[deptSlide?.projectType]][r?.label].listObj[
              r?.title
            ] = { title: r?.title || '', value: Number(r?.value || 0) };
          }
        }
        if (_loadCureData[r?.deptNum || r?.assetNum][r?.label])
          _loadCureData[r?.deptNum || r?.assetNum][r?.label].listObj[r?.title] = {
            title: r?.title || '',
            value: Number(r?.value || 0),
          };
      });
      let stateLoadCureData = {};
      Object.keys(_loadCureData || {})?.forEach((l) => {
        stateLoadCureData[l] = {};
        Object.keys(_loadCureData[l])?.forEach((ls) => {
          if (!activeTabs[ls]) stateLoadCureData[l][ls] = { ...(_loadCureData[l][ls] || {}) };
        });
      });

      this.loadCureData = stateLoadCureData;
      this.setOption(
        stateLoadCureData[
          activeAsset?.assetNum
            ? activeAsset?.assetNum
            : activeEchartsNum || activeProject?.key || deptN
        ] || {},
      );
    }
  };

  onInit = () => {
    const { loadCureData = {} } = this.state;
    const { selectDeptObj = {} } = this.props;
    let obj = { fd: [], gf: [] },
      projectEcharts = {},
      activeEchartsNum = '';
    Object.keys(loadCureData || {})?.forEach((l) => {
      if (obj[l]) obj[l].unshift(l);
      if (obj[projectTypeCodeModal[selectDeptObj[l]?.projectType]])
        obj[projectTypeCodeModal[selectDeptObj[l]?.projectType]].push(l);
    });
    Object.keys(obj)?.forEach((o) => {
      if (obj[o]?.length) {
        activeEchartsNum = o;
        projectEcharts[o] = _.chunk(obj[o], 5);
      }
    });
    this.setState({
      projectEcharts,
      activeEchartsNum,
    });
  };

  onResizeChange = () => {
    this.timer = setTimeout(() => {
      this.myChart && this.myChart?.resize();
      clearTimeout(this.timer);
    }, 100);
  };

  initEcharts = () => {
    const { selectDeptObj = {}, menuCode = '' } = this.props || {};
    const { loadCureData = {}, activeProject = {}, activeAsset = {} } = this.state;
    if (this.myChart) {
      this.myChart?.dispose();
    }
    if (this?.echartsRef?.current) {
      this.myChart = echarts.init(this.echartsRef?.current);
      let deptN = selectDeptMenuCodeModal.checkbox?.includes(menuCode)
        ? 'all'
        : Object.keys(selectDeptObj)[0] || '';
      this.setOption(
        loadCureData[activeAsset?.assetNum ? activeAsset?.assetNum : activeProject?.key || deptN] ||
          {},
      );
    }
  };

  setOption = (obj = {}) => {
    let options = getOptions(obj);
    this.myChart && this.myChart?.setOption(options, true);
  };

  getLoadCures = async () => {
    const { selectDeptObj = {}, menuCode = '', apiParams = {} } = this.props || {};
    const { activeAsset = {} } = this.state || {};
    let params = {
      modularCode: apiParams?.modularCode || 'loadCure',
      deptNumList: activeAsset?.assetNum ? [] : Object.keys(selectDeptObj || {}),
      assetNumList: activeAsset?.assetNum ? [activeAsset?.assetNum] : [],
      menuCode,
    };
    let res = await listLoadCures(params);
    if (res?.statusCode === HttpCode.SUCCESS) {
      let loadCureTabs = { all: {} },
        loadCureData = { all: {} };
      res?.dataList?.forEach((l) => {
        const { nowNodeList = [], curvelist = [], projectType = '', assetNum = '' } =
          l?.deptData || {};
        loadCureTabs[projectTypeCodeModal[projectType]] = {};
        loadCureData[projectTypeCodeModal[projectType]] = {};
        let nodeObj = {},
          dataObj = {};
        nowNodeList?.forEach((n) => {
          const s = { ...n, value: Number(n?.value || 0) };
          nodeObj[n?.label] = { ...s };
          if (!loadCureTabs.all[n?.label]) {
            loadCureTabs.all[n?.label] = { ...s };
          }
          if (loadCureTabs[projectTypeCodeModal[projectType]][n?.label]) {
            loadCureTabs.all[n?.label].value += s?.value || 0;
            loadCureTabs[projectTypeCodeModal[projectType]][n?.label].value += s?.value || 0;
          } else {
            loadCureTabs[projectTypeCodeModal[projectType]][n?.label] = { ...s };
          }
        });

        curvelist?.forEach((n) => {
          let timeObj = {};
          n?.curveNodeDataList?.forEach(
            (t) => (timeObj[t?.title] = { ...t, value: Number(t?.value || 0) }),
          );
          const s = { ...n, listObj: { ...timeObj } };
          dataObj[n?.label] = { ...s };
          if (!loadCureData.all[n?.label]) {
            loadCureData.all[n?.label] = JSON.parse(JSON.stringify(s));
            n?.curveNodeDataList?.forEach((tl) => {
              if (!loadCureData.all[n?.label]?.listObj[tl?.title]) {
                loadCureData.all[n?.label].listObj[tl?.title] = { ...n };
              }
            });
          }
          if (loadCureData[projectTypeCodeModal[projectType]][n?.label]) {
            n?.curveNodeDataList?.forEach((tl) => {
              if (loadCureData[projectTypeCodeModal[projectType]][n?.label]?.listObj[tl?.title]) {
                loadCureData.all[n?.label].listObj[tl?.title].value += Number(tl?.value || 0);
                loadCureData[projectTypeCodeModal[projectType]][n?.label].listObj[
                  tl?.title
                ].value += Number(tl?.value || 0);
              } else {
                loadCureData[projectTypeCodeModal[projectType]][n?.label].listObj[tl?.title] = {
                  ...n,
                };
              }
            });
          } else {
            loadCureData[projectTypeCodeModal[projectType]][n?.label] = JSON.parse(
              JSON.stringify(s),
            );
          }
        });
        loadCureTabs[l?.deptNum || assetNum] = { ...nodeObj };
        loadCureData[l?.deptNum || assetNum] = { ...dataObj };
      });
      this.loadCureData = loadCureData;

      this.setState(
        {
          spinLoading: false,
          loadCureTabs,
          loadCureData,
        },
        () => {
          this.initEcharts();
        },
      );
    } else {
      this.setState({
        spinLoading: false,
        errorMessage: res?.message || '请求接口失败',
      });
    }
  };

  echartsChange = (slide = {}) => {
    const { selectDeptObj = {}, menuCode = '' } = this.props || {};
    const {
      activeProject = {},
      activeTabs = {},
      activeEchartsNum = '',
      activeAsset = {},
    } = this.state;
    let _activeTabs = { ...activeTabs },
      deptN = selectDeptMenuCodeModal.checkbox?.includes(menuCode)
        ? 'all'
        : Object.keys(selectDeptObj)[0] || '',
      loadCureData = JSON.parse(JSON.stringify(this.loadCureData));

    if (_activeTabs[slide?.label]) {
      delete _activeTabs[slide?.label];
      loadCureData[
        activeAsset?.assetNum
          ? activeAsset?.assetNum
          : activeEchartsNum || activeProject?.key || deptN
      ][slide?.label] = this.state.loadCureData[
        activeAsset?.assetNum
          ? activeAsset?.assetNum
          : activeEchartsNum || activeProject?.key || deptN
      ][slide?.label];
    } else {
      _activeTabs[slide?.label] = { ...slide };
      delete loadCureData[
        activeAsset?.assetNum
          ? activeAsset?.assetNum
          : activeEchartsNum || activeProject?.key || deptN
      ][slide?.label];
    }
    this.loadCureData = loadCureData;
    this.setOption(
      loadCureData[
        activeAsset?.assetNum
          ? activeAsset?.assetNum
          : activeEchartsNum || activeProject?.key || deptN
      ] || {},
    );
    this.setState({
      activeTabs: _activeTabs,
    });
  };

  // 翻页
  pageTurning = (m, s) => {
    let { countProgress = 0 } = this.state;
    if (!countProgress || countProgress === s) return;
    this.setState({
      countProgress: m ? countProgress++ : countProgress--,
    });
  };

  // 切换echarts
  activeEchartsChange = (deptNum = '') => {
    if (deptNum === this.state.activeEchartsNum) return;
    this.setOption(this.state.loadCureData[deptNum] || {});
    this.setState({
      activeEchartsNum: deptNum,
      activeTabs: {},
    });
  };

  // 切换场站类型
  projectChange = (obj = {}) => {
    if (obj?.key === this.state.activeProject?.key) return;
    this.setState({
      activeEchartsNum: obj?.key || '',
      activeTabs: {},
      activeProject: obj,
    });
  };

  // 动画
  renderQueueAnim = (list = [], ind) => {
    const { loadCureData = {}, activeEchartsNum = '' } = this.state;
    const { selectDeptObj = {} } = this.props;
    return (
      <QueueAnim
        className={styles.marquee_animate_wrap}
        type={['right', 'left']}
        ease={['easeOutQuart', 'easeInOutQuart']}
        key={ind}
      >
        {list?.map((l) => {
          const data = loadCureData[l] || {};
          return (
            <CurveEcharts
              key={l}
              changeEcharts={this.activeEchartsChange.bind(this)}
              data={data}
              id={l}
              activeEchartsNum={activeEchartsNum}
              activeDept={selectDeptObj[l] || {}}
            />
          );
        })}
      </QueueAnim>
    );
  };

  renderEchartsTabs = (list = []) => {
    const { countProgress = 0 } = this.state;
    return (
      <div className={styles.container_echartstabs_con}>
        {this.renderQueueAnim(list[countProgress], countProgress)}
      </div>
    );
  };

  render() {
    const {
      loadCureTabs = {},
      spinLoading,
      activeTabs = {},
      activeProject = {},
      countProgress = 0,
      projectEcharts = {},
      activeEchartsNum = '',
      errorMessage = '',
      activeAsset = {},
    } = this.state;
    const { selectDeptObj = {}, menuCode = '', activeTab = {} } = this.props || {},
      isCore = activeTab?.key === 'glqx' && echartsMenuCodeModal.includes(menuCode);
    let deptN = selectDeptMenuCodeModal.checkbox?.includes(menuCode)
        ? 'all'
        : Object.keys(selectDeptObj)[0] || '',
      renderProjectEcharts =
        Object.values(projectEcharts)?.length === 1
          ? Object.values(projectEcharts)[0]
          : projectEcharts[activeProject?.key] || [];
    if (spinLoading) return <SpinLoading />;
    if (errorMessage?.length)
      return (
        <div className={styles.empty}>
          <Empty
            imageStyle={{ height: '80px' }}
            image={ImageRes.work_empty}
            description={errorMessage}
          />
        </div>
      );
    return (
      <div className={styles.container}>
        {isCore && Object.keys(selectDeptObj)?.length > 1 ? (
          <div className={styles.container_project}>
            <ProjectType
              projectChange={this.projectChange.bind(this)}
              activeProject={activeProject}
            />
          </div>
        ) : null}
        <div className={styles.container_tabs}>
          {_.map(
            Object.values(
              loadCureTabs[
                activeAsset?.assetNum
                  ? activeAsset?.assetNum
                  : activeEchartsNum || activeProject?.key || deptN
              ] || {},
            ),
            (l) => {
              return (
                <div
                  className={`${styles.container_tabs_slide} ${
                    activeTabs[l?.label] ? styles.container_tabs_activeSlide : ''
                  }`}
                  key={l?.label}
                  onClick={() => this.echartsChange(l)}
                >
                  <div className={styles.cts_title}>
                    <span style={{ background: l?.curveStyle?.color }} />
                    {l?.name || ''}({l?.unitName || ''})
                  </div>
                  <div className={styles.cts_val}>{l?.value?.toFixed(2)}</div>
                </div>
              );
            },
          )}
        </div>
        <div className={styles.container_echarts} ref={this.echartsRef} />
        {isCore ? (
          <div className={styles.container_echartstabs}>
            <div
              className={`${styles.container_echartstabs_last} ${styles.container_echartstabs_icon}`}
            >
              <MyIcon
                type="iconios-arrow-down"
                className={`${styles.cutStyle} ${countProgress === 0 ? styles.disable : ''}`}
                onClick={() => this.pageTurning(0)}
              />
            </div>
            {this.renderEchartsTabs(renderProjectEcharts)}
            <div
              className={`${styles.container_echartstabs_next} ${styles.container_echartstabs_icon}`}
            >
              <MyIcon
                type="iconios-arrow-down"
                className={`${styles.cutStyle} ${
                  countProgress === renderProjectEcharts?.length - 1 ? styles.disable : ''
                }`}
                onClick={() => this.pageTurning(1, renderProjectEcharts?.length - 1)}
              />
            </div>
          </div>
        ) : null}
      </div>
    );
  }
}

export default Echarts;
