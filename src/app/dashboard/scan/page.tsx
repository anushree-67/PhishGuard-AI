'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { analyzeContent, AnalysisReport } from '@/actions/scan';
import { useState, useMemo } from 'react';
import { ScanResult } from '@/lib/types';
import { AlertTriangle, Bot, Loader2, Mail, MessageSquare, Link as LinkIcon, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useUser, useFirestore } from '@/firebase';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

const formSchema = z.object({
  inputType: z.enum(['email', 'sms', 'url']),
  text: z.string().min(10, 'Input must be at least 10 characters.'),
});

type SortKey = 'rawText' | 'inputType' | 'riskLevel' | 'riskScore' | 'topReason';
type SortDirection = 'asc' | 'desc';

interface SortConfig {
  key: SortKey;
  direction: SortDirection;
}

const getTopReason = (scan: ScanResult) => {
    if (scan.highlightedSpans && scan.highlightedSpans.length > 0 && scan.highlightedSpans[0].reason) {
        return scan.highlightedSpans[0].reason;
    }
    const explanationSnippet = scan.explanation.substring(0, 70);
    return explanationSnippet.length < scan.explanation.length ? `${explanationSnippet}...` : explanationSnippet;
}

const BatchResultsTable = ({ scans }: { scans: ScanResult[] }) => {
    const [sortConfig, setSortConfig] = useState<SortConfig>({ key: 'riskScore', direction: 'desc' });

    const sortedScans = useMemo(() => {
        const sortableScans = [...scans];
        sortableScans.sort((a, b) => {
            let aValue, bValue;

            if (sortConfig.key === 'topReason') {
                aValue = getTopReason(a);
                bValue = getTopReason(b);
            } else {
                aValue = a[sortConfig.key as keyof ScanResult];
                bValue = b[sortConfig.key as keyof ScanResult];
            }

            if (typeof aValue === 'string' && typeof bValue === 'string') {
              return sortConfig.direction === 'asc' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
            }
            if (aValue < bValue) {
                return sortConfig.direction === 'asc' ? -1 : 1;
            }
            if (aValue > bValue) {
                return sortConfig.direction === 'asc' ? 1 : -1;
            }
            return 0;
        });
        return sortableScans;
    }, [scans, sortConfig]);

    const requestSort = (key: SortKey) => {
        let direction: SortDirection = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const getSortIcon = (key: SortKey) => {
        if (sortConfig.key !== key) {
            return <ArrowUpDown className="ml-2 h-4 w-4 opacity-50" />;
        }
        return sortConfig.direction === 'asc' ? <ArrowUp className="ml-2 h-4 w-4" /> : <ArrowDown className="ml-2 h-4 w-4" />;
    };
    
    const riskLevelVariant: { [key: string]: 'default' | 'destructive' | 'secondary' } = {
        'Low': 'secondary',
        'Medium': 'secondary',
        'High': 'destructive',
        'Critical': 'destructive',
    };

    const riskLevelClass = {
        'Low': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
        'Medium': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
        'High': 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
        'Critical': 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
    }
    
    return (
        <Card className="lg:col-span-2">
            <CardHeader>
                <CardTitle>Batch Scan Results ({scans.length} items)</CardTitle>
            </CardHeader>
            <CardContent className="px-0">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[250px]">
                                <Button className="pl-1" variant="ghost" onClick={() => requestSort('rawText')}>
                                    Item
                                    {getSortIcon('rawText')}
                                </Button>
                            </TableHead>
                            <TableHead>
                                <Button variant="ghost" onClick={() => requestSort('inputType')}>
                                    Type
                                    {getSortIcon('inputType')}
                                </Button>
                            </TableHead>
                            <TableHead>
                                <Button variant="ghost" onClick={() => requestSort('riskLevel')}>
                                    Risk Level
                                    {getSortIcon('riskLevel')}
                                </Button>
                            </TableHead>
                             <TableHead>
                                <Button variant="ghost" onClick={() => requestSort('riskScore')}>
                                    Score
                                    {getSortIcon('riskScore')}
                                </Button>
                            </TableHead>
                            <TableHead>
                                <Button variant="ghost" onClick={() => requestSort('topReason')}>
                                    Top Reason
                                    {getSortIcon('topReason')}
                                </Button>
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {sortedScans.map((scan) => (
                            <TableRow key={scan.id}>
                                <TableCell className="font-medium max-w-xs truncate">
                                    <Link href={`/dashboard/scan/${scan.id}`} className="hover:underline" title={scan.rawText}>
                                        {scan.rawText}
                                    </Link>
                                </TableCell>
                                <TableCell className="capitalize">{scan.inputType}</TableCell>
                                <TableCell>
                                    <Badge variant={riskLevelVariant[scan.riskLevel]} className={riskLevelClass[scan.riskLevel]}>
                                        {scan.riskLevel}
                                    </Badge>
                                </TableCell>
                                <TableCell>{scan.riskScore}</TableCell>
                                <TableCell className="max-w-sm truncate" title={getTopReason(scan)}>{getTopReason(scan)}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
};

export default function ScanPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<ScanResult[] | null>(null);
  const { user } = useUser();
  const db = useFirestore();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      inputType: 'email',
      text: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setError(null);
    setResults(null);

    if (!user || !db) {
      setError('You must be logged in to perform a scan.');
      setIsLoading(false);
      return;
    }

    const { results: reports, error: actionError } = await analyzeContent({ ...values, userId: user.uid });

    if (actionError) {
      setError(actionError);
      setIsLoading(false);
      return;
    }
    
    if (reports) {
        try {
            const savedScanResults: ScanResult[] = [];
            for (const report of reports) {
                const dataToSave = {
                    ...report,
                    userId: user.uid,
                    createdAt: serverTimestamp(),
                };

                const docRef = await addDoc(collection(db, "users", user.uid, "scans"), dataToSave);
                
                savedScanResults.push({
                    ...report,
                    id: docRef.id,
                    userId: user.uid,
                    createdAt: new Date().toISOString(),
                });
            }
            setResults(savedScanResults);
        } catch (e: any) {
            console.error("Error saving scan results:", e);
            setError(e.message || 'Failed to save scan results to your history.');
        }
    }

    setIsLoading(false);
  }

  return (
    <div className="container mx-auto max-w-7xl">
      <h1 className="text-3xl font-bold mb-6">New Scan</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div>
          <Card>
            <CardHeader>
              <CardTitle>Analysis Input</CardTitle>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <FormField
                    control={form.control}
                    name="inputType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Input Type</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select an input type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="email"><div className="flex items-center gap-2"><Mail className="h-4 w-4"/> Email</div></SelectItem>
                            <SelectItem value="sms"><div className="flex items-center gap-2"><MessageSquare className="h-4 w-4"/> SMS</div></SelectItem>
                            <SelectItem value="url"><div className="flex items-center gap-2"><LinkIcon className="h-4 w-4"/> URL</div></SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="text"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Content</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Paste one or more suspicious emails, SMS, or URLs here, separated by new lines..."
                            className="min-h-[200px] resize-y"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Analyzing...</> : 'Analyze'}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>
        
        <div className="lg:col-span-2 flex flex-col space-y-8">
            {isLoading && (
                 <Card className="flex flex-col items-center justify-center min-h-[400px]">
                    <CardContent className="text-center">
                        <Bot className="h-16 w-16 mx-auto text-primary animate-pulse"/>
                        <p className="text-lg mt-4 font-semibold">AI is analyzing...</p>
                        <p className="text-muted-foreground">This may take a moment.</p>
                    </CardContent>
                 </Card>
            )}
            {error && (
                <Card className="flex flex-col items-center justify-center min-h-[400px] border-destructive">
                    <CardContent className="text-center">
                        <AlertTriangle className="h-16 w-16 mx-auto text-destructive"/>
                        <p className="text-lg mt-4 font-semibold">Analysis Failed</p>
                        <p className="text-muted-foreground">{error}</p>
                    </CardContent>
                </Card>
            )}
            {results && <BatchResultsTable scans={results} />}
        </div>
      </div>
    </div>
  );
}
