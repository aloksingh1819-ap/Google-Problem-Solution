import type { Email } from '@/types/email';

export interface SampleEmail {
  sender: string;
  sender_email: string;
  subject: string;
  body: string;
  received_at: string;
}

export const SAMPLE_EMAILS: SampleEmail[] = [
  {
    sender: 'Sarah Chen',
    sender_email: 'sarah.chen@techcorp.com',
    subject: 'URGENT: Q4 Budget Review - Action Required by Friday',
    body: `Hi team,

I hope this message finds you well. I'm writing to flag an urgent matter regarding our Q4 budget review that needs immediate attention.

We need to finalize the Q4 departmental budget before the board meeting next Monday. The executive team has requested that all department heads submit their revised budget proposals by this Friday, November 15th at 5 PM EST.

Please review the attached spreadsheet and complete the following tasks:
1. Update your department's projected expenses for Q4
2. Submit your revised headcount projections
3. Provide justification for any budget variances greater than 10%
4. Sign off on the final numbers

This is a hard deadline — late submissions will not be included in the board presentation. If you have any questions, please reach out to me directly today.

The board meeting is scheduled for Monday, November 18th at 2 PM in Conference Room A. Please make sure to attend.

Thank you for your prompt attention to this critical matter.

Best regards,
Sarah Chen
VP of Finance`,
    received_at: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
  },
  {
    sender: 'GitHub Security',
    sender_email: 'noreply@github.com',
    subject: 'Security Alert: Unusual Sign-in Activity Detected',
    body: `We detected unusual sign-in activity on your GitHub account.

Someone attempted to sign in to your account from a new location in Lagos, Nigeria. If this was you, you can disregard this email. If not, please secure your account immediately.

IP Address: 41.58.12.34
Location: Lagos, Nigeria
Time: November 12, 2024 at 3:42 AM UTC

To secure your account, please review your recent activity and enable two-factor authentication if you haven't already.

If you did not attempt to sign in, we recommend resetting your password immediately.

Thanks,
The GitHub Team`,
    received_at: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
  },
  {
    sender: 'Amazon Rewards',
    sender_email: 'rewards@amaz0n-prize.win',
    subject: 'CONGRATULATIONS! You\'ve WON a FREE iPhone 15 Pro Max!',
    body: `Dear Valued Customer,

CONGRATULATIONS! You have been selected as our lucky winner of a FREE iPhone 15 Pro Max worth $1,099!

This is a limited-time offer. Act now and claim your prize before it expires! Click the link below to verify your identity and claim your reward:

http://bit.ly/claim-iphone-prize-now

You must confirm your shipping details within 24 hours or your prize will be forfeited. This is 100% free, no strings attached!

To complete the claim process, please provide:
- Your full name and address
- Your phone number
- A small processing fee of $5.99 via wire transfer

Don't miss out on this amazing opportunity!

Click here: http://bit.ly/claim-iphone-prize-now

This is not spam. You are receiving this because you were selected as a winner.

Best regards,
Amazon Rewards Team`,
    received_at: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
  },
  {
    sender: 'Marcus Johnson',
    sender_email: 'marcus.j@designstudio.io',
    subject: 'Re: Project Phoenix - Design Feedback & Next Steps',
    body: `Hey,

Thanks for sending over the latest mockups for Project Phoenix. I've reviewed everything and I'm really impressed with the direction you've taken — the new color palette looks fantastic and the typography choices are spot on.

I have a few pieces of feedback:
1. The hero section could use more whitespace — it feels a bit cramped on mobile
2. Can we try a slightly darker shade for the CTA buttons?
3. The navigation should collapse into a hamburger menu below 768px

Other than that, great work! Could you please make these revisions and send an updated version by Wednesday? I'd like to present this to the client during our meeting on Thursday at 10 AM.

Also, I've scheduled a design review meeting for Thursday, November 14th at 10 AM on Zoom. The meeting should take about 1 hour. Please join 5 minutes early so we can do a quick tech check.

Looking forward to seeing the updates!

Marcus`,
    received_at: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
  },
  {
    sender: 'TechCrunch Newsletter',
    sender_email: 'newsletter@techcrunch.com',
    subject: 'Your Weekly Tech Digest: AI Breakthroughs, Startup Funding & More',
    body: `Hi there,

Here's your weekly roundup of the top stories from the tech world:

1. OpenAI announces new multi-modal model with improved reasoning capabilities
2. Startup funding rebounds in Q3 with $42B raised across 1,200 deals
3. Apple's new M4 chip benchmarks suggest 40% performance improvement
4. Google DeepMind unveils protein-folding breakthrough for drug discovery
5. EU passes landmark AI regulation framework

This week's featured article: "How AI Is Reshaping the Modern Workplace"

To read the full stories, click the links below. No action required — this is for your information only.

If you'd like to unsubscribe, click here.

Thanks for reading!
The TechCrunch Team`,
    received_at: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(),
  },
  {
    sender: 'Priya Sharma',
    sender_email: 'priya.sharma@globaltech.com',
    subject: 'Client Onboarding - Please Review and Confirm',
    body: `Hello,

I hope you're doing well. I'm reaching out regarding the new client onboarding for Apex Industries.

We've completed the initial setup and I need you to review the following items:
- The signed service agreement (attached)
- The project timeline and milestones document
- The team allocation spreadsheet

Please review these documents and confirm that everything looks correct. If you have any concerns, we should address them before the kickoff meeting scheduled for next Tuesday at 2 PM in Meeting Room B.

Also, please make sure to:
1. Set up the client's access to our project portal
2. Schedule the weekly check-in calls
3. Send the welcome email to the client's team

The kickoff meeting will be about 45 minutes. Please prepare a brief overview of our process to share with the client.

Let me know if you have any questions.

Best,
Priya`,
    received_at: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
  },
  {
    sender: 'David Park',
    sender_email: 'd.park@university.edu',
    subject: 'Thesis Feedback - Significant Revisions Needed',
    body: `Dear Student,

I've finished reviewing your thesis draft and unfortunately, there are several significant issues that need to be addressed before we can proceed to the defense.

The main problems are:
1. The literature review is missing key references from 2023-2024 publications
2. The methodology section lacks sufficient detail on your data collection process
3. Several statistical analyses appear to have errors in the results chapter
4. The conclusion doesn't adequately address the research questions

I'm quite disappointed with the current state of the draft, as we discussed these issues in our previous meeting. You need to substantially revise the document and resubmit by December 1st.

I'm concerned about the timeline for your defense. Please schedule a meeting with me this week to discuss a revision plan. I'm available Wednesday or Thursday afternoon.

I know this is frustrating, but these revisions are necessary for the quality of your work to meet the required standard.

Regards,
Prof. David Park`,
    received_at: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(),
  },
  {
    sender: 'Emily Rodriguez',
    sender_email: 'emily.r@startuphub.co',
    subject: 'Great News! Series A Funding Confirmed',
    body: `Hi team,

I'm thrilled to share some exciting news — we've officially closed our Series A funding round! We raised $15M led by Sequoia Capital with participation from Andreessen Horowitz.

This is a huge milestone for all of us and a testament to the incredible work everyone has put in over the past 18 months. I'm so grateful for each and every one of you.

Here's what this means for us:
1. We'll be expanding the team — expect 20+ new hires in the next quarter
2. Product development will accelerate significantly
3. We're opening a new office in London by Q1 next year

I'd like to schedule an all-hands meeting for this Friday at 3 PM to celebrate and discuss our roadmap. The meeting will be about 1 hour. We'll have food and drinks!

Thank you all for your hard work and dedication. This is just the beginning!

With excitement,
Emily`,
    received_at: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
  },
  {
    sender: 'IRS Tax Notification',
    sender_email: 'no-reply@irs-gov-secure.us',
    subject: 'URGENT: Your Tax Return Has a Problem - Verify Now',
    body: `Dear Taxpayer,

We have detected an issue with your 2024 tax return. Your refund of $2,847.50 has been put on hold pending verification.

To resolve this issue, you must verify your identity within 48 hours by clicking the link below:

http://irs-gov-secure.us/verify-refund-now

Please provide the following to complete verification:
- Your Social Security Number
- Your bank account details for direct deposit
- A copy of your driver's license

Failure to verify within 48 hours will result in your refund being delayed indefinitely and potential legal action.

This is an official IRS communication.

IRS Tax Department`,
    received_at: new Date(Date.now() - 1000 * 60 * 60 * 30).toISOString(),
  },
  {
    sender: 'Lisa Wang',
    sender_email: 'lisa.wang@productlab.com',
    subject: 'Sprint Planning - Please Confirm Availability',
    body: `Hi everyone,

It's that time again — sprint planning for Sprint 24 is coming up. Please review the backlog items I've added and come prepared with your estimates.

The sprint planning meeting is scheduled for Monday at 10 AM in the main conference room. Please confirm your availability by end of day Friday.

Also, please make sure to:
- Update the status of your current sprint tickets
- Move any blocked items to the parking lot
- Review the sprint goal I've proposed

If you have any agenda items to add, please send them to me before the meeting.

Thanks,
Lisa`,
    received_at: new Date(Date.now() - 1000 * 60 * 60 * 36).toISOString(),
  },
  {
    sender: 'James O\'Brien',
    sender_email: 'james.obrien@cloudsys.com',
    subject: 'Re: API Integration - Question About Rate Limits',
    body: `Hey,

Quick question about the API rate limits for our integration. I was reviewing the documentation and noticed that the standard tier allows 1,000 requests per minute, but we're expecting significantly higher traffic during our launch event next week.

Is there any way to get a temporary rate limit increase for the launch period? We're expecting about 50,000 concurrent users during the first few hours.

Also, do you have any best practices for implementing retry logic with exponential backoff? I want to make sure we handle 429 responses gracefully.

Let me know what you think. We're on a bit of a tight timeline since the launch is in 5 days.

Thanks,
James`,
    received_at: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
  },
  {
    sender: 'Webinar Hub',
    sender_email: 'events@webinarhub.com',
    subject: 'You\'re Invited: Mastering AI in Product Management (Free Webinar)',
    body: `Hi there,

You're invited to a free webinar: "Mastering AI in Product Management"

Date: Thursday, November 21st
Time: 2:00 PM EST
Duration: 1 hour
Platform: Zoom

In this session, we'll cover:
- How AI is transforming product management
- Practical tools and frameworks for PMs
- Case studies from leading tech companies
- Q&A with industry experts

This is a great opportunity to level up your PM skills. Attendance is optional but highly recommended.

To register, simply click the link below. No payment required — this is a free educational event.

We hope to see you there!

The Webinar Hub Team`,
    received_at: new Date(Date.now() - 1000 * 60 * 60 * 60).toISOString(),
  },
];
