export const MIDDLE_LIST = [
  {
    name: '年度总用电量(MWh)',
    valueKey: 'yearPower',
  },
  {
    name: '金风产品用电量(MWh)',
    valueKey: 'goldWindPower',
  },
  { isDivider: true },
  {
    name: '绿电电源(光伏)(MW)',
    valueKey: 'greenPowerSupply',
  },
  {
    name: '绿电交易获得电量(MWh)',
    valueKey: '',
  },
  {
    name: '绿证交易获得电量(MWh)',
    valueKey: 'greenCertTransaction',
  },
  {
    name: '绿电电源获得电量(MWh)',
    valueKey: 'greenElectricityTransaction',
  },
  { isDivider: true },
  {
    name: '金风产品绿电比例',
    valueKey: 'goldWindGreenProportion',
    render: (value: any) => {
      return (value && `${value * 100}%`) || '0';
    },
  },
  {
    name: '金风产品绿电总量(MWh)',
    valueKey: 'goldWindGreenTotal',
  },
];
