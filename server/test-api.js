/**
 * API integration test script.
 * Tests user registration, login, profile, certificate CRUD.
 * Run: node test-api.js
 */
const BASE = 'http://localhost:3000/api';
let token = '';

async function request(method, path, body = null, auth = false) {
  const opts = {
    method,
    headers: { 'Content-Type': 'application/json' },
  };
  if (body) opts.body = JSON.stringify(body);
  if (auth && token) opts.headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${BASE}${path}`, opts);
  const data = await res.json();
  return { status: res.status, data };
}

function assert(condition, msg) {
  if (!condition) {
    console.error(`  ✗ FAIL: ${msg}`);
    process.exit(1);
  }
  console.log(`  ✓ ${msg}`);
}

async function run() {
  console.log('\n========================================');
  console.log('  1. Health Check');
  console.log('========================================');
  let res = await request('GET', '/health');
  assert(res.data.success === true, `Health check: ${res.data.message}`);

  console.log('\n========================================');
  console.log('  2. User Registration - 生产企业');
  console.log('========================================');
  res = await request('POST', '/user/register', {
    phone: '13800138001',
    password: 'test123456',
    name: '绿源农产品有限公司',
    userType: 1,
    address: '浙江省杭州市西湖区',
    creditCode: '91330100MA27XXXXXX',
  });
  assert(res.status === 201 && res.data.success === true, `注册生产企业: ${res.data.message}`);
  assert(res.data.data.user.phone === '13800138001', `手机号正确`);
  assert(res.data.data.user.password === undefined, `密码未暴露`);
  assert(res.data.data.token, `返回了JWT令牌`);
  token = res.data.data.token;
  const user1 = res.data.data.user;

  console.log('\n========================================');
  console.log('  3. User Registration - 合作社');
  console.log('========================================');
  res = await request('POST', '/user/register', {
    phone: '13800138002',
    password: 'test123456',
    name: '兴农果蔬专业合作社',
    userType: 2,
    address: '浙江省宁波市鄞州区',
    creditCode: '91330200MA28YYYYYY',
  });
  assert(res.status === 201 && res.data.success === true, `注册合作社: ${res.data.message}`);

  console.log('\n========================================');
  console.log('  4. User Registration - 农户');
  console.log('========================================');
  res = await request('POST', '/user/register', {
    phone: '13800138003',
    password: 'test123456',
    name: '张三',
    userType: 3,
    address: '浙江省温州市永嘉县XX村',
    idCard: '330324199001011234',
  });
  assert(res.status === 201 && res.data.success === true, `注册农户: ${res.data.message}`);

  console.log('\n========================================');
  console.log('  5. Duplicate Registration (should fail)');
  console.log('========================================');
  res = await request('POST', '/user/register', {
    phone: '13800138001',
    password: 'test123456',
    name: '重复注册',
    userType: 1,
  });
  assert(res.status === 409 && res.data.success === false, `重复注册被拒绝: ${res.data.message}`);

  console.log('\n========================================');
  console.log('  6. Login');
  console.log('========================================');
  res = await request('POST', '/user/login', {
    phone: '13800138001',
    password: 'test123456',
  });
  assert(res.data.success === true, `登录成功: ${res.data.message}`);
  assert(res.data.data.token, `返回了新令牌`);
  token = res.data.data.token;

  console.log('\n========================================');
  console.log('  7. Login - Wrong Password (should fail)');
  console.log('========================================');
  res = await request('POST', '/user/login', {
    phone: '13800138001',
    password: 'wrongpassword',
  });
  assert(res.status === 401 && res.data.success === false, `错误密码被拒绝: ${res.data.message}`);

  console.log('\n========================================');
  console.log('  8. Login - Non-existent Phone (should fail)');
  console.log('========================================');
  res = await request('POST', '/user/login', {
    phone: '13900000000',
    password: 'test123456',
  });
  assert(res.status === 401 && res.data.success === false, `未注册手机号被拒绝: ${res.data.message}`);

  console.log('\n========================================');
  console.log('  9. Get Profile (authenticated)');
  console.log('========================================');
  res = await request('GET', '/user/profile', null, true);
  assert(res.data.success === true, `获取个人信息成功`);
  assert(res.data.data.name === '绿源农产品有限公司', `用户名正确`);
  assert(res.data.data.phone === '13800138001', `手机号正确`);
  assert(res.data.data.password === undefined, `密码未暴露`);

  console.log('\n========================================');
  console.log('  10. Get Profile - No Auth (should fail)');
  console.log('========================================');
  res = await request('GET', '/user/profile');
  assert(res.status === 401 && res.data.success === false, `未认证请求被拒绝`);

  console.log('\n========================================');
  console.log('  11. Update Profile');
  console.log('========================================');
  res = await request('PUT', '/user/profile', {
    address: '浙江省杭州市滨江区新地址',
  }, true);
  assert(res.data.success === true, `更新地址成功`);
  assert(res.data.data.address === '浙江省杭州市滨江区新地址', `地址已更新`);

  console.log('\n========================================');
  console.log('  12. Change Password');
  console.log('========================================');
  res = await request('PUT', '/user/password', {
    oldPassword: 'test123456',
    newPassword: 'newpass123456',
  }, true);
  assert(res.data.success === true, `密码修改成功: ${res.data.message}`);

  // Login with new password
  res = await request('POST', '/user/login', {
    phone: '13800138001',
    password: 'newpass123456',
  });
  assert(res.data.success === true, `使用新密码登录成功`);
  token = res.data.data.token;

  // Change back
  res = await request('PUT', '/user/password', {
    oldPassword: 'newpass123456',
    newPassword: 'test123456',
  }, true);
  assert(res.data.success === true, `密码改回成功`);

  console.log('\n========================================');
  console.log('  13. User Registration - Invalid Phone (should fail)');
  console.log('========================================');
  res = await request('POST', '/user/register', {
    phone: '12345',
    password: 'test123456',
    name: '无效手机号',
    userType: 1,
  });
  assert(res.status === 400 && res.data.success === false, `无效手机号被拒绝: ${res.data.message}`);

  console.log('\n========================================');
  console.log('  14. User Registration - Short Password (should fail)');
  console.log('========================================');
  res = await request('POST', '/user/register', {
    phone: '13800138099',
    password: '123',
    name: '短密码',
    userType: 1,
  });
  assert(res.status === 400 && res.data.success === false, `短密码被拒绝: ${res.data.message}`);

  // ===========================================
  // Certificate Tests
  // ===========================================
  console.log('\n========================================');
  console.log('  15. Create Certificate');
  console.log('========================================');
  res = await request('POST', '/certificate/create', {
    productName: '西湖龙井茶叶',
    productCategory: '01',
    productQty: 500,
    unit: '千克',
    origin: '浙江省杭州市西湖区',
    promiseBasis: 1,
    issuerId: user1.id,
    issuerName: user1.name,
    issuerPhone: user1.phone,
  });
  assert(res.status === 201 && res.data.success === true, `合格证创建成功: ${res.data.data.certNo}`);
  const certNo = res.data.data.certNo;
  const certId = res.data.data.id;
  assert(res.data.data.productName === '西湖龙井茶叶', `产品名称正确`);
  assert(res.data.data.imageUrl, `图片URL已生成`);
  assert(res.data.data.qrCodeUrl, `二维码URL已生成`);

  console.log('\n========================================');
  console.log('  16. Create Certificate - Missing Fields (should fail)');
  console.log('========================================');
  res = await request('POST', '/certificate/create', {
    productName: '测试',
  });
  assert(res.status === 400 && res.data.success === false, `缺少必填字段被拒绝: ${res.data.message}`);

  console.log('\n========================================');
  console.log('  17. List Certificates');
  console.log('========================================');
  res = await request('GET', '/certificate/list?page=1&pageSize=10');
  assert(res.data.success === true, `列表查询成功`);
  assert(res.data.data.total === 1, `共有1条记录`);
  assert(res.data.data.list.length === 1, `返回1条数据`);
  assert(res.data.data.page === 1, `页码正确`);

  console.log('\n========================================');
  console.log('  18. Get Certificate Detail');
  console.log('========================================');
  res = await request('GET', `/certificate/detail/${certId}`);
  assert(res.data.success === true, `详情查询成功`);
  assert(res.data.data.certNo === certNo, `证书编号匹配`);
  assert(res.data.data.issuerName === '绿源农产品有限公司', `签发人匹配`);

  console.log('\n========================================');
  console.log('  19. Query Certificate by CertNo');
  console.log('========================================');
  res = await request('GET', `/certificate/query?certNo=${certNo}`);
  assert(res.data.success === true, `按编号查询成功`);
  assert(res.data.data.certNo === certNo, `证书编号匹配`);

  console.log('\n========================================');
  console.log('  20. Query Non-existent Certificate (should return 404)');
  console.log('========================================');
  res = await request('GET', '/certificate/query?certNo=NONEXISTENT');
  assert(res.status === 404 && res.data.success === false, `不存在的证书返回404`);

  console.log('\n========================================');
  console.log('  21. Verify Certificate');
  console.log('========================================');
  res = await request('GET', `/certificate/verify?certNo=${certNo}`);
  assert(res.data.success === true, `查验成功`);
  assert(res.data.data.valid === true, `证书有效`);

  console.log('\n========================================');
  console.log('  22. Create Second Certificate (合作社用户)');
  console.log('========================================');
  // Login as user 2
  let res2 = await request('POST', '/user/login', {
    phone: '13800138002',
    password: 'test123456',
  });
  token = res2.data.data.token;

  res = await request('POST', '/certificate/create', {
    productName: '奉化水蜜桃',
    productCategory: '01',
    productQty: 1000,
    unit: '千克',
    origin: '浙江省宁波市奉化区',
    promiseBasis: 1,
    issuerId: res2.data.data.user.id,
    issuerName: res2.data.data.user.name,
    issuerPhone: res2.data.data.user.phone,
  });
  assert(res.status === 201 && res.data.success === true, `第二张合格证创建成功: ${res.data.data.certNo}`);

  console.log('\n========================================');
  console.log('  23. List All Certificates (verify 2 records)');
  console.log('========================================');
  res = await request('GET', '/certificate/list?page=1&pageSize=10');
  assert(res.data.success === true, `列表查询成功`);
  assert(res.data.data.total === 2, `共有2条记录`);

  console.log('\n========================================');
  console.log('  24. Void Certificate');
  console.log('========================================');
  res = await request('PUT', `/certificate/void/${certId}`);
  assert(res.data.success === true, `作废成功: ${res.data.message}`);

  // Verify voided cert
  res = await request('GET', `/certificate/verify?certNo=${certNo}`);
  assert(res.data.data.valid === false, `作废后证书无效`);

  console.log('\n========================================');
  console.log('  25. Certificate Label Generation');
  console.log('========================================');
  // Label endpoint returns a PNG image directly, not JSON. Use raw fetch.
  try {
    const labelRes = await fetch(`${BASE}/certificate/label/${certId}`);
    const contentType = labelRes.headers.get('content-type') || '';
    const isPng = contentType.includes('image/png') || contentType.includes('application/octet-stream');
    assert(labelRes.status === 200, `标签生成返回HTTP 200`);
    if (isPng) console.log(`  ✓ 返回PNG图片: content-type=${contentType}`);
  } catch (labelErr) {
    assert(false, `标签生成请求失败: ${labelErr.message}`);
  }

  console.log('\n========================================');
  console.log('  ALL TESTS PASSED ✓');
  console.log('========================================\n');
}

run().catch(err => {
  console.error('Test failed with error:', err);
  process.exit(1);
});
