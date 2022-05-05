/*
 * @Author leecmm
 * @Date 2022-02-21 13:14:50
 * @FilePath /Users/yangli/topology-react/src/sugar/components/container.tsx
 */
import type { PropsWithChildren, CSSProperties } from 'react';
import React, { useEffect, useRef } from 'react';
import type { UserConfig } from '../../config';
import { containerDragResolve } from '@/pages/Sugar/candy/core/crossDrag';
import styles from './index.less';
import RightClickFloat from './windowFloat/RightClickFloat';
import type { PAGE_TYPE } from '@/pages/Sugar/helper';
import { useSize } from 'ahooks';

interface ContainerProps {
  context: PAGE_TYPE;
  config: UserConfig;
  editContainerStyle?: CSSProperties;
  previewContainerStyle?: CSSProperties;
}
function Container(props: PropsWithChildren<ContainerProps>) {
  const { editContainerStyle, previewContainerStyle, config } = props;
  const cRef = useRef<HTMLDivElement>(null);
  const size = useSize(cRef);
  useEffect(() => {
    if (cRef.current) {
      config.onInitTopology(cRef.current as HTMLElement);
    } else {
      config.onDestroyTopology();
    }
    return () => {
      config.onDestroyTopology();
    };
  }, []);
  // 页面发生改变
  useEffect(() => {
    if (props.context === 'edit') return;
    if (!size) return;
    setTimeout(() => {
      config?.topology?.fitView(true, 8);
      // config?.topology?.centerView();
    }, 300);
  }, [size]);
  return (
    <React.Fragment>
      <div
        ref={cRef}
        className={styles.container}
        style={{
          ...(props.context === 'edit' ? editContainerStyle : previewContainerStyle),
        }}
      >
        <div
          id={'sugarContainer'}
          data-mark={'noMove'}
          className={styles.container_mark}
          {...containerDragResolve()}
        />
      </div>
      <RightClickFloat config={config} />
    </React.Fragment>
  );
}

export default Container;
