export function ArticleDate({ date }: { date: string }) {
  return (
    <time dateTime={date} className="block text-[13px] text-faint">
      {new Date(date).toLocaleDateString("en", { dateStyle: "long", timeZone: "UTC" })}
    </time>
  );
}
