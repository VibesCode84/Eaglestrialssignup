
import { NextResponse } from "next/server";
import { Resend } from "resend";
import { z } from "zod";

function stringOrArrayToArray(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String);
  if (typeof value === "string") return [value];
  return [];
}

const rawSchema = z.object({
  website: z.string().optional(),
  playerName: z.string().min(2),
  schoolYear: z.string().min(1),
  trialGroup: z.enum(["older", "younger"]),
  attendanceDates: z.union([z.string(), z.array(z.string())]).optional(),
  parentName: z.string().min(2),
  parentPhone: z.string().min(6),
  parentEmail: z.string().email(),
  school: z.string().min(2),
  positions: z.string().optional(),
  level: z.string().min(1),
  experience: z.string().optional(),
  medical: z.string().optional(),
  consent: z.literal("yes"),
  gdpr: z.literal("yes"),
});

const trialGroups = {
  older: {
    label: "U14 / U15 / U16 County",
    years: "Current Year 8 / Year 9 / Year 10",
    dates: "19th & 26th June",
    time: "7.00pm–8.30pm",
    venue: "Queensmead Sports Centre",
  },
  younger: {
    label: "U11 / U12 / U13",
    years: "Current Year 5 / Year 6 / Year 7",
    dates: "19th & 26th June",
    time: "5.30pm–7.00pm",
    venue: "Queensmead Sports Centre",
  },
};

function escapeHtml(value: string | undefined) {
  return (value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = rawSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please check the form and complete all required fields." },
        { status: 400 }
      );
    }

    const data = parsed.data;

    if (data.website) {
      return NextResponse.json({ ok: true });
    }

    const attendanceDates = stringOrArrayToArray(data.attendanceDates);
    if (attendanceDates.length === 0) {
      return NextResponse.json(
        { error: "Please select which trial date(s) the player can attend." },
        { status: 400 }
      );
    }

    const resendApiKey = process.env.RESEND_API_KEY;
    const toEmail = process.env.TO_EMAIL || "eaglesnorthwood@gmail.com";
    const fromEmail = process.env.FROM_EMAIL;

    if (!resendApiKey || !fromEmail) {
      return NextResponse.json(
        { error: "Email is not configured yet. Please contact Eagles directly." },
        { status: 500 }
      );
    }

    const trial = trialGroups[data.trialGroup];
    const subject = `Eagles trial registration: ${data.playerName} — ${trial.label}`;

    const html = `
      <div style="font-family:Arial,sans-serif;line-height:1.5;color:#111827;">
        <h1 style="color:#061a44;">New Eagles Netball Trial Registration</h1>

        <h2 style="color:#061a44;">Player</h2>
        <p>
          <strong>Player:</strong> ${escapeHtml(data.playerName)}<br/>
          <strong>Current school year:</strong> ${escapeHtml(data.schoolYear)}<br/>
          <strong>School:</strong> ${escapeHtml(data.school)}<br/>
          <strong>Preferred positions:</strong> ${escapeHtml(data.positions || "Not provided")}<br/>
          <strong>Current netball experience:</strong> ${escapeHtml(data.level)}
        </p>

        <h2 style="color:#061a44;">Trial group</h2>
        <p>
          <strong>Group:</strong> ${escapeHtml(trial.label)}<br/>
          <strong>Years:</strong> ${escapeHtml(trial.years)}<br/>
          <strong>Dates:</strong> ${escapeHtml(trial.dates)}<br/>
          <strong>Time:</strong> ${escapeHtml(trial.time)}<br/>
          <strong>Venue:</strong> ${escapeHtml(trial.venue)}<br/>
          <strong>Can attend:</strong> ${escapeHtml(attendanceDates.join(", "))}
        </p>

        <h2 style="color:#061a44;">Parent / guardian</h2>
        <p>
          <strong>Name:</strong> ${escapeHtml(data.parentName)}<br/>
          <strong>Phone:</strong> ${escapeHtml(data.parentPhone)}<br/>
          <strong>Email:</strong> ${escapeHtml(data.parentEmail)}
        </p>

        <h2 style="color:#061a44;">Experience</h2>
        <p>${escapeHtml(data.experience || "Not provided").replaceAll("\n", "<br />")}</p>

        <h2 style="color:#061a44;">Medical / access information</h2>
        <p>${escapeHtml(data.medical || "Not provided").replaceAll("\n", "<br />")}</p>

        <hr />
        <p><strong>Consent:</strong> Parent/guardian consent provided.</p>
        <p><strong>GDPR:</strong> Data use consent provided for trial registration and follow-up.</p>
      </div>
    `;

    const text = `
New Eagles Netball Trial Registration

Player:
- Player name: ${data.playerName}
- Current school year: ${data.schoolYear}
- School: ${data.school}
- Preferred positions: ${data.positions || "Not provided"}
- Current level: ${data.level}

Trial:
- Group: ${trial.label}
- Years: ${trial.years}
- Dates: ${trial.dates}
- Time: ${trial.time}
- Venue: ${trial.venue}
- Can attend: ${attendanceDates.join(", ")}

Parent / guardian:
- Name: ${data.parentName}
- Phone: ${data.parentPhone}
- Email: ${data.parentEmail}

Experience:
${data.experience || "Not provided"}

Medical / access information:
${data.medical || "Not provided"}

Consent: Parent/guardian consent provided.
GDPR: Data use consent provided for trial registration and follow-up.
    `;

    const resend = new Resend(resendApiKey);

    await resend.emails.send({
      from: fromEmail,
      to: [toEmail],
      replyTo: data.parentEmail,
      subject,
      html,
      text,
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Sorry, the form could not be submitted. Please try again." },
      { status: 500 }
    );
  }
}
