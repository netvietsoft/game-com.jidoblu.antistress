# NextAI Modular Antistress Toys & Mini-Games Directory (`CONVERT/games/`)

> **Namespace**: `com.nextai.technology.antistress.games.*`  
> **Total Standalone Playable Modules**: **48 Toys & Mini-Games (`play_id 1..48`)**  
> **Shared HTML5 Canvas2D / Physics / WebAudio Engine**: [`../apps/web/engine48.js`](../apps/web/engine48.js)  
> **Unified Web Game Portal**: [`../apps/web/index.html`](../apps/web/index.html)

## Directory Structure

Every one of the **48 playable games** has its own self-contained folder `CONVERT/games/<game_code>/` containing:
1. `manifest.json`: NextAI-rebranded metadata (`playId`, `code`, `titleEn`, `titleVi`, `titleCn`, `bundle`, `maxLevels`, `categories`, `recordType`, `defaultSort`, `defaultUnlocked`, `unlockKeyCost`, `archetype`, `controls`, `audioAssets`, `textureAssets`, `namespace`).
2. `bundle/bundle-config.json`: Extracted asset manifest listing real textures (`.webp`/`.png`/`.jpg`) and audio tracks (`.mp3`/`.wav`/`.ogg`) from `SOURCE/Decompiled/resources/assets/assets/<bundle>/`.
3. `index.html`: Standalone playable HTML5 mini-game page that boots `engine48.js` directly into `<game_code>` with full level progression, WebAudio ASMR sound effects, haptic feedback, hint/replay controls, and persistent progress synced with the Unified Web Portal.

---

## Complete Index of All 48 Playable Games

