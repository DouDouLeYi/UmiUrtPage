import React, { useState, useEffect } from 'react';
import style from './index.less';
import {
  handelParentType,
  CHECK_TYPE,
  handelDefaultClick,
  handelChoiceData,
  MARKER_LABEL_ENUM_FAN,
  TAG_NAME,
} from './helper';
import { createFromIconfontCN } from '#/utils/antdIcons';
import { statistical } from '@/utils/statistical';
import { iconUrl } from '@/pages/helper';
import { CONTROL_EVENT_ENUM, EVENT_CONTROL_ENUM, STATIC_PARAMS } from '@/pages/Centralized/helper';
import { EVENT_SECONDARY_HEAD_DEVICE_TYPE } from './helper';
import QueueAnim from 'rc-queue-anim';
import PropTypes from 'prop-types';
import hocModal from '@/components/ModalHoc';

const MyIcons = createFromIconfontCN({ scriptUrl: iconUrl });

const ControlItem = ({
  data = [],
  choiceData = [],
  setChoiceData,
  showArr,
  setShowArr = [],
  changeSelectData,
  controlNum = {},
}) => {
  const selectItem = (e, item) => {
    const {
      tagName,
      childrenType = [],
      parentType,
      disableOp,
      checkOp = '',
      name,
      parentName = '',
      childrenCheckOp,
    } = item;
    if (disableOp) return;
    // 埋点
    statistical('控制台', '点击', parentName + name, tagName);
    e.stopPropagation();
    let arr = choiceData;
    if (choiceData.includes(tagName)) {
      arr = choiceData.filter((n) =>
        parentType ? n !== tagName : n !== tagName && !childrenType.includes(n),
      );
    } else {
      let newArr = choiceData.includes(parentType)
        ? [...choiceData, tagName]
        : [...choiceData, tagName, parentType];

      let typeArr = data.map((n) => n.tagName);
      arr = parentType
        ? checkOp === CHECK_TYPE.MULTIPLE
          ? newArr
          : newArr.filter((n) => n === tagName || !typeArr.includes(n))
        : childrenCheckOp === CHECK_TYPE.MULTIPLE
        ? [...choiceData, tagName, ...childrenType]
        : [...choiceData, tagName, childrenType[0] || ''];
    }
    setChoiceData && setChoiceData(arr);
  };
  const showFan = (tagName = '', parentTagName = '', ancestorsName = '') => {
    let _tagName = CONTROL_EVENT_ENUM[tagName]; // 判断是否是事件类型
    let eventType = _tagName || CONTROL_EVENT_ENUM[parentTagName] || '',
      deviceType = _tagName ? STATIC_PARAMS.STATIC_ALL : EVENT_SECONDARY_HEAD_DEVICE_TYPE[tagName]; // 如果是四个时间类型设备类型就是all，否则就是风机或者电气
    let controlInfo = TAG_NAME[tagName] || TAG_NAME[ancestorsName];

    controlInfo && changeSelectData && changeSelectData({ ...controlInfo, deviceType, eventType });
  };
  const handelShow = (e, tagName) => {
    e.stopPropagation();
    if (!tagName) {
      return;
    }
    let arr = showArr.includes(tagName)
      ? showArr.filter((n) => n !== tagName)
      : [...showArr, tagName];
    setShowArr && setShowArr(arr);
  };

  return (
    <div>
      {data &&
        data.map((item, index) => {
          const {
            children,
            tagName,
            leftIcon,
            disableOp,
            defaultColor,
            defaultValue,
            parentTagName,
            ancestorsName,
          } = item;
          const select = choiceData.includes(tagName);
          const val = defaultValue + '' === '0' ? '0' : '';
          const colorValue = disableOp ? defaultColor : select ? item.clickColor : defaultColor;
          const isTagName = MARKER_LABEL_ENUM_FAN[tagName];
          return (
            <div
              className={item.root ? style.control_item_box : style.control_item}
              key={index + tagName}
            >
              <div className={style.line} />

              <div className={style.content} style={{ color: colorValue }}>
                <div className={style.content_left}>
                  <div
                    style={{
                      width: item.rightIcon && children ? '73px' : 'auto',
                      cursor: !item.root && !disableOp ? 'pointer' : '',
                      display: 'flex',
                      alignItems: 'center',
                    }}
                    onClick={(e) => selectItem(e, item)}
                  >
                    {leftIcon ? (
                      <MyIcons style={{ fontSize: 14, marginRight: 10 }} type={leftIcon} />
                    ) : (
                      ''
                    )}
                    {!leftIcon && !item.root ? (
                      <span
                        className={`${style.circle} ${disableOp || select ? style.select : ''}`}
                        style={{
                          background: disableOp || select ? colorValue : '',
                          borderColor: colorValue,
                        }}
                      />
                    ) : (
                      ''
                    )}
                    {item.name}
                  </div>
                  {item.rightIcon && children && children.filter((n) => n.isShow).length ? (
                    <div className={style.showIconBox} onClick={(e) => handelShow(e, tagName)}>
                      <MyIcons
                        style={{ fontSize: 7, color: colorValue }}
                        type={'iconzhankai'}
                        className={showArr.includes(tagName) ? '' : style.showIcon}
                      />
                    </div>
                  ) : (
                    ''
                  )}
                </div>
                <span
                  onClick={() => showFan(tagName, parentTagName, ancestorsName)}
                  className={item.name === '升压站' ? null : style.tagNum}
                >
                  {!controlNum[isTagName || tagName] && controlNum[isTagName || tagName] !== 0
                    ? val
                    : controlNum[isTagName || tagName]}
                </span>
              </div>
              {children && showArr.includes(tagName) ? (
                <ControlItem
                  data={children.filter((n) => n.isShow)}
                  showArr={showArr}
                  choiceData={choiceData}
                  setShowArr={setShowArr}
                  setChoiceData={setChoiceData}
                  controlNum={controlNum}
                  color={colorValue}
                  changeSelectData={changeSelectData}
                />
              ) : (
                ''
              )}
            </div>
          );
        })}
    </div>
  );
};

