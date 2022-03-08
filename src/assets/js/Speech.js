import _ from 'lodash';
import moment from 'moment';

const synth = window.speechSynthesis,
  msg = new SpeechSynthesisUtterance();
class Speech {
  constructor() {
    this.speechList = new window.Map(); // 语音队列
    this.allSpeechList = new window.Map(); // 语音队列
  }

  // 语音播报的函数
  handleSpeak(slide = {}) {
    const content = `${moment(slide?.createAt || '').format('YYYY-MM-DD HH:mm:ss')} ${
      slide?.name || ''
    }通讯故障：${slide?.content || ''}`;
    msg.text = content || '';
    msg.volume = 1; // 音量：1
    msg.rate = 1; // 语速：1
    msg.pitch = 0; // 音高：1
    msg.lang = 'zh-CN';
    // msg.name = "Microsoft Huihui Desktop - Chinese (Simplified)";
    // msg.voiceURI = "Microsoft Huihui Desktop - Chinese (Simplified)";
    msg.onstart = () => {}; // 开始
    msg.onpause = () => {}; // 暂停
    msg.onresume = () => {}; // 重新开始
    msg.onend = () => {
      this.delectVoice(slide);

      if (this.speechList.size) {
        this.handleSpeak([...(this.speechList.values() || [])].sort((a, b) => a?.id - b?.id)[0]);
      }
    }; // 结束
    synth.speak(msg); // 播放
  }
}

Speech.getInstance = (function () {
  let instance;
  return function () {
    instance = instance ? instance : new Speech();
    return instance;
  };
})();

// 播放
Speech.prototype.playVoice = function (list = []) {
  const _list = [];
  _.map(list || [], (_t) => {
    if (!this.allSpeechList.get(_t?.id)) {
      this.allSpeechList.set(_t?.id, { ..._t });
      _list.push({ ..._t });
    }
  });

  const _slide = { ..._list[0] };
  _.map(_list || [], (_t) => {
    if (!this.speechList.size) {
      this.handleSpeak(_slide);
    }
    this.addVoice(_t);
  });
};

// 暂停
Speech.prototype.stopVoice = function () {
  // msg.text = e;
  // msg.lang = "zh-CN";
  synth.pause();
};

// 添加
Speech.prototype.addVoice = function (slide = {}) {
  if (!this.speechList.get(slide?.id)) {
    this.speechList.set(slide?.id, { ...slide });
  }
};

// 删除
Speech.prototype.delectVoice = function (slide = {}) {
  this.speechList.delete(slide?.id);
};

// 清空队列
Speech.prototype.clearSpeech = function () {
  synth.cancel(msg);
  this.speechList.clear();
  this.allSpeechList.clear();
};

export const speech = Speech.getInstance();