| Play ID | Code | Title (EN) | Title (VI) | Title (CN) | Bundle | Max Levels | Categories | Default Unlocked | Key Cost | Standalone Entry |
| :---: | :--- | :--- | :--- | :--- | :--- | :---: | :--- | :---: | :---: | :--- |
| `1` | `thinkingChess` | **Push Pop Toys** | Đồ Chơi Bóp Bong Bóng Pop It | 指压泡泡 | `thinkingChess_0..13` | 100 | `Antistress, Ball, Press` | ✅ Yes | 0 🔑 | [`thinkingChess/index.html`](./thinkingChess/index.html) |
| `2` | `tictactoe` | **TicTacToe** | Cờ Ca-rô TicTacToe | 井字棋 | `tictactoe` | 300 | `Challenge, Battle` | 🔒 No | 3 🔑 | [`tictactoe/index.html`](./tictactoe/index.html) |
| `3` | `drawMatchMan` | **Stickman Trip** | Vẽ Đường Cứu Người Que | 画线火柴人 | `matchman` | 101 | `Lv, DrawLine, Medium` | 🔒 No | 3 🔑 | [`drawMatchMan/index.html`](./drawMatchMan/index.html) |
| `4` | `musicLaunchpad` | **Tuning Disk** | Bàn DJ & Đĩa Nhạc Điện Tử | 音乐打击器 | `musicDisc` | 1 | `Antistress, Music` | 🔒 No | 3 🔑 | [`musicLaunchpad/index.html`](./musicLaunchpad/index.html) |
| `5` | `colorDrawLink` | **Color Matching** | Nối Điểm Cùng Màu | 颜色配对 | `colorDrawLink` | 61 | `Lv, DrawLine, Manipulate, Color` | 🔒 No | 3 🔑 | [`colorDrawLink/index.html`](./colorDrawLink/index.html) |
| `6` | `carDrawLine` | **Racing Trip** | Vẽ Đường Đua Xe | 画线汽车 | `carDrawLine` | 70 | `Lv, DrawLine, Medium` | ✅ Yes | 0 🔑 | [`carDrawLine/index.html`](./carDrawLine/index.html) |
| `7` | `slideBall` | **Slide Ball** | Trượt Ô Lăn Bóng | 滑动球球 | `slideBall` | 100 | `Lv, Ball, Medium` | ✅ Yes | 0 🔑 | [`slideBall/index.html`](./slideBall/index.html) |
| `8` | `suspectPortrait` | **Looking Suspects** | Phác Họa Chân Dung Nghi Phạm | 寻找嫌疑犯 | `suspect` | 1 | `Challenge, Cops` | 🔒 No | 3 🔑 | [`suspectPortrait/index.html`](./suspectPortrait/index.html) |
| `9` | `pilePancakes` | **Stacked Pizzas** | Xếp Tháp Bánh Pizza | 披萨塔 | `flodCake` | 1 | `Challenge, Manipulate, HighScore` | 🔒 No | 3 🔑 | [`pilePancakes/index.html`](./pilePancakes/index.html) |
| `10` | `bubblePlastic` | **Bubble Wrap** | Bóp Xốp Bong Bóng Khí | 按压泡泡膜 | `bubblePlastic` | 61 | `Antistress, Simulation, Press` | 🔒 No | 3 🔑 | [`bubblePlastic/index.html`](./bubblePlastic/index.html) |
| `11` | `friedEggs` | **Fried Eggs** | Chiên Trứng Ốp La | 煎蛋 | `friedEggs` | 1 | `Challenge, Antistress, Manipulate, Simulation` | 🔒 No | 12 🔑 | [`friedEggs/index.html`](./friedEggs/index.html) |
| `12` | `hexaSort` | **Hexa Sort** | Xếp Chồng Lục Giác | 六边形消除 | `hexaSort` | 40 | `Lv, Eliminate, Medium` | 🔒 No | 3 🔑 | [`hexaSort/index.html`](./hexaSort/index.html) |
| `13` | `blockBlast` | **Block Blast** | Xếp Gạch Khối Màu | 方块消除 | `blockBlast` | 1 | `Challenge, Eliminate, HighScore` | 🔒 No | 3 🔑 | [`blockBlast/index.html`](./blockBlast/index.html) |
| `14` | `matching3D` | **Matching 3D** | Ghép Đôi Đồ Vật 3D | 3D消消消 | `matching3D` | 49 | `Lv, Antistress, Eliminate` | 🔒 No | 480 🔑 | [`matching3D/index.html`](./matching3D/index.html) |
| `15` | `cutRadish` | **Cut Radish** | Thái Củ Cải & Rau Củ ASMR | 切萝卜 | `cutRadish` | 1 | `Antistress, Broken, Simulation` | 🔒 No | 3 🔑 | [`cutRadish/index.html`](./cutRadish/index.html) |
| `16` | `rockSugarGourd` | **Rock Sugar Gourd** | Tách Kẹo Đường Dalgona | 抠糖饼 | `rockSugarGourd` | 1 | `Challenge, Simulation, Manipulate` | 🔒 No | 3 🔑 | [`rockSugarGourd/index.html`](./rockSugarGourd/index.html) |
| `17` | `azBallRun` | **2048 BallRun** | Bóng Lăn Hợp Nhất 2048 | 2048球球跑酷 | `webView` | 100 | `WebView, Lv` | 🔒 No | 480 🔑 | [`azBallRun/index.html`](./azBallRun/index.html) |
| `18` | `bulbBreak` | **Bulb Breaker** | Đập Vỡ Bóng Đèn Thủy Tinh | 灯泡爆破者 | `bulbBreak` | 200 | `Antistress, Simulation, Broken` | 🔒 No | 3 🔑 | [`bulbBreak/index.html`](./bulbBreak/index.html) |
| `19` | `pocketWatch` | **Pocket Watch** | Đồng Hồ Quả Quýt Thôi Miên | 催眠怀表 | `pocketWatch` | 1 | `Antistress, Simulation, Release` | 🔒 No | 88 🔑 | [`pocketWatch/index.html`](./pocketWatch/index.html) |
| `20` | `ironBlock` | **Iron Block** | Khối Sắt Trọng Lực Va Chạm | 重力方块 | `feCube` | 1 | `Antistress, Simulation, Release` | 🔒 No | 99 🔑 | [`ironBlock/index.html`](./ironBlock/index.html) |
| `21` | `razor` | **Razor** | Tông Đơ & Dao Cạo Râu Điện | 剃须刀 | `razor` | 1 | `Antistress, Simulation, Release` | 🔒 No | 37 🔑 | [`razor/index.html`](./razor/index.html) |
| `22` | `fingerSpinner` | **Finger Spinner** | Con Quay Fidget Spinner | 指尖陀螺 | `fingerSpinner` | 1 | `Antistress, Simulation, Release` | 🔒 No | 77 🔑 | [`fingerSpinner/index.html`](./fingerSpinner/index.html) |
| `23` | `switchLamp` | **Switch Lamp** | Bật Tắt Công Tắc Đèn | 开关 | `switchLamp` | 1 | `Antistress, Simulation, Release` | 🔒 No | 46 🔑 | [`switchLamp/index.html`](./switchLamp/index.html) |
| `24` | `bubbleGun` | **Bubble Gun** | Súng Bắn Bong Bóng Xà Phòng | 泡泡枪 | `bubbleGun` | 1 | `Antistress, Simulation, Release` | 🔒 No | 110 🔑 | [`bubbleGun/index.html`](./bubbleGun/index.html) |
| `25` | `pickPetals` | **Pick Petals** | Bứt Cánh Hoa Bói Tình Yêu | 摘花瓣 | `pickPetals` | 1 | `Antistress, Challenge, Broken, Release` | 🔒 No | 55 🔑 | [`pickPetals/index.html`](./pickPetals/index.html) |
| `26` | `pingpongToCup` | **Throw Ball** | Ném Bóng Bàn Vào Cốc | 投中小球 | `pingpongToCup` | 20 | `Lv, Challenge, Ball, Manipulate, ShootOff` | 🔒 No | 3 🔑 | [`pingpongToCup/index.html`](./pingpongToCup/index.html) |
| `27` | `appleSnake` | **Liquid Cat** | Rắn Ăn Táo / Mèo Nước Leo Tường | 液体的猫 | `appleSnake` | 65 | `Lv, Brainstorm, Animal` | 🔒 No | 3 🔑 | [`appleSnake/index.html`](./appleSnake/index.html) |
| `28` | `policeGame` | **Police Game** | Cảnh Sát Vây Bắt Tội Phạm | 警匪游戏 | `policeGame` | 20 | `Lv, Brainstorm, Cops` | 🔒 No | 3 🔑 | [`policeGame/index.html`](./policeGame/index.html) |
| `29` | `hydraulicPress` | **Hydraulic Press** | Máy Ép Thủy Lực 100 Tấn | 液压机 | `hydraulicPress` | 1 | `Antistress, Simulation, Broken` | 🔒 No | 3 🔑 | [`hydraulicPress/index.html`](./hydraulicPress/index.html) |
| `30` | `tooth` | **Tooth** | Khám Răng Cá Sấu Cắn Tay | 咬手指 | `tooth` | 1 | `Antistress, Simulation, Toys` | ✅ Yes | 0 🔑 | [`tooth/index.html`](./tooth/index.html) |
| `31` | `electricSaw` | **Electric Saw** | Cưa Máy Cắt Gỗ & Đá Băng | 电锯 | `electricSaw` | 1 | `Antistress, Broken, Simulation` | 🔒 No | 480 🔑 | [`electricSaw/index.html`](./electricSaw/index.html) |
| `32` | `reverse` | **Reverse** | Vuốt Vảy Cá Đổi Màu Sequin | 逆鳞 | `reverse` | 1 | `Antistress, Simulation, Release` | 🔒 No | 120 🔑 | [`reverse/index.html`](./reverse/index.html) |
| `33` | `mazeRuler` | **Maze** | Mê Cung Xoay Lăn Bi | 迷宫 | `mazeRuler` | 25 | `Lv, Manipulate, Simulation` | 🔒 No | 3 🔑 | [`mazeRuler/index.html`](./mazeRuler/index.html) |
| `34` | `piano` | **Piano** | Đàn Piano & Nhịp Điệu Âm Nhạc | 钢琴 | `piano` | 1 | `Antistress, Music, Simulation` | 🔒 No | 20 🔑 | [`piano/index.html`](./piano/index.html) |
| `35` | `crossRiver` | **Cross River** | Giải Đố Qua Sông | 过河高手 | `crossRiver` | 2 | `Challenge, Brainstorm` | 🔒 No | 28 🔑 | [`crossRiver/index.html`](./crossRiver/index.html) |
| `36` | `phoneGlass` | **Mobile Screen** | Đập Vỡ Màn Hình Điện Thoại | 手机屏幕 | `phoneGlass` | 1 | `Antistress, Simulation, Broken` | 🔒 No | 6 🔑 | [`phoneGlass/index.html`](./phoneGlass/index.html) |
| `37` | `billiards` | **Billiards** | Bi-a Lỗ 8 Bóng | 台球 | `billiards` | 68 | `Lv, Ball, Manipulate, ShootOff` | 🔒 No | 3 🔑 | [`billiards/index.html`](./billiards/index.html) |
| `38` | `crushBall` | **Crush Balls** | Quả Cầu Gai Nghiền Nát | 粉碎球球 | `crushBall` | 25 | `Lv, Ball, ShootOff, Broken` | 🔒 No | 3 🔑 | [`crushBall/index.html`](./crushBall/index.html) |
| `39` | `haircut` | **Hair Cut** | Tiệm Cắt & Nhuộm Tóc Salon | 理发 | `haircut` | 1 | `Antistress, Simulation, Manipulate` | 🔒 No | 480 🔑 | [`haircut/index.html`](./haircut/index.html) |
| `40` | `manicure` | **Manicure** | Tiệm Sơn & Đính Đá Móng Tay | 美甲 | `manicure` | 1 | `Antistress, Simulation` | 🔒 No | 480 🔑 | [`manicure/index.html`](./manicure/index.html) |
| `41` | `hammerTheNails` | **Hammer The Nails** | Đóng Đinh Gỗ Chuẩn Xác | 钉钉子 | `hammerTheNails` | 1 | `Antistress, Simulation, Press` | 🔒 No | 66 🔑 | [`hammerTheNails/index.html`](./hammerTheNails/index.html) |
| `42` | `saveDoge` | **Save Doge** | Vẽ Đường Bảo Vệ Chó Doge | 拯救神烦狗 | `saveDoge` | 163 | `Lv, DrawLine, Medium, Animal` | ✅ Yes | 0 🔑 | [`saveDoge/index.html`](./saveDoge/index.html) |
| `43` | `dart` | **Dart** | Ném Phi Tiêu Hồng Tâm 301 | 飞镖 | `dart` | 1 | `Antistress, Simulation, ShootOff, Challenge` | ✅ Yes | 0 🔑 | [`dart/index.html`](./dart/index.html) |
| `44` | `findAnimals` | **Find Animals** | Tìm Động Vật Ẩn Mình | 找动物 | `findAnimals` | 20 | `Lv, Brainstorm, Animal` | ✅ Yes | 0 🔑 | [`findAnimals/index.html`](./findAnimals/index.html) |
| `45` | `drawLineToilet` | **Draw Line Toilet** | Vẽ Đường Tìm Nhà Vệ Sinh | 画线找厕所 | `drawLineToilet` | 30 | `Lv, DrawLine` | ✅ Yes | 0 🔑 | [`drawLineToilet/index.html`](./drawLineToilet/index.html) |
| `46` | `cutRoadToilet` | **Cut Road Toilet** | Chém Vật Cản Mở Đường Đi WC | 切路找厕所 | `none` | 1 | `Lv` | 🔒 No | 480 🔑 | [`cutRoadToilet/index.html`](./cutRoadToilet/index.html) |
| `47` | `detectivePuzzle` | **Detective Puzzle** | Thám Tử Tìm Manh Mối Phá Án | 小侦探 | `detectivePuzzle` | 36 | `Lv, Release` | 🔒 No | 3 🔑 | [`detectivePuzzle/index.html`](./detectivePuzzle/index.html) |
| `48` | `gunSimulator` | **Gun Simulator** | Mô Phỏng Kho Vũ Khí & Trường Bắn | 枪支模拟 | `gunSimulator` | 1 | `Antistress, Simulation, ShootOff` | 🔒 No | 130 🔑 | [`gunSimulator/index.html`](./gunSimulator/index.html) |

---

## Mathematical Unlock Formula (`PlayListViewModel`)

- **Initial Unlocked Games**: First 8 games by `defaultSort` (`saveDoge`, `thinkingChess`, `carDrawLine`, `tooth`, `findAnimals`, `drawLineToilet`, `slideBall`, `dart`).
- **Key Cost Formula**:
  ```
  unlockKeyCost = LIST_UNLOCK_RES[max(1, defaultSort - 30 + 3)]
  ```
