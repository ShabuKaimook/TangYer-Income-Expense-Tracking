import { Landmark, LogOut, Plus, SearchX, Tag, Trash2, TriangleAlert } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { type ReactNode, useState } from "react";
import { BottomNav, SideNav } from "@/components/shared/app-nav";
import { CategoryField, CategoryRow } from "@/components/shared/category";
import { CategoryIcon } from "@/components/shared/category-icon";
import { CategorySheet } from "@/components/shared/category-form";
import { MonthPicker } from "@/components/shared/month-picker";
import { ChoiceChips, FilterButton, MultiChips } from "@/components/shared/chips";
import { MoneyInput } from "@/components/shared/money-input";
import { IncomeExpenseChart } from "@/components/shared/income-expense-chart";
import { OptionSelect } from "@/components/shared/option-select";
import { Page, PageHeader } from "@/components/shared/page";
import { SettingsRow } from "@/components/shared/settings-row";
import { ListSkeleton, StateMessage } from "@/components/shared/states";
import { SummaryCard, SummaryStat } from "@/components/shared/summary-card";
import { BudgetBar, IncomeExpenseBars } from "@/components/shared/summary-bars";
import { TransactionList } from "@/components/shared/transaction-list";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Sheet } from "@/components/shared/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { dayNets, months, now, sampleCategories, transactions } from "@/dev/sample-data";
import { type Category, categoryColors, type CategoryKind, pickableColors } from "@/lib/categories";
import { formatBaht } from "@/lib/money";
import { useCollapse } from "@/lib/motion";
import { text } from "@/lib/text";
import type { Transaction } from "@/lib/transactions";

const sections = [
  ["colors", "Colors"],
  ["type", "Type and sizes"],
  ["buttons", "Buttons"],
  ["forms", "Forms"],
  ["choices", "Tabs and chips"],
  ["summary", "Summary card"],
  ["accordion", "Accordion"],
  ["transactions", "Transactions"],
  ["categories", "Categories"],
  ["chart", "Chart"],
  ["overlays", "Sheets"],
  ["settings", "Settings rows"],
  ["states", "Loading, empty, error"],
  ["navigation", "Navigation"],
] as const;

const Section = ({ id, note, children }: { id: (typeof sections)[number][0]; note?: string; children: ReactNode }) => {
  const title = sections.find(([key]) => key === id)?.[1];
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="flex scroll-mt-4 flex-col gap-4 pt-8">
      <div>
        <h2 id={`${id}-title`} className="text-xl font-semibold">
          {title}
        </h2>
        {note && <p className="text-sm text-muted-foreground">{note}</p>}
      </div>
      {children}
    </section>
  );
};

/** One named example, with the way to write it. */
const Example = ({ name, children }: { name: string; children: ReactNode }) => {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <code className="text-xs wrap-break-word text-muted-foreground">{name}</code>
      {children}
    </div>
  );
};

const Row = ({ children }: { children: ReactNode }) => <div className="flex flex-wrap items-center gap-3">{children}</div>;
const Columns = ({ children }: { children: ReactNode }) => (
  <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">{children}</div>
);

const swatches = [
  ["background", "bg-background"],
  ["header", "bg-header"],
  ["card", "bg-card"],
  ["secondary", "bg-secondary"],
  ["muted", "bg-muted"],
  ["foreground", "bg-foreground"],
  ["muted-foreground", "bg-muted-foreground"],
  ["primary", "bg-primary"],
  ["primary-hover", "bg-primary-hover"],
  ["income", "bg-income"],
  ["expense", "bg-expense"],
  ["warning", "bg-warning"],
  ["warning-soft", "bg-warning-soft"],
  ["destructive", "bg-destructive"],
  ["destructive-soft", "bg-destructive-soft"],
] as const;

const Colors = () => {
  return (
    <Section id="colors" note="ใช้ชื่อ Tailwind เท่านั้น ค่าสีอยู่ใน styles.css ที่เดียว">
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
        {swatches.map(([name, color]) => (
          <div key={name} className="min-w-0">
            <div className={`h-14 rounded-xl border border-input/40 ${color}`} />
            <p className="mt-1 truncate text-xs text-muted-foreground">{name}</p>
          </div>
        ))}
      </div>
      <Example name="<CategoryIcon look size='sm | md | lg' />">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {pickableColors.map((color) => (
            <div key={color} className="flex min-w-0 items-center gap-2 text-sm">
              <CategoryIcon look={{ icon: "bag", color }} />
              <span className="truncate">{categoryColors[color].label}</span>
            </div>
          ))}
        </div>
      </Example>
    </Section>
  );
};