const Control = ({
  controlData = [],
  handelSelectData,
  controlNum = {},
  reset,
  choice = [],
  show = [],
  changeSelectData,
}) => {
  const [collapsed, setBoxShow] = useState(false);
  // defaultClick
  const [choiceData, setChoiceData] = useState([]);
  const [showArr, setShowArr] = useState([]);

  const allData = handelParentType(controlData);

  useEffect(() => {
    setChoiceData(choice);
  }, [choice]);

  useEffect(() => {
    setShowArr(show);
  }, [show]);

  useEffect(() => {
    let select = handelChoiceData(allData, choiceData);
    handelSelectData && handelSelectData(select, !!choiceData.length);
  }, [choiceData]);

  useEffect(() => {
    reset();
  }, [controlData]);

  return (
    <div className={style.control_box_pos}>
      <QueueAnim duration={100} type="alpha">
        {collapsed ? (
          <div
            key="controlBtn"
            className={style.control_box_collapsed}
            onClick={() => setBoxShow(!collapsed)}
          >
            {controlNum[EVENT_CONTROL_ENUM.fault] &&
              Number(controlNum[EVENT_CONTROL_ENUM.fault]) && (
                <div key="fault" className={style.fault} />
              )}
          </div>
        ) : null}
      </QueueAnim>

      <QueueAnim duration={300} type="scale">
        {collapsed ? null : (
          <div key="control-box-show" className={style.control_box}>
            <div className={style.control_title}>
              <span>控制台</span>
              <div className={style.icon} onClick={() => setBoxShow(!collapsed)} />
            </div>
            <div className={style.content_scroll}>
              <ControlItem
                showArr={showArr}
                choiceData={choiceData}
                data={allData}
                setShowArr={setShowArr}
                controlNum={controlNum}
                setChoiceData={setChoiceData}
                changeSelectData={changeSelectData}
              />
              <div className={style.control_item_box} onClick={() => reset(true)}>
                <div className={style.line} />
                <div className={style.reset_title}>
                  <i className={style.resetIcon} />
                  恢复默认
                </div>
              </div>
            </div>
          </div>
        )}
      </QueueAnim>
    </div>
  );
};
class Comp extends React.Component {
  count = 0;
  constructor(props) {
    super(props);
    this.state = {
      choice: [],
      show: [],
      controlNum: {},
    };
  }
  componentDidMount() {
    this.onInitRef();
  }

  handelControlNum = (controlNum) => {
    this.setState({
      controlNum,
    });
  };

  onInitRef() {
    this.props.onInitControl && this.props.onInitControl(this);
  }
  handelReset = (flag) => {
    if (flag) {
      statistical('控制台', '点击', '恢复默认');
    }
    let obj = handelDefaultClick(this.props?.controlData || []);
    this.setState({
      choice: obj?.choiceData || [],
      show: obj?.showData || [],
    });
    this.count = 0;
  };

  changeSelectData = ({
    value,
    deviceType,
    eventType,
    equipmentType,
    eventState,
    dicUrl,
    Comps,
  }) => {
    // if(eventType === EVENT_ENUM.ENUM_ALERT){  // && deviceType === STATIC_PARAMS.STATIC_GENERATE
    //   const requestObj = {
    //     'type': '/new-control/secondary/system/alert/type',
    //     'info': '/new-control/secondary/info',
    //     'edit': '/new-control/secondary/batch/edit',
    //     'export': '/pv-control/alert/export'
    //   };
    //   // 告警弹框
    //   hocModal.show({
    //     title: '告警',
    //     fanSlide: {},
    //     type: 'realTime',
    //     _eventSelectData: {},
    //     _otherParams: {deptNum: ''},
    //     _props: {
    //       requestObj,
    //       isShowDeptSelectList: ['ENUM_SUCCESS']
    //      },
    //   }, AlertModal);
    //   return
    // }
    const { deptNum } = this.props;
    let _eventSelectData = {
        eventState,
        eventType,
        assetType: deviceType,
        assetNum: '',
      },
      _otherParams = {
        deptNum,
      },
      _props = {
        equipmentType,
        pageType: '',
        dicUrl,
      };
    hocModal.show({ title: value, _eventSelectData, _otherParams, _props }, Comps);
  };

  render() {
    const { choice, show, controlNum } = this.state;
    return (
      <Control
        {...this.props}
        ref={this.control}
        reset={this.handelReset}
        choice={choice}
        show={show}
        controlNum={controlNum}
        changeSelectData={this.changeSelectData}
      />
    );
  }
}

export default Comp;

ControlItem.propTypes = {
  data: PropTypes.array,
  choiceData: PropTypes.array,
  setChoiceData: PropTypes.func,
  showArr: PropTypes.array,
  setShowArr: PropTypes.func,
  controlNum: PropTypes.object,
  changeSelectData: PropTypes.func,
};

Comp.propTypes = {
  controlData: PropTypes.array,
  onInitControl: PropTypes.func,
  deptNum: PropTypes.string,
};

Control.propTypes = {
  controlData: PropTypes.array,
  reset: PropTypes.func,
  controlNum: PropTypes.object,
  choice: PropTypes.array,
  show: PropTypes.array,
  handelSelectData: PropTypes.func,
  changeSelectData: PropTypes.func,
};
