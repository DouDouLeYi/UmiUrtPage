import React from 'react';
import _ from 'lodash';
import styles from './newIndex.less';
import Empty from '#/components/Empty/index';
import TRButton from '#/components/TRButton';
import TRSearch from '@/components/TRSeach';
import { connect } from 'dva';
import { Spin } from 'antd'; //Tooltip
import { HttpCode } from '#/utils/contacts';
import { ImageRes } from '@/assets/img/control/index';
import { CONTENT_ENUM, CLASSIFICATION_ENUM, handleNodes } from './helper'; //handleCheck
import { getDeptType, getDeptList } from './services/index.js';
import PropTypes from 'prop-types';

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

      hoverClassificationProject: {}, // 滑过项目列表
      activeProjectType: {}, // 选中的项目类型
      classificationData: {}, // 分类筛选选中内容
      projectData: {}, // 项目筛选选中内容
      searchProjectData: {}, // 项目筛选选中内容
      allDataObj: {}, // 所有数据源

      renderFilterList: [], // 要展示的项目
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
        return { ..._t, val: _t?.projectType || '', code: _t?.projectCode || '' };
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
    const { activeProjectType = {}, classification = {} } = this.state;
    const params = {
      menuCode: this.props.menuCode || '',
      projectType: activeProjectType?.projectType || '',
    };
    let res = await getDeptList(params, requestAddress?.data || '');
    if (res?.statusCode === HttpCode.SUCCESS) {
      let rj = handleNodes(res?.data || []);
      let _renderFilterList = [];
      _.forEach(Object.keys({ ...(rj?.showDataSets || {}) }), _r => {
        if (rj?.showDataSets[_r]?.role === CLASSIFICATION_ENUM.xiangmu.code) {
          _renderFilterList.push(_r);
        }
      });
      this.setState({
        spinLoading: false,
        classificationLoading: false,
        allDataObj: { ...(rj?.showDataSets || {}) },
        classification: { ...(classification || {}), ...(rj?.dataObj || {}) },
        renderFilterList: _renderFilterList,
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
    this.setState({
      isShowSearch: false,
      projectData: {},
      activeProjectType: {},
      classificationData: {},
    });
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
    const isDel = obj?.type === 'del';
    return (
      <div
        key={obj?.code || id}
        className={`${styles.selectSlide} ${isDel ? styles.activeSelectSlide : ''}`}
      >
        <span className={styles.selectSlide_text}>{obj?.val || ''}</span>
        {isDel ? <img src={ImageRes.close_fork} className={styles.selectSlide_del} /> : null}
      </div>
    );
  };

  classificationClick = (obj = {}) => {
    let _classification = { ...(this.state.classification || {}) };
    if (!Object.keys(obj)?.length) {
      _.forEach(Object.keys(_classification || {}), _c => {
        _classification[_c].isShowOpen = false;
      });
    } else {
      _classification[obj?.code].isShowOpen = !obj?.isShowOpen;
    }
    this.setState({
      classification: _classification,
    });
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
    } = this.state;
    if (spinLoading) return this.renderLoading();
    const _projectData = {
      ...(pageType === CONTENT_ENUM.ENUM_PROJECT ? projectData || {} : searchProjectData || {}),
    };
    return (
      <div className={styles.content_searchList}>
        <div className={styles.content_searchList_header}>
          {this.renderH3Title(obj)}
          <div className={styles.csh_tip}>符合搜索条件的共有{renderFilterList?.length || 0}条</div>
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
                        return this.renderSelectItem(allDataObj[_l]);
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
          <div className={styles.classification_container_footer} />
        </div>
        <div
          className={styles.classification_container_mask}
          onClick={this.classificationClick.bind(this, {})}
        />
      </>
    );
  };

  renderProjectScreen = () => {
    const { spinLoading, allDataObj = {}, classification = {} } = this.state;
    const { checkType = '' } = this.props;
    if (spinLoading) return this.renderLoading();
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
                    {_c?.isShowOpen ? this.renderClassificationMask(_c) : null}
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
                  _.map(Object.keys(classificationData || {}), (_c, _i) => {
                    return this.renderSelectItem(classificationData[_c] || {}, _i);
                  })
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
