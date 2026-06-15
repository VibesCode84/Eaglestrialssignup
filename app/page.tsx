
"use client";

import { FormEvent, useMemo, useState } from "react";

type Status = { type: "success" | "error"; message: string } | null;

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

export default function Home() {
  const [status, setStatus] = useState<Status>(null);
  const [submitting, setSubmitting] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<"older" | "younger" | "">("");

  const groupDetails = useMemo(() => {
    if (!selectedGroup) return null;
    return trialGroups[selectedGroup];
  }, [selectedGroup]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus(null);
    setSubmitting(true);

    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());

    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result?.error || "Something went wrong. Please try again.");
      }

      setStatus({
        type: "success",
        message: "Thank you. Your trial registration has been sent to Eagles Netball Club.",
      });

      form.reset();
      setSelectedGroup("");
    } catch (error) {
      setStatus({
        type: "error",
        message: error instanceof Error ? error.message : "Something went wrong. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="page">
      <section className="hero">
        <div className="hero-inner">
          <div>
            <div className="brand">
              <div className="logo-wrap">
                <img src="/eagles-logo.jpeg" alt="Eagles Netball Club logo" />
              </div>
              <div className="brand-text">
                <strong>Eagles Netball Club</strong>
                <small>Ruislip & Northwood</small>
              </div>
            </div>

            <h1>
              Fly <span>Higher</span>
            </h1>

            <p className="lede">For ambitious netballers ready for more.</p>
          </div>

          <div className="hero-card">
            <h2>Performance Trials</h2>
            <p>
              Upcoming trials for players across our U11–U16 pathway. Limited places
              available for committed players who want to train, compete and progress.
            </p>

            <div className="badges" aria-label="Highlights">
              <div className="badge">County & regional-level coaching</div>
              <div className="badge">Competitive matches from U12</div>
              <div className="badge">QNJL & Middlesex County Leagues</div>
              <div className="badge">Positive performance environment</div>
            </div>
          </div>
        </div>
      </section>

      <div className="layout">
        <section className="panel">
          <div className="panel-header">
            <h2>Trial details</h2>
            <p>Select the correct age group in the form.</p>
          </div>

          <div className="trial-grid">
            <article className="trial-card">
              <h3>{trialGroups.older.label}</h3>
              <div className="year">{trialGroups.older.years}</div>
              <div className="detail"><span>📅</span><span><b>Dates:</b> {trialGroups.older.dates}</span></div>
              <div className="detail"><span>⏰</span><span><b>Time:</b> {trialGroups.older.time}</span></div>
              <div className="detail"><span>📍</span><span><b>Venue:</b> {trialGroups.older.venue}</span></div>
            </article>

            <article className="trial-card">
              <h3>{trialGroups.younger.label}</h3>
              <div className="year">{trialGroups.younger.years}</div>
              <div className="detail"><span>📅</span><span><b>Dates:</b> {trialGroups.younger.dates}</span></div>
              <div className="detail"><span>⏰</span><span><b>Time:</b> {trialGroups.younger.time}</span></div>
              <div className="detail"><span>📍</span><span><b>Venue:</b> {trialGroups.younger.venue}</span></div>
            </article>
          </div>

          <div className="notice">
            School A team? Regular match player? County ambitions? Register your interest below.
          </div>
        </section>

        <section className="panel">
          <div className="panel-header">
            <h2>Register interest</h2>
            <p>Parent/guardian details are required. Eagles will contact you with confirmation and next steps.</p>
          </div>

          <form onSubmit={handleSubmit}>
            <input className="hidden" name="website" tabIndex={-1} autoComplete="off" />

            <div className="row">
              <div className="field">
                <label htmlFor="playerName">Player name *</label>
                <input id="playerName" name="playerName" required />
              </div>

              <div className="field">
                <label htmlFor="schoolYear">Current school year *</label>
                <select id="schoolYear" name="schoolYear" required>
                  <option value="">Select year</option>
                  <option>Year 5</option>
                  <option>Year 6</option>
                  <option>Year 7</option>
                  <option>Year 8</option>
                  <option>Year 9</option>
                  <option>Year 10</option>
                </select>
              </div>
            </div>

            <div className="field">
              <label htmlFor="trialGroup">Trial group *</label>
              <select
                id="trialGroup"
                name="trialGroup"
                required
                value={selectedGroup}
                onChange={(e) => setSelectedGroup(e.target.value as "older" | "younger" | "")}
              >
                <option value="">Select group</option>
                <option value="younger">U11 / U12 / U13 — current Y5 / Y6 / Y7</option>
                <option value="older">U14 / U15 / U16 County — current Y8 / Y9 / Y10</option>
              </select>

              {groupDetails && (
                <div className="hint">
                  {groupDetails.dates}, {groupDetails.time}, {groupDetails.venue}
                </div>
              )}
            </div>

            <div className="field">
              <label>Which trial date(s) can the player attend? *</label>
              <div className="checks">
                <label className="check">
                  <input type="checkbox" name="attendanceDates" value="19th June" />
                  <span>19th June</span>
                </label>
                <label className="check">
                  <input type="checkbox" name="attendanceDates" value="26th June" />
                  <span>26th June</span>
                </label>
                <label className="check">
                  <input type="checkbox" name="attendanceDates" value="Not sure yet" />
                  <span>Not sure yet</span>
                </label>
              </div>
              <div className="hint">Please select at least one option.</div>
            </div>

            <div className="row">
              <div className="field">
                <label htmlFor="parentName">Parent/guardian name *</label>
                <input id="parentName" name="parentName" required />
              </div>

              <div className="field">
                <label htmlFor="parentPhone">Parent/guardian phone *</label>
                <input id="parentPhone" name="parentPhone" required inputMode="tel" />
              </div>
            </div>

            <div className="field">
              <label htmlFor="parentEmail">Parent/guardian email *</label>
              <input id="parentEmail" name="parentEmail" required type="email" />
            </div>

            <div className="row">
              <div className="field">
                <label htmlFor="school">School *</label>
                <input id="school" name="school" required />
              </div>

              <div className="field">
                <label htmlFor="positions">Preferred position(s)</label>
                <input id="positions" name="positions" placeholder="e.g. GS, GA, C, WD" />
              </div>
            </div>

            <div className="field">
              <label htmlFor="level">Current netball experience *</label>
              <select id="level" name="level" required>
                <option value="">Select one</option>
                <option>School A team</option>
                <option>School B team</option>
                <option>Regular school fixtures</option>
                <option>Club player</option>
                <option>County / performance pathway experience</option>
                <option>Developing player with strong interest</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="experience">Tell us briefly about her netball</label>
              <textarea
                id="experience"
                name="experience"
                placeholder="Current team, strengths, previous clubs, competitions, aims..."
              />
            </div>

            <div className="field">
              <label htmlFor="medical">Medical, allergy or access information</label>
              <textarea
                id="medical"
                name="medical"
                placeholder="Please include anything coaches should be aware of. Write N/A if none."
              />
            </div>

            <label className="check">
              <input type="checkbox" name="consent" value="yes" required />
              <span>
                I am the player’s parent/guardian and I consent to Eagles Netball Club contacting me about the trials. *
              </span>
            </label>

            <label className="check">
              <input type="checkbox" name="gdpr" value="yes" required />
              <span>
                I agree that the submitted information can be used by Eagles Netball Club to manage trial registration and follow-up communication. *
              </span>
            </label>

            <button type="submit" disabled={submitting}>
              {submitting ? "Sending..." : "Register interest"}
            </button>

            {status && (
              <div className={`status ${status.type}`}>
                {status.message}
              </div>
            )}
          </form>
        </section>
      </div>

      <p className="footer">
        Eagles Netball Club · eaglesnorthwood@gmail.com · 07710 826835 · eaglesnetballclub.com · @eagles.netball
      </p>
    </main>
  );
}
