// 'use strict';
// import * as d3 from 'd3';
import son from './son.svg';
import { vitality, summer, winter } from './options.json';
import moment from 'moment';

export function sonchart(element, startTime, endTime) {
  if (!startTime) {
    // eslint-disable-next-line no-console
    return console.error(new Error('The start time cannot be empty'));
  } else if (!endTime) {
    // eslint-disable-next-line no-console
    return console.error(new Error('The end time cannot be empty'));
  } else if (!element) {
    // eslint-disable-next-line no-console
    return console.error(new Error('The incoming node cannot be empty'));
  }
  function getTime() {
    let time = new Date(),
      Month = time.getMonth() + 1;
    if (Month === 3 || Month === 4 || Month === 5) {
      arr = vitality;
    } else if (Month === 6 || Month === 7 || Month === 8) {
      arr = summer;
    } else if (Month === 9 || Month === 10 || Month === 11) {
      arr = vitality;
    } else {
      arr = winter;
    }
  }

  function createsvg(element) {
    let container = window.d3.selectAll(element);
    svg = container
      .append('svg')
      .attr('width', 300)
      .attr('height', 500)
      .attr('xmlns', 'http://www.w3.org/2000/svg')
      .attr('viewBox', '-40 370 450 300');

    let lineyX = svg
      .append('line')
      .attr('x1', 5)
      .attr('x2', 300)
      .attr('y1', 240)
      .attr('y2', 240)
      .attr('stroke', 'rgb(216,222,234)')
      .attr('stroke-width', '2');
  }
  let STime = 0,
    ETime = 0,
    lineH = 100,
    textL = 5.5,
    arr = {},
    svg = null;
  createsvg(element);
  getTime();

  (function timelocus() {
    if (startTime.length >= 5) {
      STime = startTime[0] + startTime[1];
      ETime = endTime[0] + endTime[1];
    } else {
      STime = startTime[0];
      ETime = endTime[0];
    }

    for (let i = 1; i <= 24; i++) {
      lineH = 25 + i * 10;
      textL += 10;
      let img = svg
        .append('image')
        .attr('x', lineH - 10)
        .attr('y', arr.data[i - 1])
        .attr('width', '25')
        .attr('height', '25')
        // eslint-disable-next-line no-self-compare
        .attr('xlink:href', son)
        .attr('display', () => {
          let time = new Date();
          let H = time.getHours();
          if (parseInt(H) === i) {
            return 'block';
          } else {
            return 'none';
          }
        });
      let msgtime = svg
        .append('text')
        .attr('x', lineH - 8)
        .attr('y', arr.data[i - 1])
        .attr('fill', '166,169,174')
        .text(() => {
          return `${moment().format('HH:mm')}`;
        })
        .attr('display', () => {
          let time = new Date();
          let H = time.getHours();
          if (parseInt(H) === i) {
            return 'blcok';
          } else {
            return 'none';
          }
        });

      let lineY = svg
        .append('line')
        .attr('x1', lineH)
        .attr('y1', '200')
        .attr('x2', lineH)
        .attr('y2', '300')
        .attr('stroke', 'rgb(216,222,234)')
        .attr('stroke-width', '2')
        .attr('stroke-dasharray', '5 5')
        // eslint-disable-next-line no-loop-func
        .attr('display', () => {
          if (i === parseInt(STime) || i === parseInt(ETime)) {
            return 'block';
          } else {
            return 'none';
          }
        });

      let text = svg
        .append('text')
        .attr('x', textL)
        .attr('y', '300')
        .attr('fill', '166,169,174')
        // eslint-disable-next-line no-loop-func
        .text(() => {
          if (i === parseInt(STime)) {
            return `${startTime}`;
          } else if (i === parseInt(ETime)) {
            return `${endTime}`;
          }
        });
    }

    let path = svg
      .append('path')
      .attr('d', arr.path.toString())
      .attr('stroke', 'rgb(240,201,115)')
      .attr('stroke-width', '2')
      .attr('fill', 'none');
  })();
}
export function Mouseover() {
  let dom = document.getElementById('date');
  // console.log(dom);
  let Time = new Date();
  // console.log(`${Time.getHours()}:${Time.getMinutes()}`);
}
