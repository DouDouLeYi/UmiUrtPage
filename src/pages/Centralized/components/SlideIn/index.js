import React, { forwardRef } from 'react';
import QueueAnim from 'rc-queue-anim';
import Message from '#/components/Message';
import PropTypes from 'prop-types';
import TRNotification from '#/utils/notification';

function SlideIn(Comp) {
  // eslint-disable-next-line react/display-name
  const Slide = forwardRef(function SlideComp(props, ref) {
    return (
      <QueueAnim ref={ref} type={props.positionType || []} duration={props.duration}>
        <Comp {...props} key={'slideIn'} />
      </QueueAnim>
    );
  });
  Slide.propTypes = {
    positionType: PropTypes.array,
    duration: PropTypes.number,
  };
  return Slide;
}

class SlideInModal {
  __key__ = '';
  childRef = React.createRef();
  show = async (props, ShowModal) => {
    if (this.__key__) {
      this.update(props);
      return;
    }
    this.__key__ = String(Date.now());
    const ShowComp = await SlideIn(ShowModal);
    await TRNotification.add({
      key: this.__key__,
      content: <ShowComp {...props} ref={this.childRef} />,
      dismiss: this.dismiss,
    });
  };

  update = (props) => {
    let childNode = this.childRef?.current?.childRefs?.slideIn;
    if (childNode && childNode.hasOwnProperty('onChange')) {
      childNode.onChange(props);
    } else {
      // Message.error('组件缺少更新方法 onChange');
    }
  };

  dismiss = (clear) => {
    if (clear) {
      TRNotification.clear();
    } else {
      TRNotification.remove(this.__key__);
    }
    this.__key__ = '';
  };
}
const SlideInModals = new SlideInModal();
export default SlideInModals;

export const POSITION_TYPE = {
  BOTTOM: ['bottom', 'bottom'],
  RIGHT: ['right', 'right'],
  LEFT: ['left', 'left'],
  TOP: ['top', 'top'],
};
