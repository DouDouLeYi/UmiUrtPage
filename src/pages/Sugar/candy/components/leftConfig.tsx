/*
 * @Author leecmm
 * @Date 2022-02-21 12:52:05
 * @FilePath /Users/yangli/topology-react/src/sugar/components/leftConfig.tsx
 */
import React, { useState } from 'react';
import styles from './index.less';
import {
  SysAssembly,
  AssemblyListProps,
  AssemblyItemProps,
} from '@/pages/Sugar/candy/core/assembly';
import { dragEventResolve } from '@/pages/Sugar/candy/core/crossDrag';

function LeftConfig() {
  const [expandObj, setExpandObj] = useState<any>({});
  const onExpandClick = (name: string, isOpen: boolean) => {
    setExpandObj({ ...expandObj, [name]: !(isOpen ?? true) });
  };
  return (
    <div className={styles.ly_left_render}>
      {SysAssembly.map((m) => {
        const isExpand = expandObj[m.name] ?? true;
        return (
          <div className={styles.ly_left_render_group} key={m.name}>
            <div
              className={styles.ly_left_render_group_header}
              onClick={() => {
                onExpandClick(m.name, isExpand);
              }}
            >
              <i className="iconfont icon-cube" />
              <span className={styles.ly_left_render_group_header_title}>{m.name}</span>
              <i className={`iconfont ${isExpand ? 'icon-angle-down' : 'icon-angle-right'}`} />
            </div>
            <div className={styles.ly_left_render_group_list}>
              {true === isExpand
                ? m?.list.map((n) => {
                    return (
                      <div
                        key={n.icon}
                        // @ts-ignore
                        {...dragEventResolve(n)}
                        className={styles.ly_left_render_group_list_item}
                      >
                        <i className={`iconfont ${n.icon}`} title={n.name} />
                      </div>
                    );
                  })
                : null}
            </div>
          </div>
        );
      })}
      <div style={{ height: '60px' }} />
    </div>
  );
}

export default LeftConfig;
