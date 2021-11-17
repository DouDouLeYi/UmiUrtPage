import React, { Component } from 'react';
import styles from './index.less';
import Animate from 'rc-animate';
import CarouselC from '@/pages/Centralized/FanMatrix/Carousel/index';

const autoplaySpeed = 1000 * 20;
export default class AnimateC extends Component {
  iTimer = null;
  carouselShow = true;
  constructor(props) {
    super(props);
    this.state = {
      moveStop: false,
    };
  }

  componentDidMount() {
    this.eventsMonitor();
    this.Interval();
  }

  componentWillUnmount() {
    clearTimeout(this.iTimer);
    this.iTimer = null;
    document.removeEventListener('mousemove', this.eventsFun);
    document.removeEventListener('mousedown', this.eventsFun);
    document.removeEventListener('dblclick', this.eventsFun);
    document.removeEventListener('resize', this.eventsFun);
  }

  Interval = () => {
    this.iTimer = setTimeout(() => {
      this.setState({
        moveStop: true,
      });
    }, autoplaySpeed);
  };

  eventsMonitor() {
    document.addEventListener('mousemove', this.eventsFun);
    document.addEventListener('mousedown', this.eventsFun);
    document.addEventListener('dblclick', this.eventsFun);
    document.addEventListener('resize', this.eventsFun);
  }

  eventsFun = () => {
    if (!this.carouselShow) return;
    if (this.carouselShow) {
      this.carouselShow = false;
      this.setState({
        moveStop: false,
      });
    }
    clearTimeout(this.iTimer);
    this.iTimer = null;
    this.Interval();
    this.carouselShow = true;
  };

  render() {
    return (
      <div className={`${styles.animate}`}>
        <Animate component="" transitionName="fade">
          {this.state.moveStop ? <CarouselC autoplaySpeed={autoplaySpeed} /> : null}
        </Animate>
      </div>
    );
  }
}
