import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";

export default function FeedbackPage() {
  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Submit Feedback</CardTitle>
        <CardDescription>
          Your feedback helps us improve PhishGuard AI. Let us know if a scan result was accurate.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="scan-id">Scan ID</Label>
            <Input id="scan-id" placeholder="Enter the Scan ID from your history" />
          </div>
          <div className="space-y-2">
            <Label>Was this scan result correct?</Label>
            <RadioGroup defaultValue="correct" className="flex gap-4">
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="correct" id="r1" />
                <Label htmlFor="r1">Yes, it was a true phishing attempt.</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="incorrect" id="r2" />
                <Label htmlFor="r2">No, this was a false positive.</Label>
              </div>
            </RadioGroup>
          </div>
          <div className="space-y-2">
            <Label htmlFor="notes">Additional Notes (Optional)</Label>
            <Textarea id="notes" placeholder="Provide any extra details here..." />
          </div>
          <Button type="submit">Submit Feedback</Button>
        </form>
      </CardContent>
    </Card>
  );
}
