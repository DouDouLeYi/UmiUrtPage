import React from 'react';
import _ from 'lodash';
import styles from './index.less';
import hocModal from '@/components/ModalHoc';
import EquipmentSecondLevel from '@/pages/PhotovoltaicPV/components/EquipmentSecondLevel';
import { Tooltip } from 'antd';
import { ImageRes } from '@/assets/img/control/index';
import { connect } from 'dva';
import { getChildAsset } from '@/services/monitoring';
import { EQUIPMENT_STATUS_INFO, STATION_URL_ENUM } from '@/pages/helper';

const RenderTableTd = ({ val, tdClick, clickObj, deptList, dispatch, stationType }) => {
  const emptyText = '- -';
  var timeOut = null;

  const _flotationRender = () => {
    const { column = {}, row = {} } = val;
    const stringSlide = (row?.assetList || []).filter(
      (_a) => column?.code === _a?.assetInfo?.indexNum,
    )[0];
    const { assetInfo = {}, modelInfo = [] } = stringSlide || {};
    const { assetName = emptyText, statusDesc = emptyText } = assetInfo || {};
    return stringSlide ? (
      <div className={styles.tooltip}>
        <div className={styles.tooltip_top}>
          <span className={styles.tooltip_top_name}>{assetName || emptyText}</span>
          <span className={styles.tooltip_top_status}>
            (<span>{statusDesc || emptyText}</span>)
          </span>
        </div>
        <div className={styles.tooltip_bottom}>
          {_.map(modelInfo?.sort((a, b) => a?.sort - b?.sort) || [], (_m) => {
            return (
              <div className={styles.tooltip_bottom_slide} key={_m?.key}>
                <span>{_m?.name || emptyText}:</span>
                <span>
                  {assetInfo[_m?.key] || emptyText}
                  {_m?.unit || emptyText}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    ) : null;
  };

  const doubleClickF = async () => {
    clearTimeout(timeOut);
    const { column = {}, row = {} } = val;
    const stringSlide = (row?.assetList || []).filter(
      (_a) => column?.code === _a?.assetInfo?.indexNum,
    )[0];
    const assetInfo = {
      ...(val?.row?.assetList.filter((_a) => _a?.assetInfo?.indexNum === val?.column?.code)[0]
        ?.assetInfo || {}),
    };
    if (stringSlide && val?.column?.isClick) {
      tdClick &&
        tdClick({
          ...(val || {}),
          assetInfo: {
            ...(val?.row?.assetList.filter((_a) => _a?.assetInfo?.indexNum === val?.column?.code)[0]
              ?.assetInfo || {}),
          },
        });
      dispatch({
        type: 'PhotovoltaicTVMqtt/onChangeData', //dva存进首页选中的设备数据
        payload: {
          firstEquipment: assetInfo,
        },
      });
      const { deptNum = '', assetNum = '', assetType = '', assetName = '' } = assetInfo;
      const _nowDept = _.find(deptList, (item) => item.deptNum === deptNum);
      const response = await getChildAsset(STATION_URL_ENUM[stationType], {
        assetNum,
        systemType: assetType,
        viewId: 1,
      });
      const firstParent = response.parentMessage[0].assetName || ''; //第一个父级

      const crumbsArr = response.parentMessage?.length
        ? _.map(response.parentMessage, (item) => ({
            name: item.assetName,
            id: item.assetNum,
            data: item,
          }))
        : [];

      hocModal.show(
        {
          title: `${_nowDept?.deptName || ''}#${firstParent || assetName}`,
          closeIcon: ImageRes.close,
          type: 'realTime',
          paramData: '',
          firstEquipment: crumbsArr?.length > 1 ? crumbsArr[0]?.data : assetInfo,
          crumbsArr:
            crumbsArr?.length > 2
              ? crumbsArr.slice(1)
              : crumbsArr.slice(crumbsArr.length - 1) || [],
        },
        EquipmentSecondLevel,
      );
    }
  };

  const titleRender = () => {
    let isCheck = !Object.keys(clickObj || {})?.length
      ? true
      : clickObj?.row === val?.rowIndex &&
        clickObj?.col === val?.column?.code &&
        val?.row?.assetInfo?.deptNum === clickObj?.deptNum;
    return isCheck ? _flotationRender() : null;
  };

  let count = 0;
  const click = () => {
    count++;
    const { column = {}, row = {} } = val;
    timeOut = setTimeout(() => {
      if (count === 1) {
        const stringSlide = (row?.assetList || []).filter(
          (_a) => column?.code === _a?.assetInfo?.indexNum,
        )[0];
        if (stringSlide && val?.column?.isClick) {
          tdClick &&
            tdClick({
              ...(val || {}),
              assetInfo: {
                ...(val?.row?.assetList.filter(
                  (_a) => _a?.assetInfo?.indexNum === val?.column?.code,
                )[0]?.assetInfo || {}),
              },
            });
        }
      } else {
        doubleClickF();
        count = 0;
      }
    }, 500);
  };

  return (
    <Tooltip
      title={titleRender()} //浮窗展示内容 未选中状态不允许展示弹窗
      color="#323539"
      overlayClassName={styles.overtooltip} //类名显示
      getPopupContainer={(triggerNode) => triggerNode.parentNode} //是浮窗显示于父节点
      destroyTooltipOnHide={true} //关闭销毁元素
      placement="rightTop"
    >
      <td
        {...(val?.tdProps || {})}
        className={`
          ${styles.string_table_td}
          ${val?.column?.code === 'assetName' ? styles.flex_td : '1'}
          ${
            Object.keys(clickObj || {})?.length
              ? clickObj?.row === val?.rowIndex &&
                clickObj?.col === val?.column?.code &&
                val?.row?.assetInfo?.deptNum === clickObj?.deptNum
                ? styles.string_table_Checktd
                : styles.string_table_noChecktd
              : ''
          }
          ${
            Object.keys(clickObj || {})?.length
              ? clickObj?.row === val?.rowIndex &&
                val?.column?.code === 'assetName' &&
                styles.string_table_nameChecktd
              : ''
          }
        `}
        style={{
          ...(val?.tdProps?.style || {}),
          background: val?.rowIndex % 2 ? '#2d3134' : '',
        }}
        // onDoubleClick={doubleClickF}
        onClick={click}
      >
        {val?.column?.code === 'assetName' ? (
          <span
            className={styles.stt_bigCircular}
            style={{
              background: `${
                EQUIPMENT_STATUS_INFO[val?.row?.parentAssetInfo?.status]?.statusColor ||
                EQUIPMENT_STATUS_INFO.run.statusColor
              }80`,
            }}
          >
            <span
              className={styles.stt_smallCircular}
              style={{
                background:
                  EQUIPMENT_STATUS_INFO[val?.row?.parentAssetInfo?.status]?.statusColor ||
                  EQUIPMENT_STATUS_INFO.run.statusColor,
              }}
            />
          </span>
        ) : null}
        <span
          style={{
            color:
              EQUIPMENT_STATUS_INFO[
                val?.row?.assetList.filter((_a) => _a?.assetInfo?.indexNum === val?.column?.code)[0]
                  ?.assetInfo?.status
              ]?.statusColor || '#FFFFFF',
            background:
              clickObj?.row === val?.rowIndex &&
              clickObj?.col === val?.column?.code &&
              val?.row?.assetInfo?.deptNum === clickObj?.deptNum
                ? `${
                    EQUIPMENT_STATUS_INFO[
                      val?.row?.assetList.filter(
                        (_a) => _a?.assetInfo?.indexNum === val?.column?.code,
                      )[0]?.assetInfo?.status
                    ]?.statusColor || '#FFFFFF'
                  }40`
                : '',
          }}
        >
          {val?.column?.code === 'assetName'
            ? val?.row[val?.column?.code]
            : (val?.row?.assetList || []).filter(
                (_a) => val?.column?.code === _a?.assetInfo?.indexNum,
              )[0]?.assetInfo?.current || '-'}
        </span>
      </td>
    </Tooltip>
  );
};

export default connect(({ PhotovoltaicTV }) => ({
  deptList: PhotovoltaicTV?.deptList || [], //所有场站信息
}))(RenderTableTd);
