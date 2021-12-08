import React from 'react';
import _ from 'lodash';
import styles from './newIndex.less';
import Empty from '#/components/Empty/index';
import TRButton from '#/components/TRButton';
import TRSearch from '@/components/TRSeach';
import { connect } from 'dva';
import { Spin, Tooltip } from 'antd';
import { HttpCode } from '#/utils/contacts';
import { ImageRes } from '@/assets/img/control/index';
import { CONTENT_ENUM, CLASSIFICATION_ENUM, handleNodes, handleCheck } from './helper';
import { getDeptType, getDeptList } from './services/index.js';
import PropTypes from 'prop-types';

// isBack: 2(一直灭)  0(选择性)  1(一直亮)
@connect(({ global }) => ({
  menuCode: global?.configure?.menuCode || '',
}))
class EnergySearchPage extends React.Component {
  allProject = {
    val: '全部项目',
    code: 'all',
    id: '',
    deptNum: 'all',
    deptName: '全部项目',
    label: 'all',
    key: '',
    ...(this.props.allProject || {}),
  };
  constructor(props) {
    super(props);
    this.state = {
      spinLoading: true,
      classificationLoading: true,
      classificationErrorMsg: '',
      errorMsg: '',
      pageType: CONTENT_ENUM.ENUM_PROJECT, // 页面展示内容
      isShowSearch: false, // 是否展示搜索框
      classification: {}, // 分类筛选组合
      classificationPreselectedType: {},
      allDataObj: {}, // 所有数据源

      activeClassificationObj: null,
      hoverClassificationProject: {}, // 滑过项目列表
      activeClassification: {}, // 当前打开的分类类型
      activeProjectType: {}, // 选中的项目类型
      classificationData: {}, // 分类筛选选中内容
      projectData: {}, // 项目筛选选中内容
      searchProjectData: {}, // 搜索页项目筛选选中内容
      renderFilterList: [], // 要展示的项目
      treeDataList: [], // 初始化树形结构
    };
  }

  componentDidMount() {
    if (this.props?.checkType === 'radio') {
      this.getProjectType();
    } else {
      this.getProjectListData();
    }
  }

  componentWillUnmount() {}

  // 请求项目类型
  getProjectType = async () => {
    const { classification = {} } = this.state;
    let res = await getDeptType({}, this.props.requestAddress?.type || '');
    if (res?.statusCode === HttpCode.SUCCESS) {
      let _list = _.map(res?.data || [], _t => {
        return { ..._t, val: _t?.projectType || '', code: _t?.projectCode || '', role: 'project' };
      });
      const _classification = {
        ...(classification || {}),
        projectType: {
          ...(classification?.projectType || {}),
          name: '项目分类',
          code: 'projectType',
          sort: 1,
          isShowOpen: false,
          dataList: _list || [],
        },
      };
      this.setState(
        {
          classificationLoading: false,
          classification: { ...(_classification || {}) },
        },
        () => {
          this.getProjectListData();
        },
      );
    } else {
      this.setState({
        classificationLoading: false,
        classificationErrorMsg: res?.message || '请求接口失败',
      });
    }
  };

  // 请求项目列表
  getProjectListData = async () => {
    const { requestAddress = {} } = this.props;
    const { activeProjectType = {}, classification = {}, classificationData = {} } = this.state;
    const params = {
      menuCode: this.props.menuCode || '',
      projectType: activeProjectType?.projectType || '',
    };
    let res = await getDeptList(params, requestAddress?.data || '');
    if (res?.statusCode === HttpCode.SUCCESS) {
      let rj = handleNodes(res?.data || []);
      let _renderFilterList = [],
        _classificationPreselectedType = { project: {} };
      _.forEach(Object.keys({ ...(rj?.showDataSets || {}) }), _r => {
        if (rj?.showDataSets[_r]?.role === CLASSIFICATION_ENUM.xiangmu.code) {
          _renderFilterList.push(_r);
        }
      });
      _.forEach(Object.keys({ ...(rj?.dataObj || {}) }), _r => {
        _classificationPreselectedType[_r] = {};
        _.forEach(rj?.dataObj[_r]?.dataList || [], _rd => {
          if (classificationData[_rd?.code]) {
            _classificationPreselectedType[_r][_rd?.code] = { ...(_rd || {}) };
          }
        });
      });
      this.setState({
        spinLoading: false,
        classificationLoading: false,
        allDataObj: { ...(rj?.showDataSets || {}) },
        classification: { ...(classification || {}), ...(rj?.dataObj || {}) },
        renderFilterList: _renderFilterList,
        classificationPreselectedType: _classificationPreselectedType,
        treeDataList: res?.data || [],
      });
    } else {
      this.setState({
        spinLoading: false,
        classificationLoading: false,
        errorMsg: res?.message || '请求接口失败',
      });
    }
  };

