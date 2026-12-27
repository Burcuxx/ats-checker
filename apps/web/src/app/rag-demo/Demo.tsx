"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { searchCv } from "./search-action";

const CV = "Nora Field\nProject Coordinator\n\nEXPERIENCE\nProject Coordinator, Lumen Energy, 2020 - 2024\n• Responsible for planning 6 solar installation projects a year\n• Kept the project budget in Excel, 1.2 million euros in total\n• Took notes in weekly meetings and sent them to everybody\n• Worked on the permit process, waiting time went from 10 to 6 weeks\n• Booked travel for the installation teams\n• Answered questions from home owners by phone\n• Was involved in choosing a new supplier for panels\nOffice Manager, Brightside Dental, 2016 - 2020\n• Ordered office supplies\n• Made the work schedule for 14 employees\n• Introduced an online booking tool for patients\n• Handled complaints from patients\n• Prepared invoices and followed up on late payments\nEvent Assistant, Coastline Events, 2013 - 2016\n• Helped organise 20 conferences a year\n• Talked to hotels and caterers about prices\n• Set up rooms and technical equipment\n• Welcomed guests\nReceptionist, Hotel Marina, 2011 - 2013\n• Checked guests in and out\n• Answered emails in English and German\n\nEDUCATION\nBA Business Administration, Example University, 2011\nPRINCE2 Foundation, 2021\n\nSKILLS\nExcel, MS Project, SAP (basic), English, German";
const REQUIREMENTS = "Budget responsibility\nNegotiating with suppliers\nDealing with authorities and permits\nMS Project";
const FIELD = "mt-1.5 w-full rounded-xl border border-line bg-sunken p-3 text-sm";

export function Demo() {
  const [found, search, isSearching] = useActionState(searchCv, []);
  const [cv, setCv] = useState(CV);
  const [requirements, setRequirements] = useState(REQUIREMENTS);

  return (
    <>
      <Card>
        <form action={search} className="grid gap-4 sm:grid-cols-2">
          <label className="font-semibold">
            What the job asks for, one per line
            <textarea name="requirements" rows={12} className={FIELD} value={requirements} onChange={(e) => setRequirements(e.target.value)} />
          </label>
          <label className="font-semibold">
            CV (a made-up person)
            <textarea name="cv" rows={12} className={FIELD} value={cv} onChange={(e) => setCv(e.target.value)} />
          </label>
          <Button type="submit" disabled={isSearching} className="sm:col-span-2">
            {isSearching ? "Searching…" : "Search the CV"}
          </Button>
        </form>
      </Card>
      {found.length > 0 && (
        <Card className="mt-4">
          <ul role="list" className="grid gap-5">
            {found.map(({ requirement, lines }) => (
              <li key={requirement} className="grid gap-2 sm:grid-cols-[220px_1fr]">
                <p className="font-bold">{requirement}</p>
                <ol className="grid gap-1.5">
                  {lines.map((line, index) => (
                    <li key={line} className="rounded-xl bg-sunken px-3 py-2 text-sm">
                      <strong>{index + 1}.</strong> {line}
                    </li>
                  ))}
                </ol>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </>
  );
}
