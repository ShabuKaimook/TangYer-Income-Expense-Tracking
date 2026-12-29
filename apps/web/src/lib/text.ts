/** All fixed UI text. Add another language here later. */
export const text = {
  today: "วันนี้",
  yesterday: "เมื่อวาน",
  weekdays: ["อา.", "จ.", "อ.", "พ.", "พฤ.", "ศ.", "ส."],

  income: "รายรับ",
  expense: "รายจ่าย",
  transfer: "โอน",
  incomeShort: "รับ",
  expenseShort: "จ่าย",

  edit: "แก้ไข",
  delete: "ลบ",
  cancel: "ยกเลิก",
  close: "ปิด",
  back: "กลับ",
  loading: "กำลังโหลด",
  add: "เพิ่มรายการ",
  viewSlip: "ดูสลิป",
  noSlip: "ไม่มีสลิป",
  optionsFor: (name: string) => `ตัวเลือกของ ${name}`,

  date: "วันที่",
  name: "ชื่อ",
  bank: "ธนาคาร",
  note: "โน้ต",
  loggedOn: "บันทึก",
  cash: "เงินสด",

  budgetOf: (amount: string) => `จาก ${amount}`,
  overBy: (amount: string) => `เกิน ${amount}`,

  nav: {
    label: "เมนูหลัก",
    transactions: "รายการ",
    categories: "หมวดหมู่",
    summary: "สรุป",
    settings: "ตั้งค่า",
  },
} as const;
