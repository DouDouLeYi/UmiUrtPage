import ScreenBase from '@/base/ScreenBase';

class EnergyScreen extends ScreenBase {
  constructor(props) {
    super(props);
    this.id = 'screen_energy';
    this.url = `https://datav.aliyuncs.com/share/d10664e34422149394040c7fc922c84c?uid=${this.uuid}`;
  }

  onMesssage(mes) {
    this.props.enterHome(mes);
  }

  onOpen() {
    this.onSendMessage({
      callback: 'callback_170',
      data: { sid: '746450', name: '储能', group: '储能' },
      event: 'register',
    });
  }
}

export default EnergyScreen;
