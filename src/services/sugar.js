import request, { cacheRequest } from '#/utils/request';
import { s8 } from '@topology/core';
import { FOLDER_TYPE } from '@/pages/Sugar/helper';
import { HttpCode } from '#/utils/contacts';
/**
 * 点位信息列表
 * @param params
 * @returns {Promise<void>}
 */

export async function listTagType(params) {
  return new Promise(async (resolve) => {
    const res = await request('/common-monitor/tagType/listTagType', {
      method: 'POST',
      params,
    });
    if (res?.statusCode === HttpCode.SUCCESS) {
      res.data = res.data.map((v) => {
        return {
          ...v,
          label: v.tagDesc,
          value: v.tag,
        };
      });
    }
    resolve(res);
  });
}

export function iconfontConfig(obj) {
  return obj.arr.map((m) => {
    return {
      name: m.name,
      icon: `${obj.icon}${m.font_class || m.name}`,
      type: 'tianrun',
      data: {
        rect: {
          width: 50,
          height: 50,
        },
        name: m.name,
        icon: String.fromCharCode(+`0x${m.unicode}`),
        iconFamily: obj.iconFamily,
        iconColor: '#808080',
        strokeStyle: '#fff',
      },
    };
  });
}

/**
 * 连线图分页搜索
 * @param params
 * @returns {Promise<void>}
 */

export async function listDept(params) {
  return request('/common-monitor/drawInfo/listDept', {
    method: 'POST',
    data: params,
  });
}

/**
 * 连线图编辑回显
 * @param params
 * @returns {Promise<void>}
 */

export async function showLineStyle(params) {
  return request('/common-monitor/drawInfo/showLineStyle', {
    method: 'POST',
    data: params,
  });
}

/**
 * 连线图样式
 * @param params
 * @returns {Promise<void>}
 */

export async function addOrUpdateDrawInfo(params) {
  return request('/common-monitor/drawInfo/addOrUpdateDrawInfo', {
    method: 'POST',
    data: params,
  });
}

/**
 * 根据场站编号获取所有设备信息
 * @param params
 * @returns {Promise<void>}
 */

export async function getDeviceInfoByStationDeptNums(data) {
  return new Promise(async (resolve) => {
    const res = await request('/ledger/asset/getDeviceInfoByStationDeptNums', {
      method: 'POST',
      data,
    });
    if (res?.statusCode === HttpCode.SUCCESS) {
      res.data = Object.values(res.data).reduce((acc, cur) => {
        return acc.concat(
          ...cur.map((v) => {
            return {
              ...v,
              label: v.assetname,
              value: v.assetnum,
            };
          }),
        );
      }, []);
    }
    resolve(res);
  });
}

/**
 * 菜单图标库查询
 * @returns
 */
export async function getMenuIconList() {
  return request('/power/custom/application/getMenuIconList', {
    method: 'GET',
  });
}

/**
 * 获取组合组件
 * @returns
 */
export async function getCutom() {
  const customList = JSON.parse(sessionStorage.getItem('cutom') || '[]');
  return {
    statusCode: '1000',
    data: customList,
  };
}

/**
 * 新建组合组件
 * @returns
 */
export async function setCutom(params) {
  // 新增组件
  const folderList = JSON.parse(sessionStorage.getItem('folder') || '[]');
  switch (params.folderType) {
    case FOLDER_TYPE.ADD_CUSTOM:
      if (!params.folder) {
        return {
          statusCode: '1001',
          message: '请选择需要添加的文件夹',
        };
      }
      folderList.forEach((v) => {
        if (v.folder === params.folder) {
          v.list.push({
            id: s8(),
            pens: params.pens,
            name: params.coutomName,
          });
        }
      });
      sessionStorage.setItem('folder', JSON.stringify(folderList));
      return {
        statusCode: '1000',
      };
    case FOLDER_TYPE.EDIT_CUSTOM:
      folderList.forEach((v) => {
        if (v.folder === params.folder) {
          v.list.forEach((item) => {
            if (item.id === params.id) {
              item.pens = params.pens;
              item.name = params.coutomName;
            }
          });
        }
      });
      sessionStorage.setItem('folder', JSON.stringify(folderList));
      return {
        statusCode: '1000',
      };
  }
}

