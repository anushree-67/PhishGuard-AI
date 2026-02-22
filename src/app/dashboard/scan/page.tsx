'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { analyzeContent } from '@/actions/scan';
import { useState } from 'react';
import { ScanResult } from '@/lib/types';
import { AlertTriangle, Copy, FileQuestion, Flag, Bot, Loader2, Mail, MessageSquare, Link as LinkIcon, ShieldAlert, ShieldCheck, ShieldQuestion } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Separator } from '@/components/ui/separator';
import { useUser } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { CheckCircle } from 'lucide-react';

const formSchema = z.object({
  inputType: z.enum(['email', 'sms', 'url']),
  text: z.string().min(10, 'Input must be at least 10 characters.'),
});

const highlightCategories = {
  'Urgency': {
    color: 'bg-yellow-200 dark:bg-yellow-800/70',
    borderColor: 'border-yellow-400',
    label: 'Urgency',
  },
  'Threat': {
    color: 'bg-red-200 dark:bg-red-800/70',
    borderColor: 'border-red-400',
    label: 'Threat',
  },
  'Credential Request': {
    color: 'bg-orange-200 dark:bg-orange-800/70',
    borderColor: 'border-orange-400',
    label: 'Credential Request',
  },
  'Payment Request': {
    color: 'bg-blue-200 dark:bg-blue-800/70',
    borderColor: 'border-blue-400',
    label: 'Payment Request',
  },
  'Other': {
    color: 'bg-gray-200 dark:bg-gray-700/70',
    borderColor: 'border-gray-400',
    label: 'Other',
  },
} as const;

const RiskBadge = ({ level }: { level: ScanResult['riskLevel'] }) => {
    const variants = {
        'Low': {
            icon: <ShieldCheck className="h-4 w-4" />,
            variant: 'secondary',
            className: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 border-green-200 dark:border-green-700',
        },
        'Medium': {
            icon: <ShieldQuestion className="h-4 w-4" />,
            variant: 'secondary',
            className: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200 border-yellow-200 dark:border-yellow-700',
        },
        'High': {
            icon: <ShieldAlert className="h-4 w-4" />,
            variant: 'destructive',
            className: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200 border-orange-200 dark:border-orange-700',
        },
        'Critical': {
            icon: <ShieldAlert className="h-4 w-4" />,
            variant: 'destructive',
            className: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200 border-red-200 dark:border-red-700',
        },
    } as const;

  const { icon, variant, className } = variants[level] || { icon: <FileQuestion className="h-4 w-4"/>, variant: 'default' };

  return (
    <Badge variant={variant} className={`text-base gap-2 ${className}`}>
      {icon}
      <span>{level} Risk</span>
    </Badge>
  );
};

