// Every article on the blog, in the order the blog index lists them. Also used for the share images.
export interface Post {
  slug: string;
  title: string;
  description: string;
  date: string;
  readTime: string;
  tag: string;
}

export const posts: Post[] = [
  { slug: 'sprint-planning-meeting', title: 'Sprint Planning Meeting Guide', description: 'How long sprint planning should be, the three topics, and an agenda to copy.', date: '2027-01-02', readTime: '6 min', tag: 'Template' },
  { slug: 'employee-cost-to-revenue-ratio', title: 'Employee Cost to Revenue Ratio', description: 'The formula, what to include, a worked example and how to read the result.', date: '2027-01-01', readTime: '6 min', tag: 'Analysis' },
  { slug: 'focus-time-calendar', title: 'Focus Time in Outlook and Google', description: 'How to set up focus time in Google Calendar, Outlook and Teams, and keep it free.', date: '2026-12-31', readTime: '6 min', tag: 'Guide' },
  { slug: 'kickoff-meeting-agenda', title: 'Kickoff Meeting Agenda', description: 'A 60-minute project kickoff agenda, what to cover, and how to run it well.', date: '2026-12-30', readTime: '6 min', tag: 'Template' },
  { slug: 'meeting-etiquette', title: 'Meeting Etiquette: 12 Rules', description: 'Rules for attendees before, during and after a meeting, plus virtual meeting etiquette.', date: '2026-12-29', readTime: '6 min', tag: 'Guide' },
  { slug: 'how-to-write-meeting-notes', title: 'How to Write Meeting Notes', description: 'What to capture, what to leave out, and templates for notes and formal minutes.', date: '2026-12-28', readTime: '6 min', tag: 'Template' },
  { slug: 'zoom-fatigue', title: 'Zoom Fatigue: What Research Says', description: 'The four causes, who it hits hardest, and the fixes that studies support.', date: '2026-12-27', readTime: '6 min', tag: 'Research' },
  { slug: 'salary-to-hourly-rate', title: 'Salary to Hourly Rate', description: 'What $50k, $60k, $80k and $100k a year are per hour, with the formula and hours by country.', date: '2026-12-26', readTime: '5 min', tag: 'Guide' },
  { slug: 'how-to-run-a-standup-meeting', title: 'How to Run a 15-Minute Stand-Up', description: 'A format that fits in 15 minutes, rules that keep it short, and daily vs weekly.', date: '2026-12-25', readTime: '6 min', tag: 'Playbook' },
  { slug: 'one-on-one-meeting-agenda', title: 'One-on-One Meeting Agenda', description: 'A 30-minute template for managers, questions beyond status, and how often to meet.', date: '2026-12-24', readTime: '6 min', tag: 'Template' },
  { slug: 'how-to-decline-a-meeting', title: 'How to Decline a Meeting Politely', description: 'Copy-ready decline messages, plus the steps in Outlook and Google Calendar.', date: '2026-12-23', readTime: '6 min', tag: 'Template' },
  { slug: 'ai-meeting-notes-cost', title: 'What AI Note Takers Cost per User', description: 'Otter, Fireflies, Fathom, Read AI, Notion, Copilot and Gemini prices, and when a seat pays off.', date: '2026-12-22', readTime: '6 min', tag: 'Pricing' },
  { slug: 'too-many-meetings-at-work', title: 'Too Many Meetings at Work?', description: 'Measure your week, decline politely, protect focus time and make the cost visible.', date: '2026-12-21', readTime: '6 min', tag: 'Guide' },
  { slug: 'how-many-hours-of-meetings-is-normal', title: 'How Many Hours of Meetings Is Normal?', description: 'What studies measured for workers, managers and executives — and when it is too much.', date: '2026-12-21', readTime: '6 min', tag: 'Data' },
  { slug: 'shopify-meeting-cost-calculator', title: "Shopify's Meeting Cost Calculator", description: 'Shopify deleted recurring meetings, then priced every invite. What it teaches.', date: '2026-12-20', readTime: '6 min', tag: 'Case study' },
  { slug: 'how-long-should-a-meeting-be', title: 'How Long Should a Meeting Be?', description: 'Lengths by meeting type, and why 25 and 50 minutes beat 30 and 60.', date: '2026-12-19', readTime: '6 min', tag: 'Guide' },
  { slug: 'how-much-do-meetings-cost', title: 'How Much Do Meetings Really Cost?', description: 'Unnecessary meetings cost about $25,000 per employee a year, one study estimates.', date: '2026-02-14', readTime: '5 min', tag: 'Data' },
  { slug: 'one-on-one-meeting-cost', title: 'The Real Cost of One-on-One Meetings', description: "One-on-ones are the priciest meeting per person — and cutting them backfires.", date: '2026-02-19', readTime: '5 min', tag: 'Analysis' },
  { slug: 'meeting-cost-by-industry', title: 'Meeting Costs by Industry', description: 'Worked examples for tech, finance, healthcare, consulting and education.', date: '2026-02-18', readTime: '6 min', tag: 'Data' },
  { slug: 'meeting-roi', title: 'Meeting ROI: Was It Worth the Money?', description: 'Every meeting has a cost. Very few teams measure the return.', date: '2026-02-17', readTime: '5 min', tag: 'Framework' },
  { slug: 'manager-meeting-cost', title: "What a Manager's Meetings Cost", description: 'Managers carry the heaviest meeting loads. Here is what those hours cost.', date: '2026-02-16', readTime: '5 min', tag: 'Data' },
  { slug: 'meeting-agenda-template', title: 'The Agenda That Saves Money', description: 'A stated outcome and time boxes keep meetings short. Here is the format.', date: '2026-02-15', readTime: '5 min', tag: 'Template' },
  { slug: 'meeting-cost-per-minute', title: 'Your Meeting Burns $8/Minute', description: 'Total cost feels abstract. Per-minute cost changes behavior.', date: '2026-02-14', readTime: '4 min', tag: 'Psychology' },
  { slug: 'how-to-run-shorter-meetings', title: 'How to Run 25-Minute Meetings', description: 'The 30-minute default is arbitrary. 25 minutes accomplishes more.', date: '2026-02-13', readTime: '4 min', tag: 'Playbook' },
  { slug: 'all-hands-meeting-cost', title: 'The All-Hands: Most Expensive Hour', description: 'A 200-person all-hands costs $10,000/hour. Is yours worth it?', date: '2026-02-12', readTime: '5 min', tag: 'Analysis' },
  { slug: 'meeting-culture-audit', title: 'Audit Your Meeting Culture in One Week', description: 'Go from too many meetings to exact numbers and fixes.', date: '2026-02-11', readTime: '6 min', tag: 'Guide' },
  { slug: 'meetings-vs-async-tools', title: 'Meetings vs. Async Tools: ROI Compared', description: 'A $150 meeting vs a $15 Slack thread. The math is not close.', date: '2026-02-10', readTime: '5 min', tag: 'Comparison' },
  { slug: 'meeting-cost-by-company-size', title: 'Meeting Cost by Company Size', description: 'From 5-person startups to 10,000-person enterprises — with exact calculations.', date: '2026-02-13', readTime: '6 min', tag: 'Analysis' },
  { slug: 'could-this-meeting-have-been-an-email', title: 'Could This Have Been an Email?', description: 'A decision framework for when meetings are necessary vs. burning money.', date: '2026-02-12', readTime: '4 min', tag: 'Framework' },
  { slug: 'reduce-meeting-costs', title: '7 Ways to Cut Meeting Costs', description: '7 practical strategies to reduce meeting bloat this quarter.', date: '2026-02-11', readTime: '5 min', tag: 'Strategy' },
  { slug: 'standup-meeting-cost', title: 'Your Daily Standup Cost Per Year', description: '15 minutes × 240 days. The number gets uncomfortable fast.', date: '2026-02-10', readTime: '4 min', tag: 'Calculator' },
  { slug: 'fully-loaded-employee-cost', title: 'Fully Loaded Employee Cost', description: 'Your employees cost 1.25-1.4× their base salary. Here is the true rate.', date: '2026-02-09', readTime: '5 min', tag: 'Guide' },
  { slug: 'time-spent-in-meetings-statistics', title: 'Meeting Statistics 2026', description: 'How much time does the average worker spend in meetings? Key data.', date: '2026-02-08', readTime: '5 min', tag: 'Data' },
  { slug: 'meeting-free-days', title: 'Meeting-Free Days Work', description: 'One study found a meeting-free day lifted reported productivity 35%.', date: '2026-02-07', readTime: '5 min', tag: 'Strategy' },
  { slug: 'context-switching-cost-meetings', title: 'The Context Switching Tax', description: 'Interrupted work took about 23 minutes to resume in one study. Add that in.', date: '2026-02-06', readTime: '4 min', tag: 'Research' },
  { slug: 'cancel-recurring-meetings', title: 'Cancel Recurring Meetings', description: 'How to identify and justify cutting meetings — with data that works.', date: '2026-02-05', readTime: '4 min', tag: 'Playbook' },
  { slug: 'zoom-meeting-cost', title: 'The True Cost of Zoom Meetings', description: 'The salary cost of video calls dwarfs the subscription by hundreds of times.', date: '2026-02-04', readTime: '4 min', tag: 'Analysis' },
];
