import ScreenBase from '@/base/ScreenBase';
import { intervalUpdata } from '@/services';

class EnergyScreen extends ScreenBase {
  constructor(props) {
    super(props);
    this.id = 'screen_energy';
    this.url = `https://datav.aliyuncs.com/share/d10664e34422149394040c7fc922c84c?uid=${this.uuid}&loginToken=${localStorage.dqtoken}`;
  }

  componentDidMount() {
    setInterval(async () => {
      await intervalUpdata();
    }, 1000 * 60 * 2);
  }

  onMesssage(mes) {
    if (mes.event === 'broadcast_onfull') {
      this.fullScreenChange();
    } else {
      this.props.enterHome(mes);
    }
  }

  onOpen() {
    this.onSendMessage({
      callback: 'callback_170',
      data: { sid: '746450', name: '储能', group: 'chuneng' },
      event: 'register',
    });
  }
}

export default EnergyScreen;
