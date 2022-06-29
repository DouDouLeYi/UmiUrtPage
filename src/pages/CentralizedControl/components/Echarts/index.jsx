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
    let myCurve = null,
      tabTimer = null;

    const getOptionFun = async () => {
      myCurve = echarts.init(curveRef.current);
      let option = getSwiperEcharts(data, activeDept?.deptName || '全部');
      myCurve.setOption(option, true);
    };

    const _onResize = () => {
      if (tabTimer) return;
      tabTimer = setTimeout(() => {
        myCurve && myCurve.resize();
        clearTimeout(tabTimer);
        tabTimer = null;
      }, 500);
    };

    useEffect(() => {
      getOptionFun();
      window.addEventListener('resize', _onResize, false);
      return () => {
        clearTimeout(tabTimer);
        tabTimer = null;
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
  projectDeptCount = {}; // 按照类型分场的个数
  averageList = ['Dept_wind_speed', 'Dept_wind_speed_5m', 'Dept_Radiation', 'Dept_Radiation_5m'];
  mqttConnectDataTime = null;
  getApiDataTime = null;
  constructor(props) {
    super(props);
    this.state = {
      spinLoading: true,
      errorMessage: '',
      menuCode: props?.menuCode || '',
      loadCureData: {}, // echarts数据
      loadCureTabs: {}, //
      activeTabs: {}, // 选中的echarts线条
      selectDeptObj: { ...(props?.selectDeptObj || {}) }, // 选中的场
      activeProject: { ...(props.activeProjectType || {}) }, // 选中的场站类型
      countProgress: 0, // echarts当前在第几页
      projectEcharts: {}, // 按照场站类型分类，用来做echarts翻页
      activeEchartsNum: props.activeProjectType?.key || '', // echarts翻页选中的曲线编码
      activeAsset: props?.activeAsset?.assetNum ? props?.activeAsset : currency?.activeAsset || {},
    };
  }
  async shouldComponentUpdate(nextProps, nextState) {
    if (JSON.stringify(nextProps.selectDeptObj) !== JSON.stringify(nextState.selectDeptObj)) {
      nextState.selectDeptObj = nextProps.selectDeptObj;
      nextState.spinLoading = true;
      nextState.errorMessage = '';
      nextState.activeTabs = {};
      nextState.menuCode = nextProps.menuCode;
      await this.getLoadCures();
      await clearMqtt({ list: this.MQTTList, prefix: this.prefix });
      this.MQTTList = [];
      this.monitorMqttChange();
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
      this.mqttConnectDataTime = new Date() * 1;
      const { selectDeptObj = {}, apiParams = {} } = this.props || {};
      const { activeAsset = {}, menuCode = '' } = this.state || {};
      let params = {
        modularCode: apiParams?.modularCode || 'loadCure',
        deptNumList: activeAsset?.assetNum ? [] : Object.keys(selectDeptObj || {}),
        assetNumList: activeAsset?.assetNum ? [activeAsset?.assetNum] : [],
        menuCode,
      };
      let res = await listLoadCures(params);
      if (res?.statusCode === HttpCode.SUCCESS) {
        let loadCureTabs = {},
          loadCureData = {},
          projectValCountObj = {},
          projectCountObj = {};
        res?.dataList?.forEach((l) => {
          const { nowNodeList = [], curvelist = [], projectType = '', assetNum = '' } =
            l?.deptData || {};
          loadCureTabs[projectTypeCodeModal[projectType]] = {
            ...(loadCureTabs[projectTypeCodeModal[projectType]] || {}),
          };
          loadCureData[projectTypeCodeModal[projectType]] = {
            ...(loadCureData[projectTypeCodeModal[projectType]] || {}),
          };
          if (projectCountObj[projectTypeCodeModal[projectType]])
            projectCountObj[projectTypeCodeModal[projectType]] += 1;
          else projectCountObj[projectTypeCodeModal[projectType]] = 1;
          let nodeObj = {},
            dataObj = {};
          nowNodeList?.forEach((n) => {
            if (this.averageList.includes(n?.label)) {
              if (projectValCountObj[projectTypeCodeModal[projectType]])
                projectValCountObj[projectTypeCodeModal[projectType]] += 1;
              else projectValCountObj[projectTypeCodeModal[projectType]] = 1;
            }
            const s = { ...n, value: Number(n?.value || 0) };
            nodeObj[n?.label] = { ...s };
            if (loadCureTabs[projectTypeCodeModal[projectType]][n?.label]) {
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
            if (loadCureData[projectTypeCodeModal[projectType]][n?.label]) {
              n?.curveNodeDataList?.forEach((tl) => {
                if (loadCureData[projectTypeCodeModal[projectType]][n?.label]?.listObj[tl?.title]) {
                  loadCureData[projectTypeCodeModal[projectType]][n?.label].listObj[
                    tl?.title
                  ].value += Number(tl?.value || 0);
                } else {
                  loadCureData[projectTypeCodeModal[projectType]][n?.label].listObj[tl?.title] = {
                    ...tl,
                    value: Number(tl?.value || 0),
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
        Object.keys(projectValCountObj || {})?.forEach((pc) => {
          this.averageList?.forEach((al) => {
            if (loadCureTabs[pc][al]) {
              loadCureTabs[pc][al].value = loadCureTabs[pc][al].value / projectValCountObj[pc] || 1;
            }
          });
        });
        Object.keys(projectCountObj || {})?.forEach((pc) => {
          this.averageList?.forEach((al) => {
            Object.keys(loadCureData[pc][al]?.listObj || {})?.forEach((lv) => {
              loadCureData[pc][al].listObj[lv].value =
                Math.floor(
                  (loadCureData[pc][al]?.listObj[lv].value / projectCountObj[pc] || 1) * 100,
                ) / 100;
            });
          });
        });
        if (this.mqttConnectDataTime < this.getApiDataTime) return;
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
    this.timer = null;
    this.myChart?.dispose();
  }

  monitorMqttChange = () => {
    const { selectDeptObj = {}, apiParams = {}, activeTab = {} } = this.props;
    const { menuCode = '' } = this.state;
    this.MQTTList = [];
    Object.keys(selectDeptObj || {})?.forEach((s) => {
      this.MQTTList.push({
        key: `${activeTab?.key || ''}${apiParams?.modularCode || ''}Echarts${s}`,
        side: 'web',
        value: '/#',
        isWildcard: true,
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
      activeProject = {},
    } = this.state;
    const deptList = Object.values(selectDeptObj || {});
    let _loadCureTabs = { ...(loadCureTabs || {}) },
      _loadCureData = { ...(loadCureData || {}) },
      deptN = activeAsset?.assetNum
        ? activeAsset?.assetNum
        : deptList?.length === 1
        ? deptList[0]?.deptNum
        : activeProject?.key || 'fd';

    if (topic === 'assetMessage') {
      const labelModal = {
        ..._loadCureTabs.gf,
        ..._loadCureTabs.fd,
      };
      if (!res?.filter((rs) => labelModal[rs?.label])?.length) return;

      res?.forEach((r) => {
        if (!_loadCureTabs[r?.deptNum || r?.assetNum]) return;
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
      if (this.loadCureTabsMqtt || !Object.keys(this.loadCureTabs || {})?.length) return;
      this.loadCureTabsMqtt = true;

      this.loadCureTabsTimer = setTimeout(() => {
        Object.keys(this.projectDeptCount || {})?.forEach((pc) => {
          this.averageList?.forEach((al) => {
            Object.keys(this.loadCureTabs || {})?.forEach((lct) => {
              if (_loadCureTabs[pc][al] && this.loadCureTabs[lct][al]?.value) {
                _loadCureTabs[pc][al].value -=
                  _loadCureTabs[lct][al]?.value / this.projectDeptCount[pc];
                _loadCureTabs[pc][al].value +=
                  this.loadCureTabs[lct][al]?.value / this.projectDeptCount[pc];
              }
            });
          });
        });
        Object.keys(this.projectDeptCount || {})?.forEach((pc) => {
          Object.keys(this.loadCureTabs || {})?.forEach((l) => {
            const tabsSlide = this.loadCureTabs[l] || {};
            Object.keys(tabsSlide)?.forEach((t) => {
              if (_loadCureTabs[pc][t]) {
                _loadCureTabs[pc][t].value -= _loadCureTabs[l][t]?.value || 0;
                _loadCureTabs[pc][t].value += tabsSlide[t]?.value || 0;
                if (_loadCureTabs[l] && _loadCureTabs[l][t]) {
                  _loadCureTabs[l][t].value = tabsSlide[t]?.value || 0;
                }
              }
            });
          });
        });
        this.setState({
          loadCureTabs: _loadCureTabs,
        });
        this.loadCureTabsMqtt = false;
        this.loadCureTabs = {};
        clearTimeout(this.loadCureTabsTimer);
        this.loadCureTabsTimer = null;
      }, 500);
    } else if (topic === 'loadCurve') {
      let list = [];
      res?.forEach((r) => {
        if (this.loadCureData[r?.deptNum || r?.assetNum]) list.push(r?.deptNum || r?.assetNum);
      });
      if (!list?.length) return;
      res?.forEach((r) => {
        const deptSlide = selectDeptObj[r?.deptNum] || {};
        if (
          Object.keys(deptSlide)?.length &&
          this.loadCureData[projectTypeCodeModal[deptSlide?.projectType]][r?.label]
        ) {
          if (
            this.loadCureData[projectTypeCodeModal[deptSlide?.projectType]][r?.label].listObj[
              r?.title
            ]
          ) {
            this.loadCureData[projectTypeCodeModal[deptSlide?.projectType]][r?.label].listObj[
              r?.title
            ].value += Number(r?.value || 0);
          } else {
            this.loadCureData[projectTypeCodeModal[deptSlide?.projectType]][r?.label].listObj[
              r?.title
            ] = { title: r?.title || '', value: Number(r?.value || 0) };
          }
        }
        if (
          this.loadCureData[r?.deptNum || r?.assetNum] &&
          this.loadCureData[r?.deptNum || r?.assetNum][r?.label]
        )
          this.loadCureData[r?.deptNum || r?.assetNum][r?.label].listObj[r?.title] = {
            title: r?.title || '',
            value: Number(r?.value || 0),
          };
      });
      if (this.loadCureDataTimer) return;
      this.loadCureDataTimer = setTimeout(
        () => {
          Object.keys(this.projectDeptCount || {})?.forEach((pc) => {
            this.averageList?.forEach((al) => {
              if (this.loadCureData[pc][al]) {
                const _listKeyList = Object.keys(this.loadCureData[pc][al]?.listObj || {});
                this.loadCureData[pc][al].listObj[_listKeyList[_listKeyList?.length - 1]].value =
                  Math.floor(
                    (this.loadCureData[pc][al]?.listObj[_listKeyList[_listKeyList?.length - 1]]
                      .value / this.projectDeptCount[pc] || 1) * 100,
                  ) / 100;
              }
            });
          });

          this.setOption(this.loadCureData[deptN] || {});
          clearTimeout(this.loadCureDataTimer);
          this.loadCureDataTimer = null;
        },
        deptList?.length > 1 ? 60000 : 15000,
      );
    }
  };

  onInit = () => {
    const { loadCureData = {} } = this.state;
    const { selectDeptObj = {} } = this.props;
    let obj = { fd: [], gf: [] },
      projectEcharts = {};
    Object.keys(loadCureData || {})?.forEach((l) => {
      if (obj[l]) obj[l].unshift(l);
      if (obj[projectTypeCodeModal[selectDeptObj[l]?.projectType]])
        obj[projectTypeCodeModal[selectDeptObj[l]?.projectType]].push(l);
    });
    Object.keys(obj)?.forEach((o) => {
      if (obj[o]?.length) {
        projectEcharts[o] = _.chunk(obj[o], 6);
      }
    });
    this.setState({
      projectEcharts,
    });
  };

  onResizeChange = () => {
    if (this.timer) return;
    this.timer = setTimeout(() => {
      this.myChart && this.myChart?.resize();
      clearTimeout(this.timer);
      this.timer = null;
    }, 100);
  };

  initEcharts = () => {
    const { selectDeptObj = {} } = this.props || {};
    const { loadCureData = {}, activeProject = {}, activeAsset = {}, activeTabs = {} } = this.state;
    if (this.myChart) {
      this.myChart?.dispose();
    }
    if (this?.echartsRef?.current) {
      this.myChart = echarts.init(this.echartsRef?.current);
      const deptList = Object.values(selectDeptObj || {});
      let deptN = activeAsset?.assetNum
        ? activeAsset?.assetNum
        : deptList?.length === 1
        ? deptList[0]?.deptNum
        : activeProject?.key || 'fd';

      let stateLoadCureData = {};
      Object.keys(loadCureData || {})?.forEach((l) => {
        stateLoadCureData[l] = {};
        Object.keys(loadCureData[l])?.forEach((ls) => {
          if (!activeTabs[loadCureData[l][ls]?.curveStyle?.color])
            stateLoadCureData[l][ls] = { ...(loadCureData[l][ls] || {}) };
        });
      });

      this.loadCureData = stateLoadCureData;
      this.setOption(stateLoadCureData[deptN] || {});
    }
  };

  setOption = (obj = {}) => {
    let options = getOptions(obj);
    this.myChart && this.myChart?.setOption(options, true);
  };

  getLoadCures = async () => {
    this.getApiDataTime = new Date() * 1;
    const { apiParams = {} } = this.props || {};
    const { activeAsset = {}, menuCode = '' } = this.state || {};
    let params = {
      modularCode: apiParams?.modularCode || 'loadCure',
      deptNumList: activeAsset?.assetNum ? [] : Object.keys(this.state.selectDeptObj || {}),
      assetNumList: activeAsset?.assetNum ? [activeAsset?.assetNum] : [],
      menuCode,
    };
    let res = await listLoadCures(params);
    if (res?.statusCode === HttpCode.SUCCESS) {
      let loadCureTabs = {},
        loadCureData = {},
        projectValCountObj = {},
        projectCountObj = {};
      res?.dataList?.forEach((l) => {
        const { nowNodeList = [], curvelist = [], projectType = '', assetNum = '' } =
          l?.deptData || {};
        loadCureTabs[projectTypeCodeModal[projectType]] = {
          ...(loadCureTabs[projectTypeCodeModal[projectType]] || {}),
        };
        loadCureData[projectTypeCodeModal[projectType]] = {
          ...(loadCureData[projectTypeCodeModal[projectType]] || {}),
        };
        if (projectTypeCodeModal[projectType]) {
          if (projectCountObj[projectTypeCodeModal[projectType]])
            projectCountObj[projectTypeCodeModal[projectType]] += 1;
          else projectCountObj[projectTypeCodeModal[projectType]] = 1;
        }
        let nodeObj = {},
          dataObj = {};
        nowNodeList?.forEach((n) => {
          if (this.averageList.includes(n?.label)) {
            if (projectValCountObj[projectTypeCodeModal[projectType]])
              projectValCountObj[projectTypeCodeModal[projectType]] += 1;
            else projectValCountObj[projectTypeCodeModal[projectType]] = 1;
          }
          const s = { ...n, value: Number(n?.value || 0) };
          nodeObj[n?.label] = { ...s };
          if (loadCureTabs[projectTypeCodeModal[projectType]][n?.label]) {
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
          if (loadCureData[projectTypeCodeModal[projectType]][n?.label]) {
            n?.curveNodeDataList?.forEach((tl) => {
              if (loadCureData[projectTypeCodeModal[projectType]][n?.label]?.listObj[tl?.title]) {
                loadCureData[projectTypeCodeModal[projectType]][n?.label].listObj[
                  tl?.title
                ].value += Number(tl?.value || 0);
              } else {
                loadCureData[projectTypeCodeModal[projectType]][n?.label].listObj[tl?.title] = {
                  ...tl,
                  value: Number(tl?.value || 0),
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
      Object.keys(projectValCountObj || {})?.forEach((pc) => {
        this.averageList?.forEach((al) => {
          if (loadCureTabs[pc][al]) {
            loadCureTabs[pc][al].value = loadCureTabs[pc][al].value / projectValCountObj[pc] || 1;
          }
        });
      });
      Object.keys(projectCountObj || {})?.forEach((pc) => {
        this.averageList?.forEach((al) => {
          Object.keys(loadCureData[pc][al]?.listObj || {})?.forEach((lv) => {
            loadCureData[pc][al].listObj[lv].value =
              Math.floor(
                (loadCureData[pc][al]?.listObj[lv].value / projectCountObj[pc] || 1) * 100,
              ) / 100;
          });
        });
      });
      this.loadCureData = loadCureData;
      this.projectDeptCount = projectCountObj;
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
    const { selectDeptObj = {} } = this.props || {};
    const { activeProject = {}, activeTabs = {}, activeAsset = {}, loadCureData = {} } = this.state;
    const deptList = Object.values(selectDeptObj || {});
    let _activeTabs = { ...activeTabs },
      deptN = activeAsset?.assetNum
        ? activeAsset?.assetNum
        : deptList?.length === 1
        ? deptList[0]?.deptNum
        : activeProject?.key || 'fd',
      _loadCureData = JSON.parse(JSON.stringify(this.loadCureData));

    if (_activeTabs[slide?.curveStyle?.color]) {
      delete _activeTabs[slide?.curveStyle?.color];
      Object.keys(loadCureData[deptN] || {})?.forEach((d) => {
        if (loadCureData[deptN][d]?.curveStyle?.color === slide?.curveStyle?.color)
          _loadCureData[deptN][d] = loadCureData[deptN][d];
      });
    } else {
      _activeTabs[slide?.curveStyle?.color] = { ...slide };
      Object.keys(_loadCureData[deptN] || {})?.forEach((d) => {
        if (_loadCureData[deptN][d]?.curveStyle?.color === slide?.curveStyle?.color)
          delete _loadCureData[deptN][d];
      });
    }
    this.loadCureData = _loadCureData;
    this.setOption(_loadCureData[deptN] || {});
    this.setState({
      activeTabs: _activeTabs,
    });
  };

  // 翻页
  pageTurning = (m, s) => {
    let { countProgress = 0, projectEcharts = {}, activeProject = {} } = this.state;
    if ((!countProgress && !m) || countProgress === s) return;
    let count = countProgress;
    if (m) count += 1;
    else count -= 1;
    let deptNum = projectEcharts[activeProject?.key][count][0] || '';
    this.setState({
      countProgress: count,
    });
    this.activeEchartsChange(deptNum);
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
    this.setState(
      {
        activeEchartsNum: obj?.key || '',
        activeTabs: {},
        countProgress: 0,
        activeProject: { ...(obj || {}) },
      },
      () => {
        this.initEcharts();
      },
    );
  };

  // 动画
  renderQueueAnim = (list = []) => {
    const { loadCureData = {}, activeEchartsNum = '' } = this.state;
    const { selectDeptObj = {} } = this.props;
    return list?.map((l) => {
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
    });
  };

  renderEchartsTabs = (list = []) => {
    const { countProgress = 0 } = this.state;
    return (
      <QueueAnim
        className={styles.marquee_animate_wrap}
        type={['right', 'left']}
        ease={['easeOutQuart', 'easeInOutQuart']}
        key={countProgress}
      >
        <div className={styles.container_echartstabs_con}>
          {this.renderQueueAnim(list[countProgress])}
        </div>
      </QueueAnim>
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
      errorMessage = '',
      activeAsset = {},
      activeEchartsNum = '',
      menuCode = '',
    } = this.state;
    const { selectDeptObj = {}, activeTab = {} } = this.props || {},
      deptList = Object.values(selectDeptObj || {}),
      isCore =
        activeTab?.key === 'glqx' &&
        echartsMenuCodeModal.includes(menuCode) &&
        deptList?.length > 1;
    let deptN = activeAsset?.assetNum
        ? activeAsset?.assetNum
        : deptList?.length === 1
        ? deptList[0]?.deptNum
        : activeEchartsNum || 'fd',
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
        {isCore ? (
          <div className={styles.container_project}>
            <ProjectType
              projectChange={this.projectChange.bind(this)}
              activeProject={activeProject}
            />
          </div>
        ) : null}
        <div className={styles.container_tabs}>
          {_.map(Object.values(loadCureTabs[deptN] || {}), (l) => {
            return (
              <div
                className={`${styles.container_tabs_slide} ${
                  activeTabs[l?.curveStyle?.color] ? styles.container_tabs_activeSlide : ''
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
          })}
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
