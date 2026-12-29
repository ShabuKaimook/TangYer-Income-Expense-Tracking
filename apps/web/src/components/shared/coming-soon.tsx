import { Link } from "@tanstack/react-router";
import { Hammer } from "lucide-react";
import { Page, PageHeader } from "@/components/shared/page";
import { StateMessage } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

/** Placeholder so the menu works. Delete this file when all four pages are built. */
export function ComingSoon({ title }: { title: string }) {
  return (
    <Page band="sm">
      <PageHeader title={title} />
      <Card>
        <StateMessage
          icon={Hammer}
          title="ยังไม่ได้สร้างหน้านี้"
          description="กำลังทำคอมโพเนนต์ที่ใช้ร่วมกันก่อน"
          action={
            import.meta.env.DEV && (
              <Button asChild variant="outline">
                <Link to="/dev">ดูคอมโพเนนต์</Link>
              </Button>
            )
          }
        />
      </Card>
    </Page>
  );
}
