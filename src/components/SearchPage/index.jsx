import React from 'react';
import _ from 'lodash';
import styles from './index.less';
import Empty from '#/components/Empty/index';
import TRButton from '#/components/TRButton';
import TRSearch from '@/components/TRSeach';
import { Spin, Tooltip } from 'antd';
import { CONTENT_ENUM, handleNodes, handleCheck } from './helper';
import { getDeptType, getDeptList } from './services/index.js';
import { HttpCode } from '#/utils/contacts';
import { ImageRes } from '@/assets/img/control/index';
import { connect } from 'dva';
import PropTypes from 'prop-types';

@connect(({ global }) => ({
  menuCode: global?.configure?.menuCode || '',
}))
class NewSearchPage extends React.Component {
  allProject = {
    val: '全部项目',
    code: 'all',
    id: '',
    deptNum: 'all',
    deptName: '全部项目',
    label: 'all',
    key: '',
  };
  checkListObj = {};
  filterObj = {};
  constructor(props) {
    super(props);
    this.state = {
      allDataObj: {
        checkListObj: {
          val: '已选项',
          dataList: [],
          mapData: new window.Map(),
          isShowOpen: true,
          type: 'del',
          label: 'checkListObj',
          sort: 1,
        }, // 已选项
        projectTypeObj: {
          val: '项目类型',
          dataList: [],
          isShowOpen: true,
          type: 'project',
          label: 'projectTypeObj',
          role: 'project',
          sort: 2,
        }, // 项目类型
        ...(props?.allDataObj || {}),
      },
      allProject: {
        ...(this.allProject || {}),
        deptNum: props?.checkType === 'radio' ? '' : this.allProject.deptNum,
      }, // 全部项目
      treeData: [], // 属性结构
      showDataSets: {}, // 页面要显示的数据
      allDataSets: {}, // 页面所有的数据
      activeProjectType: { ...(props?.projectType || {}) }, // 选中的项目类型
      projectTypeList: [], // 项目类型列表
      historySearchList: [], // 历史数据
      hoverSearchRecords: {}, // 滑过历史数据
      activeSearchRecords: {}, // 选中历史数据
      checkList: props?.echoList?.size ? new window.Map([...props?.echoList]) : new window.Map(), // 选中的数据
      pageType: CONTENT_ENUM.ENUM_PROJECT, // 页面展示的内容
      spinLoading: true,
      contentLoading: true,
      errorMsg: '',
      contentErrorMsg: '',
    };
  }

  componentWillUnmount() {
    this.checkListObj = {};
    this.filterObj = {};
    this.setState({
      allDataObj: {},
      checkList: new window.Map(),
    });
  }

  componentDidMount() {
    this.checkListObj = {};
    this.filterObj = { ...(this.props?.filterObj || {}) };
    this.checkListObj = { ...(this.props?.checkListObj || {}) };
    if (this.props?.checkType === 'radio') {
      this.getProjectType();
    } else {
      this.getProjectListData();
    }
  }

  // 获取项目类型
  getProjectType = async () => {
    const { allDataObj = {} } = this.state;
    let res = await getDeptType();
    if (res?.statusCode === HttpCode.SUCCESS) {
      let _list = _.map(res?.data || [], _t => {
        return { ..._t, val: _t?.projectType || '', code: _t?.projectCode || '' };
      });
      const _allDataObj = {
        ...(allDataObj || {}),
        projectTypeObj: { ...(allDataObj?.projectTypeObj || {}), dataList: _list || [] },
      };
      this.setState(
        {
          spinLoading: false,
          projectTypeList: [...(_list || [])],
          allDataObj: _.cloneDeep({ ...(_allDataObj || {}) }),
          activeProjectType: {
            ...(Object.keys(this.props?.projectType)?.length ? this.props?.projectType : {}),
          },
        },
        () => {
          this.getProjectListData();
        },
      );
    } else {
      this.setState({
        spinLoading: false,
        errorMsg: res?.message || '请求接口失败',
      });
    }
  };

