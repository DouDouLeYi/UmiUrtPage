import hocModal from '@/components/ModalHoc';
import FaultModal from '@/pages/Centralized/components/FaultModal';
import AlertModal from '@/components/AlertModal';

class AlertFloat extends FaultModal {
  constructor(props) {
    super(props);
    this.state = {
      current: 1,
      data: props.data,
      title: props.title,
      deptNum: props.deptNum,
      showName: props.showName,
    };
  }

  showModal = () => {
    hocModal.show(
      {
        title: '告警',
        fanSlide: {},
        type: 'realTime',
        _eventSelectData: {},
        _otherParams: { deptNum: '' },
        _props: {
          requestObj: {
            type: '/common-monitor/common/alert/system/alert/type',
            info: '/common-monitor/common/alert/listAlerts',
            edit: '/common-monitor/common/alert/batch/edit',
            export: '/common-monitor/common/alert/export',
          },
          buttonPermissions: {
            success: 'EnergyStorageDeviceMonitoringAlertConfirmed',
            clear: 'EnergyStorageDeviceMonitoringAlertDelete',
          },
        },
      },
      AlertModal,
    );
    this.props.changeFaultModal();
  };

  render() {
    return this.renderContent();
  }
}

export default AlertFloat;
