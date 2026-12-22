import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import type { SeriesPoint } from "@/types";

const COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];
const colorAt = (index: number): string => COLORS[index % COLORS.length] ?? "var(--chart-1)";

interface SeriesChartProps {
  data: SeriesPoint[];
  label: string;
  secondaryLabel?: string;
  height?: number;
}

const configFor = (label: string, secondaryLabel?: string): ChartConfig => ({
  value: { label, color: "var(--chart-1)" },
  ...(secondaryLabel ? { secondary: { label: secondaryLabel, color: "var(--chart-2)" } } : {}),
});

export function TrendChart({ data, label, secondaryLabel, height = 240 }: SeriesChartProps) {
  return (
    <ChartContainer config={configFor(label, secondaryLabel)} className="aspect-auto w-full" style={{ height }}>
      <AreaChart data={data} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
        <defs>
          <linearGradient id="fillValue" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.35} />
            <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} strokeDasharray="3 3" />
        <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} />
        <YAxis tickLine={false} axisLine={false} width={44} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Area isAnimationActive={false} dataKey="value" type="monotone" stroke="var(--chart-1)" strokeWidth={2} fill="url(#fillValue)" />
        {secondaryLabel && <Area isAnimationActive={false} dataKey="secondary" type="monotone" stroke="var(--chart-2)" strokeWidth={2} fill="transparent" />}
      </AreaChart>
    </ChartContainer>
  );
}

export function BarsChart({ data, label, secondaryLabel, height = 240 }: SeriesChartProps) {
  return (
    <ChartContainer config={configFor(label, secondaryLabel)} className="aspect-auto w-full" style={{ height }}>
      <BarChart data={data} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
        <CartesianGrid vertical={false} strokeDasharray="3 3" />
        <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} interval={0} tick={{ fontSize: 11 }} />
        <YAxis tickLine={false} axisLine={false} width={44} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Bar isAnimationActive={false} dataKey="value" fill="var(--chart-1)" radius={[6, 6, 0, 0]} />
        {secondaryLabel && <Bar isAnimationActive={false} dataKey="secondary" fill="var(--chart-2)" radius={[6, 6, 0, 0]} />}
      </BarChart>
    </ChartContainer>
  );
}

export function DonutChart({ data, height = 220 }: { data: SeriesPoint[]; height?: number }) {
  const config: ChartConfig = Object.fromEntries(data.map((point, i) => [point.label, { label: point.label, color: colorAt(i) }]));
  return (
    <div className="grid items-center gap-4 sm:grid-cols-[minmax(0,1fr)_auto]">
      <ChartContainer config={config} className="aspect-auto w-full" style={{ height }}>
        <PieChart>
          <ChartTooltip content={<ChartTooltipContent nameKey="label" hideLabel />} />
          <Pie isAnimationActive={false} data={data} dataKey="value" nameKey="label" innerRadius="58%" outerRadius="88%" paddingAngle={2} strokeWidth={0}>
            {data.map((point, i) => <Cell key={point.label} fill={colorAt(i)} />)}
          </Pie>
        </PieChart>
      </ChartContainer>
      <ul className="space-y-1.5 text-sm">
        {data.map((point, i) => (
          <li key={point.label} className="flex items-center gap-2 text-muted-foreground">
            <span className="size-2.5 rounded-full" style={{ background: colorAt(i) }} />
            <span>{point.label}</span>
            <span className="ml-auto pl-4 font-medium text-foreground">{point.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