  // 获取客户、区域、项目信息
  getProjectListData = async (type = '', obj = {}) => {
    const { echoList } = this.props;
    const { allDataObj = {}, allDataSets = {} } = this.state;
    const params = {
      menuCode: this.props.menuCode || '',
      projectType: obj?.projectType || '',
    };
    let res = await getDeptList(params),
      treeDataList = [];
    if (res?.statusCode === HttpCode.SUCCESS) {
      let rj = handleNodes(res?.data || []);
      treeDataList = rj?.list || [];
      this.setState({
        spinLoading: false,
        contentLoading: false,
        treeData: rj?.list || [],
        showDataSets: rj?.showDataSets || {},
        allDataSets: { ...(!type ? rj?.showDataSets || {} : allDataSets) },
        allDataObj: _.cloneDeep({
          ...(allDataObj || {}),
          ...(!Object.keys(this.props?.allDataObj)?.length || type
            ? rj?.dataObj
            : this.props?.allDataObj),
        }),
        checkList: _.cloneDeep(
          this.props?.echoList?.size && !type ? new window.Map([...echoList]) : new window.Map(),
        ),
      });
    } else {
      this.setState({
        spinLoading: false,
        contentLoading: false,
        contentErrorMsg: res?.message || '请求接口失败',
      });
    }
    return treeDataList;
  };

  // 展开收起
  openClick = (obj = {}) => {
    const { allDataObj = {} } = this.state;
    const _allDataObj = { ...(allDataObj || {}) };
    _allDataObj[obj?.label].isShowOpen = !_allDataObj[obj?.label].isShowOpen;
    this.setState({
      allDataObj: _.cloneDeep(_allDataObj),
    });
  };

  // 搜索回调函数
  searchCallBack = (obj = {}) => {
    const { allDataSets = {} } = this.state;
    let list = [];
    _.map(Object.values(allDataSets)?.filter(_t => _t?.role === 'xiangmu') || [], _d => {
      if ((_d?.val || '').match(obj?.record)?.length) {
        let nodeList = [];
        _.map(_d?.nodes.filter(_f => _f !== _d?.code) || [], _n => {
          nodeList.push(allDataSets[_n] || {});
        });
        list.push({ ...(_d || {}), list: [...(nodeList || [])] });
      }
    });
    this.setState({
      historySearchList: [...(list || [])],
      pageType: 'searchList',
    });
  };

  // 搜索项目列表选中
  searchProjectClick = (slide = {}) => {
    this.setState({
      activeSearchRecords: slide,
    });
  };

  // 搜索项目列表移入移出
  onHover = (slide = {}) => {
    this.setState({
      hoverSearchRecords: slide,
    });
  };

  // 页面按钮
  editTableFn = (type = '') => {
    if (type === 'cancel') {
      this.setState({
        pageType: CONTENT_ENUM.ENUM_PROJECT,
        activeSearchRecords: {},
      });
    } else if (type === 'success') {
      this.btnSuccess();
    } else if (type === 'reset') {
      this.btnReset();
    }
  };

  btnReset = () => {
    const { allDataObj = {} } = this.state;
    const { checkType = '' } = this.props;
    const _allDataObj = { ...(allDataObj || {}) };
    _allDataObj.checkListObj.dataList = [];
    _allDataObj.checkListObj.mapData.clear();

    this.filterObj = {};
    this.checkListObj = {};
    this.setState(
      {
        checkList: new window.Map(),
        allProject: { ...(this.allProject || {}), deptNum: checkType !== 'radio' ? 'all' : '' },
        activeProjectType: {},
        allDataObj: _.cloneDeep({ ...(_allDataObj || {}) }),
        contentLoading: checkType === 'radio' ? true : false,
      },
      () => {
        if (checkType === 'radio') {
          this.getProjectListData('init');
        }
      },
    );
  };

  btnSuccess = async () => {
    const {
      pageType = '',
      activeSearchRecords = {},
      allDataObj = {},
      activeProjectType = {},
      checkList,
    } = this.state;
    const { checkType = '' } = this.props;
    let _allDataObj = _.cloneDeep({ ...(allDataObj || {}) }),
      _activeProjectType = { ...(activeProjectType || {}) },
      _checkList = _.cloneDeep(checkList?.size ? new window.Map([...checkList]) : new window.Map());
    if (pageType === CONTENT_ENUM.ENUM_SEARCHLIST) {
      // 搜索页面
      this.filterObj = {};
      this.checkListObj = {};
      _activeProjectType = {};
      await this.getProjectListData('init', _activeProjectType);
      _allDataObj = _.cloneDeep({ ...(this.state.allDataObj || {}) });
      _allDataObj.checkListObj.dataList = [];
      _allDataObj?.checkListObj?.mapData?.clear();
      _checkList?.clear();
      _allDataObj?.checkListObj?.mapData?.set(activeSearchRecords?.code, activeSearchRecords);
      _allDataObj.checkListObj.dataList = [...(_allDataObj?.checkListObj?.mapData.values() || [])];
      _checkList.set(activeSearchRecords?.code, activeSearchRecords);
    }
    this.setState({
      activeSearchRecords: {},
      allDataObj: _.cloneDeep(_allDataObj),
      checkList: _checkList,
    });
    let deptInfo = {};
    _.map([...(_checkList.values() || [])], _d => {
      if (checkType === 'radio') {
        if (_d?.role === 'xiangmu') {
          deptInfo.deptNum = [_d?.code || ''];
          deptInfo.historyDeptName = _d?.val || '';
          this.filterObj[_d?.code] = { ...(_d || {}) };
        }
      } else {
        if (!deptInfo?.deptNum?.length) {
          deptInfo.deptNum = [_d?.code || ''];
        } else if (!deptInfo?.deptNum?.includes(_d?.code)) {
          deptInfo.deptNum.push(_d?.code);
        }
        deptInfo.deptName += `${deptInfo.deptName ? '+' : ''}${_d?.val || ''}`;
      }
    });

    this.props?.closeModal &&
      this.props?.closeModal({
        deptInfo,
        activeProjectType: _activeProjectType,
        allDataObj: _.cloneDeep(_allDataObj),
        checkList: _.cloneDeep(_checkList),
        filterObj: { ...(this.filterObj || {}) },
        checkListObj: { ...(this.checkListObj || {}) },
      });
  };

