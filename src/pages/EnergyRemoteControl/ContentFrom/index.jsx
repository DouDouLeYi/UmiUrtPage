import React, { Component } from 'react';
import { Radio } from 'antd';
import { CF_ENUM, PARAM_BODY_ENUM, PATTERN_ENUM, POWER_ENUM } from './helper';
import { EQUIPMENT_STATUS_INFO } from '@/pages/helper';
import _ from 'lodash';
import styles from './index.less';
import TRInput from '@/components/TRInput';

const inputStyle = {
  padding: '0 4px',
  width: 60,
  borderRadius: 5,
  fontSize: 14,
};
class ContentFrom extends Component {
  constructor(props) {
    super(props);
    this.state = {
      data: props?.dataObj || {},
      powerData: { code: props.dataObj?.assetParamBody?.powerOnStatus },
      enable: PATTERN_ENUM.antiReflux.code,
    };
  }

  componentWillUnmount() {}

  componentDidMount() {
    this.setEnable();
  }

  setEnable = () => {
    Object.keys(this.state.data?.runParamBody || {}).forEach((_d) => {
      const _slide = this.state.data?.runParamBody[_d] || {};
      if (_slide?.enable) {
        this.setState({
          enable: _d || '',
        });
      }
    });
  };

  // 选择是否使能
  onChange = (slide = {}, ele = {}) => {
    let data = { ...(this.state.data || {}) };
    const bodyCode = slide?.bodyCode || '',
      patternKey = slide?.patternKey || '',
      enable = ele?.target?.value;
    if (slide?.patternKey === 'commonChoice') {
      data.runParamBody.peakCuttingValleyFilling.enable = !enable;
    } else if (slide?.patternKey === 'peakCuttingValleyFilling') {
      data.runParamBody.commonChoice.enable = !enable;
    }
    data[bodyCode][patternKey] = {
      ...(data[bodyCode] ? data[bodyCode][patternKey] || {} : {}),
      enable,
    };

    this.setState(
      {
        data,
      },
      () => {
        this.setEnable();
      },
    );
  };

  // input触发
  inputChange = (ele = {}) => {
    let data = { ...(this.state.data || {}) };
    const { key = '', value = '' } = ele,
      bodyCode = ele?.info?.bodyCode || '',
      patternKey = ele?.info?.patternKey || '';

    if (patternKey) {
      data[bodyCode] = {
        ...(data[bodyCode] || {}),
        [patternKey]: {
          ...(data[bodyCode] ? data[bodyCode][patternKey] || {} : {}),
          [key]: value || '',
        },
      };
    } else {
      data[bodyCode] = {
        ...(data[bodyCode] || {}),
        [key]: value || '',
      };
    }

    this.setState({
      data,
    });
  };

  CFClick = (ele = {}) => {
    if (!this.state.data?.runParamBody?.commonChoice?.enable) return;
    let data = { ...(this.state.data || {}) };
    data.runParamBody.commonChoice.chargeDischarge = ele?.code;

    this.setState({
      data,
    });
  };

  setPowerData = (slide = {}) => {
    const { type = '' } = this.props;
    if (type !== 'edit') return;
    this.setState({
      powerData: slide,
    });
  };

  // 普通选择
  renderPT = (slide = {}) => {
    const { type, dataObj = {} } = this.props;
    return (
      <div className={`${styles.strategy_pt} ${styles.strategy_box}`}>
        <div className={styles.strategy_pt_cf}>
          {this.props?.type !== 'edit'
            ? this.renderCF(CF_ENUM[slide?.chargeDischarge] || CF_ENUM['1']?.code)
            : _.map(Object.keys(CF_ENUM) || [], (_t) => {
                return this.renderCF(CF_ENUM[_t]);
              })}
        </div>
        <div className={styles.csc_inner}>
          <div className={styles.csc_inner_slide}>
            <span className={styles.cis_text} />
            <span className={styles.cis_text}>
              有功功率：
              {type !== 'edit' ? (
                <span className={styles.cis_text_num}>{slide?.activePower || 0}</span>
              ) : (
                <TRInput
                  styles={inputStyle}
                  value={slide?.activePower || 0}
                  type={'number'}
                  toFixedNum={2}
                  onChange={this.inputChange.bind(this)}
                  info={slide}
                  keys={'activePower'}
                  min={0}
                  max={Number(dataObj?.assetParamBody?.eDingGongLv) * 1.2}
                  disabled={!this.state.data?.runParamBody?.commonChoice?.enable}
                />
              )}
            </span>
            <span className={styles.cis_text}>
              无功功率：
              {type !== 'edit' ? (
                <span className={styles.cis_text_num}>{slide?.reactivePower || 0}</span>
              ) : (
                <TRInput
                  styles={inputStyle}
                  value={slide?.reactivePower || 0}
                  type={'number'}
                  toFixedNum={2}
                  onChange={this.inputChange.bind(this)}
                  info={slide}
                  min={0}
                  max={Number(dataObj?.assetParamBody?.eDingGongLv) * 1.2}
                  keys={'reactivePower'}
                  disabled={
                    this.state.data?.runParamBody?.commonChoice?.chargeDischarge === 1 ||
                    !this.state.data?.runParamBody?.commonChoice?.enable
                  }
                />
              )}
            </span>
          </div>
        </div>
      </div>
    );
  };
  renderCF = (slide = {}) => {
    return (
      <span
        key={slide?.code}
        style={{
          borderColor: slide?.bgColor || 'transparent',
          background:
            (this.state.data?.runParamBody?.commonChoice?.chargeDischarge === slide?.code &&
              slide?.bgColor) ||
            'transparent',
          cursor: !this.state.data?.runParamBody?.commonChoice?.enable ? 'no-drop' : 'pointer',
        }}
        className={styles.spc_slide}
        onClick={this.CFClick.bind(this, slide)}
      >
        {slide?.value || ''}
      </span>
    );
  };

