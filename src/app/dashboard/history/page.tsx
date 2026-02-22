import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDate } from "@/lib/utils";
import { File, ListFilter, Search } from "lucide-react";
import Link from "next/link";

const mockScans = [
  {
    id: "scan_1",
    date: "2023-10-27T10:00:00Z",
    type: "email",
    riskLevel: "Critical",
    score: 95,
    preview: "Your account has been suspended...",
  },
  {
    id: "scan_2",
    date: "2023-10-26T15:30:00Z",
    type: "url",
    riskLevel: "Low",
    score: 10,
    preview: "https://google.com",
  },
  {
    id: "scan_3",
    date: "2023-10-26T11:00:00Z",
    type: "sms",
    riskLevel: "Medium",
    score: 62,
    preview: "Your package is waiting for delivery...",
  },
  {
    id: "scan_4",
    date: "2023-10-25T09:00:00Z",
    type: "email",
    riskLevel: "High",
    score: 88,
    preview: "Urgent: Invoice #12345 Overdue",
  },
  {
    id: "scan_5",
    date: "2023-10-24T18:00:00Z",
    type: "url",
    riskLevel: "Low",
    score: 5,
    preview: "https://github.com",
  },
];

const riskLevelVariant: { [key: string]: 'default' | 'destructive' | 'secondary' } = {
  'Low': 'secondary',
  'Medium': 'secondary',
  'High': 'destructive',
  'Critical': 'destructive',
};

const riskLevelClass = {
    'Low': 'bg-green-100 text-green-800',
    'Medium': 'bg-yellow-100 text-yellow-800',
    'High': 'bg-orange-100 text-orange-800',
    'Critical': 'bg-red-100 text-red-800',
}


export default function HistoryPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Scan History</CardTitle>
        <CardDescription>A log of your past analysis requests.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between gap-4 mb-4">
            <div className="relative flex-1">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input type="search" placeholder="Search scans..." className="pl-8 sm:w-[300px] md:w-[200px] lg:w-[300px]" />
            </div>
          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="h-8 gap-1">
                  <ListFilter className="h-3.5 w-3.5" />
                  <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                    Filter
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Filter by Risk</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuCheckboxItem checked>
                  Critical
                </DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem>High</DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem>Medium</DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem>Low</DropdownMenuCheckboxItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button size="sm" variant="outline" className="h-8 gap-1">
                <File className="h-3.5 w-3.5" />
                <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                Export
                </span>
            </Button>
          </div>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Content Preview</TableHead>
              <TableHead>Risk Level</TableHead>
              <TableHead className="text-right">Risk Score</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mockScans.map((scan) => (
              <TableRow key={scan.id}>
                <TableCell>{formatDate(scan.date)}</TableCell>
                <TableCell className="capitalize">{scan.type}</TableCell>
                <TableCell>
                  <Link href={`/dashboard/scan/${scan.id}`} className="hover:underline">
                    {scan.preview}
                  </Link>
                </TableCell>
                <TableCell>
                  <Badge variant={riskLevelVariant[scan.riskLevel]} className={riskLevelClass[scan.riskLevel]}>
                    {scan.riskLevel}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">{scan.score}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
