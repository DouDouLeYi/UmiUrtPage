import { ReactComponent as NBQ } from '@/assets/img/crystalBall/NBQ/NB_DL5.svg';
import { ReactComponent as HLX } from '@/assets/img/crystalBall/HLX/HL_DL5.svg';
import { ReactComponent as HJJCY } from '@/assets/img/crystalBall/HJJCY.svg';

const ZC = (
  <svg width="52" height="30" viewBox="0 0 52 34" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M51 1H1V33H51V1Z" fill="#4E9A76" stroke="white" />
  </svg>
);

const pvAsset = {
  name: '光伏图标',
  code: 'pv',
  list: [
    {
      name: '逆变器',
      iconLocal: <NBQ />,
      type: 'pv',
      data: {
        text: '',
        image: `${
          (window as any).publicPath ?? `${window.location.origin}/` ?? '/'
        }Sugar/pvsvg/NBQ/NB_DL5.svg`,
        batchaddPens: true,
        rect: {
          width: 25,
          height: 16,
        }, // 25 - 16
        borderRadius: 0.1,
        name: 'rectangle',
        hoverColor: '#18A0FB',
        color: 'transparent',
        lineWidth: 5,
        penType: 'pv_NBQ',
      },
    },
    {
      name: '汇流箱',
      iconLocal: <HLX />,
      type: 'pv',
      data: {
        text: '',
        image: `${
          (window as any).publicPath ?? `${window.location.origin}/` ?? '/'
        }Sugar/pvsvg/HLX/HL_DL5.svg`,
        batchaddPens: true,
        // globalAlpha: 0.5, // 透明度
        rect: {
          width: 25,
          height: 16,
        }, // 50 - 32  origin* 2
        borderRadius: 0.1,
        penType: 'pv_HLX',
        name: 'rectangle',
        hoverColor: '#18A0FB',
        color: 'transparent',
        lineWidth: 5,
      },
    },
    {
      name: '组串',
      iconLocal: ZC,
      type: 'pv',
      data: {
        text: '5 A',
        batchaddPens: true,
        rect: {
          width: 24,
          height: 15,
        }, // 50 - 32  origin* 2
        name: 'rectangle',
        penType: 'pv_ZC',
        background: '#4E9A76',
        lineWidth: 1,
        borderRadius: 0.1,
        hoverColor: '#18A0FB',
        color: '#4E9A76',
        hoverTextColor: '#fff',
        textColor: '#fff',
        fontSize: 6,
      },
    },
    {
      name: '环境检测仪',
      iconLocal: <HJJCY />,
      type: 'pv',
      data: {
        text: '',
        image: `${
          (window as any).publicPath ?? `${window.location.origin}/` ?? '/'
        }Sugar/pvsvg/HJJCY.svg`,
        batchaddPens: true,
        // globalAlpha: 0.5, // 透明度
        rect: {
          width: 25,
          height: 16,
        }, // 50 - 32  origin* 2
        borderRadius: 0.1,
        penType: 'pv_HJJCY',
        name: 'rectangle',
        hoverColor: '#18A0FB',
        color: 'transparent',
        lineWidth: 1,
      },
    },
  ],
};

export { NBQ, HLX, ZC, pvAsset };
