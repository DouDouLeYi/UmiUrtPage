import React, { forwardRef } from 'react';
import styles from './index.less';
import { useSetState } from 'ahooks';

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

const ProjectType = forwardRef((props) => {
  const [state, setState] = useSetState({
    tabs: [...(props?.tabs || tabsEnum)],
    activeTab: { ...(props?.activeProject || tabsEnum[0]) },
  });

  const projectClick = (obj = {}) => {
    if (obj?.key === state.activeTab?.key) return;
    props?.projectChange && props?.projectChange(obj);
    setState({
      activeTab: obj,
    });
  };

  return (
    <div className={styles.container}>
      {state.tabs?.map((t) => {
        return (
          <div
            className={`${styles.container_slide} ${
              state.activeTab?.key === t?.key ? styles.container_activeSlide : ''
            }`}
            key={t?.key}
            onClick={() => projectClick(t)}
          >
            {t?.name || ''}
          </div>
        );
      })}
    </div>
  );
});
export default ProjectType;
