import React from 'react';
import _ from 'lodash';
import styles from './newIndex.less';
import Empty from '#/components/Empty/index';
import TRButton from '#/components/TRButton';
import TRSearch from '@/components/TRSeach';
import { connect } from 'dva';
import { Tooltip } from 'antd';
import { ImageRes } from '@/assets/img/control/index';
import { CONTENT_ENUM } from './helper';

import PropTypes from 'prop-types';

@connect(({ global }) => ({
  menuCode: global?.configure?.menuCode || '',
}))
class EnergySearchPage extends React.Component {
  constructor(props) {
    super(props);
    this.UniqueKey = props.UniqueKey ?? 'deptNum';
    this.COLATION = [
      { title: '项目分类', value: 'projectType' },
      { title: '客户', value: 'companyName' },
      { title: '省份', value: 'region' },
    ];
    this.COLATION_DATA = {};
    let obj = {};
    if (props.selectFiltrate) {
      props.selectFiltrate.forEach((_m, cIndex) => {
        if (!_.isEmpty(_m) && this.COLATION[cIndex]?.value) {
          obj[this.COLATION[cIndex].value] = Object.keys(_m);
        }
      });
    }
    this.state = {
      isMultiple: props.isMultiple ?? false,
      isShowSearch: false, // 是否展示搜索框
      pageType: CONTENT_ENUM.ENUM_PROJECT, // 页面展示的内容
      openKey: '',
      filtrateList: [],
      renderFilterList: [],
      searchSelectIds: [],
      selectIds: props.cIds ?? [],
      dataList: props.selectFiltrate
        ? handleData(obj, this.props.deptList, undefined, true, this.UniqueKey)
        : _.cloneDeep(_.uniqBy(this.props.deptList, this.UniqueKey)),
      selectFiltrate:
        props.selectFiltrate ??
        this.COLATION.map(() => {
          return {};
        }),
      tempSelectFiltrate: {},
    };
    this.handleFiltrate(this.state.dataList);
    if (props.selectFiltrate) {
      this.onFiltrateChange(props.selectFiltrate);
    }
    this._isAll = props.isAll ?? false;
    this.CELL_TAGS = ['companyName', 'region'];
  }
  handleFiltrate(array) {
    if (_.isEmpty(this.COLATION_DATA)) {
      this.COLATION.forEach((m) => (this.COLATION_DATA[m.value] = {}));
    }
    array.forEach((m) => {
      this.COLATION.forEach((n) => {
        let _v = m[n.value] ?? '未知';
        if (_v === '') {
          _v = '未知';
        }
        if (this.COLATION_DATA[n.value][_v ?? '未知']) {
          this.COLATION_DATA[n.value][_v ?? '未知'].push(m);
        } else {
          this.COLATION_DATA[n.value][_v ?? '未知'] = [m];
        }
      });
    });
    this.COLATION = this.COLATION.filter((n) => !_.isEmpty(this.COLATION_DATA[n.value]));
  }
  searchCallBack() {}
  // 大标题
  renderH3Title = (slide = {}) => {
    return (
      <div className={styles.title_h3}>
        {slide?.val || ''}
        {slide.num ? <span className={styles.title_h3_num}>（{slide.num || 0}）</span> : null}
      </div>
    );
  };

  renderSelectItem = (obj, isActive, onCall, onDel) => {
    return (
      <Tooltip placement="topLeft" title={obj || ''} overlayStyle={{ fontSize: 12 }} key={obj}>
        <div
          className={`${styles.selectSlide} ${
            isActive ? styles.activeSelectSlide : styles.selectSlide
          }`}
          onClick={(e) => {
            if (onDel) {
              e.stopPropagation();
            }
            onCall && onCall();
          }}
        >
          <span className={styles.selectSlide_text}>{obj || ''}</span>
          {onDel ? (
            <img
              src={ImageRes.close_fork}
              className={styles.selectSlide_del}
              onClickCapture={() => onDel()}
            />
          ) : null}
        </div>
      </Tooltip>
    );
  };

