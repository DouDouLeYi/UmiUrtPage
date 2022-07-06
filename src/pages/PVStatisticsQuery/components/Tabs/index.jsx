import React from 'react';
import cls from 'classnames';
import styles from './index.less';

export default function Tabs({ className, style, currentTab, options = [], onChange }) {
  return (
    <div className={cls(styles.tabs, className)} style={style}>
      {options.map((item) => {
        return (
          <div
            key={item.value}
            className={cls({
              [styles.tabItem]: true,
              [styles.checked]: item.value === currentTab?.value,
            })}
            onClick={() => onChange?.(item)}
          >
            {item.label}
          </div>
        );
      })}
    </div>
  );
}
