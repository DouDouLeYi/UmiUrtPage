import styles from './index.less';
import React, { useEffect } from 'react';
import { useReactive, useSize } from 'ahooks';
import _ from 'lodash';
import type { batteryType } from './helper';
import { BATTERY_TYPE, BATTERY_TYPE_DEV } from './helper';
import { useStaticState } from '#/utils/trHooks';
import { createFromIconfontCN } from '#/utils/antdIcons';

const Battery = (props: batteryType) => {
  const batteryRef = React.useRef(null);
  const batterySize = useSize(batteryRef);
  const { value = 50, status = '放电' } = props;
  const staticState = useStaticState({
    timer: null,
    MyIcon: createFromIconfontCN({
      scriptUrl: '//at.alicdn.com/t/c/font_2411184_0jobflxi6jd.js', // 在 iconfont.cn 上生成
    }),
    cellH: 0,
  });
  const state = useReactive({
    battColor: '#ffffff',
    batteryPower: 0, // 电池剩余电量取整
    disBatteryPower: 100, // 电池需要充电的电量
    powerScale: 0, // 电量刻度
    disPowerScale: 10, // 未充的刻度
    animationScale: 0,
  });

  useEffect(() => {
    onNoN();
    onStyle();
    if (['充电', '放电'].includes(status)) {
      onTimeout();
    }
    () => {
      clearInterval(staticState.timer);
    };
  }, [value, status]);

  const onTimeout = () => {
    staticState.timer = setInterval(() => {
      if (status === '充电') {
        onCharge();
      } else if (status === '放电') {
        onDischarge();
      } else {
        onNoN();
      }
    }, 1000);
  };
  // 充电
  const onCharge = () => {
    const scale = state.animationScale + 1;
    if (scale > state.disPowerScale) {
      state.animationScale = 0;
    } else {
      state.animationScale = scale;
    }
  };
  // 放电
  const onDischarge = () => {
    const scale = state.animationScale + 1;
    if (scale > 1) {
      state.animationScale = 0;
    } else {
      state.animationScale = scale;
    }
  };
  // 非充非放
  const onNoN = () => {
    clearInterval(staticState.timer);
  };
  const onStyle = () => {
    let batteryPower = _.multiply(_.floor(_.divide(Number(value), 10)), 10); // 电池剩余电量取整
    let disBatteryPower = _.subtract(100, batteryPower); // 电池需要充电的电量
    let powerScale = _.floor(_.divide(Number(value), 10)); // 电量刻度
    let disPowerScale = _.subtract(10, _.floor(_.divide(Number(value), 10))); // 未充的刻度
    if (status === '放电') {
      batteryPower = batteryPower < 10 ? batteryPower : batteryPower - 10;
      disBatteryPower = disBatteryPower > 90 ? disBatteryPower : disBatteryPower + 10;
      powerScale = powerScale < 1 ? powerScale : powerScale - 1;
      disPowerScale = disPowerScale > 9 ? disPowerScale : disPowerScale + 1;
    }

    state.battColor =
      BATTERY_TYPE?.[status]?.batteryColor ?? BATTERY_TYPE?.[status]?.color ?? '#ffffff';
    state.batteryPower = batteryPower;
    state.disBatteryPower = disBatteryPower;
    state.powerScale = powerScale;
    state.disPowerScale = disPowerScale;
    state.animationScale = 0;
  };
  const styleObj: any = {};
  if (batterySize) {
    let mHeight = Math.floor(Math.max(batterySize.height, 40));
    if (Math.floor(mHeight / 1.45) > batterySize.width) {
      mHeight = batterySize.width * 1.45;
    }
    staticState.cellH = Math.max(2, Math.floor((mHeight - 25) / 10));
    mHeight = staticState.cellH * 10 + 30;
    styleObj.width = `${Math.floor(mHeight / 1.45)}px`;
    styleObj.height = `${mHeight}px`;
    styleObj.cWidth = Math.floor(mHeight / 1.45);
    styleObj.border = `${
      BATTERY_TYPE_DEV?.[status]?.statusBorder ?? BATTERY_TYPE_DEV?.['放电'].statusBorder
    } `;
  }

  return (
    <div ref={batteryRef} className={styles.contain}>
      <div className={styles.contain_battery} style={{ ...styleObj }}>
        <div style={{ flex: 1 }} />
        {_.times(10).map((v, index) => {
          const chargeStyle = { backgroundColor: `${state.battColor}` };
          if (index < state.disPowerScale) {
            chargeStyle.backgroundColor = 'transparent';
          }
          return (
            <React.Fragment key={`animation-${v}`}>
              <div
                className={styles.animation_charge}
                style={{
                  width: '80%',
                  height: `${staticState.cellH}px`,
                  ...chargeStyle,
                  ...(index < state.disPowerScale &&
                  index + state.animationScale >= state.disPowerScale
                    ? {
                        ...(BATTERY_TYPE_DEV?.[status] ?? BATTERY_TYPE_DEV?.['放电']),
                      }
                    : {}),
                }}
              />

              <div style={{ height: '2px' }} />
            </React.Fragment>
          );
        })}
        <div className={styles.battery_mark} />
        <div className={styles.my_icon}>
          <staticState.MyIcon
            type="icon-lightning"
            style={{
              fontSize: `${styleObj.cWidth ? Math.floor(styleObj.cWidth / 2.3) : 17}px`,
              color: `${
                BATTERY_TYPE_DEV?.[status]?.statusColor ?? BATTERY_TYPE_DEV['放电'].statusColor
              }`,
            }}
            className={styles.vector}
          />
        </div>
      </div>
    </div>
  );
};

export default Battery;
