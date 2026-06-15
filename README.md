# Eagles Netball Club — Performance Trials Signup

Deployable Next.js project for Vercel.

## What it does

- Displays Eagles-branded trial signup form
- Includes the Eagles logo in `/public/eagles-logo.jpeg`
- Captures which trial dates the player can attend
- Emails completed forms to `eaglesnorthwood@gmail.com`
- Includes parent/guardian consent and GDPR consent

## Trial groups

### U14 / U15 / U16 County
Current Year 8 / Year 9 / Year 10  
19th & 26th June  
7.00pm–8.30pm  
Queensmead Sports Centre

### U11 / U12 / U13
Current Year 5 / Year 6 / Year 7  
19th & 26th June  
5.30pm–7.00pm  
Queensmead Sports Centre

## Deploy on Vercel

1. Create a GitHub repo and upload these files.
2. Import the repo into Vercel.
3. Add environment variables in Vercel:

```bash
RESEND_API_KEY=your_resend_api_key
TO_EMAIL=eaglesnorthwood@gmail.com
FROM_EMAIL=Eagles Trials <trials@your-verified-domain.com>
```

`FROM_EMAIL` must normally use a domain verified in Resend. For example, if you verify `eaglesnetballclub.com`, use something like:

```bash
FROM_EMAIL=Eagles Trials <trials@eaglesnetballclub.com>
```

4. Deploy.

## Local preview

```bash
npm install
npm run dev
```

Then open:

```bash
http://localhost:3000
```
