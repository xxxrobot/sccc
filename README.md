# 农产品承诺达标合格证管理系统

基于《农产品质量安全承诺达标合格证管理办法》(农业农村部令2025年第4号)开发的合格证管理系统。

## 功能特性

- ✅ 合格证开具：支持蔬菜、水果、茶鲜叶、畜禽、禽蛋、养殖水产品等品类
- ✅ OSS存储：合格证图片上传至阿里云OSS，支持自定义域名
- ✅ 二维码生成：扫码直接查看合格证图片
- ✅ 标签打印：400×280px标签，包含标题、二维码、产品名和日期
- ✅ 独立运行：打包为EXE文件，无需Node.js环境

## 技术栈

- **后端**: Node.js + Express 4.x
- **数据库**: SQLite (Sequelize ORM)
- **前端**: Vue 3 + Vite 6
- **图片生成**: SVG + Sharp
- **二维码**: qrcode npm包
- **OSS存储**: ali-oss SDK

## 快速开始

### 方式一：运行EXE文件（推荐）

1. 下载 dist/certificate-server.exe
2. 运行EXE文件
3. 打开浏览器访问 http://localhost:3000

### 方式二：开发模式运行

`ash
# 安装后端依赖
cd server
npm install

# 安装前端依赖
cd ../client
npm install

# 启动后端服务
cd ../server
npm run dev

# 启动前端开发服务器（新开终端）
cd client
npm run dev
`

## 环境配置

复制 .env.example 为 .env 并配置：

`nv
# 服务器配置
PORT=3000

# OSS配置
OSS_REGION=your-region
OSS_ACCESS_KEY_ID=your-access-key
OSS_ACCESS_KEY_SECRET=your-secret
OSS_BUCKET=your-bucket
OSS_CNAME=oss.bxlm.asia
`

## API接口

| 方法 | 路径 | 描述 |
|------|------|------|
| POST | /api/certificate/create | 创建合格证 |
| GET | /api/certificate/list | 查询合格证列表 |
| GET | /api/certificate/detail/:id | 获取合格证详情 |
| GET | /api/certificate/query | 按编号查询 |
| PUT | /api/certificate/void/:id | 作废合格证 |
| GET | /api/certificate/verify | 验证合格证 |
| GET | /api/certificate/label/:id | 获取打印标签 |

## 项目结构

`
sccc/
├── client/           # 前端代码
│   ├── src/
│   │   ├── views/    # 页面组件
│   │   ├── api/      # API调用
│   │   └── router/   # 路由配置
│   └── vite.config.js
├── server/           # 后端代码
│   ├── src/
│   │   ├── services/ # 业务服务
│   │   ├── routes/   # API路由
│   │   ├── models/   # 数据模型
│   │   └── index.js  # 入口文件
│   └── package.json
├── dist/             # 编译输出
└── README.md
`

## 合格证编号规则

格式：YYYYMMDD-XXXXXXXXX
- 日期部分：8位（年月日）
- 随机部分：9位大写字母和数字

## 承诺事项

- 未使用禁用农药、兽药及其他化合物
- 使用的常规农药、兽药残留不超标

## 承诺依据

1. 质量安全控制
2. 自行检测
3. 委托检测

## 许可证合规声明

本系统依据《农产品质量安全承诺达标合格证管理办法》(农业农村部令2025年第4号)开发，用于农产品生产者开具承诺达标合格证。使用单位应确保符合相关法规要求。

## 开发说明

`ash
# 构建前端
cd client
npm run build

# 打包为EXE
cd server
npm run build:exe
`

## 许可证

MIT License
