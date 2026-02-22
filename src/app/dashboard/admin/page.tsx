'use client';

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis, Tooltip, Cell } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";

// Mock data as the backend aggregation logic is not implemented.
const summaryData = {
  totalScans: 12543,
  riskDistribution: [
    { name: "Low", value: 8234, fill: "hsl(var(--chart-2))" },
    { name: "Medium", value: 2512, fill: "hsl(var(--chart-3))" },
    { name: "High", value: 1345, fill: "hsl(var(--chart-4))" },
    { name: "Critical", value: 452, fill: "hsl(var(--chart-5))" },
  ],
};

const topDomainsData = [
  { domain: "malicious-login-page.com", count: 128 },
  { domain: "phishing-site.net", count: 95 },
  { domain: "secure-update-required.org", count: 72 },
  { domain: "rewards-claim-now.info", count: 61 },
  { domain: "account-verification-needed.xyz", count: 55 },
];

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
       <Card>
        <CardHeader>
          <CardTitle>Global Scan Summary</CardTitle>
          <CardDescription>Anonymized statistics across all users.</CardDescription>
        </CardHeader>
        <CardContent>
            <p className="text-4xl font-bold">{summaryData.totalScans.toLocaleString()}</p>
            <p className="text-sm text-muted-foreground">Total Scans Performed</p>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Global Risk Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={{}} className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={summaryData.riskDistribution} layout="vertical" margin={{ left: 10, right: 30 }}>
                    <CartesianGrid horizontal={false} />
                    <YAxis dataKey="name" type="category" tickLine={false} axisLine={false} tickMargin={8} />
                    <XAxis type="number" />
                    <Tooltip
                        cursor={{ fill: 'hsl(var(--muted))' }}
                        content={<ChartTooltipContent indicator="dot" />}
                    />
                    <Bar dataKey="value" name="Scans" radius={4}>
                        {summaryData.riskDistribution.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                    </Bar>
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top Suspicious Domains</CardTitle>
          </CardHeader>
          <CardContent>
             <ChartContainer config={{}} className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={topDomainsData} layout="vertical" margin={{ left: 100, right: 30 }}>
                    <CartesianGrid horizontal={false} />
                    <YAxis dataKey="domain" type="category" tickLine={false} axisLine={false} tickMargin={8} width={150} />
                    <XAxis type="number" />
                    <Tooltip
                        cursor={{ fill: 'hsl(var(--muted))' }}
                        content={<ChartTooltipContent indicator="dot" />}
                    />
                    <Bar dataKey="count" name="Detections" fill="hsl(var(--destructive))" radius={4} />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

    