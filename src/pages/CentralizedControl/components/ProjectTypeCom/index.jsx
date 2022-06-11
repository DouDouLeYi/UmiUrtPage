import React from 'react';
import styles from './index.less';

const tabsEnum = [
  {
    name: '风电',
    key: 'fd',
  },
  {
    name: '光伏',
    key: 'gf',
  },
];

class ProjectType extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      tabs: [...(props?.tabs || tabsEnum)],
      activeTab: { ...(props?.activeProject || tabsEnum[0]) },
    };
  }

  projectClick = (obj = {}) => {
    if (obj?.key === this.state.activeTab?.key) return;
    this.props?.projectChange && this.props?.projectChange(obj);
    this.setState({
      activeTab: obj,
    });
  };

  render() {
    const { tabs, activeTab } = this.state;
    return (
      <div className={styles.container}>
        {tabs?.map((t) => {
          return (
            <div
              className={`${styles.container_slide} ${
                activeTab?.key === t?.key ? styles.container_activeSlide : ''
              }`}
              key={t?.key}
              onClick={this.projectClick.bind(this, t)}
            >
              {t?.name || ''}
            </div>
          );
        })}
      </div>
    );
  }
}
export default React.memo(ProjectType);