  // 点击每一项
  projectClick = async (obj = {}) => {
    const { slide = {}, type = '' } = obj;
    const { checkList, allDataObj = {} } = this.state;
    const { checkType = '' } = this.props;
    let _checkList = checkList?.size ? new window.Map([...checkList]) : new window.Map(),
      _allDataObj = _.cloneDeep(allDataObj),
      checkListMapData = _.cloneDeep(
        _allDataObj?.checkListObj?.mapData?.size
          ? new window.Map([..._allDataObj?.checkListObj?.mapData])
          : new window.Map(),
      ),
      _showCehckList = _.cloneDeep(
        checkListMapData?.size ? new window.Map([...checkListMapData]) : new window.Map(),
      );

    if (_checkList.has(slide?.code)) {
      // 回显的数据
      _checkList.delete(slide?.code);
    } else if (type !== 'project') {
      _checkList.set(slide?.code, slide);
    }
    if (_showCehckList.has(slide?.code)) {
      // 已选项
      _showCehckList.delete(slide?.code);
      this.checkListObj[slide?.role]?.delete(slide?.code);
    } else {
      if (checkType === 'radio') {
        _.map([...(_showCehckList.values() || [])], _s => {
          if (_s?.role === slide?.role) {
            _showCehckList.delete(_s?.code);
          }
        });
      }
      this.checkListObj[slide?.role] = new window.Map();
      this.checkListObj[slide?.role].set(slide?.code, slide);
      _showCehckList.set(slide?.code, slide);
    }

    let tmp = {},
      newShowCehckList = new window.Map(),
      newCehckList = new window.Map();
    [...(_showCehckList?.values() || [])].forEach(_t => {
      // 添加项目类型
      if (_t?.projectCode) {
        newShowCehckList.set(_t?.code, _t);
      }
    });
    let treeData = await this.projectTypeClick(obj);
    _allDataObj = _.cloneDeep({ ...(this.state.allDataObj || {}) });
    handleCheck({
      list: !this.checkListObj?.kehu?.size
        ? treeData
        : [...(this.checkListObj?.kehu?.values() || [])],
      tmp,
      showCehckList: { ...(this.checkListObj || {}) },
    });
    this.filterObj = tmp;
    Object.values(this.checkListObj)?.forEach(_c => {
      if (!_c?.size) return;
      [...(_c?.values() || [])].forEach(_s => {
        newShowCehckList.set(_s?.code, _s);
        newCehckList.set(_s?.code, _s);
      });
    });
    // if(checkType === 'all'){
    //   this.allProject.deptNum = newShowCehckList?.size ? '' : 'all';
    // }
    _showCehckList = newShowCehckList;
    _checkList = newCehckList;
    _allDataObj.checkListObj.mapData = _.cloneDeep(_showCehckList);
    _allDataObj.checkListObj.dataList = [...(_showCehckList.values() || [])];
    this.setState({
      allDataObj: _.cloneDeep(_allDataObj),
      checkList: _checkList,
    });
  };

