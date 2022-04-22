import React, { Fragment, useEffect } from 'react';
import styles from './index.less';
import { MultiGrid } from 'react-virtualized';
import AutoSizer from 'react-virtualized/dist/commonjs/AutoSizer';
import { useSetState, useSize } from 'ahooks';
import {
  DEPT_CODE_ENUM,
  MARKER_LABEL_ICON,
  REVEAL_DATA,
  SecondPagesCodeStyleModal,
  ThemeContext,
} from '@/pages/CentralizedControl/helper';
import { currency } from '@/pages/CentralizedControl/js/currency';
import emitter from '#/utils/events';
import { Tooltip } from 'antd';
import { isEmpty, STATUS_ENUM } from '@/pages/CentralizedControl/components/ModSingel/helper';
import ScheduleStip from '@/pages/CentralizedControl/components/ScheduleStip';
import { createFromIconfontCN } from '#/utils/antdIcons';
import { iconUrl } from '@/pages/helper';
import hocModal from '@/components/ModalHoc';
import { ImageRes } from '@/assets/img/control';
import { sideCodeModal } from '@/pages/CentralizedControl/pages/Side/helper';

const MyIcon = createFromIconfontCN({
  scriptUrl: iconUrl,
});
const ToolTipCom = (props = {}) => {
  let clickBool = false,
    clickTime = null;
  const contextValue = React.useContext(ThemeContext);
  const { assetInfo = {}, selectAsset = '' } = props;

  const handleDoubleTab = () => {
    hocModal.show(
      {
        title: ' ',
        closeIcon: ImageRes.close,
        type: '',
        ...props,
        ...contextValue,
        style: SecondPagesCodeStyleModal?.asset?.style || {},
        activeTab: { ...(sideCodeModal?.asset?.sssj || {}) },
        tabs: { ...(sideCodeModal?.asset || {}) },
        activeAsset: assetInfo,
      },
      assetInfo?.thirdClass === DEPT_CODE_ENUM.G0001
        ? SecondPagesCodeStyleModal?.StationMonitor?.Com
        : SecondPagesCodeStyleModal?.CenterMonitor?.Com,
    );
  };

  const titleRender = () => {
    let eventPerson = assetInfo?.eventObj?.fault
      ? currency?.eventObj[assetInfo?.eventObj?.fault[assetInfo?.eventObj?.fault?.length - 1]]
      : {}; //处理人
    return (
      <div className={styles.GridFloatTool}>
        <div className={styles.martTitle}>
          <div>
            <span style={{ color: STATUS_ENUM[assetInfo?.status]?.color || '' }}>
              {assetInfo?.assetName || ''}
            </span>
            {assetInfo?.eventObj?.limitRun?.length ? (
              <MyIcon
                type={MARKER_LABEL_ICON?.limitRun?.iconName || ''}
                className={styles.allIcon}
                style={{
                  color: MARKER_LABEL_ICON?.limitRun?.color || '',
                  border: `1px solid ${MARKER_LABEL_ICON?.limitRun?.color || ''}`,
                }}
              />
            ) : null}
          </div>
          <div className={styles.martTitle_realState}>{assetInfo?.statusDesc || ''}</div>
        </div>
        <div className={styles.martAllEvent}>
          {Object.keys(assetInfo?.eventObj || {}).map((bal) => {
            const eventCount = assetInfo?.eventObj[bal]?.length || 0;
            return (
              <Fragment key={bal}>
                <div className={styles.martEvent}>
                  <div>
                    <span style={{ background: MARKER_LABEL_ICON[bal]?.color }}>
                      {MARKER_LABEL_ICON[bal]?.name || ''}
                    </span>
                    {eventCount}
                  </div>
                  <div className={styles.martContent}>
                    {currency?.eventObj[assetInfo?.eventObj[bal][eventCount - 1]]?.description ||
                      ''}
                  </div>
                </div>
              </Fragment>
            );
          })}
          {eventPerson?.name ? (
            <div className={styles.martFloatBottom}>
              <div>
                {' '}
                处理人:<span className={styles.martPerson}>{eventPerson?.name || ''}</span>
              </div>
              <div>
                <img src={eventPerson?.avatar || ''} />{' '}
              </div>
            </div>
          ) : null}
        </div>
        <div className={styles.martBottom}>
          {assetInfo?.modelInfo?.map((bal, ind) => {
            return (
              <div className={styles.wind} key={ind || bal?.label}>
                <div>
                  <div>{bal?.name || ''}</div>
                  {['active_power', ' WT51']?.includes(bal?.label) ? (
                    <ScheduleStip val={assetInfo?.powerPercentage || 0} size={'large'} />
                  ) : null}
                </div>
                <div>
                  {isEmpty(assetInfo[bal?.label] || '')}
                  <span>{bal?.unitName || ''}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderText = () => {
    return (
      <span
        onClick={() => {
          if (!assetInfo?.assetNum) return;
          clickTime = setTimeout(() => {
            if (clickBool) {
              clickBool = false;
              clearTimeout(clickTime);
              return;
            }
            props?.handleClick(assetInfo);
          }, 200);
        }}
        onDoubleClick={() => {
          if (!assetInfo?.assetNum) return;
          clickBool = true;
          handleDoubleTab();
        }}
        className={`${styles.windModel} ${
          selectAsset && selectAsset !== assetInfo?.assetNum ? styles.windModelOpc : ''
        } ${!assetInfo?.assetNum ? styles.windModelCur : ''}
        `}
        style={{
          background:
            selectAsset && selectAsset === assetInfo?.assetNum
              ? `${REVEAL_DATA[assetInfo?.status]?.tColor}40` || '#ffffff40'
              : '',
        }}
      >
        {assetInfo?.windModel || '--'}
      </span>
    );
  };

  return (selectAsset && selectAsset !== assetInfo?.assetNum) || !assetInfo?.assetNum ? (
    renderText()
  ) : (
    <Tooltip
      title={() => titleRender()} //浮窗展示内容 未选中状态不允许展示弹窗
      placement="left"
      color="#434343" //背景色
      getPopupContainer={() => document.getElementById('photovoltaicList')}
      overlayClassName={styles.overTooltip} //类名显示
      destroyTooltipOnHide={true} //关闭销毁元素
    >
      {renderText()}
    </Tooltip>
  );
};

const RenderSlide = (props = {}) => {
  const { assetInfo = {}, childList = [], rowInfo = {}, size = {}, selectAsset = '' } = props;

  const { columnIndex, rowIndex, style } = rowInfo,
    { width, ...rest } = style,
    textOpacity = selectAsset && selectAsset !== assetInfo?.assetNum ? 0.4 : 1;
  return (
    <div
      className={styles.bodySlide}
      style={{
        ...rest,
        lineHeight: `${style?.height || 0}px`,
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
        width: `${
          !columnIndex
            ? size?.width * 0.16
            : childList?.length > 14
            ? (size?.width * 0.84) / 14
            : (size?.width * 0.84) / childList?.length
        }px`,
        color: REVEAL_DATA[assetInfo?.status]?.color || '#ffffff',
        background: rowIndex % 2 ? '#272829' : '#2D3134',
        paddingLeft: !columnIndex ? '10px' : 0,
      }}
    >
      {!columnIndex && rowIndex ? (
        <span
          className={styles.first_c}
          style={{
            background: `${REVEAL_DATA[assetInfo?.status]?.tColor || '#ffffff'}50`,
            opacity: textOpacity,
          }}
        >
          <span
            className={styles.nei_c}
            style={{ background: REVEAL_DATA[assetInfo?.status]?.color || '#ffffff' }}
          />
        </span>
      ) : null}
      {columnIndex ? (
        <ToolTipCom {...props} />
      ) : (
        <span
          className={styles.first_parent}
          style={{
            opacity: textOpacity,
          }}
        >
          {assetInfo?.assetName || '--'}
        </span>
      )}
    </div>
  );
};

const GridCom = (props = {}) => {
  const { dataObj = {} } = props;

  const boxRef = React.useRef();
  const GridRef = React.useRef();
  const size = useSize(boxRef);
  const [state, setState] = useSetState({
    assetObj: { ...(currency?.assetObj || {}) },
  });

  const gridGetData = () => {
    setState({
      assetObj: { ...(currency?.assetObj || {}) },
    });
  };

  useEffect(() => {
    emitter.on('onDeptDatas', gridGetData);
    GridRef?.current?.recomputeGridSize();
    return () => {
      emitter.off('onDeptDatas', gridGetData);
    };
  }, [size]);

  const cellRenderer = (obj = {}) => {
    const { columnIndex, key, rowIndex } = obj;
    const parentAsset = Object.keys(dataObj?.childObj || {})[rowIndex],
      childList = Object.keys(dataObj?.childObj[parentAsset] || {}),
      childAsset = columnIndex ? childList[columnIndex - 1] : parentAsset;
    const assetInfo =
      parentAsset === 'column'
        ? {
            ...(dataObj?.childObj[parentAsset][columnIndex] || {}),
            assetName: dataObj?.childObj[parentAsset][columnIndex]?.title || '',
            windModel: dataObj?.childObj[parentAsset][columnIndex]?.title || '',
          }
        : state.assetObj[childAsset] || {};

    return (
      <RenderSlide
        key={key}
        {...props}
        assetInfo={assetInfo}
        childList={childList}
        rowInfo={obj}
        size={size}
      />
    );
  };

  return (
    <div className={styles.grid}>
      {/*<div className={styles.grid_header}>*/}
      {/*  {dataObj?.column?.map((t) => {*/}
      {/*    return (*/}
      {/*      <div*/}
      {/*        className={styles.grid_header_slide}*/}
      {/*        key={t?.dataIndex}*/}
      {/*        style={{*/}
      {/*          width: `${*/}
      {/*            t?.dataIndex === 'title'*/}
      {/*              ? size?.width * 0.16*/}
      {/*              : dataObj?.indexNum > 14*/}
      {/*              ? (size?.width * 0.84) / 14*/}
      {/*              : (size?.width * 0.84) / (dataObj?.indexNum || 0)*/}
      {/*          }px`,*/}
      {/*        }}*/}
      {/*      >*/}
      {/*        {t?.title || ''}*/}
      {/*      </div>*/}
      {/*    );*/}
      {/*  })}*/}
      {/*</div>*/}
      <div className={styles.grid_body} ref={boxRef}>
        <AutoSizer disableHeight>
          {({ width }) => (
            <MultiGrid
              ref={GridRef}
              cellRenderer={cellRenderer}
              columnCount={dataObj?.indexNum || 0}
              columnWidth={(obj) =>
                !obj?.index
                  ? size?.width * 0.16
                  : dataObj?.indexNum > 14
                  ? (size?.width * 0.84) / 14
                  : (size?.width * 0.84) / (dataObj?.indexNum || 0)
              }
              enableFixedColumnScroll
              enableFixedRowScroll
              hideTopRightGridScrollbar
              hideBottomLeftGridScrollbar
              height={200}
              width={width || 0}
              rowCount={Object.keys(dataObj?.childObj || {})?.length || 0}
              rowHeight={32}
              fixedColumnCount={1}
              fixedRowCount={1}
            />
          )}
        </AutoSizer>
      </div>
    </div>
  );
};
export default GridCom;
