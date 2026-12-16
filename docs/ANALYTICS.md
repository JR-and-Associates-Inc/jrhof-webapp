# Measurement

How jrhof.org measures visits and outcomes, which event names the site sends, what counts as a conversion, and what to check. Account IDs beyond the public tag IDs, access roles and dashboards belong in the organization's private runbook, not here.

## Loaders: one per tool

- **Google Tag Manager `GTM-WGDF4SBN`** is loaded by `src/components/BaseLayout.astro` and is the only Google loader. It loads a moment after the page so the tags don't slow the first screen on phones: on the visitor's first scroll, tap, click or key press, when `jrhofTrack()` pushes an event, or 3.5 seconds after the page's `load` event, whichever comes first (December 16, 2026). Events pushed before then wait in `dataLayer` and GTM sends them on load. The trade-off: a visitor who leaves within about 3.5 seconds without touching the page sends no GA4 page view, and a same-tab click in that window (such as a Donate link) can be lost. GA4 (`G-VYQQ5E7ZHM`) and the Google Ads tag (`AW-17438185594`) are configured inside GTM. Never add `gtag`, GA4 or Ads snippets to the code, and never enable Google tools in Cloudflare Zaraz.
- **Cloudflare Web Analytics** is injected automatically by Cloudflare (dashboard-managed); don't add the beacon by hand.
- **Microsoft Clarity** (`v8l2xfpqpy`) loads only through GTM, from a tag guarded by the "Guard | Non-prod hostname" exception so it never runs on preview or local hosts (ADR-018). Never hard-code the Clarity snippet in the site or load it through Zaraz. Containers around Zeffy embeds carry `data-clarity-mask="true"`; keep the Clarity project's masking mode at Balanced or Strict.
- `public/_headers` allows exactly the endpoints these tools need. Every policy's `connect-src` includes `https://ad.doubleclick.net` for Google Ads conversion pings and `https://stats.g.doubleclick.net` for GA4's Google signals hit; the audit checks each one. Extend the CSP only for an approved tool.

## Event names the site sends

The site pushes events into `dataLayer` through `jrhofTrack()` and the `trackingAttrs()` link helper in `src/config/site.ts`. Names are snake_case `object_action`. Link events and their parameters must be on the allowlist in `scripts/audit-launch-readiness.mjs`; add a new one there, here, and in GTM in the same change.