  projectTypeClick = async (obj = {}) => {
    const { slide = {}, type = '' } = obj;
    const { activeProjectType = {}, treeData = [] } = this.state;
    let treeDataList = [...(treeData || [])],
      _activeProjectTypeObj = {};
    if (type === 'project' || slide?.projectCode) {
      // 点击的是项目
      this.filterObj = {};
      this.checkListObj = {};
      _activeProjectTypeObj =
        slide?.projectCode === activeProjectType?.projectCode ? {} : slide || {};
      this.setState({
        contentLoading: true,
        activeProjectType: _activeProjectTypeObj,
      });
      treeDataList = await this.getProjectListData('init', _activeProjectTypeObj);
    }
    return treeDataList;
  };

  // 大标题
  renderH3Title = (slide = {}) => {
    return <div className={styles.title_h3}>{slide?.val || ''}</div>;
  };

  // 小标题
  renderResembleTitle = (text = '') => {
    return <div className={styles.title_text}>{text || ''}</div>;
  };

  // 每一个筛选项
  renderProject = (obj = {}) => {
    const { slide = {}, type = '' } = obj,
      {
        allDataObj,
        allDataSets = {},
        allProject = {},
        activeProjectType = {},
        pageType = '',
      } = this.state,
      isCheck = allDataObj?.checkListObj?.mapData.has(slide?.code || slide?.projectCode),
      isShow =
        pageType !== CONTENT_ENUM.ENUM_SEARCHLIST
          ? !this.filterObj[slide?.role]?.length ||
            this.filterObj[slide?.role]?.includes(slide?.code)
          : Object.keys(allDataSets[slide?.code])?.length;
    return isShow ? (
      <div
        key={obj?.slide?.code || ''}
        className={`
            ${styles.project_wrap}
            ${
              type &&
              (isCheck ||
                (allProject?.deptNum === 'all' && type === 'alone') ||
                (JSON.stringify(activeProjectType) !== '{}' &&
                  activeProjectType?.projectCode === slide?.projectCode))
                ? styles.project_activeWrap
                : ''
            }
          `}
      >
        <Tooltip placement="topLeft" title={slide?.val || ''} overlayStyle={{ fontSize: 12 }}>
          <span
            data-d="tooltip"
            className={`${styles.project}
            ${type === 'del' ? styles.def_project : styles.poi_project}`}
            onClick={type === 'del' ? null : this.projectClick.bind(this, obj)}
          >
            {slide?.val || ''}
          </span>
        </Tooltip>
        {type === 'del' ? (
          <img
            src={ImageRes.close_fork}
            className={styles.project_wrap_close}
            onClick={this.projectClick.bind(this, obj)}
          />
        ) : null}
      </div>
    ) : null;
  };

  // 每一类
  renderResemble = (obj = {}) => {
    const { dataList = [], isShowOpen, val = '', type = '' } = obj;
    return (
      <div className={styles.cps_content_slide}>
        <div className={styles.ccs_header}>
          {this.renderResembleTitle(val || '')}
          <img
            onClick={this.openClick.bind(this, obj)}
            src={ImageRes.back}
            className={`${styles.ccs_header_icon} ${
              isShowOpen ? styles.ccs_header_put : styles.ccs_header_open
            }`}
          />
        </div>
        {isShowOpen ? (
          <div className={styles.ccs_content}>
            {_.map(dataList || [], _l => {
              return this.renderProject({ slide: { ...(_l || {}) }, type });
            })}
          </div>
        ) : null}
      </div>
    );
  };

