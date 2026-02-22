import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, BarChart, History, MessageCircle } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Logo } from '@/components/Logo';

const features = [
  {
    icon: <CheckCircle className="h-8 w-8 text-primary" />,
    title: 'Comprehensive Risk Reports',
    description: 'Get detailed reports including risk scores, confidence levels, and clear explanations.',
  },
  {
    icon: <BarChart className="h-8 w-8 text-primary" />,
    title: 'URL & Text Analysis',
    description: 'Our AI analyzes email/SMS content and URLs for suspicious patterns and flags.',
  },
  {
    icon: <History className="h-8 w-8 text-primary" />,
    title: 'Attacker Goal Identification',
    description: 'Understand the motives behind the attack, from credential theft to financial fraud.',
  },
  {
    icon: <MessageCircle className="h-8 w-8 text-primary" />,
    title: 'Scan History & Analytics',
    description: 'Track your past scans and view insightful analytics on detected threats.',
  },
];

export default function Home() {
  const heroImage = PlaceHolderImages.find((img) => img.id === 'hero');

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center">
          <div className="mr-4 flex">
            <Link href="/" className="mr-6">
              <Logo />
            </Link>
          </div>
          <div className="flex flex-1 items-center justify-end space-x-2">
            <nav className="flex items-center space-x-2">
              <Button asChild variant="ghost">
                <Link href="/login">Log In</Link>
              </Button>
              <Button asChild>
                <Link href="/signup">Sign Up</Link>
              </Button>
            </nav>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="relative w-full py-20 md:py-32 lg:py-40">
          <div className="container grid grid-cols-1 gap-12 lg:grid-cols-2">
            <div className="flex flex-col justify-center space-y-6">
              <h1 className="text-4xl font-extrabold tracking-tighter sm:text-5xl md:text-6xl lg:text-7xl">
                Stay Ahead of Phishing Threats with{' '}
                <span className="text-primary">PhishGuard AI</span>
              </h1>
              <p className="max-w-[600px] text-lg text-muted-foreground md:text-xl">
                Analyze emails, SMS, and URLs with our advanced AI to detect and understand phishing attacks before they cause harm.
              </p>
              <div className="flex flex-col space-y-2 sm:flex-row sm:space-x-4 sm:space-y-0">
                <Button asChild size="lg" className="text-lg">
                  <Link href="/signup">Try Scan for Free</Link>
                </Button>
              </div>
            </div>
            <div className="relative flex items-center justify-center">
              {heroImage && (
                <Image
                  src={heroImage.imageUrl}
                  alt={heroImage.description}
                  width={600}
                  height={400}
                  className="rounded-xl shadow-2xl"
                  data-ai-hint={heroImage.imageHint}
                />
              )}
               <div className="absolute -inset-4 z-[-1] rounded-2xl bg-primary/10 blur-2xl"></div>
            </div>
          </div>
        </section>

        <section id="features" className="w-full bg-secondary py-20 md:py-32">
          <div className="container">
            <div className="mx-auto mb-12 max-w-2xl text-center">
              <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl">
                Powerful Features to Keep You Safe
              </h2>
              <p className="mt-4 text-muted-foreground">
                PhishGuard AI offers a suite of tools to demystify digital threats.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
              {features.map((feature) => (
                <Card key={feature.title} className="text-center">
                  <CardHeader>
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                      {feature.icon}
                    </div>
                    <CardTitle className="mt-4">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">{feature.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t py-6">
        <div className="container flex flex-col items-center justify-between gap-4 md:flex-row">
          <Link href="/">
            <Logo />
          </Link>
          <p className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} PhishGuard AI. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
