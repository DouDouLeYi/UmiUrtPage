import React, { useRef } from 'react';
import { Tooltip } from 'antd';
import style from './index.less';
import { useSetState } from 'ahooks';
import { ThemeContext } from '@/pages/CentralizedControl/helper';

/**
 *
 * @param {comp} WarpComComponent 传入的组件
 * @param {style} styles  传入的样式
 */
export default function ToolTipHoc(WarpComComponent, styles) {
  return function HOCComponent(props) {
    const [state, setState] = useSetState({
      a: 1,
    });
    const contextValue = React.useContext(ThemeContext);
    const {
      val = {},
      width,
      height,
      singelShow,
      isShowFloat = true,
      color = '#323539',
      popupContainer,
    } = props;
    const wrapRef = useRef();
    //浮窗渲染
    const titleRender = () => {
      let isCheck = val?.assetNum && singelShow === val.assetNum;
      return !singelShow
        ? wrapRef?.current && wrapRef?.current?._flotationRender(val)
        : isCheck
        ? wrapRef?.current && wrapRef?.current?._flotationRender(val)
        : null;
    };
    const warpRender = () => {
      return (
        <div className={styles.container} style={{ width: `${width}px`, height: `${height}px` }}>
          <WarpComComponent {...props} {...contextValue} ref={wrapRef} />
        </div>
      );
    };
    React.useEffect(() => {
      setState({
        a: state.a++,
      });
    }, []);

    //矩阵块渲染
    const contentRender = () => {
      if (isShowFloat) {
        return (
          <Tooltip
            title={titleRender()} //浮窗展示内容 未选中状态不允许展示弹窗
            color={color} //背景色
            mouseEnterDelay={0.3}
            overlayClassName={style.overtooltip} //类名显示
            getPopupContainer={(triggerNode) =>
              popupContainer ? popupContainer : triggerNode.parentNode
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
}
