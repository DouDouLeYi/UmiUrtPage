import React, { useRef } from 'react';
import { Tooltip } from 'antd';
import style from './index.less';

/**
 *
 * @param {comp} WarpComComponent 传入的组件
 * @param {style} styles  传入的样式
 */
const ToolTipHoc = (WarpComComponent, styles) => {
  return function HOCComponent(props) {
    const wrapRef = useRef();

    const { val = {}, width, height, singelShow, isShowFloat = true, color = '#323539' } = props;

    //浮窗渲染
    const titleRender = () => {
      let isCheck =
        JSON.stringify(singelShow) === '{}'
          ? true
          : singelShow?.assetInfo?.assetNum === val?.assetInfo?.assetNum;
      return isCheck ? wrapRef?.current?._flotationRender() : null;
    };

    const warpRender = () => {
      return val?.renderType === 'table' ? (
        <WarpComComponent {...props} ref={wrapRef} />
      ) : (
        <div className={styles.container} style={{ width: `${width}px`, height: `${height}px` }}>
          <WarpComComponent {...props} ref={wrapRef} />
        </div>
      );
    };

    //矩阵块渲染
    const contentRender = () => {
      if (isShowFloat) {
        return (
          <Tooltip
            title={titleRender()} //浮窗展示内容 未选中状态不允许展示弹窗
            color={color} //背景色
            overlayClassName={style.overtooltip} //类名显示
            getPopupContainer={(triggerNode) =>
              document.getElementById('tooltip') ?? triggerNode.parentNode
            } //是浮窗显示于父节点
            destroyTooltipOnHide={true} //关闭销毁元素
          >
            {warpRender()}
          </Tooltip>
        );
      } else {
        return warpRender();
      }
    };

    return contentRender();
  };
};
export default ToolTipHoc;
