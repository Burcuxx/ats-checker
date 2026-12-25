"use client";

import { useState } from "react";
import { AccordionItem } from "@/components/ui/Accordion";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Meter } from "@/components/ui/Meter";
import { SegmentedControl } from "@/components/ui/SegmentedControl";

const sources = [
  { value: "file", label: "Upload file" },
  { value: "text", label: "Paste text" },
] as const;

type Source = (typeof sources)[number]["value"];

/** Temporary page that shows the base components together. */
export function ComponentPreview() {
  const [source, setSource] = useState<Source>("file");

  return (
    <div className="grid gap-5">
      <Card className="flex flex-wrap items-center gap-3">
        <SegmentedControl label="Source" options={sources} value={source} onChange={setSource} />
      </Card>

      <Card className="flex flex-wrap items-center gap-3">
        <Button>Scan my CV</Button>
        <Button loading>Scanning</Button>
        <Button disabled>Disabled</Button>
        <Button variant="soft">Save as PDF</Button>
        <Button variant="outline">Reject</Button>
      </Card>

      <Card className="flex flex-wrap gap-2">
        <Badge tone="ok">React</Badge>
        <Badge tone="warn">No number</Badge>
        <Badge tone="bad">Docker missing</Badge>
        <Badge tone="primary">4</Badge>
        <Badge>Unknown</Badge>
      </Card>

      <Card className="grid gap-4">
        <Meter label="Readability" value={92} />
        <Meter label="Content" value={64} />
        <Meter label="Keywords" value={38} />
        <Meter label="Match" value={71} tone="primary" />
      </Card>

      <Card>
        <AccordionItem title="Where does my CV go?">Nowhere. Your file is processed in your browser.</AccordionItem>
        <AccordionItem title="PDF or Word?">Both work, as long as the file contains real text.</AccordionItem>
      </Card>
    </div>
  );
}