const typeScale = [
  ["text-3xl", "ยอดเงินหลัก", "text-3xl font-semibold"],
  ["text-2xl", "ชื่อหน้า", "text-2xl font-semibold"],
  ["text-lg", "ชื่อการ์ด", "text-lg font-semibold"],
  ["text-base", "เนื้อหา ช่องกรอก และแถว", "text-base"],
  ["text-sm", "ป้าย วันที่ รายละเอียด", "text-sm"],
  ["text-xs", "เมนูล่างและกราฟเท่านั้น", "text-xs"],
] as const;

const radii = [
  ["rounded-lg", "rounded-lg"],
  ["rounded-xl", "rounded-xl"],
  ["rounded-2xl", "rounded-2xl"],
  ["rounded-3xl", "rounded-3xl"],
  ["rounded-full", "rounded-full"],
] as const;

const TypeAndSizes = () => {
  return (
    <Section id="type" note="ใช้ขนาดมาตรฐานของ Tailwind ทั้งหมด ไม่มีค่า px กำหนดเอง">
      <Card className="flex flex-col gap-3 p-4">
        {typeScale.map(([name, sample, className]) => (
          <div key={name} className="flex items-baseline justify-between gap-4">
            <span className={className}>{sample}</span>
            <code className="shrink-0 text-xs text-muted-foreground">{name}</code>
          </div>
        ))}
      </Card>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
        {radii.map(([name, className]) => (
          <div key={name}>
            <div className={`h-14 bg-primary ${className}`} />
            <p className="mt-1 text-xs text-muted-foreground">{name}</p>
          </div>
        ))}
      </div>
    </Section>
  );
};

const Buttons = () => {
  const [saving, setSaving] = useState(false);
  const save = () => {
    setSaving(true);
    setTimeout(() => setSaving(false), 4000);
  };
  return (
    <Section id="buttons" note="ทุกขนาดสูงอย่างน้อย 44px ให้กดง่าย">
      <Example name="variant='primary | outline | secondary | ghost | destructive'">
        <Row>
          <Button>บันทึก</Button>
          <Button variant="outline">ล้าง</Button>
          <Button variant="secondary">ดูเพิ่ม</Button>
          <Button variant="ghost">ข้าม</Button>
          <Button variant="destructive">
            <Trash2 />
            ลบ
          </Button>
        </Row>
      </Example>
      <Example name="size='sm | md | lg | icon'">
        <Row>
          <Button size="sm">sm</Button>
          <Button size="md">md</Button>
          <Button size="lg">lg</Button>
          <Button size="icon" aria-label="เพิ่ม">
            <Plus />
          </Button>
        </Row>
      </Example>
      <Example name="loading, disabled, block">
        <div className="flex max-w-sm flex-col gap-3">
          <Button block loading={saving} onClick={save}>
            {saving ? "กำลังบันทึก" : "กดเพื่อดูตอนโหลด"}
          </Button>
          <Button block disabled>
            บันทึก
          </Button>
        </div>
      </Example>
      <Example name="<Badge variant='neutral | success | warning | error' size='xs | sm' />">
        <Row>
          <Badge>รออ่านสลิป</Badge>
          <Badge variant="success">เชื่อมต่อแล้ว</Badge>
          <Badge variant="warning">รอตรวจสอบ 2 สลิป</Badge>
          <Badge variant="error">อ่านไม่สำเร็จ</Badge>
          <Badge variant="warning" size="xs">
            xs
          </Badge>
        </Row>
      </Example>
    </Section>
  );
};

const accounts = [
  { value: "kbank", label: "KBANK ••1234" },
  { value: "scb", label: "SCB ••5678" },
  { value: "cash", label: "เงินสด" },
] as const;