const HighlightedText = ({ text, highlights }: { text: string; highlights: ScanResult['highlightedSpans'] }) => {
  if (!highlights || highlights.length === 0) {
    return <p className="whitespace-pre-wrap">{text}</p>;
  }

  const sortedHighlights = [...highlights].sort((a, b) => a.startIndex - b.startIndex);
  let lastIndex = 0;
  const parts: JSX.Element[] = [];

  sortedHighlights.forEach((highlight, i) => {
    if (highlight.startIndex > lastIndex) {
      parts.push(<span key={`text-${i}`}>{text.substring(lastIndex, highlight.startIndex)}</span>);
    }
    
    const categoryStyle = highlightCategories[highlight.category as keyof typeof highlightCategories] ?? highlightCategories['Other'];

    parts.push(
      <TooltipProvider key={`highlight-${i}`} delayDuration={100}>
        <Tooltip>
          <TooltipTrigger asChild>
            <span className={`${categoryStyle.color} p-0.5 rounded-sm cursor-pointer`}>
              {text.substring(highlight.startIndex, highlight.endIndex)}
            </span>
          </TooltipTrigger>
          <TooltipContent>
            <p className="max-w-xs">{highlight.reason}</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
    lastIndex = highlight.endIndex;
  });

  if (lastIndex < text.length) {
    parts.push(<span key="text-end">{text.substring(lastIndex)}</span>);
  }

  return <div className="whitespace-pre-wrap leading-relaxed">{parts}</div>;
};

const HighlightLegend = () => {
    const categoriesToShow = Object.values(highlightCategories).filter(cat => cat.label !== 'Other');
    return (
      <div>
        <h3 className="font-semibold mb-2">Highlight Legend</h3>
        <div className="flex flex-wrap gap-x-4 gap-y-2">
          {categoriesToShow.map((category) => (
            <div key={category.label} className="flex items-center gap-2">
              <span className={`h-3 w-3 rounded-full ${category.color} border ${category.borderColor}`}></span>
              <span className="text-xs text-muted-foreground">{category.label}</span>
            </div>
          ))}
        </div>
      </div>
    );
};

const UrlRedirectChain = ({ redirectChain }: { redirectChain: string[] }) => {
  if (!redirectChain || redirectChain.length <= 1) {
    return null;
  }
  
  const getDomain = (url: string) => {
    try {
      return new URL(url).hostname;
    } catch {
      return url;
    }
  };

  return (
    <div className="mt-4 pt-4 border-t">
      <h4 className="text-xs font-semibold uppercase text-muted-foreground tracking-wider mb-3">Redirect Path</h4>
      <div className="flow-root">
        <ul className="-mb-8">
          {redirectChain.map((url, index) => {
            const isLast = index === redirectChain.length - 1;
            return (
              <li key={index}>
                <div className="relative pb-8">
                  {!isLast && (
                    <span className="absolute left-2.5 top-4 -ml-px h-full w-0.5 bg-border" aria-hidden="true" />
                  )}
                  <div className="relative flex items-start space-x-3">
                    <div>
                      <span className={`h-5 w-5 rounded-full bg-background border-2 flex items-center justify-center ${isLast ? 'border-primary' : 'border-muted-foreground'}`}>
                        {isLast ? (
                           <CheckCircle className="h-4 w-4 text-primary" />
                        ) : (
                          <div className="h-1.5 w-1.5 rounded-full bg-muted-foreground" />
                        )}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1 -mt-1">
                      <p className="text-sm font-semibold">{getDomain(url)}</p>
                      <p className="text-xs text-muted-foreground break-all">{url}</p>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};


export default function ScanPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ScanResult | null>(null);
  const { user } = useUser();
  const { toast } = useToast();

  const sanitizeUrl = (url: string): string => {
    try {
      const urlObj = new URL(url);
      const paramsToDelete: string[] = [];
      urlObj.searchParams.forEach((_, key) => {
        if (key.startsWith('utm_') || key === 'fbclid' || key === 'gclid') {
          paramsToDelete.push(key);
        }
      });
      paramsToDelete.forEach((key) => urlObj.searchParams.delete(key));
      return urlObj.toString();
    } catch (e) {
      // If it's not a valid URL, return the original string
      return url;
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text).then(
      () => {
        toast({
          title: 'Copied to clipboard!',
          description: 'The sanitized URL has been copied.',
        });
      },
      (err) => {
        console.error('Failed to copy: ', err);
        toast({
          variant: 'destructive',
          title: 'Copy Failed',
          description: 'Could not copy the URL to your clipboard.',
        });
      }
    );
  };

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
    setResult(null);

    if (!user) {
      setError('You must be logged in to perform a scan.');
      setIsLoading(false);
      return;
    }

    const { result, error } = await analyzeContent({ ...values, userId: user.uid });

    if (error) {
      setError(error);
    }
    if (result) {
      setResult(result);
    }
    setIsLoading(false);
  }

  const getAttackerGoalDetails = (goal: ScanResult['attackerGoal']) => {
    const goals = {
        'credentials': { icon: '🔑', text: 'Steal your login credentials (username, password).', color: 'text-red-600' },
        'money': { icon: '💰', text: 'Trick you into sending money or making a fraudulent payment.', color: 'text-green-600' },
        'otp': { icon: '📱', text: 'Obtain a One-Time Password or verification code to access your accounts.', color: 'text-orange-600' },
        'app_install': { icon: '📦', text: 'Convince you to install a malicious application on your device.', color: 'text-purple-600' },
        'unknown': { icon: '❓', text: 'The attacker\'s goal is unclear from the provided text.', color: 'text-gray-600' }
    }
    return goals[goal] || goals['unknown'];
  }

  return (
    <div className="container mx-auto max-w-7xl">
      <h1 className="text-3xl font-bold mb-6">New Scan</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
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
                            placeholder="Paste the suspicious email, SMS, or URL here..."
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
        
        <div className="flex flex-col space-y-8">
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
            {result && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-2xl">Analysis Report</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <RiskBadge level={result.riskLevel} />
                    <div className="w-full sm:w-auto flex items-center gap-4">
                        <span className="font-semibold">Risk Score: {result.riskScore}/100</span>
                        <Progress value={result.riskScore} className="w-32" />
                    </div>
                  </div>
                  <div className="text-sm text-muted-foreground">Confidence: {result.confidence}%</div>
                  
                  <Separator />

                  <div>
                    <h3 className="font-semibold mb-2">Explanation</h3>
                    <p className="text-sm">{result.explanation}</p>
                  </div>
                  
                  <Separator />

                  <HighlightLegend />

                  <Separator />

                  <div>
                    <h3 className="font-semibold mb-2">Highlighted Text</h3>
                    <Card className="p-4 bg-secondary/50">
                        <HighlightedText text={result.rawText} highlights={result.highlightedSpans}/>
                    </Card>
                  </div>
                  
                  {result.extractedUrls.length > 0 && (
                     <>
                        <Separator />
                        <div>
                            <h3 className="font-semibold mb-2">Extracted URLs ({result.extractedUrls.length})</h3>
                            <div className="space-y-4">
                            {result.extractedUrls.map((url, i) => (
                                <Card key={i} className="bg-secondary/50 overflow-hidden">
                                <CardContent className="p-4 text-sm space-y-4">
                                    <div>
                                        <h4 className="text-xs font-semibold uppercase text-muted-foreground tracking-wider mb-1">Original URL</h4>
                                        <p className="font-mono break-all text-muted-foreground text-xs">{url.originalUrl}</p>
                                    </div>
                                    
                                    <div>
                                        <h4 className="text-xs font-semibold uppercase text-muted-foreground tracking-wider mb-1">Sanitized Final URL</h4>
                                        <div className="flex items-center justify-between gap-2 p-2 rounded-md bg-background border">
                                            <p className="text-sm font-mono break-all flex-1">{sanitizeUrl(url.finalUrl)}</p>
                                            <TooltipProvider>
                                                <Tooltip>
                                                    <TooltipTrigger asChild>
                                                        <Button variant="ghost" size="icon" className="h-7 w-7 flex-shrink-0" onClick={() => handleCopy(sanitizeUrl(url.finalUrl))}>
                                                            <Copy className="h-4 w-4" />
                                                            <span className="sr-only">Copy sanitized URL</span>
                                                        </Button>
                                                    </TooltipTrigger>
                                                    <TooltipContent>
                                                        <p>Copy sanitized URL</p>
                                                    </TooltipContent>
                                                </Tooltip>
                                            </TooltipProvider>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap gap-2">
                                        <Badge variant="outline">Redirects: {url.redirectCount}</Badge>
                                        <Badge variant="outline">Lookalike Score: {url.lookalikeScore}</Badge>
                                        {url.flags.map(flag => (
                                            <Badge key={flag} variant="destructive" className="gap-1"><Flag className="h-3 w-3" />{flag}</Badge>
                                        ))}
                                    </div>
                                    
                                    <UrlRedirectChain redirectChain={url.redirectChain} />
                                </CardContent>
                                </Card>
                            ))}
                            </div>
                        </div>
                     </>
                  )}

                  <Separator />

                  <div>
                    <h3 className="font-semibold mb-2">What the Attacker Likely Wants</h3>
                    <div className="flex items-center gap-4">
                        <span className="text-4xl">{getAttackerGoalDetails(result.attackerGoal).icon}</span>
                        <p className={`font-medium ${getAttackerGoalDetails(result.attackerGoal).color}`}>{getAttackerGoalDetails(result.attackerGoal).text}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
        </div>
      </div>
    </div>
  );
}
