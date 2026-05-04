"use client";

import { ProductPriceEntry } from "@/libs/database/dao/products";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { ValueType } from "recharts/types/component/DefaultTooltipContent";

function formatDate(value: string | number | Date): string {
  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

function formatPrice(value: ValueType | undefined): string {
  return `$${value?.toString() ?? "unknown"}`;
}

export default function PriceChart({
  history,
}: {
  history: ProductPriceEntry[];
}) {
  const formatted = history.map((d) => ({
    ...d,
    timestamp: new Date(d.created_at).getTime(), // normalize to ms
  }));

  const stroke = "#006d77";

  return (
    <div style={{ width: "100%", height: 260, minHeight: 200 }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={formatted}
          margin={{ top: 4, right: 12, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={stroke} stopOpacity={0.35} />
              <stop offset="95%" stopColor={stroke} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="rgba(0, 109, 119, 0.12)"
          />
          <XAxis
            dataKey="timestamp"
            tickFormatter={formatDate}
            tick={{ fontSize: 12 }}
            tickLine={false}
          />
          <YAxis
            tickFormatter={formatPrice}
            tick={{ fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            width={60}
          />
          <Tooltip
            formatter={(value: ValueType | undefined) => [
              formatPrice(value),
              "Price",
            ]}
            labelFormatter={(label) => formatDate(label)}
          />
          <Area
            type="monotone"
            dataKey="price"
            stroke={stroke}
            strokeWidth={2}
            fill="url(#priceGradient)"
            dot={false}
            activeDot={{ r: 4, fill: "#ffb703", stroke: stroke }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
