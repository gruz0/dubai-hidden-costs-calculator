# Dubai Hidden Costs Calculator

A free, browser-only calculator for the Dubai housing fee and the up-front costs of a rental that the listing price leaves out.

[Open the calculator](https://gruz0.github.io/dubai-hidden-costs-calculator/) · [Connect with Alexander Kadyrov](https://www.linkedin.com/in/alexanderkadyrov/) · [View the source](https://github.com/gruz0/dubai-hidden-costs-calculator)

![Dubai Hidden Costs Calculator showing the total needed before getting the keys](public/og-image.png)

## Why it exists

A listing says AED 80,000 a year. On the day you collect the keys you also owe a security deposit, broker commission, the DEWA deposit and connection fee, Ejari registration and possibly a district cooling deposit. After that, the 5% housing fee is added to your DEWA bill every month. None of it is a secret, but nobody shows it as one number.

It answers two questions:

- How much cash do I need before I get the keys?
- What is my real monthly cost once the housing fee is included?

## What it calculates

- First rent cheque for 1, 2, 3, 4, 6 or 12 cheques
- Security deposit: 5% of annual rent, or 10% for a furnished property
- Broker commission of 2–5% of annual rent plus 5% VAT, or none
- DEWA deposit and connection fee for an apartment or a villa
- Optional district cooling deposit
- Ejari registration
- The 5% housing fee, charged monthly on the DEWA bill, and the real monthly cost

## Data and privacy

Everything is calculated in the browser. There is no backend, no account and no database, and the figures you enter are never sent anywhere or saved.

The app uses cookie-free Umami analytics on its production host for page visits. No figures you enter are part of those events.

## Assumptions

Rates follow published 2026 Dubai figures and are listed under the calculator. These are estimates, not financial advice. The project is independent and is not affiliated with any UAE government entity, DEWA, or the Dubai Land Department.

## Run locally

```bash
bun install
bun run dev
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for project scripts, checks and deployment notes.

## About the author

I'm [Alexander Kadyrov](https://alexkadyrov.com/), a founding engineer based in Dubai with 20+ years of shipping software. I take a product from the first user conversation to production, without a manager. This calculator is an example of the kind of focused tool I like to ship: one job, real numbers, no sign-up.

**I'm open to founding engineer roles.** I'm looking for an early startup with a problem worth solving, where I own a part of the product end to end. If that's you, [email me](mailto:hi@alexkadyrov.com?subject=Founding%20engineer%20role) or message me on [LinkedIn](https://www.linkedin.com/in/alexanderkadyrov/). In the meantime I take on short projects: [book a call](https://cal.com/alexkadyrov/startups).

I'm also building [Say42](https://say42.com/?utm_source=dubai-hidden-costs-calculator&utm_medium=readme), which helps you post on social media every day, even when your week gets busy.
