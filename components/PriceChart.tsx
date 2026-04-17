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

export default function PriceChart({history}: { history: ProductPriceEntry[] }) {
  const formatted = history.map((d) => ({
    ...d,
    timestamp: new Date(d.created_at).getTime(), // normalize to ms
  }));

  return (
    <div style={{minHeight: '100px', minWidth: '100px'}}>
      <h2>Price History</h2>
      <ResponsiveContainer width="30%" height="100%" minHeight={200} minWidth={200}>
        <AreaChart data={formatted} margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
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
            formatter={(value: ValueType | undefined) => [formatPrice(value), "Price"]}
            labelFormatter={(label) => formatDate(label)}
          />
          <Area
            type="monotone"
            dataKey="price"
            stroke="#6366f1"
            strokeWidth={2}
            fill="url(#priceGradient)"
            dot={false}
            activeDot={{ r: 4 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}