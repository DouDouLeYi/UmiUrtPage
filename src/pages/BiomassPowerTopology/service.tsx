import request from '#/utils/request';

export async function getRiceHuskInfo(params) {
  return request(`/rice-husk/riceHusk/getRiceHuskInfo`, {
    method: 'POST',
    data: params,
  });
}
