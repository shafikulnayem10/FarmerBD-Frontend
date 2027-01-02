"use client";

import { Bar, BarChart, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export interface BarItem {
  name: string;
  value: number;
  /** The value as shown to the reader, for example "৳ 509.38". */
  text: string;
  /** More words for the tooltip. */
  note?: string;
}

interface BarListProps {
  items: BarItem[];
  label: string;
  /** Space for the names on the left and for the values on the right. */
  nameWidth: number;
  textWidth: number;
}

/** Horizontal bars. Loaded only in the browser, because recharts is big and needs the screen size. */
export default function BarList({ items, label, nameWidth, textWidth }: Readonly<BarListProps>) {
  return (
    <>
      <div className="mt-3" style={{ height: items.length * 44 }} aria-hidden>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            accessibilityLayer={false}
            data={items}
            layout="vertical"
            margin={{ top: 0, right: textWidth, bottom: 0, left: 0 }}
          >
            <XAxis type="number" hide domain={[0, "dataMax"]} />
            <YAxis
              type="category"
              dataKey="name"
              width={nameWidth}
              interval={0}
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 11, fill: "var(--muted)" }}
            />
            <Tooltip
              cursor={{ fill: "var(--border)", opacity: 0.5 }}
              contentStyle={{
                background: "var(--surface)",
                border: "1px solid var(--border)",
                borderRadius: 10,
                color: "var(--foreground)",
                fontSize: 12,
              }}
              itemStyle={{ color: "var(--foreground)" }}
              formatter={(_value, _name, { payload }: { payload?: BarItem }) => [
                [payload?.text, payload?.note].filter(Boolean).join(" · "),
                label,
              ]}
            />
            <Bar dataKey="value" fill="var(--color-primary)" radius={[0, 4, 4, 0]} maxBarSize={20} isAnimationActive={false}>
              <LabelList dataKey="text" position="right" style={{ fontSize: 11, fontWeight: 600, fill: "var(--foreground)" }} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <ul className="sr-only">
        {items.map((item) => (
          <li key={item.name}>
            {item.name}: {[item.text, item.note].filter(Boolean).join(", ")}
          </li>
        ))}
      </ul>
    </>
  );
}
