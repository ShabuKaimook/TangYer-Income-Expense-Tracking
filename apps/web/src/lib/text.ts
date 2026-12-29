/** All fixed UI text. Add another language here later. */
export const text = {
  today: "วันนี้",
  yesterday: "เมื่อวาน",
  weekdays: ["อา.", "จ.", "อ.", "พ.", "พฤ.", "ศ.", "ส."],

  income: "รายรับ",
  expense: "รายจ่าย",
  transfer: "โอน",
  transferBetween: "โอนระหว่างบัญชี",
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
  noBudget: "ยังไม่ตั้งงบ",

  categoryForm: {
    title: "เพิ่มหมวดหมู่",
    editTitle: "แก้ไขหมวดหมู่",
    open: "เพิ่มหมวด",
    kind: "ประเภท",
    name: "ชื่อหมวดหมู่",
    namePlaceholder: { expense: "เช่น สัตว์เลี้ยง", income: "เช่น ขายของออนไลน์" },
    nameMissing: "ใส่ชื่อหมวดหมู่",
    nameTooLong: (max: number) => `ชื่อยาวได้ไม่เกิน ${max} ตัวอักษร`,
    nameTaken: "มีหมวดหมู่ชื่อนี้แล้ว",
    icon: "ไอคอน",
    color: "สี",
    save: "บันทึกหมวดหมู่",
  },

  // One block per page. Add a page's own text inside its block.

  transactionsPage: {
    title: "รายการ",
  },

  transactionForm: {
    editTitle: "แก้ไขรายการ",
  },

  categoriesPage: {
    title: "หมวดหมู่",
    left: (month: string) => `เหลือใช้ได้ ${month}`,
    over: (month: string) => `ใช้เกินงบ ${month}`,
    spentIn: (month: string) => `ใช้ไป ${month}`,
    incomeIn: (month: string) => `รายรับ ${month}`,
    spent: (amount: string) => `ใช้ไป ${amount}`,
    budget: (amount: string) => `งบ ${amount}`,
    editBudget: "แก้งบ",
    noBudgetYet: "ตั้งงบไว้ จะได้รู้ว่าเดือนนี้เหลือใช้ได้อีกเท่าไร",
    setBudget: "ตั้งงบ",
    count: (count: number) => `${count} หมวด`,
    listLabel: { expense: "ใช้ไปเทียบกับงบแต่ละหมวด", income: "แยกตามหมวด เรียงจากมากไปน้อย" },
    nothingYet: {
      expense: "เดือนนี้ยังไม่มีรายจ่าย เพิ่มรายการแล้วยอดจะขึ้นที่นี่",
      income: "เดือนนี้ยังไม่มีรายรับ เพิ่มรายการแล้วยอดจะขึ้นที่นี่",
    },
    empty: { expense: "ยังไม่มีหมวดรายจ่าย", income: "ยังไม่มีหมวดรายรับ" },
    emptyHint: "กดเพิ่มหมวดด้านบนเพื่อสร้างหมวดแรก",
    loadFailed: "โหลดหมวดหมู่ไม่สำเร็จ",
    loadFailedHint: "เช็กอินเทอร์เน็ตแล้วลองอีกครั้ง",
    retry: "ลองอีกครั้ง",
    saveFailed: "บันทึกไม่สำเร็จ ลองอีกครั้ง",
  },

  budgetPage: {
    title: "แก้ไขงบ",
  },

  summaryPage: {
    title: "สรุป",
  },

  settingsPage: {
    title: "ตั้งค่า",
  },

  nav: {
    label: "เมนูหลัก",
    transactions: "รายการ",
    categories: "หมวดหมู่",
    summary: "สรุป",
    settings: "ตั้งค่า",
  },
} as const;
