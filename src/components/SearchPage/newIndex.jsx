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
    isActive: true,
    ...(this.props.allProject || {}),
  };
  newClassification = {};
  projectListNum = this.props.projectListNum || 0;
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
      classificationPreselectedType: { ...(this.props.classificationPreselectedType || {}) },
      allDataObj: { ...(this.props.allDataObj || {}) }, // 所有数据源

      activeClassificationObj: null,
      hoverClassificationProject: {}, // 滑过项目列表
      activeClassification: {}, // 当前打开的分类类型
      activeProjectType: { ...(this.props.activeProjectType || {}) }, // 选中的项目类型
      classificationData: { ...(this.props.classificationData || {}) }, // 分类筛选选中内容
      projectData: { ...(this.props.projectData || {}) }, // 项目筛选选中内容
      searchProjectData: {}, // 搜索页项目筛选选中内容
      renderFilterList: [], // 要展示的项目
      treeDataList: [], // 初始化树形结构

      allProject: { ...this.allProject },
    };
  }

  componentDidMount() {
    this.newClassification = {};
    if (this.props?.checkType === 'radio') {
      this.getProjectType();
    } else {
      this.getProjectListData('init');
    }
  }

  componentWillUnmount() {
    this.newClassification = {};
  }

  // 请求项目类型
  getProjectType = async () => {
    const { classification = {} } = this.state;
    let res = await getDeptType({}, this.props.requestAddress?.type || '');
    if (res?.statusCode === HttpCode.SUCCESS) {
      let _list = _.map(res?.data || [], (_t) => {
        return {
          ..._t,
          val: _t?.projectType || '',
          code: _t?.projectCode || '',
          role: 'projectType',
        };
      });
      const _classification = {
        ...(classification || {}),
        projectType: {
          ...(classification?.projectType || {}),
          name: '项目分类',
          code: 'projectType',
          sort: 1,
          dataList: _list || [],
        },
      };
      this.setState(
        {
          classificationLoading: false,
          classification: { ...(_classification || {}) },
        },
        () => {
          this.getProjectListData('init');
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
  getProjectListData = async (type = '') => {
    const { requestAddress = {}, renderFilterList = [], classificationData = {} } = this.props;
    const {
      activeProjectType = {},
      classification = {},
      classificationPreselectedType = {},
    } = this.state;
    const params = {
      menuCode: this.props.menuCode || '',
      projectType: activeProjectType?.projectType || '',
    };
    let res = await getDeptList(params, requestAddress?.data || '');
    if (res?.statusCode === HttpCode.SUCCESS) {
      let rj = handleNodes(res?.data || []);
      let _renderFilterList = [],
        _classificationPreselectedType = {
          projectType: { ...(classificationPreselectedType?.projectType || {}) },
        };
      _.forEach(Object.keys({ ...(rj?.showDataSets || {}) }), (_r) => {
        if (rj?.showDataSets[_r]?.role === CLASSIFICATION_ENUM.xiangmu.code) {
          _renderFilterList.push(_r);
        }
      });
      _.forEach(Object.keys({ ...(rj?.dataObj || {}) }), (_r) => {
        _classificationPreselectedType[_r] = { ...(_classificationPreselectedType[_r] || {}) };
      });
      if (
        type === 'init' &&
        !Object.keys(this.props.classification || {})?.length &&
        !Object.keys(this.props.projectData || {})?.length
      ) {
        this.projectListNum = _renderFilterList?.length;
      }
      if (type === 'init' && !Object.keys(classificationData)?.length) {
        this.setState({
          allDataObj: rj?.showDataSets || {},
        });
      }
      this.setState({
        spinLoading: false,
        classificationLoading: false,
        classification:
          type === 'init' && Object.keys(this.props.classification || {})?.length
            ? this.props.classification
            : { ...(classification || {}), ...(rj?.dataObj || {}) },
        renderFilterList:
          type === 'init' && renderFilterList?.length ? renderFilterList : _renderFilterList,
        classificationPreselectedType:
          type === 'init' && Object.keys(this.props.classificationPreselectedType || {})?.length
            ? this.props.classificationPreselectedType
            : _classificationPreselectedType,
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
    // const { pageType = '' } = this.state;
    if (!obj?.record) {
      // this.showSearch(pageType === CONTENT_ENUM.ENUM_SEARCHLIST ? true : false);
      return;
    }
    this.setRenderFilterList(obj);
  };

  setRenderFilterList = (obj = {}) => {
    const { allDataObj = {} } = this.state;
    let list = [];
    _.forEach(
      Object.values(allDataObj)?.filter((_t) => _t?.role === CLASSIFICATION_ENUM.xiangmu.code) ||
        [],
      (_d) => {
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
  showSearch = (bool) => {
    this.setState({
      isShowSearch: this.state.pageType === CONTENT_ENUM.ENUM_SEARCHLIST ? true : bool,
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
    const {
      projectData = {},
      searchProjectData = {},
      pageType = '',
      allProject = {},
      classificationData = {},
    } = this.state;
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

    let _allProject = { ...(allProject || {}) };
    if (checkType !== 'radio') {
      if (Object.keys(classificationData)?.length || Object.keys(_projectData)?.length) {
        _allProject.deptNum = '';
        _allProject.isActive = false;
      } else {
        _allProject.deptNum = 'all';
        _allProject.isActive = true;
      }
    }
    this.setState({
      projectData: { ...(_projectData || {}) },
      allProject: _allProject,
    });
    if (pageType !== CONTENT_ENUM.ENUM_PROJECT) {
      this.setState({
        searchProjectData: { ...(_projectData || {}) },
      });
    }
  };

  threeFun = (
    classificationPreselectedType = {},
    classification = {},
    classificationData = {},
    projectData = {},
  ) => {
    const { allDataObj = {} } = this.state;
    let tmp = {},
      treeData = [...this.state.treeDataList],
      _classification = {
        ...(JSON.stringify(classification) === '{}' ? this.state.classification : classification),
      },
      _projectData = { ...(projectData || {}) },
      _classificationData = { ...(classificationData || {}) };
    // list: 最高级    showCheckList: 已选项
    handleCheck({
      list: !Object.keys(classificationPreselectedType?.kehu || {})?.length
        ? treeData
        : Object.values(classificationPreselectedType?.kehu || {}),
      tmp,
      showCheckList: { ...classificationPreselectedType },
    });
    _.forEach(Object.keys(tmp || {}), (_t) => {
      _classification[_t].dataList = [];
      _.forEach(tmp[_t] || [], (_st) => {
        if (!_classification[_t].dataList?.filter((_cdt) => _cdt?.code === _st)?.length) {
          _classification[_t].dataList.push({
            ...allDataObj[_st],
            isActive: _classificationData[_st]?.isActive,
          });
        }
      });
    });
    _.forEach(Object.keys(_projectData || {}), (_p) => {
      if (!tmp?.xiangmu?.includes(_p)) {
        delete _projectData[_p];
      }
    });
    _.forEach(Object.keys(_classificationData || {}), (_p) => {
      if (
        _classificationData[_p]?.role === CLASSIFICATION_ENUM.shengfen.code &&
        !tmp?.shengfen?.includes(_p)
      ) {
        delete _classificationData[_p];
      }
    });
    return {
      tmp,
      classification: _classification,
      projectData: _projectData,
      classificationData: _classificationData,
    };
  };

  // 页面按钮
  editTableFn = (type = '') => {
    const {
      classificationPreselectedType = {},
      classificationData = {},
      classification = {},
    } = this.state;
    let tmp = this.threeFun(classificationPreselectedType, classification, classificationData);
    if (type === 'cancel') {
      this.setState({
        pageType: CONTENT_ENUM.ENUM_PROJECT,
        isShowSearch: false,
        searchProjectData: {},
        renderFilterList: tmp?.tmp?.xiangmu || [],
      });
    } else if (type === 'success') {
      this.btnSuccess();
    } else if (type === 'reset') {
      this.btnReset('all');
    }
  };

  btnSuccess = () => {
    this.newClassification = {};
    const {
      renderFilterList = [],
      projectData = {},
      classificationData = {},
      activeProjectType = {},
      classification = {},
      classificationPreselectedType = {},
      searchProjectData = {},
      pageType = '',
      allProject = {},
      allDataObj = {},
    } = this.state;
    let _allProject = { ...(allProject || {}) },
      params = {
        projectData: searchProjectData,
        projectListNum: this.projectListNum,
        allDataObj,
        allProject: _allProject,
      };
    if (_allProject?.deptNum === 'all') {
      _allProject.disPlay = 'all';
    }
    if (pageType === CONTENT_ENUM.ENUM_PROJECT) {
      params = {
        renderFilterList,
        projectData: projectData,
        classificationData,
        activeProjectType,
        classification,
        classificationPreselectedType,
        allProject: _allProject,
        allDataObj,
        projectListNum: this.projectListNum,
      };
    }
    this.props?.closeModal && this.props?.closeModal(params);
  };

  btnReset = (type = '') => {
    const {
      classification = {},
      allProject = {},
      classificationPreselectedType = {},
      classificationData = {},
    } = this.state;
    const { checkType = '' } = this.props;
    let _classification = { ...(classification || {}) },
      _classificationPreselectedType = {},
      _allProject = { ...(allProject || {}) };
    this.newClassification = {};
    _.forEach(_classification?.projectType?.dataList || [], (_cp) => {
      _cp.isActive = false;
    });
    if (checkType !== 'radio') {
      _allProject.deptNum = 'all';
      _allProject.isActive = true;
      let tmp = this.threeFun(
        { kehu: {}, xiangmu: {}, shengfen: {} },
        classification,
        classificationData,
      );
      _.forEach(Object.keys(tmp?.classification || {}), (_t) => {
        _.forEach(tmp?.classification[_t]?.dataList || [], (_td) => {
          _td.isActive = false;
        });
      });

      this.setState({
        classification: tmp?.classification || {},
        renderFilterList: tmp?.tmp?.xiangmu || [],
      });
    }
    _.forEach(Object.keys(classificationPreselectedType), (_c) => {
      _classificationPreselectedType[_c] = {};
    });
    this.setState(
      {
        spinLoading: !type,
        isShowSearch: false,
        projectData: {},
        activeProjectType: {},
        classificationData: {},
        activeClassification: {},
        activeClassificationObj: null,
        classificationPreselectedType: _classificationPreselectedType,
        allProject: _allProject,
      },
      () => {
        if (checkType === 'radio') this.getProjectListData();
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

    let _classification = JSON.parse(
        JSON.stringify(
          checkType !== 'radio' && JSON.stringify(this.newClassification) !== '{}'
            ? this.newClassification
            : classification,
        ),
      ),
      _activeClassificationObj = JSON.parse(
        JSON.stringify({
          ...(activeClassificationObj ? activeClassificationObj : classificationData),
        }),
      );
    if (checkType !== 'radio' && JSON.stringify(this.newClassification) !== '{}') {
      _.forEach(Object.values(this.newClassification), (_n) => {
        _.forEach(_n?.dataList || [], (_nd) => {
          if (_nd?.isActive) _activeClassificationObj[_nd?.code] = { ...(_nd || {}) };
        });
      });
    }
    _.forEach(_classification[activeClassification?.code]?.dataList || [], (_c) => {
      if (_c?.code === obj?.code) {
        _c.isActive = !_activeClassificationObj[_c?.code]?.isActive;
      }
      if ((_c?.code !== obj?.code && checkType === 'radio') || !obj?.code) {
        _c.isActive = false;
      }
      if (checkType === 'radio') {
        if (_c?.isActive) _activeClassificationObj[_c?.code] = { ...(_c || {}) };
        else delete _activeClassificationObj[_c?.code];
      }
    });
    if (checkType !== 'radio') {
      if (!obj?.code) {
        _activeClassificationObj = {};
      } else {
        if (!_activeClassificationObj[obj?.code]) {
          _activeClassificationObj[obj?.code] = { ...(obj || {}), isActive: !obj?.isActive };
        } else {
          delete _activeClassificationObj[obj?.code];
        }
      }
    }
    this.newClassification = { ...(_classification || {}) };
    if (obj?.code === 'all' && !obj?.isActive) {
      this.btnReset('all');
    }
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
      classificationPreselectedType = {},
      classificationData = {},
      activeProjectType = {},
      activeClassification = {},
      projectData = {},
      allProject = {},
    } = this.state;
    const { checkType = '' } = this.props;
    let _classificationData = { ...classificationData },
      _classificationPreselectedType = JSON.parse(JSON.stringify(classificationPreselectedType)),
      _projectData = { ...(projectData || {}) },
      _allProject = { ...(allProject || {}) },
      _classification = { ...(this.newClassification || {}) };

    _.forEach(Object.keys(_classification || {}), (_c) => {
      _.forEach(_classification[_c]?.dataList || [], (_d) => {
        if (_d?.isActive) {
          if (!_classificationData[_d?.code]) {
            _classificationData[_d?.code] = {
              ..._d,
              isActive: true,
              sort: Object.keys(_classificationData)?.length + 1,
            };
          }
          _classificationPreselectedType[_d?.role][_d?.code] = _d;
        } else {
          delete _classificationPreselectedType[_d?.role][_d?.code];
          delete _classificationData[_d?.code];
          _.forEach(Object.keys(_classificationData || {}), (_cl) => {
            _classificationData[_cl].sort -= 1;
          });
        }
      });
    });
    const _activeProjectType =
      _classificationPreselectedType?.projectType[
        Object.keys(_classificationPreselectedType?.projectType || {})[0]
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
          let _newProjectData = { ...(this.state.projectData || {}) };
          _.forEach(Object.values(_classificationData || {}), (_cc) => {
            if (
              !_classificationPreselectedType?.kehu[_cc?.code] &&
              _cc?.role === CLASSIFICATION_ENUM.kehu.code
            )
              delete _classificationData[_cc?.code];
            if (
              !_classificationPreselectedType?.shengfen[_cc?.code] &&
              _cc?.role === CLASSIFICATION_ENUM.shengfen.code
            )
              delete _classificationData[_cc?.code];
          });
          _.forEach(Object.keys(_newProjectData), (_p) => {
            if (!this.state.renderFilterList?.includes(_p)) {
              delete _newProjectData[_p];
            }
          });
          this.setState({
            classificationData: _classificationData,
            projectData: _newProjectData,
          });
        },
      );
    }
    let tmp = this.threeFun(
      _classificationPreselectedType,
      _classification,
      _classificationData,
      _projectData,
    );
    _projectData = tmp?.projectData || {};
    _classificationData = tmp?.classificationData || {};
    _classification = tmp?.classification || {};

    if (type === 'success') {
      if (checkType !== 'radio') {
        if (Object.keys(_classificationData)?.length || Object.keys(_projectData)?.length) {
          _allProject.deptNum = '';
          _allProject.isActive = false;
        } else {
          _allProject.deptNum = 'all';
          _allProject.isActive = true;
        }
      }
      this.setState({
        classificationData: _classificationData,
        classificationPreselectedType: _classificationPreselectedType,
        classification: _classification,
        renderFilterList: tmp?.tmp?.xiangmu || [],
        projectData: _projectData,
      });
      this.classificationClick({ type: 'btnSuccess' });
    } else {
      this.selectItemClick();
    }
    this.setState({
      allProject: _allProject,
    });
  };

  projectDeleteClick = (e, obj = {}) => {
    const {
      classificationPreselectedType = {},
      classificationData = {},
      projectData = {},
      classification = {},
      allProject = {},
    } = this.state;
    let _classificationPreselectedType = { ...classificationPreselectedType },
      _classification = { ...classification },
      _projectData = { ...projectData },
      _allProject = { ...allProject },
      _classificationData = { ...classificationData };

    delete _classificationData[obj?.code];
    delete _classificationPreselectedType[obj?.role][obj?.code];
    const isProject = obj?.role === 'projectType';
    if (obj?.role === CLASSIFICATION_ENUM.kehu.code || isProject) {
      _classification[obj?.role]?.dataList?.forEach((_cd) => {
        if (_cd?.code === obj?.code) {
          _cd.isActive = false;
        }
      });
    }
    let tmp = this.threeFun(
      _classificationPreselectedType,
      _classification,
      isProject ? {} : _classificationData,
      _projectData,
    );

    _projectData = tmp?.projectData || {};
    _classificationData = tmp?.classificationData || {};
    _classification = tmp?.classification || {};
    if (!Object.keys(_classificationData)?.length && !Object.keys(this.state.projectData)?.length) {
      _allProject.deptNum = 'all';
      _allProject.isActive = true;
    }
    this.setState(
      {
        classificationData: _classificationData,
        classificationPreselectedType: _classificationPreselectedType,
        classification: _classification,
        renderFilterList: tmp?.tmp?.xiangmu || [],
        projectData: _projectData,
        activeProjectType: {},
        spinLoading: isProject,
        allProject: _allProject,
      },
      () => {
        if (isProject) this.getProjectListData();
      },
    );
    e.stopPropagation();
  };

  // 标题
  renderH3Title = (obj = {}) => {
    return (
      <div className={styles.title_h3}>
        {obj?.val || ''}
        {obj?.code === 'projectType' ? (
          <span className={styles.title_h3_num}>（{this.projectListNum || 0}）</span>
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
    const { activeClassificationObj } = this.state,
      isActive =
        obj?.code === 'all'
          ? obj?.isActive
          : activeClassificationObj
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
          onClick={
            obj?.isDel
              ? (e) => this.projectDeleteClick(e, obj)
              : this.selectItemClick.bind(this, obj)
          }
        >
          <span className={styles.selectSlide_text}>{obj?.val || ''}</span>
          {obj?.isDel ? (
            <img
              src={ImageRes.close_fork}
              className={styles.selectSlide_del}
              onClick={(e) => this.projectDeleteClick(e, obj)}
            />
          ) : null}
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
      classification = {},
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
              {_.map(renderFilterList || [], (_t) => {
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
                      {_.map(slide?.nodes?.filter((_n) => _n !== slide?.code) || [], (_l) => {
                        if (
                          classification?.kehu?.dataList?.length <= 1 &&
                          allDataObj[_l]?.role === CLASSIFICATION_ENUM.kehu.code
                        )
                          return null;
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
            {_.map(obj?.dataList || [], (_d) => {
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
    const {
      allDataObj = {},
      classification = {},
      activeClassification = {},
      classificationPreselectedType = {},
      allProject = {},
    } = this.state;
    const { checkType = '' } = this.props;
    return (
      <div className={styles.content_project}>
        <div className={styles.content_project_header}>
          {this.renderH3Title({ val: '分类筛选' })}
          <div className={styles.cph_box}>
            {checkType !== 'radio' ? this.renderSelectItem(allProject) : null}
            {_.map(
              Object.values(classification || {})
                .filter((_c) => _c?.code !== CLASSIFICATION_ENUM.xiangmu.code)
                .sort((a, b) => a.sort - b.sort),
              (_c) => {
                return (_c?.code !== CLASSIFICATION_ENUM.kehu.code && _c?.code !== 'projectType') ||
                  (_c?.code === CLASSIFICATION_ENUM.kehu.code && _c?.dataList?.length > 1) ||
                  (_c?.code === 'projectType' && _c?.dataList?.length > 1) ? (
                  <div className={styles.cph_box_slide} key={_c?.code}>
                    {checkType === 'radio' ||
                    (checkType !== 'radio' && _c?.code !== 'projectType') ? (
                      <div
                        className={`${styles.cbs_slide} ${styles.cbs_slide_r} ${
                          Object.keys(classificationPreselectedType[_c?.code] || {})?.length
                            ? styles.cbs_slide_active
                            : ''
                        } ${activeClassification?.code === _c?.code ? styles.cbs_slide_sq : ''}`}
                        onClick={this.classificationClick.bind(this, _c)}
                      >
                        <span className={styles.selectSlide_text}>{_c?.name || ''}</span>
                        <img
                          src={ImageRes.back}
                          className={`${styles.selectSlide_del} ${
                            activeClassification?.code === _c?.code ? styles.selectSlide_del_sq : ''
                          }`}
                        />
                      </div>
                    ) : null}
                    {activeClassification?.code === _c?.code
                      ? this.renderClassificationMask(_c)
                      : null}
                  </div>
                ) : null;
              },
            )}
          </div>
        </div>
        {this.renderSearchList({
          val: '项目列表',
          code: 'projectType',
          num: Object.values(allDataObj || {}).filter(
            (_a) => _a?.role === CLASSIFICATION_ENUM.xiangmu.code,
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
      projectData = {},
      searchProjectData = {},
      allProject = {},
      spinLoading,
    } = this.state;
    const { requestAddress = {}, checkType = '' } = this.props;

    const radioIsTrue =
      checkType === 'radio'
        ? !Object.keys(projectData)?.length
        : allProject?.deptNum
        ? false
        : !Object.keys(projectData)?.length && !Object.keys(classificationData)?.length;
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
                      return this.renderSelectItem({ ...(_c || {}), isBack: 1, isDel: true }, _i);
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
              showSearch={this.showSearch.bind(this)}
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
                  disabled={
                    spinLoading
                      ? true
                      : !Object.keys(projectData)?.length &&
                        !Object.keys(classificationData)?.length
                  }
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
                  spinLoading
                    ? true
                    : this.props.isReset
                    ? false
                    : pageType === CONTENT_ENUM.ENUM_SEARCHLIST
                    ? !Object.keys(searchProjectData)?.length
                    : radioIsTrue
                }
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