  // 搜索回调函数
  searchCallBack = (obj = {}) => {
    const { pageType = '' } = this.state;
    if (!obj?.record) {
      this.showSearch(pageType === CONTENT_ENUM.ENUM_SEARCHLIST ? true : false);
      return;
    }
    this.setRenderFilterList(obj);
  };

  setRenderFilterList = (obj = {}) => {
    const { allDataObj = {} } = this.state;
    let list = [];
    _.forEach(
      Object.values(allDataObj)?.filter(_t => _t?.role === CLASSIFICATION_ENUM.xiangmu.code) || [],
      _d => {
        if ((_d?.val || '').match(obj?.record)?.length) {
          list.push(_d?.code);
        }
      },
    );
    this.setState({
      renderFilterList: [...(list || [])],
      pageType: CONTENT_ENUM.ENUM_SEARCHLIST,
    });
  };

  // 是否展示搜索框
  showSearch = bool => {
    this.setState({
      isShowSearch: bool,
    });
  };

  // 搜索项目列表移入移出
  onHover = (obj = {}) => {
    this.setState({
      hoverClassificationProject: { ...(obj || {}) },
    });
  };

  // 选择项目
  classificationProject = (obj = {}) => {
    const { projectData = {}, searchProjectData = {}, pageType = '' } = this.state;
    const { checkType = '' } = this.props;
    let _projectData = {
      ...(pageType === CONTENT_ENUM.ENUM_PROJECT ? projectData || {} : searchProjectData || {}),
    };
    if (checkType === 'radio' || pageType === CONTENT_ENUM.ENUM_SEARCHLIST) {
      _projectData = {};
      _projectData[obj?.code] = { ...(obj || {}) };
    } else {
      if (_projectData[obj?.code]) delete _projectData[obj?.code];
      else _projectData[obj?.code] = { ...(obj || {}) };
    }
    if (pageType === CONTENT_ENUM.ENUM_PROJECT) {
      this.setState({
        projectData: { ...(_projectData || {}) },
      });
    } else {
      this.setState({
        searchProjectData: { ...(_projectData || {}) },
      });
    }
  };

  // 页面按钮
  editTableFn = async (type = '') => {
    if (type === 'cancel') {
      await this.setRenderFilterList();
      this.setState({
        pageType: CONTENT_ENUM.ENUM_PROJECT,
        isShowSearch: false,
        searchProjectData: {},
      });
    } else if (type === 'success') {
      this.btnSuccess();
    } else if (type === 'reset') {
      this.btnReset();
    }
  };

  btnSuccess = () => {};

  btnReset = () => {
    const { classification = {} } = this.state;
    let _classification = { ...(classification || {}) };

    _.forEach(_classification?.projectType?.dataList || [], _cp => {
      _cp.isActive = false;
    });
    this.setState(
      {
        spinLoading: true,
        isShowSearch: false,
        projectData: {},
        activeProjectType: {},
        classificationData: {},
        activeClassification: {},
        activeClassificationObj: null,
      },
      () => {
        this.getProjectListData();
      },
    );
  };

