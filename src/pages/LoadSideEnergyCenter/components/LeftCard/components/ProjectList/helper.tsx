import { MENU_TYPE_CODE } from '@/pages/LoadSideEnergyCenter/helper';

export const TABLE_CONF = (menuCode: string) => {
  switch (menuCode) {
    case MENU_TYPE_CODE.STORAGE_MONITOR:
      return {
        header: ['项目名称', '地区', '装机容量(kWh)', '装机功率(kW)', '实时功率(kW)'],
        columnWidth: [140, 60, 78, 78, 78],
      };
    case MENU_TYPE_CODE.ENERAY_CENTER:
      return {
        header: ['名称', '类型', '容量(MW)', '功率(kW)', '天气'],
        columnWidth: [140, 60, 76, 72],
      };
    case MENU_TYPE_CODE.GREEN_CERTIFI_CENTER:
      return {
        header: ['名称', '类型', '绿电能源(MW)', '绿色电量(MWh)'],
        columnWidth: [140, 90, 95, 95],
      };
    default:
      return {
        header: ['名称', '类型', '容量(MW)', '功率(MW)', '天气'],
        columnWidth: [140, 60, 76, 72],
      };
  }
};
