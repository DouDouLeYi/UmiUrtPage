import styles from './index.less';
import { useTRState, useStaticState } from '#/utils/trHooks';
import { toggleFull, isFullscreen } from '@/tool/utils/useFullscreen';
import { toolIcon, setOptions } from './helper';
import { createFromIconfontCN } from '#/utils/antdIcons';
import React, { forwardRef, useImperativeHandle } from 'react';
import cls from 'classnames';
import { Map_Icon_Url } from '../config';

const FudgeTool = forwardRef(
  (
    {
      mapConfig,
      options,
      external = [],
      externalAfter = [],
      onFudgeHandle,
      toolStyle = {},
      isIconLinear = true,
    },
    ref,
  ) => {
    const staticState = useStaticState({
      toolList: setOptions(options),
      MyIcon: createFromIconfontCN({
        scriptUrl: Map_Icon_Url,
      }),
    });
    const [state, setState] = useTRState({
      _isFull: false,
      highlightObj: {},
    });
    useImperativeHandle(ref, () => {
      return {
        onChangeHighlight,
      };
    });
    const _onFullscreenchange = () => {
      setState({
        _isFull: isFullscreen(),
      });
    };
    const onTool = (item) => {
      if (item.type === 'fullscreen') {
        let content = document.getElementById('fudge_map');
        if (content) {
          const _isFull = toggleFull(content);
          mapConfig?.handleTool(item.type, { _isFull });
        }
      } else {
        mapConfig?.handleTool(item.type);
      }
      const highlightObj = { ...state.highlightObj };
      if (item.isHighlight) {
        onChangeHighlight(item.type, highlightObj[item.type] !== undefined);
      }
      onFudgeHandle?.(item.type);
    };
    const onChangeHighlight = (type, delFlag = true) => {
      setState({
        highlightObj: delFlag
          ? _.omit(state.highlightObj, [type])
          : { ...state.highlightObj, [type]: true },
      });
    };
    const onIcon = (j) => {
      return (
        <>
          {j.map((k, _i) => {
            const item = toolIcon[k] ?? k;
            return (
              <div onClick={() => onTool(item)} key={`${item.type}_${_i}`} className={styles.icon}>
                {iconItem(item)}
              </div>
            );
          })}
        </>
      );
    };

    const iconItem = (item) => {
      if (item.type === 'fullscreen') {
        if (state._isFull) return <item.fullIcon style={{ fontSize: '18px' }} />;
        return <item.notFullIcon style={{ fontSize: '18px' }} />;
      } else {
        if (item.iconType === 'img') {
          return (
            <img src={item.icon} style={{ width: '14px', height: '14px', userSelect: 'none' }} />
          );
        } else if (item.iconType === 'url') {
          return (
            <staticState.MyIcon
              type={item.icon}
              style={{ color: state.highlightObj?.[item.type] ? '#26cbff' : '' }}
            />
          );
        } else if (item.iconType === 'text') {
          return <span>{item.text}</span>;
        }
        return (
          <item.icon
            icon={item.iconImg}
            style={{ fontSize: '18px', color: state.highlightObj?.[item.type] ? '#26cbff' : '' }}
          />
        );
      }
    };
    return (
      <div className={styles.fudgeTool} style={toolStyle ?? {}}>
        {external?.length
          ? external.map((j, i) => {
              return (
                <div
                  key={`external-${i}`}
                  className={cls({
                    [styles.fudgeTool_icon]: true,
                    [styles.background_linear]: isIconLinear,
                  })}
                >
                  {onIcon(j)}
                </div>
              );
            })
          : null}
        {Object.keys(staticState.toolList).map((k) => {
          return (
            <div
              key={k}
              className={cls({
                [styles.fudgeTool_icon]: true,
                [styles.background_linear]: isIconLinear,
              })}
            >
              {onIcon(staticState.toolList[k])}
            </div>
          );
        })}
        {externalAfter?.length
          ? externalAfter.map((j, i) => {
              return (
                <div
                  key={`externalAfter-${i}`}
                  className={cls({
                    [styles.fudgeTool_icon]: true,
                    [styles.background_linear]: isIconLinear,
                  })}
                >
                  {onIcon(j)}
                </div>
              );
            })
          : null}
      </div>
    );
  },
);
export default FudgeTool;