const Forms = () => {
  const [amount, setAmount] = useState<number | null>(7050);
  const [account, setAccount] = useState<(typeof accounts)[number]["value"]>("kbank");
  return (
    <Section id="forms" note="Field ใส่ป้าย คำอธิบาย และข้อความผิดพลาดให้ช่องกรอกทุกแบบ">
      <Columns>
        <Example name="<Field label><MoneyInput size='lg' /></Field>">
          <Field label="จำนวนเงิน (บาท)" hint={`เก็บเป็นสตางค์: ${amount ?? "ว่าง"}`}>
            <MoneyInput size="lg" valueSatang={amount} onValueChange={setAmount} />
          </Field>
        </Example>
        <Example name="<Field error='…'><Input /></Field>">
          <Field label="จ่ายให้" error="ใส่ชื่อร้านหรือชื่อผู้รับ">
            <Input placeholder="ร้านกาแฟ" />
          </Field>
        </Example>
        <Example name="<OptionSelect options value onValueChange />">
          <Field label="บัญชีของฉัน">
            <OptionSelect options={accounts} value={account} onValueChange={setAccount} />
          </Field>
        </Example>
        <Example name="<Textarea />">
          <Field label="โน้ต">
            <Textarea defaultValue="ลาเต้เย็น" />
          </Field>
        </Example>
        <Example name="disabled">
          <Field label="ธนาคาร" hint="อ่านจากสลิป แก้ไม่ได้">
            <Input disabled defaultValue="KBANK" />
          </Field>
        </Example>
      </Columns>
    </Section>
  );
};

const periods = [
  { value: "7d", label: "7 วัน" },
  { value: "1m", label: "1 เดือน" },
  { value: "6m", label: "6 เดือน" },
  { value: "12m", label: "12 เดือน" },
] as const;
const allCategories: Category[] = Object.values(sampleCategories);
const categoryOptions = allCategories.map(({ id, name }) => ({ value: id, label: name }));

const Choices = () => {
  const [month, setMonth] = useState("2026-12");
  const [tab, setTab] = useState("expense");
  const [period, setPeriod] = useState<(typeof periods)[number]["value"]>("6m");
  const [picked, setPicked] = useState<string[]>(["food", "transport"]);
  return (
    <Section id="choices">
      <Columns>
        <Example name="<Tabs value onValueChange />">
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList aria-label="ประเภท">
              <TabsTrigger value="expense">รายจ่าย</TabsTrigger>
              <TabsTrigger value="income">รายรับ</TabsTrigger>
            </TabsList>
            <TabsContent value="expense">เนื้อหารายจ่าย</TabsContent>
            <TabsContent value="income">เนื้อหารายรับ</TabsContent>
          </Tabs>
        </Example>
        <Example name="<MonthPicker value max onSelect />">
          <Card className="p-4">
            <MonthPicker value={month} max="2026-12" onSelect={setMonth} />
          </Card>
        </Example>
        <Example name="<ChoiceChips /> เลือกได้หนึ่งอย่าง">
          <ChoiceChips label="ช่วงเวลา" options={periods} value={period} onValueChange={setPeriod} />
        </Example>
        <Example name="<MultiChips /> เลือกได้หลายอย่าง">
          <Card className="p-4">
            <MultiChips label="หมวดหมู่" options={categoryOptions} value={picked} onValueChange={setPicked} />
          </Card>
        </Example>
        <Example name="<FilterButton active />">
          <div className="flex gap-2">
            <FilterButton label="ธ.ค. 2569" onClick={() => {}} />
            <FilterButton label={`หมวด ${picked.length}`} active={picked.length > 0} onClick={() => setPicked([])} />
            <FilterButton label="จำนวนเงิน" onClick={() => {}} />
          </div>
        </Example>
      </Columns>
    </Section>
  );
};

