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
      classificationData: { 1: { val: '211' } }, // 分类筛选
    };
  }

  componentDidMount() {}

  componentWillUnmount() {}

  searchCallBack = () => {};

  // 每一个选择项
  renderSelectItem = (obj = {}, type = '') => {
    return (
      <div className={styles.selectSlide}>
        <span className={styles.selectSlide_text}>{obj?.val || ''}</span>
        {type === 'del' ? (
          <img src={ImageRes.close_fork} className={styles.selectSlide_del} />
        ) : null}
      </div>
    );
  };

  render() {
    const { pageType = '', classificationData = {} } = this.state;
    const { requestAddress = {} } = this.props;
    return (
      <div className={styles.search_container}>
        <div className={styles.search_container_header}>
          {pageType === CONTENT_ENUM.ENUM_PROJECT ? (
            <>
              <div className={styles.sch_filterbox}>
                {_.map(Object.keys(classificationData || {}), _c => {
                  return this.renderSelectItem(classificationData[_c] || {});
                })}
              </div>
              <div className={styles.sch_search}>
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