/**
 * 删除组合组件
 * @returns
 */
export async function removeCutom(params) {
  const folderList = JSON.parse(sessionStorage.getItem('folder') || '[]');
  folderList.forEach((cur) => {
    if (cur.folder === params.folder) {
      cur.list.forEach((v, i) => {
        if (v.id === params.id) {
          cur.list.splice(i, 1);
        }
      });
      return cur;
    }
  }, []);
  sessionStorage.setItem('folder', JSON.stringify(folderList));
  return {
    statusCode: '1000',
  };
}

/**
 * 配置select框请求数据事接口
 * @returns
 */
export async function getSelectOptionsApi(url, method, params) {
  return request(url, {
    method: method,
    data: params,
  });
}
/**
 * 获取文件夹
 * @returns
 */
export async function getFolder() {
  const folderList = JSON.parse(sessionStorage.getItem('folder') || '[]');
  return {
    statusCode: '1000',
    data: folderList,
  };
}

/**
 * 新建文件夹
 * @returns
 */
export async function addFolder(folder) {
  const folderList = JSON.parse(sessionStorage.getItem('folder') || '[]');
  const folderName = folderList.find((item) => item.folder === folder);
  if (folderName) {
    return {
      statusCode: '1001',
      message: `${folder}已存在`,
    };
  } else {
    folderList.push({ folder, list: [] });
    sessionStorage.setItem('folder', JSON.stringify(folderList));
    return {
      statusCode: '1000',
    };
  }
}

/**
 * 删除文件夹
 * @returns
 */
export async function removeFolder(params) {
  const folderList = JSON.parse(sessionStorage.getItem('folder') || '[]');
  const folderItem = folderList.find((item) => item.folder === params.folder).list;
  if (folderItem?.length) {
    return {
      statusCode: '1001',
      message: '文件夹必须为空',
    };
  } else {
    const newFolderList = folderList.filter((item) => item.folder !== params.folder);
    sessionStorage.setItem('folder', JSON.stringify(newFolderList));
    return {
      statusCode: '1000',
    };
  }
}
// /bff-eam
/**
 * 新增或修改文件夹
 * @returns
 */
export async function addOrUpdate(params) {
  return request(`/bff-eam/combination/addOrUpdate`, {
    method: 'POST',
    data: params,
  });
}
/**
 * 根据id删除文件夹
 * @returns
 */
export async function delFolderByIds(params) {
  return request(`/bff-eam/combination/delFolderByIds`, {
    method: 'POST',
    data: params,
  });
}
/**
 * 文件夹列表
 * @returns
 */
export async function getFolderList(params) {
  return request(`/bff-eam/combination/folderList`, {
    method: 'POST',
    data: params,
  });
}
/**
 * 组件提交
 * @returns
 */
export async function memberAddOrUpdate(data) {
  return request(`/bff-eam/combination/memberAddOrUpdate`, {
    method: 'POST',
    data,
  });
}
/**
 * 根据id删除组件
 * @returns
 */
export async function delMemberByIds(data) {
  return request(`/bff-eam/combination/delMemberByIds`, {
    method: 'POST',
    data,
  });
}
/**
 * 获取所有组件类型
 * @returns
 */
export async function memberList(data) {
  return request(`/bff-eam/combination/memberList`, {
    method: 'POST',
    data,
  });
}
/**
 * 设备分类接口
 * @returns
 */
export async function listCategories(data) {
  return cacheRequest(`/eam-ledger/asset/listCategories`, {
    method: 'POST',
    data,
    ttl: 1200000,
  });
}

export async function iconDianWang() {
  return new Promise(async (resolve) => {
    let res = await cacheRequest('/bff-eam/combination/icon', {
      method: 'GET',
      ttl: 86400000,
    });
    return resolve(res?.data ?? {});
  });
}
