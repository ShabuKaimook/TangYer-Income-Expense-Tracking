import { Landmark, LogOut, Plus, SearchX, Tag, Trash2, TriangleAlert } from "lucide-react";
import { type ReactNode, useState } from "react";
import { BottomNav, SideNav } from "@/components/shared/app-nav";
import { CategoryField, CategoryIcon, CategoryRow } from "@/components/shared/category";
import { ChoiceChips, FilterButton, MultiChips } from "@/components/shared/chips";
import { MoneyInput } from "@/components/shared/money-input";
import { MonthlyChart } from "@/components/shared/monthly-chart";
import { Page, PageHeader } from "@/components/shared/page";
import { SettingsRow } from "@/components/shared/settings-row";
import { ListSkeleton, StateMessage } from "@/components/shared/states";
import { BudgetBar, IncomeExpenseBars, SummaryCard, SummaryStat } from "@/components/shared/summary-card";
import { TransactionDayCard } from "@/components/shared/transaction-row";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Select } from "@/components/ui/select";
import { Sheet } from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { months, now, transactions } from "@/dev/sample-data";
import { categories, categoryKeys, type CategoryKey } from "@/lib/categories";
import { formatBaht } from "@/lib/money";
import { groupByDay, type Transaction } from "@/lib/transactions";

const sections = [
  ["colors", "Colors"],
  ["type", "Type and sizes"],
  ["buttons", "Buttons"],
  ["forms", "Forms"],
  ["choices", "Tabs and chips"],
  ["summary", "Summary card"],
  ["transactions", "Transactions"],
  ["categories", "Categories"],
  ["chart", "Chart"],
  ["overlays", "Sheets"],
  ["settings", "Settings rows"],
  ["states", "Loading, empty, error"],
  ["navigation", "Navigation"],
] as const;

function Section({ id, note, children }: { id: (typeof sections)[number][0]; note?: string; children: ReactNode }) {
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
}

/** One named example, with the way to write it. */
function Example({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <code className="text-xs wrap-break-word text-muted-foreground">{name}</code>
      {children}
    </div>
  );
}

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

function Colors() {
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
      <Example name="<CategoryIcon category size='sm | md' />">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {categoryKeys.map((key) => (
            <div key={key} className="flex min-w-0 items-center gap-2 text-sm">
              <CategoryIcon category={key} />
              <span className="truncate">{categories[key].label}</span>
            </div>
          ))}
        </div>
      </Example>
    </Section>
  );
}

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

function TypeAndSizes() {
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
}

function Buttons() {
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
          <Button block loading>
            กำลังบันทึก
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
}

const accounts = [
  { value: "kbank", label: "KBANK ••1234" },
  { value: "scb", label: "SCB ••5678" },
  { value: "cash", label: "เงินสด" },
] as const;

function Forms() {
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
        <Example name="<Select options value onValueChange />">
          <Field label="บัญชีของฉัน">
            <Select options={accounts} value={account} onValueChange={setAccount} />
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
}

const periods = [
  { value: "7d", label: "7 วัน" },
  { value: "1m", label: "1 เดือน" },
  { value: "6m", label: "6 เดือน" },
  { value: "12m", label: "12 เดือน" },
] as const;
const categoryOptions = categoryKeys.map((key) => ({ value: key, label: categories[key].label }));

function Choices() {
  const [tab, setTab] = useState("expense");
  const [period, setPeriod] = useState<(typeof periods)[number]["value"]>("6m");
  const [picked, setPicked] = useState<CategoryKey[]>(["food", "transport"]);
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
}

function Summary() {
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
}

function Transactions({ onDelete }: { onDelete: (transaction: Transaction) => void }) {
  const [openId, setOpenId] = useState<string | null>("1");
  const [last, setLast] = useState("ยังไม่ได้กดอะไร");
  return (
    <Section id="transactions" note="กดแถวเพื่อดูรายละเอียด กด … เพื่อแก้ไขหรือลบ">
      <Example name="<TransactionDayCard day openId … />">
        <div className="flex max-w-xl flex-col gap-4">
          {groupByDay(transactions).map((day) => (
            <TransactionDayCard
              key={day.key}
              day={day}
              now={now}
              openId={openId}
              onToggle={(id) => setOpenId((open) => (open === id ? null : id))}
              onEdit={({ name }) => setLast(`แก้ไข ${name}`)}
              onDelete={onDelete}
              onViewSlip={({ name }) => setLast(`ดูสลิป ${name}`)}
            />
          ))}
          <p role="status" className="text-sm text-muted-foreground">
            ล่าสุด: {last}
          </p>
        </div>
      </Example>
    </Section>
  );
}

function Categories() {
  const [food, setFood] = useState<number | null>(500_000);
  return (
    <Section id="categories">
      <Columns>
        <Example name="<CategoryRow compare={{ budgetSatang }} />">
          <Card className="divide-y">
            <CategoryRow category="home" amountSatang={873_900} compare={{ budgetSatang: 900_000 }} />
            <CategoryRow category="shopping" amountSatang={216_400} compare={{ budgetSatang: 200_000 }} />
          </Card>
        </Example>
        <Example name="<CategoryRow compare={{ totalSatang }} />">
          <Card className="divide-y">
            <CategoryRow category="salary" amountSatang={2_500_000} compare={{ totalSatang: 2_850_000 }} />
            <CategoryRow category="extra" amountSatang={350_000} compare={{ totalSatang: 2_850_000 }} />
          </Card>
        </Example>
        <Example name="<CategoryField detail error />">
          <Card className="divide-y">
            <CategoryField category="food" detail={`ใช้ไป ${formatBaht(288_300)}`} error={(food ?? 0) < 288_300}>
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
}

function Chart() {
  const [selected, setSelected] = useState("2026-12");
  return (
    <Section id="chart" note="กดเดือนเพื่อดูยอด">
      <Columns>
        <Example name="<MonthlyChart months={6 เดือน} />">
          <Card className="flex flex-col gap-3 p-4">
            <CardTitle>รายเดือน</CardTitle>
            <MonthlyChart months={months.slice(-6)} selected={selected} onSelect={setSelected} />
          </Card>
        </Example>
        <Example name="<MonthlyChart months={12 เดือน} />">
          <Card className="flex flex-col gap-3 p-4">
            <CardTitle>รายเดือน</CardTitle>
            <MonthlyChart months={months} selected={selected} onSelect={setSelected} />
          </Card>
        </Example>
      </Columns>
    </Section>
  );
}

function Overlays({ onConfirm }: { onConfirm: () => void }) {
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<CategoryKey[]>(["food"]);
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
}

function States() {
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
}

export function DevPage() {
  const [target, setTarget] = useState<Transaction | null>(null);
  const [confirming, setConfirming] = useState(false);
  const askDelete = (transaction: Transaction | null) => {
    setTarget(transaction);
    setConfirming(true);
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
      <Transactions onDelete={askDelete} />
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
            <Button variant="destructive" className="flex-1" onClick={() => setConfirming(false)}>
              ลบรายการ
            </Button>
          </>
        }
      />
    </Page>
  );
}
