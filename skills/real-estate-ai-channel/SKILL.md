---
name: real-estate-ai-channel
description: Run a faceless real estate AI channel — from content ideation to scripting, AI avatar video production, and newsletter distribution. Use when creating real estate content for YouTube, social media, or email subscribers without showing your face, automating the full production pipeline with AI-generated avatars and voiceovers.
---

# Faceless Real Estate AI Channel

A complete production system for running a faceless real estate content channel using AI avatars, automated scripting, and newsletter distribution — no camera required.

## When to use this skill

Use this skill when the user wants to:
- Create real estate video content using an AI avatar (no on-camera talent)
- Script, produce, and schedule real estate market updates or educational videos
- Launch or run a real estate newsletter for subscribers
- Build a content pipeline from listing data / market trends → finished video or email

## Channel Content Types

| Format | Description | Typical Length |
|---|---|---|
| Market Update | Weekly stats on prices, inventory, days-on-market | 3–5 min video |
| Neighborhood Spotlight | Deep-dive on a specific area or zip code | 5–8 min video |
| Buyer/Seller Tip | Actionable advice for a stage of the transaction | 1–3 min short |
| Listing Showcase | Walk-through narrative of a featured property | 2–4 min video |
| Newsletter Digest | Curated market intel + listings for email subscribers | Email |

---

## Workflow Overview

```
Intake → Research → Script → AI Avatar Production → Distribution
```

### Step 1: Intake

Collect or confirm the details needed for this piece of content. Load the sample structure from `references/intake.json` and ask the user to fill in any missing fields.

Required fields:
- `content_type` — one of the formats in the table above
- `market` — city, metro, or zip code being covered
- `target_audience` — buyers, sellers, investors, or general public
- `key_data_points` — stats or facts to feature (prices, rates, etc.)
- `call_to_action` — what you want viewers/readers to do

### Step 2: Research

Based on intake data:
1. Identify the 3–5 most compelling data points for the chosen market and content type
2. Find a local hook — a story, trend, or surprise statistic that adds context
3. Confirm any figures with current sources before including them in script

### Step 3: Script

Write a script using this structure:

**Hook (first 5 seconds):**
> State the single most surprising or valuable insight up front. Never start with "Hey guys" or channel name intros.

**Body:**
> Deliver the 3–5 data points with brief explanations. Use plain language — avoid jargon unless the target audience is investors.

**Call to Action:**
> One clear next step (subscribe, DM, visit link, reply to email).

Script format:
- Write in first person ("I looked at 47 zip codes…")
- Target reading speed ~140 WPM for videos
- For 3-min video: ~420 words
- For newsletters: same structure, adapted to prose paragraphs

### Step 4: AI Avatar Production

Delegate to the **AI Avatar Agent** (`agents/ai-avatar-channel.md`) for video production tasks:
- Avatar selection and voice matching
- Slide / B-roll direction notes
- Final render instructions

### Step 5: Newsletter Distribution

For email content, delegate to the **Newsletter Launch SOP** (`agents/newsletter-launch.md`):
- Format the script as an email newsletter
- Include subject line, preview text, and plain-text fallback
- Schedule or send via connected ESP

---

## Quality Standards

- All stats must be dated ("as of [month year]")
- No fabricated listing data — use only figures provided in intake or confirmed via research
- Scripts must pass a plain-language check: no unexplained acronyms
- Videos: avatar lip-sync accuracy must be reviewed before publishing
- Newsletters: test send to seed list before broadcast

## Keywords

real estate channel, faceless channel, AI avatar, real estate content, market update, real estate video, real estate newsletter, property content, YouTube real estate, ai video real estate