  // 削峰填谷
  renderXT = (slide = {}) => {
    const { type, dataObj = {} } = this.props;
    const column = ElectricityPrice(),
      tableList = [
        { type: 'column', list: [...(column || [])] },
        { type: 'house', list: [...(column || [])] },
      ];
    return (
      <div className={`${styles.strategy_xftg} ${styles.strategy_box}`}>
        {_.map(tableList || [], (_t) => {
          return (
            <div className={styles.strategy_xftg_wrap} key={_t?.type}>
              <div className={styles.sxt_title}>{_t?.type === 'column' ? '' : '24小时功率'}</div>

              <div key={_t?.type} className={styles.strategy_xftg_table}>
                {_.map(_t?.list || [], (_l, _i) => {
                  return _t?.type === 'column' ? (
                    <span key={_i}>{_l?.val}</span>
                  ) : type !== 'edit' ? (
                    <span key={_i}>{slide[_l?.key] || 0}</span>
                  ) : (
                    <div className={styles.sxt_inpBox} key={_i}>
                      <TRInput
                        styles={{
                          width: 44,
                          background: '#313437',
                          fontSize: 12,
                          borderRadius: 5,
                        }}
                        value={slide[_l?.key] || 0}
                        type={'number'}
                        toFixedNum={2}
                        onChange={this.inputChange.bind(this)}
                        info={slide}
                        keys={_l?.key}
                        bordered={false}
                        min={Number(dataObj?.assetParamBody?.eDingGongLv) * -1.2}
                        max={Number(dataObj?.assetParamBody?.eDingGongLv) * 1.2}
                        disabled={!this.state.data?.runParamBody?.peakCuttingValleyFilling?.enable}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  renderMS = (slide = {}) => {
    const { type } = this.props;
    return (
      <div className={`${styles.strategy_xlxz} ${styles.strategy_box}`}>
        <span className={styles.strategy_xlxz_text}>
          批量限制总值：
          {type !== 'edit' ? (
            <span className={styles.sxt_num}>{slide?.demandLimitValue || 0}</span>
          ) : (
            <TRInput
              styles={inputStyle}
              value={slide?.demandLimitValue || 0}
              type={'number'}
              toFixedNum={2}
              onChange={this.inputChange.bind(this)}
              info={slide}
              keys={'demandLimitValue'}
              disabled={true}
            />
          )}
        </span>
      </div>
    );
  };

  renderYXSlideContent = (slide = {}) => {
    return (
      <div className={`${styles.csc_inner_slide} ${styles.csc_inner_ySlide}`}>
        <span className={styles.cis_text}>策略参数</span>

        {slide?.patternKey === PATTERN_ENUM.commonChoice.code ? this.renderPT(slide) : null}
        {slide?.patternKey === PATTERN_ENUM.peakCuttingValleyFilling.code
          ? this.renderXT(slide)
          : null}
        {slide?.patternKey === PATTERN_ENUM.demandLimit.code ? this.renderMS(slide) : null}
      </div>
    );
  };

  renderContent = (slide = {}, ind = 0) => {
    const { type } = this.props;
    const { powerData } = this.state;
    let powerList = { ...POWER_ENUM };
    if (type !== 'edit') {
      const showObj = POWER_ENUM[slide?.powerOnStatus] || {};
      powerList = { [showObj.code]: { ...showObj } };
    }
    return (
      <div key={ind} className={styles.contentFrom_slide_container}>
        <div className={styles.csc_right}>
          <div className={styles.csc_name}>
            <span className={styles.csc_name_left}>
              {this.props?.assetName || ''}
              {slide?.isStatus ? (
                <span className={styles.csc_status}>
                  <span
                    className={styles.csc_status_y}
                    style={{
                      background:
                        EQUIPMENT_STATUS_INFO[slide?.status]?.statusColor ||
                        EQUIPMENT_STATUS_INFO.run.statusColor,
                    }}
                  />
                  {slide?.statusDesc || ''}
                </span>
              ) : null}
            </span>
          </div>
          {slide?.bodyCode === PARAM_BODY_ENUM.runParamBody.code ? (
            <div className={styles.csc_inner}>
              <div className={`${styles.csc_inner_slide} ${styles.csc_inner_ySlide}`}>
                <span className={styles.cis_text}>策略选择</span>
                <span className={styles.cis_text}>
                  运行模式：
                  <span className={styles.cis_text_num}>
                    {PATTERN_ENUM[slide?.patternKey]?.value || ''}
                  </span>
                </span>
                <span className={styles.cis_text}>
                  是否使能：
                  {type !== 'edit' ? (
                    <span className={styles.cis_text_num}>{slide?.enable ? '使能' : '不使能'}</span>
                  ) : (
                    <Radio.Group
                      onChange={this.onChange.bind(this, slide)}
                      value={!!this.state.data[slide?.bodyCode][slide?.patternKey]?.enable}
                      disabled={
                        slide?.patternKey === 'demandLimit' || slide?.patternKey === 'antiReflux'
                          ? true
                          : false
                      }
                    >
                      <Radio value={false}>不使能</Radio>
                      <Radio value={true}>使能</Radio>
                    </Radio.Group>
                  )}
                </span>
              </div>
              {slide?.patternKey !== PATTERN_ENUM.antiReflux.code
                ? this.renderYXSlideContent(slide)
                : null}
            </div>
          ) : (
            <div className={styles.csc_inner}>
              <div className={styles.csc_inner_slide}>
                <span className={styles.cis_text}>
                  空调温度（℃）：
                  {type !== 'edit' ? (
                    <span className={styles.cis_text_num}>{slide?.airConditioningTemp || 0}℃</span>
                  ) : (
                    <TRInput
                      styles={inputStyle}
                      value={slide?.airConditioningTemp || 0}
                      min={16}
                      max={32}
                      type={'number'}
                      toFixedNum={2}
                      onChange={this.inputChange.bind(this)}
                      info={slide}
                      keys={'airConditioningTemp'}
                    />
                  )}
                </span>
                <span className={styles.cis_text}>
                  加热温度（℃）：
                  {type !== 'edit' ? (
                    <span className={styles.cis_text_num}>{slide?.heatingTem || 0}℃</span>
                  ) : (
                    <TRInput
                      styles={inputStyle}
                      value={slide?.heatingTem || 0}
                      min={16}
                      max={32}
                      type={'number'}
                      toFixedNum={2}
                      slide={slide}
                      onChange={this.inputChange.bind(this)}
                      info={slide}
                      keys={'heatingTem'}
                    />
                  )}
                </span>
              </div>
            </div>
          )}
        </div>
        {slide?.isStatus ? (
          <div className={styles.csc_left}>
            {_.map(
              Object.keys(powerList).sort((a, b) => b - a),
              (_p) => {
                const enumS = powerList[_p] || {};
                return (
                  <span
                    className={`
                        ${styles.csc_left_slide}
                        ${type === 'edit' ? styles.csc_left_curslide : ''}
                        ${
                          type === 'edit' && enumS?.code === powerData?.code
                            ? styles.csc_left_activeSlide
                            : ''
                        }
                      `}
                    key={_p}
                    onClick={this.setPowerData.bind(this, enumS)}
                    style={{
                      background: `${enumS?.color || ''}${enumS?.opacity || ''}`,
                      color: enumS?.color || '',
                      borderColor:
                        enumS?.code === powerData?.code && type === 'edit' ? enumS?.color : '',
                    }}
                  >
                    {enumS?.name || ''}
                  </span>
                );
              },
            )}
          </div>
        ) : null}
      </div>
    );
  };

  render() {
    const { dataObj } = this.props;
    return (
      <div className={styles.contentFrom}>
        {(Object.keys(dataObj || {}) || []).map((slide, index) => {
          return (
            <div className={styles.contentFrom_slide} key={index}>
              <div className={styles.contentFrom_slide_title}>
                {PARAM_BODY_ENUM[slide]?.value || ''}
              </div>
              {slide === PARAM_BODY_ENUM.assetParamBody.code
                ? this.renderContent(
                    { ...(dataObj[slide] || {}), isStatus: true, bodyCode: slide },
                    index,
                  )
                : (Object.keys(dataObj[slide] || {}) || []).map((_s, _i) => {
                    return this.renderContent(
                      { ...(dataObj[slide][_s] || {}), bodyCode: slide, patternKey: _s },
                      _i,
                    );
                  })}
            </div>
          );
        })}
      </div>
    );
  }
}

export default ContentFrom;

function ElectricityPrice() {
  let arr = [];
  for (let i = 0; i < 24; i++) {
    arr.push({ key: `hour${i < 10 ? `0${i}` : i}`, val: i + 1 });
  }
  if (arr?.length === 24) return arr;
}
