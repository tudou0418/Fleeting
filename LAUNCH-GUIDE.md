# Fleeting 上架 iOS App Store 操作指南

> 本文档包含从 Mac 开发环境到 App Store 上架的全部操作步骤。
> 所有商店文案在项目根目录 `app-store-copy.md`，直接复制粘贴即可。

---

## 前置条件

| 需要什么 | 怎么获取 |
|----------|----------|
| Apple 开发者账号 | [developer.apple.com](https://developer.apple.com/programs/) 注册，$99/年 |
| 一台 Mac | 需要运行 Xcode（M1/M2/M3 或 Intel 均可） |
| Xcode | Mac App Store 搜索 Xcode 安装（约 12GB） |
| 测试 iPhone（可选） | 没有真机可以用 Xcode 模拟器截图 |

---

## 一、Mac 环境搭建

### 1. 拉取项目

```bash
# 如果你的代码在 GitHub 上
git clone https://github.com/你的用户名/Fleeting.git
cd Fleeting

# 如果是直接拷贝项目文件夹到 Mac
cd /path/to/Fleeting
```

### 2. 安装依赖

```bash
npm install
```

### 3. 构建静态产物

```bash
npm run build
```

### 4. 同步到 iOS 原生项目

```bash
npx cap sync ios
```

### 5. 用 Xcode 打开项目

```bash
npx cap open ios
```

这会自动打开 Xcode，你会看到 `App.xcodeproj` 项目。

---

## 二、Xcode 签名配置

1. Xcode 左侧点击 **App** 项目（最顶部的蓝色图标）
2. 中间区域选 **Signing & Capabilities** 标签
3. 勾选 **Automatically manage signing**
4. **Team** 下拉选你的 Apple 开发者账号
   - 如果没出现，点 Add Account 登录你的 Apple ID
5. **Bundle Identifier** 确认是 `com.fleeting.app`
6. 确认下方没有红色报错（显示 Signing Certificate 正常）

---

## 三、真机测试

1. iPhone 用 USB 连接 Mac
2. iPhone 上：设置 → 隐私与安全 → 开发者模式 → 打开（iOS 16+）
3. Xcode 顶部设备选择器选你的 **iPhone**
4. 点击 ▶️ 运行（或 ⌘R）
5. 首次运行 iPhone 会提示「不受信任的开发者」
   - 去 设置 → 通用 → VPN与设备管理 → 信任你的开发者证书

**测试要点：**
- [ ] 新增一个想法，杀掉 App 重新打开，数据还在（持久化验证）
- [ ] 想法状态切换正常（未启动 → 规划 → 执行 → 完成）
- [ ] 完成时有庆祝动画
- [ ] 金额归零时有玻璃碎裂效果
- [ ] 归档功能正常
- [ ] 主题切换正常（深色/明亮）
- [ ] 语言切换正常（中文/英文）
- [ ] 底部导航不被 Home Indicator 遮挡

---

## 四、截图（用于 App Store）

App Store 要求以下尺寸截图，**至少需要一种尺寸的截图**：

| 设备 | 尺寸 (px) | 对应模拟器 |
|------|-----------|------------|
| 6.9" (iPhone 16 Pro Max) | 1320 × 2868 | iPhone 16 Pro Max |
| 6.7" (iPhone 15 Plus) | 1290 × 2796 | iPhone 15 Plus |
| 6.5" | 1284 × 2778 | iPhone 14 Plus |
| 5.5" | 1242 × 2208 | iPhone 8 Plus |

### 截图方法

1. Xcode 顶部选对应模拟器（如 iPhone 16 Pro Max）→ ⌘R 运行
2. 操作到想要的画面
3. 截图方式（二选一）：
   - **模拟器菜单**：File → Save Screen（保存为 PNG）
   - **系统截图**：⌘⇧4 → 空格 → 点击模拟器窗口

### 建议截取的 5-7 个画面

1. **主页面** - 展示 3 个不同状态的想法列表（有正常、有蒸发中、有快归零的）
2. **新增想法** - 弹窗打开状态，填写了标题和金额
3. **执行中** - 一个想法正在执行，进度条颜色渐变
4. **完成庆祝** - 完成瞬间的粒子动画
5. **玻璃碎裂** - 金额归零的碎裂效果（这个最吸引眼球）
6. **归档页** - 展示已完成的历史记录
7. **设置页** - 展示主题切换和伴侣选择

### 截图加分项

- 可以在截图上加一行白色粗体文字说明功能（如 "Watch your ideas lose value"）
- 用 Figma / Canva 给截图加个渐变背景或标题，比纯截图好看很多
- 第 1 张截图最重要，它会在搜索结果中显示

---

## 五、隐私政策上线

隐私政策文件已生成在 `public/privacy.html`。

### 方案 A：GitHub Pages（免费，推荐）

1. 把代码推到 GitHub 仓库
2. 仓库页面 → Settings → Pages
3. Source 选 `Deploy from a branch`
4. Branch 选 `main`，文件夹选 `/ (root)`
5. Save，等 1-2 分钟
6. 访问 `https://你的用户名.github.io/Fleeting/privacy.html` 确认可打开

### 方案 B：任何你自己的服务器

把 `privacy.html` 上传到你的域名下，如 `https://yourdomain.com/privacy.html`

### 方案 C：直接用静态文件托管

Netlify / Vercel 等都可以，上传后拿到 URL 即可。

**最终你需要一个可以公开访问的 URL**，填入 App Store Connect。

---

## 六、App Store Connect 填报

### 1. 创建 App

1. 打开 [appstoreconnect.apple.com](https://appstoreconnect.apple.com)
2. 我的 App → ➕ → 新建 App
3. 填写：
   - 平台：iOS
   - 名称：Fleeting
   - 主要语言：English
   - Bundle ID：选 `com.fleeting.app`
   - SKU：`fleeting_2025`
   - 全屏访问：否

### 2. 定价

App 信息 → 价格与销售范围：
- 价格：**免费**
- 销售范围：**所有地区**

### 3. 年龄分级

年龄分级 → 问卷：
- 所有问题选 **None**（无暴力、无赌博、无色情、无药物、无脏话...）
- 数据收集选 **不收集数据**
- 最终评级：**4+**

### 4. App 信息

- 隐私政策 URL：填第五步上线的地址
- 类别：
  - 主要：**Productivity**
  - 次要：**Finance**

### 5. 截图上传

App Store Connect → 你的 App → iOS App → 1.0 准备提交：
- 按设备尺寸上传对应截图
- 拖拽排序，把最好看的放第一张

### 6. 描述文案

打开项目根目录的 **`app-store-copy.md`** 文件，里面有完整的：

| 内容 | 在文件中的位置 |
|------|----------------|
| 英文 Subtitle | 英文商店资料 → Subtitle |
| 英文 Keywords | 英文商店资料 → Keywords |
| 英文 Description | 英文商店资料 → Description |
| 英文 Promotional Text | 英文商店资料 → Promotional Text |
| 英文 What's New | 英文商店资料 → What's New |
| 中文副标题 | 中文商店资料 → 副标题 |
| 中文关键词 | 中文商店资料 → 关键词 |
| 中文描述 | 中文商店资料 → 描述 |
| 中文推广文本 | 中文商店资料 → 推广文本 |

直接复制粘贴到 App Store Connect 对应的输入框。

### 7. 其他必填

- **版权**：`© 2025 Your Name`（填你的名字或公司名）
- **App 审核信息**：
  - 联系信息：填你的名字和邮箱
  - 备注：`This app is 100% offline. No login or account required. All data stored locally on device.`

---

## 七、Archive & 上传

### 1. 打包

回到 Xcode：

1. 顶部设备选 **Any iOS Device (arm64)**
2. 菜单 Product → Archive
3. 等待打包完成（1-3 分钟）
4. Organizer 窗口自动弹出

### 2. 上传

1. Organizer 中选中刚才的 Archive
2. 点击 **Distribute App**
3. 选择 **App Store Connect**
4. 选择 **Upload**
5. 按默认选项一路 Next
6. 等待上传完成（约 1-5 分钟）
7. 上传成功后 Apple 会发邮件通知

### 3. 提审

1. 回到 App Store Connect
2. 你的 App → iOS App → 选 1.0 版本
3. 确认所有字段都已填写（左侧会有绿色 ✓）
4. 点击右上角 **提交审核**
5. 等待审核（通常 24-48 小时）

### 4. 审核通过后

- App 状态变为 **Ready for Sale**
- 你可以选择手动发布或自动发布
- 建议选 **手动发布**，确认没问题后再上线

---

## 八、审核被拒常见原因（预防）

| 原因 | 怎么避免 |
|------|----------|
| **崩溃或功能异常** | 提审前在真机上完整测试一遍 |
| **元数据不匹配** | 截图必须反映 App 真实界面，不能有虚假宣传 |
| **缺少隐私政策** | 必须有一个可访问的隐私政策 URL |
| **App 过于简单** | 确保 5 个核心功能都有（录入、蒸发、伴侣、归档、设置） |
| **请求权限未说明** | 本 App 不请求任何权限，无此问题 |
| **设计质量过低** | 当前 UI 已经很完善，不是问题 |

---

## 九、后续可考虑的优化

| 优先级 | 事项 | 说明 |
|--------|------|------|
| P1 | App 图标 | 设计一个 1024×1024 的精美图标（深色背景 + 火焰/闪电） |
| P2 | 内购 | 免费版限制 3 个想法，付费解锁 5 个或更多 |
| P2 | iCloud 同步 | 用 CloudKit 跨设备同步数据 |
| P3 | 小组件 | iOS Widget 展示当前蒸发最快的想法 |
| P3 | Android 版 | Capacitor 一套代码直接 `npx cap add android` |

---

## 速查命令

```bash
# 构建 + 同步（每次改完代码后执行）
npm run build && npx cap sync ios

# 打开 Xcode
npx cap open ios

# 只同步 web 资源（不重新安装插件）
npx cap copy ios
```

---

**有问题随时问我，祝上架顺利！**