  // 搜索项目列表
  renderSearchList = () => {
    const {
      historySearchList = [],
      hoverSearchRecords = {},
      activeSearchRecords = {},
    } = this.state;
    return (
      <div className={styles.container_searchList}>
        <div className={styles.container_searchList_header}>
          {this.renderH3Title({ val: '搜索列表' })}
          <div className={styles.csh_tip}>符合搜索条件的共有{historySearchList?.length || 0}条</div>
        </div>
        {historySearchList?.length ? (
          <div className={styles.container_searchList_wrap}>
            {_.map(historySearchList || [], _t => {
              return (
                <div
                  key={_t?.deptNum}
                  className={`${styles.csw_slide} ${
                    hoverSearchRecords?.code === _t?.code || activeSearchRecords?.code === _t?.code
                      ? styles.csw_activeSlide
                      : ''
                  }`}
                  onMouseEnter={this.onHover.bind(this, _t)}
                  onMouseLeave={this.onHover.bind(this)}
                  onClick={this.searchProjectClick.bind(this, _t)}
                >
                  <span>{_t?.val || ''}</span>
                  <div className={styles.csw_slide_label}>
                    {_.map(_t?.list || [], _l => {
                      return this.renderProject({
                        slide: { ..._l, name: _l?.val || '' },
                        type: '',
                      });
                    })}
                  </div>
                </div>
              );
            })}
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
  };

  // 筛选
  renderProjectScreen = () => {
    const {
      spinLoading,
      contentLoading,
      contentErrorMsg = '',
      allProject = {},
      treeData = [],
      allDataObj = {},
    } = this.state;
    const { checkType = '' } = this.props;
    return (
      <div className={styles.container_project}>
        {/*全部项目*/}
        {checkType !== 'radio' ? (
          <div className={styles.container_project_all}>
            {this.renderProject({ slide: { ...(allProject || {}) }, type: 'alone' })}
          </div>
        ) : null}

        {spinLoading ? (
          this.renderLoading()
        ) : (
          <div className={styles.container_project_con}>
            {this.renderH3Title({ val: '分类筛选' })}

            <div className={styles.container_project_list}>
              {contentLoading ? (
                this.renderLoading()
              ) : (
                <div className={styles.cps_content}>
                  {contentErrorMsg ? (
                    <Empty
                      isLight={true}
                      isBorder={false}
                      icon={ImageRes.work_empty}
                      description={contentErrorMsg}
                    />
                  ) : null}
                  {!treeData?.length ? (
                    <Empty
                      isLight={true}
                      isBorder={false}
                      icon={ImageRes.work_empty}
                      description="暂无数据"
                    />
                  ) : (
                    _.map(
                      Object.values(allDataObj).sort((a, b) => a?.sort - b?.sort),
                      slideObj => {
                        const { dataList = [], label = '' } = slideObj;
                        if (
                          dataList?.length <= 1 &&
                          (label === 'kehu' || label === 'projectTypeObj')
                        )
                          return null;
                        return dataList?.length ? (
                          <div className={styles.container_project_screen} key={label}>
                            {this.renderResemble(slideObj || {})}
                          </div>
                        ) : null;
                      },
                    )
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  // loading
  renderLoading = () => {
    return (
      <div className={styles.spin}>
        <Spin />
      </div>
    );
  };

  render() {
    const {
      pageType = '',
      activeSearchRecords = {},
      historySearchList = [],
      allProject = {},
      checkList,
      allDataObj = {},
    } = this.state;
    const { checkType = '' } = this.props;

    return (
      <div className={`${styles.container}`}>
        <div className={styles.container_header}>
          <TRSearch
            requestObj={{
              his: '/iot-history/historyData/getHistoryRecord',
              del: '/iot-history/historyData/deleteHistoryRecord',
              sea: '/iot-history/historyData/insertHistoryRecord',
            }}
            searchDataFun={this.searchCallBack.bind(this)}
          />
        </div>

        <div className={styles.container_content}>
          {pageType === 'searchList' ? this.renderSearchList() : null}
          {pageType === CONTENT_ENUM.ENUM_PROJECT ? this.renderProjectScreen() : null}
        </div>

        <div className={styles.container_footer}>
          {pageType === CONTENT_ENUM.ENUM_PROJECT ? (
            <TRButton
              type="primary"
              buttonPermissions={[{ menuCode: 1 }]}
              menuCode={1}
              ghost={true}
              disabled={!allDataObj?.checkListObj?.mapData?.size && !allProject?.deptNum}
              onClick={this.editTableFn.bind(this, 'reset')}
            >
              重置
            </TRButton>
          ) : null}
          {pageType === CONTENT_ENUM.ENUM_SEARCHLIST ? (
            <TRButton
              type="primary"
              buttonPermissions={[{ menuCode: 1 }]}
              menuCode={1}
              ghost={true}
              onClick={this.editTableFn.bind(this, 'cancel')}
            >
              取消
            </TRButton>
          ) : null}

          <TRButton
            type="primary"
            disabled={
              pageType === CONTENT_ENUM.ENUM_SEARCHLIST
                ? !historySearchList?.length || JSON.stringify(activeSearchRecords) === '{}'
                : checkType === 'radio'
                ? ![...(checkList.values() || [])].filter(_t => _t?.role === 'xiangmu')?.length
                : false
            }
            buttonPermissions={[{ menuCode: 2 }]}
            menuCode={2}
            onClick={this.editTableFn.bind(this, 'success')}
          >
            确认
          </TRButton>
        </div>
      </div>
    );
  }
}

NewSearchPage.propTypes = {
  allDataObj: PropTypes.object,
  projectType: PropTypes.object,
  checkType: PropTypes.string,
  echoList: PropTypes.object,
  filterObj: PropTypes.object,
  checkListObj: PropTypes.object,
  menuCode: PropTypes.number,
};
export default NewSearchPage;
