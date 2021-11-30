import hocModal from '#/components/ModalHoc';
import FaultModal from '@/pages/Centralized/components/FaultModal';
import AlertModal from '#/components/AlertModal';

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
            type: '/energystorage/alert/system/alert/type',
            info: '/energystorage/alert/info',
            edit: '/energystorage/alert/batch/edit',
            export: '/energystorage/alert/export',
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
