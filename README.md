# VibeCar Neon Run

一个纯前端浏览器体感赛车 MVP。

玩家通过摄像头姿势识别控制赛车：

- 身体左倾 / 右倾：转向
- 双手抬高：加速
- 下蹲：刹车
- 丢失人体关键点：进入安全模式，车辆减速并保持直行

项目目标是先跑起来、先好玩，并保留清晰的模块边界，方便继续迭代成更完整的 showcase。

## 技术选型

- 前端框架：React 19 + TypeScript + Vite
- 游戏渲染：Canvas 2D
- 姿势识别：`@mediapipe/tasks-vision` Pose Landmarker
- 样式：原生 CSS

MediaPipe 的 `wasm` 与模型资源已改为本地静态文件加载，避免外网 CDN 不稳定导致初始化失败。

为什么这次选 `Canvas 2D` 而不是 Three.js：

- 这个 MVP 更强调“姿势控制 + 游戏反馈”闭环，而不是复杂 3D 场景。
- Canvas 2D 能更快把赛道、障碍物、HUD、状态页一次性做出来。
- 调参和碰撞逻辑更直接，适合快速验证玩法。
- 后续如果要升级到 Three.js，可以保留现有 `pose / gestures / game logic` 模块，替换渲染层即可。

## 当前已实现

- 摄像头权限请求与实时预览
- MediaPipe Pose 接入
- 简单骨架叠加显示
- 校准流程
- 平滑姿势输入
- 左右重心控制转向
- 双手抬高加速
- 下蹲刹车
- 关键点丢失安全模式
- 自动前进的赛车循环
- 随机障碍物与加速带
- 碰撞、耐久、得分、距离进度
- 开始页、游戏中 HUD、结束页、重新开始
- 未来感 / 街机风 UI

## 目录结构

```text
src/
  config/
    constants.ts         # 游戏和姿势参数
  gestures/
    mapPoseToControls.ts # 姿势 -> 控制输入
  game/
    engine.ts            # 游戏状态更新、碰撞、生成逻辑
    render.ts            # Canvas 渲染
    useRaceController.ts # 游戏主循环
  lib/
    math.ts              # 数学工具
  pose/
    normalizePose.ts     # landmarks -> 标准化姿势数据
    poseDetector.ts      # MediaPipe 封装
    types.ts             # Landmark 类型
    usePoseTracking.ts   # 摄像头与姿势追踪 hook
  types/
    game.ts              # 共享类型
  ui/
    components/
      CameraPanel.tsx    # 摄像头与骨架面板
      Hud.tsx            # 游戏 HUD
    screens/
      StartScreen.tsx    # 开始/校准页
      FinishScreen.tsx   # 结算页
  App.tsx
  index.css
```

## 本地运行

要求：

- Node.js 20+
- Chrome / Edge 最新版
- 本地设备可用摄像头

安装依赖：

```bash
npm install
```

首次安装会自动执行 `postinstall`，把 MediaPipe 所需 `wasm` 资源复制到 `public/mediapipe/wasm`，并把姿势模型下载到 `public/models`。

启动开发环境：

```bash
npm run dev
```

生产构建：

```bash
npm run build
```

预览构建结果：

```bash
npm run preview
```

## 游戏流程

1. 打开页面，点击“开启摄像头”
2. 允许浏览器访问摄像头
3. 站在镜头前，尽量让上半身到膝盖进入画面
4. 点击“开始校准”，保持自然站立约 1 秒
5. 点击“进入赛道”
6. 左右倾斜控制方向，举手加速，下蹲减速

## 交互说明

- 安全模式：识别不到稳定骨架时自动触发，车辆减速并尽量保持直行
- 校准逻辑：记录用户自然站立时的中心位置、肩线、髋部和手腕高度
- 平滑处理：对横向偏移和身体关键高度做低通滤波，减少抖动
- 容错：使用相对 torso 高度做阈值判断，降低身高差异影响

## 关键文件

- [src/App.tsx](./src/App.tsx)
- [src/pose/usePoseTracking.ts](./src/pose/usePoseTracking.ts)
- [src/gestures/mapPoseToControls.ts](./src/gestures/mapPoseToControls.ts)
- [src/game/engine.ts](./src/game/engine.ts)
- [src/game/render.ts](./src/game/render.ts)

## 已验证

- `npm run lint`
- `npm run build`

## 已知限制

- 目前赛道是 2D 透视风格，不是真 3D。
- 动作识别基于单人正面站位，侧身或遮挡严重时效果会下降。
- 校准仍是单阶段版本，后续可以加入“站姿 + 举手 + 下蹲”多阶段校准。
- 目前音效和背景音乐还没接入。

## 如果摄像头仍然初始化失败

优先排查这几项：

- 浏览器是否允许当前页面访问摄像头
- 是否在 `localhost` 或本地开发地址运行，而不是直接双击打开 `index.html`
- 摄像头是否被微信、腾讯会议、OBS、浏览器其他标签页占用
- 首次 `npm install` 时模型文件是否成功下载到 `public/models/pose_landmarker_lite.task`

## 下一步建议

- 增加连击、漂移、近距离闪避等奖励反馈
- 把赛道做成分段主题和速度曲线
- 加入音效、屏幕震动、倒计时和倒数起跑
- 增加手势调试面板，实时显示阈值命中状态
- 若要升级展示效果，可将 `game/render.ts` 替换为 Three.js 版本