const Summary = () => {
  const [budget, setBudget] = useState<number | null>(2_500_000);
  return (
    <Section id="summary" note="หนึ่งใบต่อหน้า">
      <Columns>
        <Example name="<SummaryStat />">
          <SummaryCard label="คงเหลือสุทธิ ธ.ค. 2569" value="+฿10,367">
            <div className="flex flex-wrap gap-2">
              <SummaryStat label="รับ" value="+฿28,500" />
              <SummaryStat label="จ่าย" value="-฿18,133" />
            </div>
          </SummaryCard>
        </Example>
        <Example name="<IncomeExpenseBars />">
          <SummaryCard label="คงเหลือสุทธิ 6 เดือนล่าสุด" value="+฿46,147">
            <IncomeExpenseBars incomeSatang={15_870_000} expenseSatang={11_255_300} />
          </SummaryCard>
        </Example>
        <Example name="<BudgetBar />">
          <SummaryCard label="เหลือใช้ได้ ธ.ค. 2569" value="฿6,867">
            <BudgetBar usedSatang={1_813_300} totalSatang={2_500_000} startLabel="ใช้ไป ฿18,133" endLabel="งบ ฿25,000" />
          </SummaryCard>
        </Example>
        <Example name="<BudgetBar /> เกินงบ">
          <SummaryCard label="เกินงบ ธ.ค. 2569" value="-฿3,133">
            <BudgetBar usedSatang={1_813_300} totalSatang={1_500_000} startLabel="ใช้ไป ฿18,133" endLabel="งบ ฿15,000" />
          </SummaryCard>
        </Example>
        <Example name="ช่องกรอกในการ์ด">
          <SummaryCard label="งบทั้งเดือน (บาท)">
            <MoneyInput
              size="lg"
              aria-label="งบทั้งเดือน (บาท)"
              className="border-transparent"
              valueSatang={budget}
              onValueChange={setBudget}
            />
          </SummaryCard>
        </Example>
      </Columns>
    </Section>
  );
};

