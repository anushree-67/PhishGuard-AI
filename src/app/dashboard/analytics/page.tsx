'use client';

import { Bar, BarChart, CartesianGrid, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Cell } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";

const scansOverTimeData = [
  { date: "2023-10-01", scans: 20 },
  { date: "2023-10-02", scans: 35 },
  { date: "2023-10-03", scans: 40 },
  { date: "2023-10-04", scans: 25 },
  { date: "2023-10-05", scans: 50 },
  { date: "2023-10-06", scans: 60 },
  { date: "2023-10-07", scans: 55 },
];

const riskDistributionData = [
  { name: "Low", value: 400, fill: "hsl(var(--chart-2))" },
  { name: "Medium", value: 300, fill: "hsl(var(--chart-3))" },
  { name: "High", value: 200, fill: "hsl(var(--chart-4))" },
  { name: "Critical", value: 100, fill: "hsl(var(--chart-5))" },
];

const attackerGoalData = [
    { name: 'Credentials', value: 45, fill: "hsl(var(--chart-1))" },
    { name: 'Money', value: 25, fill: "hsl(var(--chart-2))" },
    { name: 'OTP', value: 20, fill: "hsl(var(--chart-3))" },
    { name: 'App Install', value: 10, fill: "hsl(var(--chart-4))" },
]

export default function AnalyticsPage() {
  return (
    <div className="grid gap-6 sm:grid-cols-1 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Scans Over Time</CardTitle>
          <CardDescription>Number of scans performed in the last 7 days.</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={{}} className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={scansOverTimeData}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} />
                <YAxis />
                <Tooltip
                  cursor={false}
                  content={<ChartTooltipContent indicator="dot" />}
                />
                <Bar dataKey="scans" fill="hsl(var(--primary))" radius={4} />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>Risk Level Distribution</CardTitle>
          <CardDescription>Breakdown of risk levels across all scans.</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={{}} className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Tooltip
                  cursor={false}
                  content={<ChartTooltipContent hideLabel />}
                />
                <Pie data={riskDistributionData} dataKey="value" nameKey="name" innerRadius={60} outerRadius={80} paddingAngle={5}>
                    {riskDistributionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>
      
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Top Attacker Goals</CardTitle>
          <CardDescription>Most common goals identified in malicious scans.</CardDescription>
        </CardHeader>
        <CardContent>
        <ChartContainer config={{}} className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={attackerGoalData}>
                <CartesianGrid horizontal={false} />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" tickLine={false} axisLine={false} />
                <Tooltip
                  cursor={false}
                  content={<ChartTooltipContent indicator="dot" />}
                />
                <Bar dataKey="value" radius={4}>
                    {attackerGoalData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  );
}
