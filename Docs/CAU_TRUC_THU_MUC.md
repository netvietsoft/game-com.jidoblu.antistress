# Cấu Trúc Thư Mục Chuẩn V2.1.2 (`Docs/CAU_TRUC_THU_MUC.md`)

```text
<WORKSPACE_ROOT>/
├── SOURCE/                                 # Dữ liệu phân tích ngược & tài nguyên gốc (Chỉ đọc)
├── VAN-HANH/                               # Trung tâm điều hành Đa Tác Tử (Agent 0..13)
│   ├── Task.txt                            # 10 yêu cầu gốc của dự án
│   ├── UPDATETODOS.md                      # Bảng đối chiếu hoàn thành 100% yêu cầu
│   ├── Tasksrequiring.md                   # Danh mục thông tin cấu hình bên ngoài (Production)
│   ├── KE-HOACH-CEO/                       # MASTER_PLAN.md & TASK_GRAPH.json
│   ├── NHIEM-VU/                           # 14 lệnh điều phối TASK-001 .. TASK-014
│   ├── AGENT-BAO-CAO/                      # 13 báo cáo chuẩn <Agent_X>- Name_<Bao-cao-so-x>
│   ├── PHAN-BIEN/                          # Kiểm toán đối kháng 6 cổng (52 Challenges & 52 Proofs)
│   ├── NHIEM-VU-LAM-LAI/                   # Nhật ký khắc phục lỗi (Remediation Log)
│   └── SOURCE/scripts/                     # Watchdog tự phục hồi (watchdog.py & watchdog.js)
└── CONVERT/                                # Không gian mã nguồn sạch 100% NextAI
    ├── README.md, AGENTS.md, PROJECT_ERROR.md, ACQUIREMENTS.md, PROJECT_MEMORY.md
    ├── TASK_LOG.md, UPDATETODOS.md, Tasksrequiring.md, LIBRARY.MD, CLAUDE.md
    ├── .agents/                            # Quy tắc & kỹ năng Agent
    ├── .ai/                                # Trạng thái máy, Schemas, Ledger, Tasks, Handoffs
    ├── Docs/                               # Kiến trúc, ADR, Contracts, Design, Reconstruction
    ├── design/approved/DESIGN-0001/        # Design Tokens, UI Specs, Visual QA Report
    ├── Backend/                            # Server TypeScript + Node.js (Cổng 1000..10000), CMS, OLTP & OLAP DB
    ├── games/                              # Thư mục tổng hợp 48 game độc lập (01_thinkingChess..48_gunSimulator)
    └── apps/
        ├── android/                        # Ứng dụng Android Kotlin + Jetpack Compose (com.nextai.technology.antistress)
        └── web/                            # Cổng Web Game HTML5 tổng hợp toàn bộ 48 game
```