  // 点击每个客户、省份、项目
  selectItemClick = (obj = {}) => {
    const {
      classification = {},
      activeClassification = {},
      activeClassificationObj = {},
      classificationData = {},
    } = this.state;
    const { checkType = '' } = this.props;
    let _classification = JSON.parse(JSON.stringify(classification)),
      _activeClassificationObj = { ...(activeClassificationObj || {}) };
    _.forEach(_classification[activeClassification?.code]?.dataList || [], _c => {
      if (_c?.code === obj?.code) {
        _c.isActive = _activeClassificationObj[_c?.code]
          ? !_activeClassificationObj[_c?.code]?.isActive
          : !classificationData[_c?.code]?.isActive;
      }
      if (_c?.code !== obj?.code && checkType === 'radio') {
        _c.isActive = false;
      }

      if (_c?.isActive) _activeClassificationObj[_c?.code] = { ...(_c || {}) };
      else delete _activeClassificationObj[_c?.code];
    });

    this.newClassification = { ...(_classification || {}) };
    this.setState({
      activeClassificationObj: _activeClassificationObj,
    });
  };

  // 点击分类类型
  classificationClick = (obj = {}) => {
    const { classification = {} } = this.state;
    if (!Object.keys(obj)?.length) this.selectItemClick();
    this.newClassification = JSON.parse(JSON.stringify(classification));

    this.setState({
      activeClassification: obj,
      activeClassificationObj: null,
    });
  };

  classificationBtnClick = (type = '') => {
    const {
      allDataObj = {},
      classificationPreselectedType = {},
      classificationData = {},
      activeProjectType = {},
      activeClassification = {},
      projectData = {},
    } = this.state;
    let _classificationData = { ...classificationData },
      _classificationPreselectedType = { ...classificationPreselectedType },
      _projectData = { ...(projectData || {}) },
      _classification = { ...(this.newClassification || {}) };

    _.forEach(Object.keys(_classification || {}), _c => {
      _.forEach(_classification[_c]?.dataList || [], _d => {
        if (_d?.isActive) {
          _classificationData[_d?.code] = {
            ..._d,
            isActive: true,
            sort: Object.keys(_classificationData)?.length + 1,
          };
          _classificationPreselectedType[_d?.role][_d?.code] = _d;
        } else {
          delete _classificationPreselectedType[_d?.role][_d?.code];
          delete _classificationData[_d?.code];
        }
      });
    });
    const _activeProjectType =
      _classificationPreselectedType?.project[
        Object.keys(_classificationPreselectedType?.project || {})[0]
      ] || {};
    if (
      type === 'success' &&
      activeClassification?.code === 'projectType' &&
      JSON.stringify(activeProjectType) !== JSON.stringify(_activeProjectType)
    ) {
      this.setState(
        {
          activeProjectType: _activeProjectType,
          spinLoading: true,
        },
        async () => {
          await this.getProjectListData();
          _classificationPreselectedType = { ...(this.state.classificationPreselectedType || {}) };
          _.forEach(Object.values(_classificationData || {}), _cc => {
            if (!_classificationPreselectedType?.kehu[_cc?.code] && _cc?.role === 'kehu')
              delete _classificationData[_cc?.code];
          });
        },
      );
    }
    let tmp = {},
      treeData = [...this.state.treeDataList];
    // list: 最高级    showCheckList: 已选项
    handleCheck({
      list: !Object.keys(_classificationPreselectedType?.kehu)?.length
        ? treeData
        : Object.values(_classificationPreselectedType?.kehu || {}),
      tmp,
      showCheckList: { ..._classificationPreselectedType },
    });
    _.forEach(Object.keys(tmp || {}), _t => {
      _classification[_t].dataList = [];
      _.forEach(tmp[_t] || [], _st => {
        _classification[_t].dataList.push(allDataObj[_st]);
      });
    });
    _.forEach(Object.keys(_projectData || {}), _p => {
      _.forEach(Object.keys(tmp || {}), _t => {
        if (tmp[_t] && !tmp[_t]?.includes(_p)) {
          delete _projectData[_p];
        }
      });
    });

    if (type === 'success') {
      this.setState({
        classificationData: _classificationData,
        classificationPreselectedType: _classificationPreselectedType,
        classification: _classification,
        renderFilterList: tmp?.xiangmu || [],
        projectData: _projectData,
      });
      this.classificationClick({ type: 'btnSuccess' });
    } else {
      this.selectItemClick();
    }
  };

