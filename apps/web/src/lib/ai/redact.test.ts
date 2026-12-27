import { expect, it } from "vitest";
import { removeContactDetails } from "./redact";

it("removes the email, phone number and links, and keeps the rest", () => {
  const cv = [
    "Ada Lane | ada.lane@mail.com | +356 9912 3456",
    "linkedin.com/in/adalane · https://adalane.dev · github.com/adalane",
    "Shop assistant, 2019 - 2024",
    "• Served 80 customers a day",
  ].join("\n");
  const text = removeContactDetails(cv);

  expect(text).not.toMatch(/@|9912|linkedin|adalane|https/);
  expect(text).toContain("Ada Lane");
  expect(text).toContain("Shop assistant, 2019 - 2024\n• Served 80 customers a day");
});

it.each([
  "9912 3456",
  "99123456",
  "2012 4567",
  "030/12345678",
  "+1 (555) 010-9999",
  "adalane.dev",
  "adalane.com",
  "medium.com/@ada",
  "x.com/adalane",
  "kaggle.com/adalane",
  "ada.1234567890@mail.com",
  "https://www.linkedin.com/in/ada-1234567890",
])("removes %s and nothing around it", (contact) => {
  expect(removeContactDetails(`Ada Lane | ${contact} | Malta\nSenior nurse`)).toBe("Ada Lane |  | Malta\nSenior nurse");
});

it.each([
  "Nurse, 2019 - 2024",
  "Nurse 2019–2024",
  "Nurse 03/2019 - 05/2021",
  "Nurse 2019-03-01 - 2021-05-31",
  "Nurse 01/19 - 03/21",
  "Cook 2016 - 2019 120 meals a day",
  "Built with Node.js/Express, Next.js and ASP.NET/C#",
  "Raised sales to €10.000.000 and 1,200,000 users",
])("keeps %s", (line) => {
  expect(removeContactDetails(line)).toBe(line);
});

it("keeps an employer that is named like a website", () => {
  const line = "Developer at Booking.com, Amsterdam";
  expect(removeContactDetails(line)).toBe(line);
});
