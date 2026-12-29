import type { Option } from "@/components/shared/option-select";

/** Common Thai banks. Which ones the family uses is still an open question. */
const banks = [
  ["KBANK", "กสิกรไทย"],
  ["SCB", "ไทยพาณิชย์"],
  ["BBL", "กรุงเทพ"],
  ["KTB", "กรุงไทย"],
  ["BAY", "กรุงศรีอยุธยา"],
  ["TTB", "ทหารไทยธนชาต"],
  ["GSB", "ออมสิน"],
  ["BAAC", "ธ.ก.ส."],
  ["GHB", "อาคารสงเคราะห์"],
  ["KKP", "เกียรตินาคินภัทร"],
  ["CIMBT", "ซีไอเอ็มบี ไทย"],
  ["TISCO", "ทิสโก้"],
  ["LHB", "แลนด์ แอนด์ เฮ้าส์"],
  ["UOB", "ยูโอบี"],
] as const;

const options: Option[] = banks.map(([code, name]) => ({ value: code, label: `${code} ${name}` }));

/** An account may already use a bank that is not in the list. Editing it must not lose that. */
export const bankOptions = (current: string): Option[] =>
  !current || options.some(({ value }) => value === current)
    ? options
    : [...options, { value: current, label: current }];

export const bankLabel = (code: string) => options.find(({ value }) => value === code)?.label ?? code;
