# 01 — Business process (As-Is / To-Be)

Kanban Board คือบอร์ดสามคอลัมน์คงที่ (To do, Doing, Done) ที่ทำงานในเบราว์เซอร์ล้วน เพิ่ม แก้ ย้ายทีละคอลัมน์ และลบการ์ดได้ โดยเก็บใน localStorage ส่วน `/api/mcp` ตอบเฉพาะบอร์ดตัวอย่างและสรุปจำนวนการ์ดที่ผู้เรียกส่งมา

Last reviewed: 2026-11-28 · commit `a0daa43`

## As-Is (จากโค้ดวันนี้)

```mermaid
flowchart TD
  V["Visitor opens page"] --> LOAD["local store reads localStorage kanban-board-v2"]
  LOAD --> OK{"parseCards valid?"}
  OK -->|"no: missing, corrupt"| SAMPLE["3 sample cards"]
  OK -->|"yes (malformed cards and unknown columns dropped)"| CARDS["stored cards"]
  SAMPLE --> BOARD["board: 3 fixed columns (one at a time on phone)"]
  CARDS --> BOARD
  BOARD --> ACT["add card (blank title ignored), edit title and note, move one column (button named after destination), move up/down within column, Remove (delete)"]
  ACT --> WRITE["write on latest saved data, skip if unchanged (removal is saved at once)"]
  ACT -->|"Remove"| UNDO["Undo toast; timer only closes it, paused while focused or hovered"]
  UNDO -->|"Undo pressed: restore cards"| WRITE
  WRITE -->|"storage full or blocked"| MEM["in memory for this visit only"]
  OTHER["another tab saves"] -->|"storage event"| BOARD
  AGENT["MCP client POST /api/mcp"] --> TOOLS["get_sample_board; summarize_board counts cards the caller sends"]
  TOOLS -->|"malformed cards skipped"| TOOLS
  AGENT -->|"unknown tool or method, bad JSON"| ERR["HTTP 400 JSON-RPC error"]
  BOARD -.->|"runtime error"| SENTRY["Sentry: errors only; scrub drops request, user, breadcrumbs, extra, strips URL queries; off when DSN unset"]
```

Sources: `app/board.tsx`, `app/page.tsx`, `lib/kanban.ts`, `lib/local-store.ts`, `app/api/mcp/route.ts`, `lib/sentry.ts`, `README.md`, `PRODUCT.md`

ข้อเท็จจริงสำคัญจากโค้ด:

- บอร์ดของผู้เยี่ยมชมไม่ถึงเซิร์ฟเวอร์ (ยกเว้นรายงานข้อผิดพลาดไป Sentry ตามที่ scrub อนุญาต): `summarize_board` นับเฉพาะการ์ดที่ผู้เรียกส่งมา
- ข้อจำกัดข้ามแท็บ (หลายแท็บใช้ storage เดียวกัน, last write wins) ระบุไว้ใน `PRODUCT.md` §Known limits
- CI (GitHub Actions บน push/PR) แยกจากการ deploy: ไม่มี workflow ที่ deploy
- การ deploy: Vercel CLI ตาม `PRODUCT.md`; push ไป `main` ไม่ deploy ถ้า Git ยังผูก repo เก่า [ต้องยืนยัน]

## To-Be (ไม่มีแหล่งที่เขียนไว้)

ไม่มี To-Be ที่เขียนไว้

## Gap

| ID | As-Is → To-Be | Status | Owner | Evidence |
|---|---|---|---|---|
| G1 | Vercel Git ผูกกับ repo เก่า ผลิตจริงถูก deploy ด้วย CLI เท่านั้น (push main ไม่ deploy) → Vercel Git ผูกกับ repo นี้ เพื่อให้ push main = deploy | decide | owner | `PRODUCT.md` §Live URL and deploy state (owner action D9) [ต้องยืนยัน: สถานะวันนี้ต้องเช็กใน Vercel] |
| G2 | ไม่มี To-Be ของกระบวนการเขียนไว้ → owner กำหนดเป้าหมาย (ฟีเจอร์/ขอบเขตถัดไป) หรือยืนยันว่า As-Is คือเป้าหมายสุดท้าย | decide | owner | ไม่มีใน `PRODUCT.md` / `README.md` / `specs/` |