  // 标题
  renderH3Title = (obj = {}) => {
    return (
      <div className={styles.title_h3}>
        {obj?.val || ''}
        {obj?.code === 'project' ? (
          <span className={styles.title_h3_num}>（{obj?.num || 0}）</span>
        ) : null}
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

  // 每一个选择项
  renderSelectItem = (obj = {}, id) => {
    const { activeClassificationObj } = this.state;
    const isDel = obj?.type === 'del',
      isActive = activeClassificationObj
        ? activeClassificationObj[obj?.code]?.isActive
        : obj?.isActive;
    return (
      <Tooltip
        placement="topLeft"
        title={obj?.val || ''}
        overlayStyle={{ fontSize: 12 }}
        key={obj?.code || id}
      >
        <div
          className={`${styles.selectSlide} ${
            obj?.isBack === 1 || (!obj?.isBack && isActive)
              ? styles.activeSelectSlide
              : styles.selectSlide
          }`}
          onClick={this.selectItemClick.bind(this, obj)}
        >
          <span className={styles.selectSlide_text}>{obj?.val || ''}</span>
          {isDel ? <img src={ImageRes.close_fork} className={styles.selectSlide_del} /> : null}
        </div>
      </Tooltip>
    );
  };

  // 搜索项目列表
  renderSearchList = (obj = {}) => {
    const {
      pageType = '',
      renderFilterList = [],
      allDataObj = {},
      projectData = {},
      searchProjectData = {},
      hoverClassificationProject = {},
      spinLoading,
      classificationData = {},
    } = this.state;
    if (spinLoading) return this.renderLoading();
    const _projectData = {
      ...(pageType === CONTENT_ENUM.ENUM_PROJECT ? projectData || {} : searchProjectData || {}),
    };
    return (
      <div className={styles.content_searchList}>
        <div className={styles.content_searchList_header}>
          {this.renderH3Title(obj)}
          {Object.keys(classificationData)?.length || pageType === CONTENT_ENUM.ENUM_SEARCHLIST ? (
            <div className={styles.csh_tip}>
              符合搜索条件的共有{renderFilterList?.length || 0}条
            </div>
          ) : null}
        </div>
        <div className={styles.content_searchList_wrap}>
          {renderFilterList?.length ? (
            <div className={styles.csw_list}>
              {_.map(renderFilterList || [], _t => {
                const slide = allDataObj[_t] || {};
                return (
                  <div
                    key={slide?.code}
                    className={`${styles.csw_slide} ${
                      _projectData[slide?.code] || hoverClassificationProject?.code === slide?.code
                        ? styles.csw_activeSlide
                        : ''
                    }`}
                    onMouseEnter={this.onHover.bind(this, slide)}
                    onMouseLeave={this.onHover.bind(this)}
                    onClick={this.classificationProject.bind(this, slide)}
                  >
                    <span>{slide?.val || ''}</span>
                    <div className={styles.csw_slide_label}>
                      {_.map(slide?.nodes.filter(_n => _n !== slide?.code) || [], _l => {
                        return this.renderSelectItem({ ...allDataObj[_l], isBack: 2 });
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
      </div>
    );
  };

  renderClassificationMask = (obj = {}) => {
    return (
      <>
        <div className={styles.classification_container}>
          <div className={styles.classification_container_content}>
            {_.map(obj?.dataList || [], _d => {
              return this.renderSelectItem(_d);
            })}
          </div>
          <div className={styles.classification_container_footer}>
            <div
              className={`${styles.ccf_btn} ${styles.ccf_resetbtn}`}
              onClick={this.classificationBtnClick.bind(this, 'reset')}
            >
              重置
            </div>
            <div
              className={`${styles.ccf_btn} ${styles.ccf_successbtn}`}
              onClick={this.classificationBtnClick.bind(this, 'success')}
            >
              确认
            </div>
          </div>
        </div>
        <div
          className={styles.classification_container_mask}
          onClick={this.classificationClick.bind(this, { type: 'mask' })}
        />
      </>
    );
  };

  renderProjectScreen = () => {
    const { allDataObj = {}, classification = {}, activeClassification = {} } = this.state;
    const { checkType = '' } = this.props;
    return (
      <div className={styles.content_project}>
        <div className={styles.content_project_header}>
          {this.renderH3Title({ val: '分类筛选' })}
          <div className={styles.cph_box}>
            {checkType !== 'radio' ? this.renderSelectItem(this.allProject) : null}
            {_.map(
              Object.values(classification || {})
                .filter(_c => _c?.code !== CLASSIFICATION_ENUM.xiangmu.code)
                .sort((a, b) => a.sort - b.sort),
              _c => {
                return (
                  <div className={styles.cph_box_slide} key={_c?.code}>
                    {checkType === 'radio' ||
                    (checkType !== 'radio' && _c?.code !== 'projectType') ? (
                      <div
                        className={`${styles.cbs_slide} ${
                          _c?.isShowOpen ? styles.cbs_slide_sq : ''
                        }`}
                        onClick={this.classificationClick.bind(this, _c)}
                      >
                        <span className={styles.selectSlide_text}>{_c?.name || ''}</span>
                        <img
                          src={ImageRes.back}
                          className={`${styles.selectSlide_del} ${
                            _c?.isShowOpen ? styles.selectSlide_del_sq : ''
                          }`}
                        />
                      </div>
                    ) : null}
                    {activeClassification?.code === _c?.code
                      ? this.renderClassificationMask(_c)
                      : null}
                  </div>
                );
              },
            )}
          </div>
        </div>
        {this.renderSearchList({
          val: '项目列表',
          code: 'project',
          num: Object.values(allDataObj || {}).filter(
            _a => _a?.role === CLASSIFICATION_ENUM.xiangmu.code,
          )?.length,
        })}
      </div>
    );
  };

  render() {
    const {
      pageType = '',
      classificationData = {},
      isShowSearch,
      classificationLoading,
    } = this.state;
    const { requestAddress = {} } = this.props;

    return (
      <div className={styles.search_container}>
        <div className={styles.search_container_header}>
          {!isShowSearch ? (
            <>
              <div className={styles.sch_filterbox} onClick={this.showSearch.bind(this, true)}>
                {Object.keys(classificationData)?.length ? (
                  _.map(
                    Object.values(classificationData || {}).sort((a, b) => a.sort - b.sort),
                    (_c, _i) => {
                      return this.renderSelectItem({ ...(_c || {}), isBack: 1 }, _i);
                    },
                  )
                ) : (
                  <span className={styles.sch_filterbox_tip}>搜索</span>
                )}
              </div>
              <div className={styles.sch_search} onClick={this.showSearch.bind(this, true)}>
                <img src={ImageRes.energy_search} />
              </div>
            </>
          ) : (
            <TRSearch
              requestObj={{
                his: requestAddress?.his || '',
                del: requestAddress?.del || '',
                sea: requestAddress?.sea || '',
              }}
              searchDataFun={this.searchCallBack.bind(this)}
              isFocus={true}
            />
          )}
        </div>
        {classificationLoading ? (
          this.renderLoading()
        ) : (
          <>
            <div className={styles.search_container_content}>
              {pageType === CONTENT_ENUM.ENUM_SEARCHLIST
                ? this.renderSearchList({ val: '搜索列表' })
                : null}
              {pageType === CONTENT_ENUM.ENUM_PROJECT ? this.renderProjectScreen() : null}
            </div>
            <div className={styles.search_container_footer}>
              {pageType === CONTENT_ENUM.ENUM_PROJECT ? (
                <TRButton
                  type="primary"
                  buttonPermissions={[{ menuCode: 1 }]}
                  menuCode={1}
                  ghost={true}
                  disabled={false}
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
                disabled={false}
                buttonPermissions={[{ menuCode: 2 }]}
                menuCode={2}
                onClick={this.editTableFn.bind(this, 'success')}
              >
                确认
              </TRButton>
            </div>
          </>
        )}
      </div>
    );
  }
}

EnergySearchPage.propTypes = {
  menuCode: PropTypes.string,
};
export default EnergySearchPage;