  renderClassificationMask = (value, index) => {
    const { selectFiltrate, filtrateList, tempSelectFiltrate } = this.state;
    const array =
      filtrateList.length > 0 ? filtrateList : Object.keys(this.COLATION_DATA[value] || {});
    return (
      <React.Fragment>
        <div className={styles.classification_container}>
          <div className={styles.classification_container_content}>
            {_.map(array, (_d) => {
              const isActive = tempSelectFiltrate[_d] ?? false;
              return this.renderSelectItem(_d, isActive, () => {
                let _obj = { ...tempSelectFiltrate };
                if (isActive) {
                  _obj = _.omit(_obj, [_d]);
                } else {
                  _obj[_d] = !isActive;
                }
                this.setState({ tempSelectFiltrate: _obj });
              });
            })}
          </div>
          <div className={styles.classification_container_footer}>
            <div
              className={`${styles.ccf_btn} ${styles.ccf_resetbtn}`}
              onClick={() => {
                this.setState({ tempSelectFiltrate: {} });
              }}
            >
              重置
            </div>
            <div
              className={`${styles.ccf_btn} ${styles.ccf_successbtn}`}
              onClick={() => {
                let sFilter = selectFiltrate.map((m, cIndex) => {
                  if (cIndex > index) return {};
                  if (cIndex === index) return _.cloneDeep(this.state.tempSelectFiltrate);
                  return m;
                });
                this.onFiltrateChange(sFilter);
              }}
            >
              确认
            </div>
          </div>
        </div>
        <div
          className={styles.classification_container_mask}
          onClick={() => {
            this.setState({ openKey: '', filtrateList: [], tempSelectFiltrate: {} });
          }}
        />
      </React.Fragment>
    );
  };
  onFiltrateChange(sFilter) {
    let obj = {};
    sFilter.forEach((_m, cIndex) => {
      if (!_.isEmpty(_m) && this.COLATION[cIndex]?.value) {
        obj[this.COLATION[cIndex].value] = Object.keys(_m);
      }
    });
    this.setState({
      tempSelectFiltrate: {},
      openKey: '',
      selectIds: [],
      dataList: handleData(obj, this.props.deptList, undefined, true, this.UniqueKey),
      filtrateList: [],
      selectFiltrate: sFilter,
    });
  }
  renderResemble = (item = {}, index) => {
    const { selectFiltrate } = this.state;
    const isShowOpen = this.state.openKey === item.value;
    const isActive = !_.isEmpty(selectFiltrate[index]);
    return (
      <div key={item.value} className={styles.cph_box_slide}>
        <div
          className={`${styles.cbs_slide} ${styles.cbs_slide_r} ${
            isActive ? styles.cbs_slide_active : ''
          }`}
          onClick={() => {
            let obj = {};
            if (index > 0) {
              this.state.selectFiltrate.forEach((_m, cIndex) => {
                if (cIndex < index && !_.isEmpty(_m) && this.COLATION[cIndex]?.value) {
                  obj[this.COLATION[cIndex].value] = Object.keys(_m);
                }
              });
            }
            this.setState({
              openKey: item.value,
              filtrateList:
                index > 0 ? handleData(obj, this.props.deptList, item, false, this.UniqueKey) : [],
              tempSelectFiltrate: _.cloneDeep(selectFiltrate[index] ?? {}),
            });
          }}
        >
          <span className={styles.selectSlide_text}>{item?.title || ''}</span>
          <img
            src={ImageRes.back}
            className={`${styles.selectSlide_del} ${isShowOpen ? styles.selectSlide_del_sq : ''}`}
          />
        </div>
        {isShowOpen ? this.renderClassificationMask(item.value, index) : null}
      </div>
    );
  };
  renderSearchList(obj) {
    const { isMultiple, pageType } = this.state;
    const list = obj.dataList ?? [];
    const checkList =
      pageType === CONTENT_ENUM.ENUM_PROJECT ? this.state.selectIds : this.state.searchSelectIds;
    return (
      <div className={styles.content_searchList}>
        <div className={styles.content_searchList_header}>
          {this.renderH3Title(obj)}
          {pageType === CONTENT_ENUM.ENUM_SEARCHLIST ? (
            <div className={styles.csh_tip}>符合搜索条件的共有{list?.length || 0}条</div>
          ) : null}
        </div>
        <div className={styles.content_searchList_wrap}>
          {list?.length ? (
            <div className={styles.csw_list}>
              {list.map((slide) => {
                const isHas = checkList.includes(slide[this.UniqueKey]);
                return (
                  <div
                    key={slide[this.UniqueKey]}
                    className={`${styles.csw_slide} ${isHas ? styles.csw_activeSlide : ''}`}
                    onClick={() => {
                      let org = {};
                      if (pageType === CONTENT_ENUM.ENUM_PROJECT) {
                        if (!isMultiple) {
                          org.selectIds = [slide[this.UniqueKey]];
                        } else {
                          org.selectIds = isHas
                            ? checkList.filter((n) => n !== slide[this.UniqueKey])
                            : [...checkList, slide[this.UniqueKey]];
                        }
                      }
                      if (pageType === CONTENT_ENUM.ENUM_SEARCHLIST) {
                        if (!isMultiple) {
                          org.searchSelectIds = [slide[this.UniqueKey]];
                        } else {
                          org.searchSelectIds = isHas
                            ? checkList.filter((n) => n !== slide[this.UniqueKey])
                            : [...checkList, slide[this.UniqueKey]];
                        }
                      }
                      this.setState({
                        ...org,
                      });
                    }}
                  >
                    <span>{slide?.deptName || ''}</span>
                    <div className={styles.csw_slide_label}>
                      {this.CELL_TAGS.map((_tag) => {
                        if (!slide[_tag]) return <div key={`${slide[this.UniqueKey]}${_tag}`} />;
                        return this.renderSelectItem(slide[_tag] || '');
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
  }
  renderProjectScreen() {
    const { dataList } = this.state;
    return (
      <div className={styles.content_project}>
        <div className={styles.content_project_header}>
          {this.renderH3Title({ val: '分类筛选' })}
          <div className={styles.cph_box}>
            {this.COLATION.map((n, index) => {
              return this.renderResemble(n, index);
            })}
          </div>
        </div>
        {this.renderSearchList({
          val: '项目列表',
          num: dataList?.length || 0,
          dataList,
        })}
      </div>
    );
  }
  //***************搜索相关
  searchCallBack = (obj = {}) => {
    if (!obj?.record) {
      return;
    }
    this.setRenderFilterList(obj);
  };
  setRenderFilterList = (obj = {}) => {
    let array = this.props.deptList.filter((m) => {
      return Object.values(m).join('').includes(obj.record);
    });
    this.setState({
      searchSelectIds: [],
      renderFilterList: _.uniqBy(array, this.UniqueKey),
      pageType: CONTENT_ENUM.ENUM_SEARCHLIST,
    });
  };
  showSearch = (bool) => {
    this.setState({
      isShowSearch: this.state.pageType === CONTENT_ENUM.ENUM_SEARCHLIST ? true : bool,
    });
  };
  onDone() {
    const { pageType = '', selectIds, searchSelectIds, selectFiltrate } = this.state;
    let cIds = pageType === CONTENT_ENUM.ENUM_SEARCHLIST ? searchSelectIds : selectIds;
    let isTempAll = false;
    if (!this._isAll && cIds.length === 0) return;
    if (this._isAll && cIds.length === 0) {
      cIds = _.uniq(this.props.deptList.map((n) => n[this.UniqueKey]));
      isTempAll = true;
    }
    let params = {};
    params.checkList = _.uniqBy(
      this.props.deptList.filter((n) => cIds.includes(n[this.UniqueKey])),
      this.UniqueKey,
    );
    params.selectFiltrate = _.cloneDeep(selectFiltrate);
    params.cIds = isTempAll ? [] : _.cloneDeep(cIds);
    this.props?.closeModal && this.props?.closeModal(params);
  }
  render() {
    const { pageType = '', selectIds, isShowSearch, selectFiltrate, renderFilterList } = this.state;
    const { requestAddress = {}, searchParams = {} } = this.props;
    return (
      <div className={styles.search_container}>
        <div className={styles.search_container_header}>
          {!isShowSearch ? (
            <React.Fragment>
              <div className={styles.sch_filterbox} onClick={this.showSearch.bind(this, true)}>
                {selectFiltrate.map((m, index) => {
                  return Object.keys(m).map((n) => {
                    return this.renderSelectItem(n, true, undefined, () => {
                      this.onFiltrateChange(
                        selectFiltrate.map((_val, cIndex) => {
                          if (cIndex === index) return _.omit(_val, [n]);
                          return _val;
                        }),
                      );
                    });
                  });
                })}
              </div>
              <div className={styles.sch_search}>
                <img src={ImageRes.energy_search} />
              </div>
            </React.Fragment>
          ) : (
            <TRSearch
              globalParams={searchParams}
              requestObj={{
                his: requestAddress?.his || '',
                del: requestAddress?.del || '',
                sea: requestAddress?.sea || '',
              }}
              searchDataFun={this.searchCallBack.bind(this)}
              showSearch={this.showSearch.bind(this)}
              isV2={true}
              isFocus={true}
            />
          )}
        </div>
        <div className={styles.search_container_content}>
          {pageType === CONTENT_ENUM.ENUM_SEARCHLIST
            ? this.renderSearchList({ val: '搜索列表', dataList: renderFilterList })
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
              disabled={!selectIds.length}
              onClick={() => {
                this.setState({ selectIds: [] });
              }}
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
              onClick={() => {
                this.setState({
                  searchSelectIds: [],
                  pageType: CONTENT_ENUM.ENUM_PROJECT,
                  isShowSearch: false,
                  renderFilterList: [],
                });
              }}
            >
              取消
            </TRButton>
          ) : null}
          <TRButton
            type="primary"
            buttonPermissions={[{ menuCode: 2 }]}
            menuCode={2}
            onClick={() => {
              this.onDone();
            }}
          >
            确认
          </TRButton>
        </div>
      </div>
    );
  }
}

EnergySearchPage.propTypes = {
  menuCode: PropTypes.string,
};
export default EnergySearchPage;

function handleData(filterObj, list, item, isList, UniqueKey) {
  let array = _.cloneDeep(list);
  Object.keys(filterObj).forEach((val) => {
    array = array.filter((_m) => {
      const arr = filterObj[val] ?? [];
      let _val = _m[val] ?? '未知';
      if (_val === '') {
        _val = '未知';
      }
      if (arr.length > 0) return arr.includes(_val);
      return true;
    });
  });
  if (!isList) {
    array = _.uniq(array.map((n) => n[item.value] ?? '未知'));
  } else {
    array = _.uniqBy(array, UniqueKey);
  }
  return array;
}