| Event | When | Conversion? |
|---|---|---|
| `donation_complete` | The Zeffy donation embed on `/donate/` shows its thank-you screen (once per gift; `transaction_id` `zeffy-<uuid>`, `form_type: donation`, `payment_provider: zeffy`, `currency: USD`) | **Primary** |
| `registration_complete` | The Zeffy ticketing embed shows its thank-you screen (once per order; `transaction_id` `zeffy-<uuid>`, `event_slug`, `event_year`, `form_type: registration`, `payment_provider: zeffy`, `currency: USD`) | **Primary** |
| `newsletter_signup` | The lazy Zeffy newsletter embed shows its thank-you screen (once per embed; `form_type: newsletter`, `cta_location`; no name or email. Values: see [Newsletter sign-up locations](#newsletter-sign-up-locations)) | **Primary** (Ads count: One) |
| `begin_checkout` | A Zeffy form reaches its payment step (`form_type` is `registration` or `donation`) | No (diagnostic) |
| `donate_click` | Links and buttons that lead to `/donate/` | No (Secondary) |
| `event_register_click`, `golf_register_click` | Real registration buttons only, never internal navigation. Golf events send `golf_register_click`, every other event `event_register_click` (`registerClickEvent()` in `src/data/events.ts`) | See [Conversion settings](#conversion-settings) |
| `contact_click` | Real "contact us" calls to action in page content (banquet questions, donation questions, share a story) | See [Conversion settings](#conversion-settings) |
| `sponsor_inquiry` | The `/sponsor/` call to action | See [Conversion settings](#conversion-settings) |
| `umpire_signup_click` | The `/become-an-umpire/` call to action, which opens CHSBUA's sign-up form for new high school umpires (`partner: CHSBUA`, `cta_location: become_umpire_page`) | See [Conversion settings](#conversion-settings) |
| `email_click`, `phone_click` | `mailto:` and `tel:` links (inferred automatically) | See [Conversion settings](#conversion-settings) |
| `nav_click` | Header and footer navigation links to `/contact/`, with `link_context` `header_nav` or `footer_nav` | No |
| `banquet_info_click`, `external_partner_click`, `inductee_profile_click` | Navigation and outbound links. Links inside a biography use `link_context: biography`. | No |
| `inductee_search`, `gallery_open`, `gallery_close`, `gallery_next`, `gallery_previous`, `gallery_share`, `gallery_fullscreen` | Archive search and the photo viewer | No |

Allowed link parameters: `link_text`, `destination_url`, `link_context`, `cta_location`, `donation_type`, `event_name`, `partner`, `inductee_name`. Never send personal data.

### Newsletter sign-up locations

`newsletter_signup` carries the `cta_location` of the page the sign-up sat on (the `context` prop of `NewsletterSignup.astro`):

| `cta_location` | Page |
|---|---|
| `home` | `/` |
| `donate` | `/donate/` |
| `events_hub`, `banquet_index`, `golf_index`, `events_archive` | `/events/`, the banquet and golf program pages, `/events/archive/` |
| The event's `id`, such as `banquet-2026` or `golf-2026` | Each past or upcoming event page except the 2027 banquet |
| `become_umpire` | `/become-an-umpire/` (after the CHSBUA button) |
| `inductees` | `/inductees/` |
| `inductee_profile` | Every inductee profile |
| `sponsor` | `/sponsor/` (after the sponsor inquiry button) |
| `about` | `/about/` |

The 2027 banquet page and its register page carry no sign-up.

`page_view`, `first_visit`, `user_engagement`, `scroll` and `session_start` are never key events or Ads conversions.

## Zeffy conversions (registration and donation)

Zeffy forms run inside an iframe on `www.zeffy.com`, so GTM can't see a registration or a gift, and Zeffy's own Google Analytics integration only counts visits. `src/lib/zeffyTracking.ts` listens for Zeffy's `zeffy-embed:*` messages (only from `https://www.zeffy.com` and from a Zeffy frame inside a `ZeffyEmbed` wrapper on the page) and pushes `begin_checkout` plus the form's conversion: `registration_complete` on the register page, `donation_complete` on `/donate/`, `newsletter_signup` from the "Stay in the loop" sign-up (no payment step, so no `begin_checkout`, provider, currency or `transaction_id`). Each embed on a page has its own tracker.

- Messages recorded from the live donation embed (October 12, 2026): `zeffy-embed:connected`, then `step-changed` with `step: pushMonthly` (the monthly upsell, ignored) and `step: payment` (`begin_checkout`). The thank-you messages (`zeffy-embed:thank-you-page-shown` / `thank-you-animation-shown`) are the ones the ticketing form sends; confirm them on the donation form with the first real gift.
- Zeffy's v2 embed script (read October 12, 2026) handles six message types: `connected`, `loading`, `resized`, `step-changed`, `thank-you-animation-shown` and `thank-you-page-shown`. The newsletter form sends `connected` on load; its completion message is assumed to be the thank-you pair and must be confirmed with the first real sign-up.
- The newsletter embed is lazy: nothing loads from Zeffy until the sign-up is within 200px of the screen or its button is clicked.
- No amount is available, so set a default value on each Google Ads conversion action. Every completed form counts, including pay-by-check, $0 and fully discounted orders.
- `/donate/` has no link to Zeffy's full-page form, so every gift stays in the counted embed. Banquet orders on Zeffy's full-page checkout (the Apple Pay / Google Pay link) never return to jrhof.org and are not counted; that link is tracked only as `external_partner_click`. The same goes for the "Form not loading? Open the registration form on Zeffy" link under every registration embed, which sends `external_partner_click` with `link_context: zeffy_form_not_loading`; `destination_url` names the form.
- Off `jrhof.org` the bridge sends `begin_checkout_test`, `registration_complete_test`, `donation_complete_test` and `newsletter_signup_test`, so previews never count as conversions.
- Zeffy is the financial record for gifts and orders; Stripe's dashboard still holds monthly gifts that began there before October 2026.

`node scripts/test-zeffy-tracking.mjs` (part of `npm test`) covers this behavior.

## Conversion settings

One row per event: whether it is a GA4 key event and how Google Ads counts it. This is the target once the owner approves and applies the pending dashboard checklist (newsletter, Zeffy donations, Clarity through GTM). Rows the checklist doesn't change keep the setting recorded on October 3, 2026. Dashboards drift, so check Google Ads Goals before relying on a row. All Ads conversions are GA4 imports; don't add native Ads conversion tags as well, or counts double.

| Event | GA4 key event | Google Ads | Count |
|---|---|---|---|
| `donation_complete` | Yes | **Primary**, default value | Every |
| `registration_complete` | Yes | **Primary**, default value | Every |
| `newsletter_signup` | Yes | **Primary** | One |
| `sponsor_inquiry`, `email_click`, `phone_click` | Yes | Primary | One |
| `umpire_signup_click` | Yes | **Primary** (the conversion for the `Become an umpire` ad group; the form itself is on CHSBUA's site, so the click is the last step the site can see) | One |
| `event_register_click` | Yes | Primary (interim, until `registration_complete` records steadily) | One |
| `golf_register_click` | Yes | **Primary** (2027 registration is open; set December 13, 2026 as the `Seasonal | Golf Tournament` campaign's own goal, not an account-default goal) | One |
| `contact_click` | Yes | **Secondary** | One |
| `donate_once_click`, `donate_monthly_click` | Remove | No longer sent (donations moved to Zeffy, ADR-019); Ads actions removed December 15, 2026 | — |
| `begin_checkout`, `nav_click`, `donate_click`, `banquet_info_click`, `external_partner_click`, `inductee_profile_click`, gallery and search events | No | Not imported | — |
| `purchase` | Yes, but GA4 won't let it be unmarked; the site never sends it, so it stays empty | Not imported | — |
| Any `*_test` name, `page_view`, `first_visit`, `user_engagement`, `scroll`, `session_start`, `form_submit` | Never | Never | — |

**Google Ads today (recorded December 15, 2026; the table above is still the target).** The account has never recorded a conversion; every active action shows "Awaiting conversions". Primary actions: `donation_complete`, `registration_complete`, `donate_click`, `event_register_click`, `umpire_signup_click`, `email_click`, `phone_click` and `sponsor_inquiry` in the account-default goals, `newsletter_signup` (goal Sign-up), plus `inductee_profile_click` (Engagement goal, which no campaign uses) and `golf_register_click` (used only by the golf campaign's own goals, which also include Sign-up). `contact_click` is Secondary. On December 15, 2026 `newsletter_signup` was marked a GA4 key event and imported into Ads as **Primary**, and the `donate_once_click` and `donate_monthly_click` actions were removed. GA4 had not yet received `newsletter_signup` in the 28 days to December 15, 2026; the sign-up has been on the ad landing pages since PR #106 (December 13, 2026). On December 15, 2026 `donate_click`, `donate_once_click`, `donate_monthly_click` and `inductee_profile_click` were unmarked as GA4 key events, so the `donate_click` and `inductee_profile_click` Ads actions stop receiving data. GA4 records `registration_complete` and `golf_register_click`, so the site's tracking works; the missing conversions are on ad visits, which numbered 1 click from 9 impressions in the 30 days to December 14, 2026.

**GTM conventions.** Each site event GA4 should receive has a `GA4 | Event | <name>` tag fired by a `CE | <name>` custom-event trigger limited to Page Hostname `jrhof.org`, so preview hosts never send data. The October 3, 2026 record says live GTM version 12 has such tags for `registration_complete`, `donation_complete`, `golf_register_click` and `sponsor_inquiry`. On December 15, 2026 the container also has `GA4 | Event | newsletter_signup` and `GA4 | Event | umpire_signup_click`, with no unpublished workspace changes. A GA4 tag for `nav_click` is optional.

**Watch the conversion rate.** Google says clicks shouldn't nearly equal conversions. If the account conversion rate climbs toward the click count, demote the interim click conversions to Secondary first.
**Stripe.** Deactivate every Payment Link now that the Zeffy donation page is live (don't cancel existing monthly gifts without the owner's decision).


## Google Ad Grants

Ad Grants requires accurate conversion tracking with at least one meaningful conversion a month. Keep the account compliant: account CTR at or above 5%, no keywords with Quality Score 1–2 and no single-word keywords, at least two ad groups per campaign with at least two ads each, and sitelinks. Ads land on substantive `jrhof.org` pages. Check Google's current Ad Grants policy before relying on a threshold. Live campaigns (recorded December 15, 2026), all Search. On December 13, 2026 all five were switched from Maximize conversions to **Maximize clicks**. Google's Ad Grants policy requires conversion-based Smart bidding for accounts created after April 22, 2019, says an account can begin on Maximize clicks while it gathers data, and may change a non-compliant bid strategy automatically; check the policy before leaving it there. Daily budgets total $479, above the grant's $329/day cap, so Google spends at most the cap.

- `Evergreen | Awareness`: Colorado, "Presence" location option, phrase and exact match only. $100/day. Most keywords in the Inductee names ad group are "Not eligible: Low search volume". Its two ads were rated Poor until December 15, 2026, when headlines naming 2026 and 2027 inductees (from `src/data/inductees.json`) brought both to Average. Use only facts from the site in inductee ad copy.
- `Evergreen | Donations`: United States, "Presence" location option, phrase and exact match only. $100/day.
- `Evergreen | Become an Umpire`: Colorado. Lands on `/become-an-umpire/`. $50/day.
- `Seasonal | Induction Banquet`: Colorado, through January 29, 2027. $129/day.
- `Seasonal | Golf Tournament`: Colorado, $100/day, added December 3, 2026 for the June 26, 2027 Umpire's Cup at Applewood Golf Club. Own goals (`golf_register_click`) and the shared negative list `Shared | Negatives | Core`. Ad groups `Charity golf Colorado` and `Umpire's Cup and sponsors`, two responsive search ads each since December 15, 2026. On that date the sponsors ad group's 9 original keywords were all low search volume, so four phrase-match keywords with US monthly searches in Keyword Planner were added: `golf tournament sponsorship`, `golf event sponsorship`, `sponsor a hole at a golf tournament` and `golf tournaments denver`. Golf ad copy comes from the 2027 event in `src/data/events.ts`; update the ads when that event changes.

Account-level sitelinks: Donate, Meet the Inductees, Induction Banquet, Golf Tournament, About JRHOF and Contact Us. Of 438 enabled or paused keywords, 99 were eligible on December 15, 2026; the rest were "Not eligible: Low search volume". Separate seasonal campaigns keep at least two ad groups each, and older campaigns are paused, not deleted. JRHOF does not use AdSense; don't add `ads.txt` or AdSense code.

## Checks

**After a deploy that touches layout or links:** load `/` in a clean browser, scroll or wait 4 seconds, and confirm exactly one `gtm.js` load, one GA4 page view per navigation, and no CSP "Refused" errors for Google, Cloudflare or Clarity domains.

**After any GTM publish:** use GTM Preview on `/`, `/donate/`, one inductee page and one event page. Each event fires its tag once with its parameters, nothing fires twice, and nothing fires on a `workers.dev` preview host. The Clarity tag fires once per page on `jrhof.org` and never on a preview host.

**Monthly:**
- Google Ads Goals: no page-view-type actions in Primary; no "Misconfigured" actions; at least one real conversion recorded.
- GA4 key events: only the events marked Yes in [Conversion settings](#conversion-settings) accrue.
- Compare `donation_complete` with Zeffy's donations and `registration_complete` with Zeffy's orders; investigate if GA4 records less than about 75%.
- Ad Grants compliance numbers above.

**If something breaks:**
- *Double page views:* a second loader was added (hard-coded tag, Zaraz, a second GA4 config tag in GTM). Remove it; never "fix" by filtering.
- *Conversion rate over 100% or Ads "Misconfigured":* someone imported or starred an automatic event. Unstar it in GA4 and set the Ads action to Secondary or remove it.
- *Events stop while traffic continues:* check the latest GTM version, the CSP in `public/_headers`, and that `BaseLayout.astro` still loads GTM once.
- *A campaign at 0 impressions for 7 days:* check ad approval, keyword status, bid strategy (Maximize Conversions starves without conversions), CTR compliance and budget.
  - While the account has no recorded conversions, Google labels every campaign "Conversion tracking setup is incomplete" and limits how often the ads serve: Maximize conversions bids low and loses most eligible impressions on ad rank. The fix is a real conversion from an ad visitor (a counted sign-up, gift or registration), not a settings change. Don't switch bid strategies or re-create conversion actions to clear the label.