const AccordionDemo = () => {
  const items = [
    ["read", "อ่านสลิปยังไง", "ส่งรูปสลิปเข้ามา ระบบจะอ่านยอดเงิน วันที่ และผู้รับให้"],
    ["review", "รอตรวจสอบคืออะไร", "สลิปที่อ่านได้ไม่ชัด จะยังไม่นับจนกว่าจะกดยืนยัน"],
  ] as const;
  return (
    <Section id="accordion" note="เปิดได้ทีละอัน กดซ้ำเพื่อปิด">
      <Example name="<Accordion><AccordionItem>…">
        <Card className="max-w-xl">
          <Accordion className="divide-y">
            {items.map(([value, question, answer]) => (
              <AccordionItem key={value} value={value}>
                <AccordionTrigger className="min-h-14 px-4">
                  <span className="flex-1">{question}</span>
                </AccordionTrigger>
                <AccordionContent className="px-4 pb-4 text-muted-foreground">{answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Card>
      </Example>
    </Section>
  );
};

type TransactionsProps = { items: Transaction[]; onDelete: (transaction: Transaction) => void; onReset: () => void };

const Transactions = ({ items, onDelete, onReset }: TransactionsProps) => {
  const [last, setLast] = useState("ยังไม่ได้กดอะไร");
  return (
    <Section id="transactions" note="ใช้ Accordion กดแถวเพื่อดูรายละเอียด กด … เพื่อแก้ไขหรือลบ">
      <Example name="<TransactionList transactions … />">
        <div className="max-w-xl">
          <TransactionList
            dayNets={dayNets}
            transactions={items}
            now={now}
            defaultOpenId="1"
            onEdit={({ name }) => setLast(`แก้ไข ${name}`)}
            onDelete={onDelete}
            onViewSlip={({ name }) => setLast(`ดูสลิป ${name}`)}
          />
          <div className="flex items-center justify-between gap-3">
            <p role="status" className="text-sm text-muted-foreground">
              ล่าสุด: {last}
            </p>
            <Button variant="secondary" size="sm" onClick={onReset}>
              คืนรายการ
            </Button>
          </div>
        </div>
      </Example>
    </Section>
  );
};

const spent: Record<string, { amount: number; budget: number }> = {
  home: { amount: 873_900, budget: 900_000 },
  shopping: { amount: 216_400, budget: 200_000 },
};

const CreateCategory = () => {
  const [items, setItems] = useState(allCategories);
  const [kind, setKind] = useState<CategoryKind>("expense");
  const [open, setOpen] = useState(false);
  const collapse = useCollapse();
  const shown = items.filter((item) => item.kind === kind && (kind === "income" || spent[item.id] || !(item.id in sampleCategories)));
  return (
    <Example name="<CategorySheet /> เปิดจากปุ่มในหน้าหมวดหมู่">
      <div className="flex max-w-xl flex-col gap-4 rounded-2xl bg-header p-4">
        <PageHeader
          title={text.nav.categories}
          action={
            <Button size="sm" onClick={() => setOpen(true)}>
              <Plus />
              {text.categoryForm.open}
            </Button>
          }
        />
        <Tabs value={kind} onValueChange={(next) => setKind(next as CategoryKind)}>
          <TabsList aria-label={text.categoryForm.kind}>
            <TabsTrigger value="expense">{text.expense}</TabsTrigger>
            <TabsTrigger value="income">{text.income}</TabsTrigger>
          </TabsList>
          <TabsContent value={kind}>
            <Card>
              <ul className="divide-y">
                <AnimatePresence initial={false}>
                  {shown.map((item) => (
                    <motion.li key={item.id} {...collapse}>
                      <CategoryRow
                        category={item}
                        amountSatang={spent[item.id]?.amount ?? 0}
                        compare={
                          kind === "expense" ? { budgetSatang: spent[item.id]?.budget ?? null } : { totalSatang: 0 }
                        }
                      />
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
      <CategorySheet
        open={open}
        onOpenChange={setOpen}
        kind={kind}
        existing={items}
        onSave={(values) => {
          setItems((current) => [...current, { ...values, id: crypto.randomUUID() }]);
          setKind(values.kind);
          setOpen(false);
        }}
      />
    </Example>
  );
};

const Categories = () => {
  const [food, setFood] = useState<number | null>(500_000);
  return (
    <Section id="categories">
      <CreateCategory />
      <Columns>
        <Example name="<CategoryRow compare={{ budgetSatang }} />">
          <Card className="divide-y">
            <CategoryRow category={sampleCategories.home} amountSatang={873_900} compare={{ budgetSatang: 900_000 }} />
            <CategoryRow category={sampleCategories.shopping} amountSatang={216_400} compare={{ budgetSatang: 200_000 }} />
          </Card>
        </Example>
        <Example name="<CategoryRow compare={{ totalSatang }} />">
          <Card className="divide-y">
            <CategoryRow category={sampleCategories.salary} amountSatang={2_500_000} compare={{ totalSatang: 2_850_000 }} />
            <CategoryRow category={sampleCategories.extra} amountSatang={350_000} compare={{ totalSatang: 2_850_000 }} />
          </Card>
        </Example>
        <Example name="<CategoryField detail error />">
          <Card className="divide-y">
            <CategoryField category={sampleCategories.food} detail={`ใช้ไป ${formatBaht(288_300)}`} error={(food ?? 0) < 288_300}>
              <MoneyInput size="sm" aria-label="งบอาหาร (บาท)" valueSatang={food} onValueChange={setFood} />
            </CategoryField>
          </Card>
        </Example>
        <Example name="<Progress tone='income | expense | over' size='sm | md' />">
          <Card className="flex flex-col gap-4 p-4">
            <Progress label="ตัวอย่างปกติ" value={60} />
            <Progress label="ตัวอย่างรายจ่าย" value={45} tone="expense" size="md" />
            <Progress label="ตัวอย่างเกินงบ" value={120} tone="over" size="md" />
          </Card>
        </Example>
      </Columns>
    </Section>
  );
};

const Chart = () => {
  const [selected, setSelected] = useState("2026-12");
  return (
    <Section id="chart" note="กดเดือนเพื่อดูยอด">
      <Columns>
        <Example name="<IncomeExpenseChart bars={6 เดือน} />">
          <Card className="flex flex-col gap-3 p-4">
            <CardTitle>รายเดือน</CardTitle>
            <IncomeExpenseChart bars={months.slice(-6)} selected={selected} onSelect={setSelected} />
          </Card>
        </Example>
        <Example name="<IncomeExpenseChart bars={12 เดือน} />">
          <Card className="flex flex-col gap-3 p-4">
            <CardTitle>รายเดือน</CardTitle>
            <IncomeExpenseChart bars={months} selected={selected} onSelect={setSelected} />
          </Card>
        </Example>
      </Columns>
    </Section>
  );
};

const Overlays = ({ onConfirm }: { onConfirm: () => void }) => {
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<string[]>(["food"]);
  return (
    <Section id="overlays" note="เลื่อนขึ้นจากล่างบนมือถือ อยู่กลางจอบนคอมพิวเตอร์">
      <Row>
        <Button variant="outline" onClick={() => setOpen(true)}>
          เปิดตัวกรอง
        </Button>
        <Button variant="destructive" onClick={onConfirm}>
          เปิดหน้าต่างยืนยัน
        </Button>
      </Row>
      <Sheet
        open={open}
        onOpenChange={setOpen}
        title="เลือกหมวดหมู่"
        footer={
          <>
            <Button variant="outline" onClick={() => setPicked([])}>
              ล้าง
            </Button>
            <Button className="flex-1" onClick={() => setOpen(false)}>
              ดู 21 รายการ
            </Button>
          </>
        }
      >
        <MultiChips label="หมวดหมู่" options={categoryOptions} value={picked} onValueChange={setPicked} />
      </Sheet>
    </Section>
  );
};

const States = () => {
  return (
    <Section id="states" note="ทุกหน้าต้องมีครบทั้งสามแบบ">
      <Columns>
        <Example name="<ListSkeleton rows />">
          <ListSkeleton rows={3} />
        </Example>
        <Example name="<StateMessage /> ว่าง">
          <Card>
            <StateMessage
              icon={SearchX}
              title="ไม่พบรายการ"
              description="ลองเปลี่ยนตัวกรอง หรือล้างตัวกรองทั้งหมด"
              action={<Button variant="outline">ล้างตัวกรอง</Button>}
            />
          </Card>
        </Example>
        <Example name="<StateMessage tone='error' />">
          <Card>
            <StateMessage
              tone="error"
              icon={TriangleAlert}
              title="โหลดรายการไม่สำเร็จ"
              description="เช็กอินเทอร์เน็ตแล้วลองอีกครั้ง"
              action={<Button>ลองอีกครั้ง</Button>}
            />
          </Card>
        </Example>
      </Columns>
    </Section>
  );
};

export const DevPage = () => {
  const [items, setItems] = useState(transactions);
  const [target, setTarget] = useState<Transaction | null>(null);
  const [confirming, setConfirming] = useState(false);
  const askDelete = (transaction: Transaction | null) => {
    setTarget(transaction);
    setConfirming(true);
  };
  const confirmDelete = () => {
    setItems((current) => current.filter(({ id }) => id !== target?.id));
    setConfirming(false);
  };
  return (
    <Page band="sm">
      <PageHeader title="Components" action={<Badge variant="success">/dev</Badge>} />
      <nav aria-label="Sections" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 lg:mx-0 lg:flex-wrap lg:px-0">
        {sections.map(([id, title]) => (
          <a
            key={id}
            href={`#${id}`}
            onClick={(event) => {
              event.preventDefault();
              document.getElementById(id)?.scrollIntoView({ block: "start" });
            }}
            className="flex h-11 shrink-0 items-center rounded-xl bg-card px-4 text-sm font-medium shadow-card outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {title}
          </a>
        ))}
      </nav>

      <Colors />
      <TypeAndSizes />
      <Buttons />
      <Forms />
      <Choices />
      <Summary />
      <AccordionDemo />
      <Transactions items={items} onDelete={askDelete} onReset={() => setItems(transactions)} />
      <Categories />
      <Chart />
      <Overlays onConfirm={() => askDelete(null)} />
      <Section id="settings">
        <Example name="<SettingsRow icon label detail destructive />">
          <Card className="max-w-xl divide-y overflow-hidden">
            <SettingsRow icon={Landmark} label="บัญชีธนาคารของฉัน" detail="KBANK, SCB" onClick={() => {}} />
            <SettingsRow icon={Tag} label="จัดการหมวดหมู่" onClick={() => {}} />
            <SettingsRow icon={LogOut} label="ออกจากระบบ" destructive onClick={() => {}} />
          </Card>
        </Example>
      </Section>
      <States />
      <Section id="navigation">
        <Columns>
          <Example name="<BottomNav /> มือถือ">
            <div className="overflow-hidden rounded-2xl pt-10">
              <BottomNav onAdd={() => {}} />
            </div>
          </Example>
          <Example name="<SideNav /> คอมพิวเตอร์">
            <div className="h-96">
              <SideNav onAdd={() => {}} />
            </div>
          </Example>
        </Columns>
      </Section>

      <Sheet
        role="alertdialog"
        open={confirming}
        onOpenChange={setConfirming}
        title="ลบรายการนี้?"
        description={
          target
            ? `${target.name} ${formatBaht(target.amountSatang)} และรูปสลิปจะถูกลบถาวร`
            : "รายการและรูปสลิปจะถูกลบถาวร"
        }
        footer={
          <>
            <Button variant="outline" className="flex-1" onClick={() => setConfirming(false)}>
              ยกเลิก
            </Button>
            <Button variant="destructive" className="flex-1" onClick={confirmDelete}>
              ลบรายการ
            </Button>
          </>
        }
      />
    </Page>
  );
};
