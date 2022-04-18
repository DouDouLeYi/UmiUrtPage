import request from '#/utils/request';
import { s8 } from '@topology/core';

/**
 * 点位信息列表
 * @param params
 * @returns {Promise<void>}
 */

export async function listTagType(params) {
  return request('/common-monitor/tagType/listTagType', {
    method: 'POST',
    params,
  });
}

export function iconfontConfig() {
  return [
    { name: '2-268', unicode: 'e8aa' },
    { name: '2-273', unicode: 'e8ab' },
    { name: '2-262', unicode: 'e8ac' },
    { name: '2-266', unicode: 'e8ad' },
    { name: '2-274', unicode: 'e8ae' },
    { name: '2-280', unicode: 'e8af' },
    { name: '2-284', unicode: 'e8b0' },
    { name: '2-285', unicode: 'e8b1' },
    { name: '2-263', unicode: 'e8b2' },
    { name: '2-269', unicode: 'e8b3' },
    { name: '2-281', unicode: 'e8b4' },
    { name: '2-265', unicode: 'e8b5' },
    { name: '3-207', unicode: 'e8b6' },
    { name: '2-271', unicode: 'e8b7' },
    { name: '2-276', unicode: 'e8b8' },
    { name: '2-287', unicode: 'e8b9' },
    { name: '3-201', unicode: 'e8ba' },
    { name: '2-283', unicode: 'e8bb' },
    { name: '3-191', unicode: 'e8bc' },
    { name: '2-278', unicode: 'e8bd' },
    { name: '2-264', unicode: 'e8be' },
    { name: '2-279', unicode: 'e8bf' },
    { name: '3-195', unicode: 'e8c0' },
    { name: '3-190', unicode: 'e8c1' },
    { name: '3-188', unicode: 'e8c2' },
    { name: '3-213', unicode: 'e8c3' },
    { name: '4-019', unicode: 'e8c4' },
    { name: '2-289', unicode: 'e8c5' },
    { name: '3-210', unicode: 'e8c6' },
    { name: '2-272', unicode: 'e8c7' },
    { name: '3-192', unicode: 'e8c8' },
    { name: '3-202', unicode: 'e8c9' },
    { name: '2-277', unicode: 'e8ca' },
    { name: '2-267', unicode: 'e8cb' },
    { name: '2-288', unicode: 'e8cc' },
    { name: '3-189', unicode: 'e8cd' },
    { name: '3-197', unicode: 'e8ce' },
    { name: '2-282', unicode: 'e8cf' },
    { name: '3-199', unicode: 'e8d0' },
    { name: '3-203', unicode: 'e8d1' },
    { name: '3-198', unicode: 'e8d2' },
    { name: '4-003', unicode: 'e8d3' },
    { name: '4-017', unicode: 'e8d4' },
    { name: '4-007', unicode: 'e8d5' },
    { name: '3-193', unicode: 'e8d6' },
    { name: '3-206', unicode: 'e8d7' },
    { name: '2-270', unicode: 'e8d8' },
    { name: '3-200', unicode: 'e8d9' },
    { name: '2-275', unicode: 'e8da' },
    { name: '4-018', unicode: 'e8db' },
    { name: '4-012', unicode: 'e8dc' },
    { name: '3-204', unicode: 'e8dd' },
    { name: '4-006', unicode: 'e8de' },
    { name: '3-187', unicode: 'e8df' },
    { name: '4-005', unicode: 'e8e0' },
    { name: '4-002', unicode: 'e8e1' },
    { name: '3-208', unicode: 'e8e2' },
    { name: '2-286', unicode: 'e8e3' },
    { name: '4-011', unicode: 'e8e4' },
    { name: '4-009', unicode: 'e8e5' },
    { name: '3-214', unicode: 'e8e6' },
    { name: '4-004', unicode: 'e8e7' },
    { name: '4-001', unicode: 'e8e8' },
    { name: '3-185', unicode: 'e8e9' },
    { name: '3-209', unicode: 'e8ea' },
    { name: '4-016', unicode: 'e8eb' },
    { name: '4-020', unicode: 'e8ec' },
    { name: '4-008', unicode: 'e8ed' },
    { name: '2-088', unicode: 'e803' },
    { name: '2-089', unicode: 'e804' },
    { name: '2-086', unicode: 'e805' },
    { name: '2-093', unicode: 'e806' },
    { name: '2-094', unicode: 'e807' },
    { name: '2-092', unicode: 'e808' },
    { name: '2-087', unicode: 'e809' },
    { name: '2-101', unicode: 'e80a' },
    { name: '2-096', unicode: 'e80b' },
    { name: '2-111', unicode: 'e80c' },
    { name: '2-108', unicode: 'e80d' },
    { name: '2-100', unicode: 'e80e' },
    { name: '2-084', unicode: 'e80f' },
    { name: '2-112', unicode: 'e810' },
    { name: '2-106', unicode: 'e811' },
    { name: '2-080', unicode: 'e812' },
    { name: '2-103', unicode: 'e813' },
    { name: '2-098', unicode: 'e814' },
    { name: '2-104', unicode: 'e815' },
    { name: '2-127', unicode: 'e816' },
    { name: '2-095', unicode: 'e817' },
    { name: '2-118', unicode: 'e818' },
    { name: '2-119', unicode: 'e819' },
    { name: '2-110', unicode: 'e81a' },
    { name: '2-130', unicode: 'e81b' },
    { name: '2-129', unicode: 'e81c' },
    { name: '2-120', unicode: 'e81d' },
    { name: '2-124', unicode: 'e81e' },
    { name: '2-090', unicode: 'e81f' },
    { name: '2-135', unicode: 'e820' },
    { name: '2-114', unicode: 'e821' },
    { name: '2-134', unicode: 'e822' },
    { name: '2-116', unicode: 'e823' },
    { name: '2-143', unicode: 'e824' },
    { name: '2-136', unicode: 'e825' },
    { name: '2-138', unicode: 'e826' },
    { name: '2-117', unicode: 'e827' },
    { name: '2-147', unicode: 'e828' },
    { name: '2-121', unicode: 'e829' },
    { name: '2-140', unicode: 'e82a' },
    { name: '2-149', unicode: 'e82b' },
    { name: '2-105', unicode: 'e82c' },
    { name: '2-125', unicode: 'e82d' },
    { name: '2-142', unicode: 'e82e' },
    { name: '2-099', unicode: 'e82f' },
    { name: '2-122', unicode: 'e830' },
    { name: '2-132', unicode: 'e831' },
    { name: '2-102', unicode: 'e832' },
    { name: '2-107', unicode: 'e833' },
    { name: '2-153', unicode: 'e834' },
    { name: '2-144', unicode: 'e835' },
    { name: '2-154', unicode: 'e836' },
    { name: '2-081', unicode: 'e837' },
    { name: '2-161', unicode: 'e838' },
    { name: '2-131', unicode: 'e839' },
    { name: '2-148', unicode: 'e83a' },
    { name: '2-115', unicode: 'e83b' },
    { name: '2-139', unicode: 'e83c' },
    { name: '2-123', unicode: 'e83d' },
    { name: '2-128', unicode: 'e83e' },
    { name: '2-157', unicode: 'e83f' },
    { name: '2-137', unicode: 'e840' },
    { name: '2-164', unicode: 'e841' },
    { name: '2-145', unicode: 'e842' },
    { name: '2-175', unicode: 'e843' },
    { name: '2-162', unicode: 'e844' },
    { name: '2-156', unicode: 'e845' },
    { name: '2-109', unicode: 'e846' },
    { name: '2-160', unicode: 'e847' },
    { name: '2-169', unicode: 'e848' },
    { name: '2-152', unicode: 'e849' },
    { name: '2-173', unicode: 'e84a' },
    { name: '2-159', unicode: 'e84b' },
    { name: '2-184', unicode: 'e84c' },
    { name: '2-172', unicode: 'e84d' },
    { name: '2-126', unicode: 'e84e' },
    { name: '2-155', unicode: 'e84f' },
    { name: '2-170', unicode: 'e850' },
    { name: '2-082', unicode: 'e851' },
    { name: '2-141', unicode: 'e852' },
    { name: '2-181', unicode: 'e853' },
    { name: '2-163', unicode: 'e854' },
    { name: '2-165', unicode: 'e855' },
    { name: '2-191', unicode: 'e856' },
    { name: '2-171', unicode: 'e857' },
    { name: '2-193', unicode: 'e858' },
    { name: '2-194', unicode: 'e859' },
    { name: '2-168', unicode: 'e85a' },
    { name: '2-180', unicode: 'e85b' },
    { name: '2-178', unicode: 'e85c' },
    { name: '2-195', unicode: 'e85d' },
    { name: '2-192', unicode: 'e85e' },
    { name: '2-188', unicode: 'e85f' },
    { name: '2-177', unicode: 'e860' },
    { name: '2-179', unicode: 'e861' },
    { name: '2-151', unicode: 'e862' },
    { name: '2-189', unicode: 'e863' },
    { name: '2-167', unicode: 'e864' },
    { name: '2-196', unicode: 'e865' },
    { name: '2-190', unicode: 'e866' },
    { name: '2-186', unicode: 'e867' },
    { name: '2-182', unicode: 'e868' },
    { name: '2-187', unicode: 'e869' },
    { name: '2-210', unicode: 'e86a' },
    { name: '2-185', unicode: 'e86b' },
    { name: '2-206', unicode: 'e86c' },
    { name: '2-225', unicode: 'e86d' },
    { name: '2-198', unicode: 'e86e' },
    { name: '2-208', unicode: 'e86f' },
    { name: '2-202', unicode: 'e870' },
    { name: '2-207', unicode: 'e871' },
    { name: '2-158', unicode: 'e872' },
    { name: '2-150', unicode: 'e873' },
    { name: '2-205', unicode: 'e874' },
    { name: '2-219', unicode: 'e875' },
    { name: '2-174', unicode: 'e876' },
    { name: '2-203', unicode: 'e877' },
    { name: '2-213', unicode: 'e878' },
    { name: '2-166', unicode: 'e879' },
    { name: '2-217', unicode: 'e87a' },
    { name: '2-221', unicode: 'e87b' },
    { name: '2-211', unicode: 'e87c' },
    { name: '2-237', unicode: 'e87d' },
    { name: '2-200', unicode: 'e87e' },
    { name: '2-220', unicode: 'e87f' },
    { name: '2-222', unicode: 'e880' },
    { name: '2-212', unicode: 'e881' },
    { name: '2-183', unicode: 'e882' },
    { name: '2-227', unicode: 'e883' },
    { name: '2-234', unicode: 'e884' },
    { name: '2-204', unicode: 'e885' },
    { name: '2-226', unicode: 'e886' },
    { name: '2-214', unicode: 'e887' },
    { name: '2-209', unicode: 'e888' },
    { name: '2-247', unicode: 'e889' },
    { name: '2-201', unicode: 'e88a' },
    { name: '2-235', unicode: 'e88b' },
    { name: '2-228', unicode: 'e88c' },
    { name: '2-216', unicode: 'e88d' },
    { name: '2-232', unicode: 'e88e' },
    { name: '2-241', unicode: 'e88f' },
    { name: '2-249', unicode: 'e890' },
    { name: '2-258', unicode: 'e891' },
    { name: '2-254', unicode: 'e892' },
    { name: '2-259', unicode: 'e893' },
    { name: '2-260', unicode: 'e894' },
    { name: '2-238', unicode: 'e895' },
    { name: '2-236', unicode: 'e896' },
    { name: '2-230', unicode: 'e897' },
    { name: '2-257', unicode: 'e898' },
    { name: '2-223', unicode: 'e899' },
    { name: '2-253', unicode: 'e89a' },
    { name: '2-224', unicode: 'e89b' },
    { name: '2-252', unicode: 'e89c' },
    { name: '2-229', unicode: 'e89d' },
    { name: '2-231', unicode: 'e89e' },
    { name: '2-233', unicode: 'e89f' },
    { name: '2-248', unicode: 'e8a0' },
    { name: '2-250', unicode: 'e8a1' },
    { name: '2-245', unicode: 'e8a2' },
    { name: '2-218', unicode: 'e8a3' },
    { name: '2-243', unicode: 'e8a4' },
    { name: '2-251', unicode: 'e8a5' },
    { name: '2-242', unicode: 'e8a6' },
    { name: '2-244', unicode: 'e8a7' },
    { name: '2-261', unicode: 'e8a8' },
    { name: '2-215', unicode: 'e8a9' },
    { name: '2-052', unicode: 'e7f5' },
    { name: '2-065', unicode: 'e7f6' },
    { name: '2-061', unicode: 'e7f7' },
    { name: '2-038', unicode: 'e7f8' },
    { name: '2-079', unicode: 'e7f9' },
    { name: '2-072', unicode: 'e7fa' },
    { name: '2-036', unicode: 'e7fb' },
    { name: '2-077', unicode: 'e7fc' },
    { name: '2-076', unicode: 'e7fd' },
    { name: '2-075', unicode: 'e7fe' },
    { name: '2-032', unicode: 'e7ff' },
    { name: '2-067', unicode: 'e800' },
    { name: '2-069', unicode: 'e801' },
    { name: '2-055', unicode: 'e802' },
    { name: '1-301', unicode: 'e78c' },
    { name: '1-304', unicode: 'e78d' },
    { name: '1-303', unicode: 'e78e' },
    { name: '1-306', unicode: 'e78f' },
    { name: '1-308', unicode: 'e790' },
    { name: '1-302', unicode: 'e791' },
    { name: '1-305', unicode: 'e792' },
    { name: '1-316', unicode: 'e793' },
    { name: '1-320', unicode: 'e794' },
    { name: '1-314', unicode: 'e795' },
    { name: '1-323', unicode: 'e796' },
    { name: '1-310', unicode: 'e797' },
    { name: '1-317', unicode: 'e798' },
    { name: '1-311', unicode: 'e799' },
    { name: '1-321', unicode: 'e79a' },
    { name: '1-313', unicode: 'e79b' },
    { name: '1-324', unicode: 'e79c' },
    { name: '1-309', unicode: 'e79d' },
    { name: '1-318', unicode: 'e79e' },
    { name: '1-307', unicode: 'e79f' },
    { name: '1-312', unicode: 'e7a0' },
    { name: '1-319', unicode: 'e7a1' },
    { name: '1-335', unicode: 'e7a2' },
    { name: '1-328', unicode: 'e7a3' },
    { name: '1-315', unicode: 'e7a4' },
    { name: '1-331', unicode: 'e7a5' },
    { name: '1-329', unicode: 'e7a6' },
    { name: '1-334', unicode: 'e7a7' },
    { name: '1-325', unicode: 'e7a8' },
    { name: '1-341', unicode: 'e7a9' },
    { name: '1-336', unicode: 'e7aa' },
    { name: '1-342', unicode: 'e7ab' },
    { name: '1-326', unicode: 'e7ac' },
    { name: '1-327', unicode: 'e7ad' },
    { name: '1-345', unicode: 'e7ae' },
    { name: '1-339', unicode: 'e7af' },
    { name: '1-344', unicode: 'e7b0' },
    { name: '1-347', unicode: 'e7b1' },
    { name: '1-348', unicode: 'e7b2' },
    { name: '1-349', unicode: 'e7b3' },
    { name: '1-330', unicode: 'e7b4' },
    { name: '1-340', unicode: 'e7b5' },
    { name: '1-353', unicode: 'e7b6' },
    { name: '1-343', unicode: 'e7b7' },
    { name: '2-001', unicode: 'e7b8' },
    { name: '1-346', unicode: 'e7b9' },
    { name: '1-351', unicode: 'e7ba' },
    { name: '1-338', unicode: 'e7bb' },
    { name: '1-352', unicode: 'e7bc' },
    { name: '2-004', unicode: 'e7bd' },
    { name: '2-028', unicode: 'e7be' },
    { name: '2-029', unicode: 'e7bf' },
    { name: '2-020', unicode: 'e7c0' },
    { name: '2-010', unicode: 'e7c1' },
    { name: '2-023', unicode: 'e7c2' },
    { name: '2-027', unicode: 'e7c3' },
    { name: '2-021', unicode: 'e7c4' },
    { name: '1-350', unicode: 'e7c5' },
    { name: '2-003', unicode: 'e7c6' },
    { name: '2-026', unicode: 'e7c7' },
    { name: '2-019', unicode: 'e7c8' },
    { name: '2-009', unicode: 'e7c9' },
    { name: '2-030', unicode: 'e7ca' },
    { name: '2-002', unicode: 'e7cb' },
    { name: '2-022', unicode: 'e7cc' },
    { name: '2-007', unicode: 'e7cd' },
    { name: '2-047', unicode: 'e7ce' },
    { name: '2-042', unicode: 'e7cf' },
    { name: '2-051', unicode: 'e7d0' },
    { name: '2-043', unicode: 'e7d1' },
    { name: '2-005', unicode: 'e7d2' },
    { name: '2-017', unicode: 'e7d3' },
    { name: '2-040', unicode: 'e7d4' },
    { name: '2-049', unicode: 'e7d5' },
    { name: '2-016', unicode: 'e7d6' },
    { name: '2-050', unicode: 'e7d7' },
    { name: '2-015', unicode: 'e7d8' },
    { name: '2-046', unicode: 'e7d9' },
    { name: '2-011', unicode: 'e7da' },
    { name: '2-057', unicode: 'e7db' },
    { name: '2-056', unicode: 'e7dc' },
    { name: '2-044', unicode: 'e7dd' },
    { name: '2-013', unicode: 'e7de' },
    { name: '2-039', unicode: 'e7df' },
    { name: '2-041', unicode: 'e7e0' },
    { name: '2-062', unicode: 'e7e1' },
    { name: '2-059', unicode: 'e7e2' },
    { name: '2-058', unicode: 'e7e3' },
    { name: '2-045', unicode: 'e7e4' },
    { name: '2-064', unicode: 'e7e5' },
    { name: '2-014', unicode: 'e7e6' },
    { name: '2-048', unicode: 'e7e7' },
    { name: '2-066', unicode: 'e7e8' },
    { name: '2-053', unicode: 'e7e9' },
    { name: '2-060', unicode: 'e7ea' },
    { name: '2-068', unicode: 'e7eb' },
    { name: '2-063', unicode: 'e7ec' },
    { name: '2-012', unicode: 'e7ed' },
    { name: '2-034', unicode: 'e7ee' },
    { name: '2-071', unicode: 'e7ef' },
    { name: '2-073', unicode: 'e7f0' },
    { name: '2-074', unicode: 'e7f1' },
    { name: '2-078', unicode: 'e7f2' },
    { name: '2-070', unicode: 'e7f3' },
    { name: '2-054', unicode: 'e7f4' },
    { name: '1-204', unicode: 'e732' },
    { name: '1-201', unicode: 'e733' },
    { name: '1-205', unicode: 'e734' },
    { name: '1-203', unicode: 'e735' },
    { name: '1-210', unicode: 'e736' },
    { name: '1-207', unicode: 'e737' },
    { name: '1-215', unicode: 'e738' },
    { name: '1-208', unicode: 'e739' },
    { name: '1-221', unicode: 'e73a' },
    { name: '1-211', unicode: 'e73b' },
    { name: '1-218', unicode: 'e73c' },
    { name: '1-216', unicode: 'e73d' },
    { name: '1-219', unicode: 'e73e' },
    { name: '1-222', unicode: 'e73f' },
    { name: '1-233', unicode: 'e740' },
    { name: '1-202', unicode: 'e741' },
    { name: '1-229', unicode: 'e742' },
    { name: '1-225', unicode: 'e743' },
    { name: '1-236', unicode: 'e744' },
    { name: '1-214', unicode: 'e745' },
    { name: '1-240', unicode: 'e746' },
    { name: '1-231', unicode: 'e747' },
    { name: '1-212', unicode: 'e748' },
    { name: '1-235', unicode: 'e749' },
    { name: '1-223', unicode: 'e74a' },
    { name: '1-224', unicode: 'e74b' },
    { name: '1-209', unicode: 'e74c' },
    { name: '1-206', unicode: 'e74d' },
    { name: '1-239', unicode: 'e74e' },
    { name: '1-245', unicode: 'e74f' },
    { name: '1-217', unicode: 'e750' },
    { name: '1-243', unicode: 'e751' },
    { name: '1-248', unicode: 'e752' },
    { name: '1-246', unicode: 'e753' },
    { name: '1-253', unicode: 'e754' },
    { name: '1-228', unicode: 'e755' },
    { name: '1-237', unicode: 'e756' },
    { name: '1-234', unicode: 'e757' },
    { name: '1-251', unicode: 'e758' },
    { name: '1-254', unicode: 'e759' },
    { name: '1-249', unicode: 'e75a' },
    { name: '1-241', unicode: 'e75b' },
    { name: '1-244', unicode: 'e75c' },
    { name: '1-250', unicode: 'e75d' },
    { name: '1-255', unicode: 'e75e' },
    { name: '1-256', unicode: 'e75f' },
    { name: '1-258', unicode: 'e760' },
    { name: '1-247', unicode: 'e761' },
    { name: '1-268', unicode: 'e762' },
    { name: '1-272', unicode: 'e763' },
    { name: '1-263', unicode: 'e764' },
    { name: '1-276', unicode: 'e765' },
    { name: '1-290', unicode: 'e766' },
    { name: '1-269', unicode: 'e767' },
    { name: '1-271', unicode: 'e768' },
    { name: '1-279', unicode: 'e769' },
    { name: '1-267', unicode: 'e76a' },
    { name: '1-293', unicode: 'e76b' },
    { name: '1-213', unicode: 'e76c' },
    { name: '1-291', unicode: 'e76d' },
    { name: '1-281', unicode: 'e76e' },
    { name: '1-289', unicode: 'e76f' },
    { name: '1-288', unicode: 'e770' },
    { name: '1-278', unicode: 'e771' },
    { name: '1-284', unicode: 'e772' },
    { name: '1-275', unicode: 'e773' },
    { name: '1-294', unicode: 'e774' },
    { name: '1-283', unicode: 'e775' },
    { name: '1-297', unicode: 'e776' },
    { name: '1-298', unicode: 'e777' },
    { name: '1-220', unicode: 'e778' },
    { name: '1-274', unicode: 'e779' },
    { name: '1-292', unicode: 'e77a' },
    { name: '1-265', unicode: 'e77b' },
    { name: '1-277', unicode: 'e77c' },
    { name: '1-280', unicode: 'e77d' },
    { name: '1-242', unicode: 'e77e' },
    { name: '1-286', unicode: 'e77f' },
    { name: '1-296', unicode: 'e780' },
    { name: '1-264', unicode: 'e781' },
    { name: '1-287', unicode: 'e782' },
    { name: '1-295', unicode: 'e783' },
    { name: '1-299', unicode: 'e784' },
    { name: '1-282', unicode: 'e785' },
    { name: '1-285', unicode: 'e786' },
    { name: '1-273', unicode: 'e787' },
    { name: '1-252', unicode: 'e788' },
    { name: '1-266', unicode: 'e789' },
    { name: '1-300', unicode: 'e78a' },
    { name: '1-257', unicode: 'e78b' },
    { name: '1-078', unicode: 'e6bf' },
    { name: '1-064', unicode: 'e6c0' },
    { name: '1-062', unicode: 'e6c1' },
    { name: '1-058', unicode: 'e6c2' },
    { name: '1-070', unicode: 'e6c3' },
    { name: '1-056', unicode: 'e6c4' },
    { name: '1-066', unicode: 'e6c5' },
    { name: '1-060', unicode: 'e6c6' },
    { name: '1-080', unicode: 'e6c7' },
    { name: '1-090', unicode: 'e6c8' },
    { name: '1-092', unicode: 'e6c9' },
    { name: '1-096', unicode: 'e6ca' },
    { name: '1-068', unicode: 'e6cb' },
    { name: '1-074', unicode: 'e6cc' },
    { name: '1-084', unicode: 'e6cd' },
    { name: '1-072', unicode: 'e6ce' },
    { name: '1-109', unicode: 'e6cf' },
    { name: '1-076', unicode: 'e6d0' },
    { name: '1-108', unicode: 'e6d1' },
    { name: '1-094', unicode: 'e6d2' },
    { name: '1-118', unicode: 'e6d3' },
    { name: '1-116', unicode: 'e6d4' },
    { name: '1-114', unicode: 'e6d5' },
    { name: '1-112', unicode: 'e6d6' },
    { name: '1-121', unicode: 'e6d7' },
    { name: '1-119', unicode: 'e6d8' },
    { name: '1-113', unicode: 'e6d9' },
    { name: '1-122', unicode: 'e6da' },
    { name: '1-111', unicode: 'e6db' },
    { name: '1-115', unicode: 'e6dc' },
    { name: '1-100', unicode: 'e6dd' },
    { name: '1-082', unicode: 'e6de' },
    { name: '1-130', unicode: 'e6df' },
    { name: '1-098', unicode: 'e6e0' },
    { name: '1-086', unicode: 'e6e1' },
    { name: '1-059', unicode: 'e6e2' },
    { name: '1-124', unicode: 'e6e3' },
    { name: '1-104', unicode: 'e6e4' },
    { name: '1-134', unicode: 'e6e5' },
    { name: '1-133', unicode: 'e6e6' },
    { name: '1-110', unicode: 'e6e7' },
    { name: '1-132', unicode: 'e6e8' },
    { name: '1-128', unicode: 'e6e9' },
    { name: '1-127', unicode: 'e6ea' },
    { name: '1-126', unicode: 'e6eb' },
    { name: '1-131', unicode: 'e6ec' },
    { name: '1-139', unicode: 'e6ed' },
    { name: '1-123', unicode: 'e6ee' },
    { name: '1-138', unicode: 'e6ef' },
    { name: '1-117', unicode: 'e6f0' },
    { name: '1-120', unicode: 'e6f1' },
    { name: '1-129', unicode: 'e6f2' },
    { name: '1-102', unicode: 'e6f3' },
    { name: '1-136', unicode: 'e6f4' },
    { name: '1-144', unicode: 'e6f5' },
    { name: '1-143', unicode: 'e6f6' },
    { name: '1-135', unicode: 'e6f7' },
    { name: '1-146', unicode: 'e6f8' },
    { name: '1-147', unicode: 'e6f9' },
    { name: '1-145', unicode: 'e6fa' },
    { name: '1-125', unicode: 'e6fb' },
    { name: '1-137', unicode: 'e6fc' },
    { name: '1-148', unicode: 'e6fd' },
    { name: '1-150', unicode: 'e6fe' },
    { name: '1-149', unicode: 'e6ff' },
    { name: '1-152', unicode: 'e700' },
    { name: '1-151', unicode: 'e701' },
    { name: '1-106', unicode: 'e702' },
    { name: '1-141', unicode: 'e703' },
    { name: '1-153', unicode: 'e704' },
    { name: '1-140', unicode: 'e705' },
    { name: '1-157', unicode: 'e706' },
    { name: '1-159', unicode: 'e707' },
    { name: '1-158', unicode: 'e708' },
    { name: '1-171', unicode: 'e709' },
    { name: '1-177', unicode: 'e70a' },
    { name: '1-172', unicode: 'e70b' },
    { name: '1-162', unicode: 'e70c' },
    { name: '1-166', unicode: 'e70d' },
    { name: '1-161', unicode: 'e70e' },
    { name: '1-175', unicode: 'e70f' },
    { name: '1-168', unicode: 'e710' },
    { name: '1-176', unicode: 'e711' },
    { name: '1-167', unicode: 'e712' },
    { name: '1-173', unicode: 'e713' },
    { name: '1-169', unicode: 'e714' },
    { name: '1-164', unicode: 'e715' },
    { name: '1-155', unicode: 'e716' },
    { name: '1-183', unicode: 'e717' },
    { name: '1-182', unicode: 'e718' },
    { name: '1-180', unicode: 'e719' },
    { name: '1-185', unicode: 'e71a' },
    { name: '1-160', unicode: 'e71b' },
    { name: '1-179', unicode: 'e71c' },
    { name: '1-189', unicode: 'e71d' },
    { name: '1-178', unicode: 'e71e' },
    { name: '1-181', unicode: 'e71f' },
    { name: '1-193', unicode: 'e720' },
    { name: '1-184', unicode: 'e721' },
    { name: '1-190', unicode: 'e722' },
    { name: '1-170', unicode: 'e723' },
    { name: '1-192', unicode: 'e724' },
    { name: '1-186', unicode: 'e725' },
    { name: '1-174', unicode: 'e726' },
    { name: '1-196', unicode: 'e727' },
    { name: '1-198', unicode: 'e728' },
    { name: '1-200', unicode: 'e729' },
    { name: '1-199', unicode: 'e72a' },
    { name: '1-188', unicode: 'e72b' },
    { name: '1-165', unicode: 'e72c' },
    { name: '1-195', unicode: 'e72d' },
    { name: '1-194', unicode: 'e72e' },
    { name: '1-187', unicode: 'e72f' },
    { name: '1-197', unicode: 'e730' },
    { name: '1-163', unicode: 'e731' },
    { name: '1-007', unicode: 'e695' },
    { name: '1-008', unicode: 'e696' },
    { name: '1-010', unicode: 'e697' },
    { name: '1-019', unicode: 'e698' },
    { name: '1-009', unicode: 'e699' },
    { name: '1-017', unicode: 'e69a' },
    { name: '1-002', unicode: 'e69b' },
    { name: '1-018', unicode: 'e69c' },
    { name: '1-020', unicode: 'e69d' },
    { name: '1-016', unicode: 'e69e' },
    { name: '1-024', unicode: 'e69f' },
    { name: '1-025', unicode: 'e6a0' },
    { name: '1-023', unicode: 'e6a1' },
    { name: '1-014', unicode: 'e6a2' },
    { name: '1-021', unicode: 'e6a3' },
    { name: '1-045', unicode: 'e6a4' },
    { name: '1-049', unicode: 'e6a5' },
    { name: '1-041', unicode: 'e6a6' },
    { name: '1-042', unicode: 'e6a7' },
    { name: '1-029', unicode: 'e6a8' },
    { name: '1-035', unicode: 'e6a9' },
    { name: '1-032', unicode: 'e6aa' },
    { name: '1-026', unicode: 'e6ab' },
    { name: '1-046', unicode: 'e6ac' },
    { name: '1-028', unicode: 'e6ad' },
    { name: '1-050', unicode: 'e6ae' },
    { name: '1-033', unicode: 'e6af' },
    { name: '1-040', unicode: 'e6b0' },
    { name: '1-044', unicode: 'e6b1' },
    { name: '1-047', unicode: 'e6b2' },
    { name: '1-012', unicode: 'e6b3' },
    { name: '1-053', unicode: 'e6b4' },
    { name: '1-027', unicode: 'e6b5' },
    { name: '1-051', unicode: 'e6b6' },
    { name: '1-030', unicode: 'e6b7' },
    { name: '1-031', unicode: 'e6b8' },
    { name: '1-055', unicode: 'e6b9' },
    { name: '1-054', unicode: 'e6ba' },
    { name: '1-048', unicode: 'e6bb' },
    { name: '1-039', unicode: 'e6bc' },
    { name: '1-057', unicode: 'e6bd' },
    { name: '1-052', unicode: 'e6be' },
  ];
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

export async function getDeviceInfoByStationDeptNums(params) {
  return request('/ledger/asset/getDeviceInfoByStationDeptNums', {
    method: 'POST',
    data: params,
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
  if (!params.folder)
    return {
      statusCode: '1001',
      message: '请选择需要添加的文件夹',
    };
  // 新增组件
  const folderList = JSON.parse(sessionStorage.getItem('folder') || '[]');
  if (!params.id) {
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
  } else {
    // 修改组件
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
