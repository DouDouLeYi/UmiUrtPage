/*
 * @Author leecmm
 * @Date 2022-02-21 13:14:50
 * @FilePath: /src/pages/Sugar/candy/components/container.tsx
 */
import type { PropsWithChildren, CSSProperties } from 'react';
import React, { useEffect, useRef } from 'react';
import type { UserConfig } from '../../config';
import { containerDragResolve } from '@/pages/Sugar/candy/core/crossDrag';
import type { Options } from '@topology/core';
import styles from './index.less';
import RightClickFloat from './windowFloat/RightClickFloat';
import PreviewFloat from './windowFloat/PreviewFloat';
import type { PAGE_TYPE } from '@/pages/Sugar/helper';
import { OPERATION_TYPE } from '@/pages/Sugar/helper';
import { useSize, useThrottleFn } from 'ahooks';
import emitter from '#/utils/events';

interface ContainerProps {
  context: PAGE_TYPE;
  config: UserConfig;
  editContainerStyle?: CSSProperties;
  previewContainerStyle?: CSSProperties;
  otherTopologyOpts?: Options;
  operationType: OPERATION_TYPE;
  dragMethod?: Function;
}
function Container(props: PropsWithChildren<ContainerProps>) {
  const { editContainerStyle, previewContainerStyle, config, dragMethod } = props;
  const cRef = useRef<HTMLDivElement>(null);
  const size = useSize(cRef);
  useEffect(() => {
    if (cRef.current) {
      config.onInitTopology(
        cRef.current as HTMLElement,
        props.operationType,
        props.otherTopologyOpts ?? {},
      );
    } else {
      config.onDestroyTopology();
    }
    emitter.addListener('onChangeMnue', _onHandleResize);
    document.oncontextmenu = () => false;
    return () => {
      config.onDestroyTopology();
      emitter.removeListener('onChangeMnue', _onHandleResize);
      document.oncontextmenu = () => true;
    };
  }, []);
  const { run } = useThrottleFn(
    () => {
      if ([OPERATION_TYPE.PRIMITIVES, OPERATION_TYPE.UNIT].includes(props.operationType)) {
        config?.topology?.resize();
      } else {
        config?.topology?.fitView(true, 10);
      }
    },
    { wait: 300, leading: false },
  );
  const _onHandleResize = () => {
    run();
  };
  // 页面发生改变
  useEffect(() => {
    if (props.context === 'edit') return;
    if (!size) return;
    run();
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
          {...(dragMethod ? { ...dragMethod() } : { ...containerDragResolve() })}
        />
        <PreviewFloat config={config} />
      </div>
      <RightClickFloat config={config} />
    </React.Fragment>
  );
}

export default Container;
