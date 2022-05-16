import React, { useState, useRef, useImperativeHandle } from 'react';
import styles from './index.less';
import Draught from './TRDraught/index';
import { carouselClass } from './carouselc.js';
import AnimateC from '@/components/Animate';
import { useMount, useHover } from 'ahooks';
import { getMatrixData } from '@/services/centralized';
import { HttpCode } from '#/utils/contacts';
import { LoadingRender, ErrorRender, EmptyRender } from '#/base/TMainBasePage';
import { MATRIX_FAN_OPERATE_ENUM } from '@/pages/Centralized/FanMatrix/TRDraught/helper';
import PropTypes from 'prop-types';
import { draught } from './draught';
import CarouselC from '@/pages/Centralized/FanMatrix/Carousel/index';

const FanMatrix = (props) => {
  const [isFist, onChangeFist] = useState(true);
  const [errMsg, onSetErrMsg] = useState('');
  const [dataList, setDataList] = useState([]);
  const [isShowAni, setShowAni] = useState(1);
  const [flag, setFlag] = useState(1);
  const fanMartrix = useRef(null);
  useHover(() => document.getElementById('monitor'), {
    onEnter: () => {
      props.getData(true);
    },
    onLeave: () => {
      props.getData(false);
    },
  });

  const onInitData = async () => {
    const { globalProps = {}, deptNum } = props;
    let params = {
      code: 'DeptConsoleCode',
      deptNum: deptNum || '',
      viewId: globalProps?.id || '',
    };
    const res = await getMatrixData(params);
    if (res && res.statusCode === HttpCode.SUCCESS) {
      onSetErrMsg('');
      setDataList(res.data || []);
      onChangeFist(false);
      draught.onLoading(false, () => {
        setFlag(flag + 1);
      });
    } else {
      onSetErrMsg(res.message || '获取数据失败');
      onChangeFist(false);
      draught.onLoading(false, () => {
        setFlag(flag + 1);
      });
    }
  };

  const onInit = async () => {
    onChangeFist(true);
    await onInitData();
  };

  useImperativeHandle(props?.childRef, () => ({
    _onInit: () => {
      onInit();
    },
  }));

  const hasScrollbar = (obj = {}) => {
    return obj?.boxRef?.current?.firstChild?.clientHeight > fanMartrix?.current?.clientHeight - 44;
  };

  useMount(async () => {
    await onInit();
  });

  const getViewType = (obj = {}) => {
    let isScroll = hasScrollbar(obj);
    if (
      obj?.viewType === MATRIX_FAN_OPERATE_ENUM.MATRIX_FAN_OPERATE_RECTANGLE &&
      isScroll &&
      !draught?.clickAsset
    ) {
      carouselClass._onChangeShow(true, () => {
        setShowAni(isShowAni + 1);
      });
    } else {
      carouselClass._onChangeShow(false, () => {
        setShowAni(isShowAni + 1);
      });
    }
  };

  const renderAnimate = (cProps) => <CarouselC {...cProps} />;

  if (isFist || errMsg.length)
    return (
      <div className={styles.container}>
        {errMsg.length ? (
          <ErrorRender isDack isBorder={false} message={errMsg} />
        ) : (
          <LoadingRender isDack isBorder={false} />
        )}
      </div>
    );
  if (dataList.length === 0)
    return (
      <div className={styles.container}>
        <EmptyRender isDack isBorder={false} message={'暂无数据'} />
      </div>
    );
  return (
    <div className={styles.container} ref={fanMartrix} id="fanMartrix">
      <Draught
        {...props}
        dataList={dataList}
        getViewType={getViewType}
        changeStatus={props.changeStatus}
      />
      {carouselClass.isShow ? <AnimateC Com={renderAnimate} /> : null}
    </div>
  );
};
FanMatrix.propTypes = {
  getData: PropTypes.func,
  globalProps: PropTypes.object,
  changeStatus: PropTypes.func,
  deptNum: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
};
export default FanMatrix;
