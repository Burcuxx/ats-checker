import { expect, it } from "vitest";
import { findEmails, findLinkedin, findPhones, type TextRange } from "./contact";

const found = (text: string, find: (text: string) => TextRange[]) =>
  find(text).map(({ start, end }) => text.slice(start, end));

it.each([
  "+90 555 123 45 67",
  "0555 123 45 67",
  "(0212) 555 12 34",
  "+44 20 7946 0958",
  "+49 2019 123456",
  "555-123-4567",
  "+90\u00a0555\u00a0123\u00a045\u00a067",
])("finds the phone number %s", (phone) => {
  expect(found(`London | ${phone} | ada@example.com`, findPhones).join()).toContain(phone.replace(/^\(/, ""));
});

it.each([
  "2015 - 2019",
  "2015-2019",
  "06.2019 - 02.2021",
  "15.06.2019 - 01.02.2021",
  "2019-03 - 2021-05",
  "06.2019 - 02.2021 (2 years)",
  "Date of birth: 15.06.1990",
  "2015 - 2019 (3.45/4.00)",
  "09.2015 – 06.2019 3.45/4.00",
  "06.2019 - 02.2021 120 people",
  "2021\n- 200 users",
])("does not take the date %j for a phone number", (text) => {
  expect(found(text, findPhones)).toEqual([]);
});

it("finds email addresses without the period after them", () => {
  expect(found("Write to ada.lane@example.co.uk.", findEmails)).toEqual(["ada.lane@example.co.uk"]);
});

it.each(["linkedin.com/in/ada-lane", "https://www.linkedin.com/in/ada%C5%9F/", "tr.linkedin.com/in/ada"])(
  "finds the profile link %s",
  (link) => {
    expect(found(`ada@example.com | ${link} | London`, findLinkedin)).toEqual([link]);
  },
);
