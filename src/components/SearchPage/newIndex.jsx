import React from 'react';
import _ from 'lodash';
import styles from './newIndex.less';
// import Empty from '#/components/Empty/index';
// import TRButton from '#/components/TRButton';
import TRSearch from '@/components/TRSeach';
import { ImageRes } from '@/assets/img/control/index';
// import { Spin, Tooltip } from 'antd';
import { CONTENT_ENUM } from './helper'; // , handleNodes, handleCheck
// import { getDeptType, getDeptList } from './services/index.js';
// import { HttpCode } from '#/utils/contacts';
// import { ImageRes } from '@/assets/img/control/index';
import { connect } from 'dva';
// import PropTypes from 'prop-types';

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
      pageType: CONTENT_ENUM.ENUM_PROJECT, // 页面展示内容
      isShowSearch: false, // 是否展示搜索框
      classificationData: { 1: { val: '211', type: 'del' } }, // 分类筛选
    };
  }

  componentDidMount() {}

  componentWillUnmount() {}

  searchCallBack = () => {};

  showSearch = () => {
    this.setState({
      isShowSearch: true,
    });
  };

  // 每一个选择项
  renderSelectItem = (obj = {}) => {
    const isDel = obj?.type === 'del';
    return (
      <div className={`${styles.selectSlide} ${isDel ? styles.activeSelectSlide : ''}`}>
        <span className={styles.selectSlide_text}>{obj?.val || ''}</span>
        {isDel ? <img src={ImageRes.close_fork} className={styles.selectSlide_del} /> : null}
      </div>
    );
  };

  render() {
    const { classificationData = {}, isShowSearch } = this.state;
    const { requestAddress = {} } = this.props;
    return (
      <div className={styles.search_container}>
        <div className={styles.search_container_header}>
          {!isShowSearch ? (
            <>
              <div className={styles.sch_filterbox} onClick={this.showSearch.bind(this)}>
                {_.map(Object.keys(classificationData || {}), _c => {
                  return this.renderSelectItem(classificationData[_c] || {});
                })}
              </div>
              <div className={styles.sch_search} onClick={this.showSearch.bind(this)}>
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
            />
          )}
        </div>
      </div>
    );
  }
}
export default EnergySearchPage;
