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
    reviewTitle: "รอตรวจสอบ",
    left: (count: number) => `เหลือ ${count} สลิป`,
    save: "บันทึก",
    saveSlip: "ยืนยันและบันทึก",
    saving: "กำลังบันทึก",
    saveFailed: "บันทึกไม่สำเร็จ ข้อมูลที่กรอกยังอยู่ ลองอีกครั้ง",

    type: "ประเภท",
    amount: "จำนวนเงิน (บาท)",
    party: { expense: "จ่ายให้", income: "รับจาก", transfer: "โอนไปบัญชี" },
    partyExample: { expense: "เช่น ร้านกาแฟ", income: "เช่น ชื่อบริษัท", transfer: "เช่น บัญชีออมทรัพย์" },
    category: "หมวดหมู่",
    pickCategory: "เลือกหมวดหมู่",
    pickTypeFirst: "เลือกประเภทก่อน",
    slipDate: "วันที่ในสลิป",
    time: "เวลา",
    account: "บัญชีของฉัน",
    pickAccount: "เลือกบัญชี",
    slipImage: "รูปสลิป",
    enlargeSlip: "ขยายรูปสลิป",

    unread: "อ่านจากสลิปไม่ได้",
    accountDeleted: (bank: string) => `บัญชี ${bank} เดิมถูกลบแล้ว เลือกบัญชีอื่นหรือเงินสด`,

    typeMissing: "เลือกประเภท",
    amountMissing: "ใส่จำนวนเงินที่มากกว่า 0",
    nameMissing: "ใส่ชื่อ",
    categoryMissing: "เลือกหมวดหมู่",
    dateMissing: "เลือกวันที่",
    dateInFuture: "วันที่ต้องไม่เกินวันนี้",
    timeMissing: "เลือกเวลา",
    timeInFuture: "เวลาต้องไม่เกินตอนนี้",
    accountMissing: "เลือกบัญชีหรือเงินสด",

    loadFailed: "โหลดข้อมูลไม่สำเร็จ",
    loadFailedHelp: "เช็กอินเทอร์เน็ตแล้วลองอีกครั้ง",
    retry: "ลองอีกครั้ง",
    notFound: "ไม่พบรายการนี้",
    notFoundHelp: "รายการอาจถูกลบไปแล้ว",
    allDone: "ตรวจครบทุกสลิปแล้ว",
    allDoneHelp: "สลิปที่ยืนยันแล้วอยู่ในหน้ารายการ",
    nothingToReview: "ไม่มีสลิปรอตรวจสอบ",
    nothingToReviewHelp: "ถ้ามีสลิปที่อ่านไม่ชัด จะมารอให้ตรวจที่นี่",
    toTransactions: "ไปหน้ารายการ",
  },

  categoriesPage: {
    title: "หมวดหมู่",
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
