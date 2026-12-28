import React, { useEffect, useRef, useState } from "react";
import { track } from "./track.js";

const NAVY = "#1B3A6B";
const NAVY_DEEP = "#0d1f3c";
const NAVY_DARKER = "#08111e";
const GOLD = "#C9A84C";
const GOLD_LIGHT = "#e2c068";
// PayPal subscription plans. To change a price, make a new plan in PayPal and
// paste its ID (starts with "P-") here.
const ORIGINAL_PLAN_ID = "P-5GS15544HT0201922NIJDF3Q"; // $19.99 a month
const ALL_TOOLS_PLAN_ID = "P-3C5861339H651031MNMU3EDY"; // $29.99 a month
// Public PayPal client ID. Not a secret. It must be the "Teacher Toolkit Sub Zap" app:
// Zapier only hears about sign-ups made through that app, and it sends them to Brevo.
const PAYPAL_CLIENT_ID = "ASSNYJ-_8bl9XCcGxM-BBiAeBXDdsxqsQn8LKgmhZ216tPKIzRGwOa_92mMtYiRBjavhIj0h6-UTSpSE";
const HELP_EMAIL = "mailto:brandon@4thdmc.com?subject=Teacher%20Toolkit%20sign-up";

const TOOLS = [
  {
    id: "burnout",
    icon: "🔥",
    name: "Teacher Burnout Audit",
    description: "10 honest questions. A real picture of where you are and what to do about it.",
    cta: "Take the Audit",
    url: "https://burnoutaudit.4thdmc.space/",
    free: true,
  },
  {
    id: "grader",
    icon: "📊",
    name: "Assignment Grader",
    description: "Paste student work, set your rubric, get grades and feedback in four styles.",
    cta: "Grade Work",
    url: "https://assigngrader.4thdmc.space/",
  },
  {
    id: "diff",
    icon: "🎯",
    name: "Differentiation Helper",
    description: "Modify any lesson for below-level, above-level, ELL, and IEP, all in one click.",
    cta: "Differentiate",
    url: "https://diffhelp.4thdmc.space/",
  },
  {
    id: "subplan",
    icon: "📋",
    name: "Sub Plan Generator",
    description: "A complete substitute teacher plan in under 60 seconds. Schedule, instructions, classroom tips, and a note template. Done.",
    cta: "Build a Sub Plan",
    url: "https://subplangen.4thdmc.space/",
  },
  {
    id: "reportcard",
    icon: "📝",
    name: "Report Card Comment Writer",
    description: "Generate two unique, ready-to-use report card comments per student in seconds. Choose tone and length.",
    cta: "Write Comments",
    url: "https://reportcardwriter.4thdmc.space/",
  },
  {
    id: "lesson",
    icon: "📚",
    name: "Lesson Plan Generator",
    description: "A complete lesson plan from objectives to exit ticket. Facts are checked by web search and math is solved two ways before it writes.",
    cta: "Plan a Lesson",
    url: "https://lessongen.4thdmc.space/",
    personalCode: true,
  },
  {
    id: "activity",
    icon: "⚡",
    name: "Activity Generator",
    description: "Paste a lesson and get a hands-on class activity built around it, with the facts and numbers checked first.",
    cta: "Build an Activity",
    url: "https://activitygen.4thdmc.space/",
    personalCode: true,
  },
  {
    id: "assignment",
    icon: "🏗️",
    name: "Assignment Generator",
    description: "Worksheets, quizzes, rubrics, labs, essays and more. Nine assignment types, with answer keys for worksheets and quizzes.",
    cta: "Create an Assignment",
    url: "https://assigngen.4thdmc.space/",
    personalCode: true,
  },
];

// Load PayPal once and share it between both buttons.
let paypalReady;
function loadPayPal() {
  if (!paypalReady) {
    paypalReady = new Promise((resolve, reject) => {
      const tag = document.createElement("script");
      tag.src = `https://www.paypal.com/sdk/js?client-id=${PAYPAL_CLIENT_ID}&vault=true&intent=subscription`;
      tag.onload = () => (window.paypal ? resolve(window.paypal) : reject(new Error("PayPal missing")));
      tag.onerror = reject;
      document.body.appendChild(tag);
    });
  }
  return paypalReady;
}

function PayPalButton({ planId, planName, doneText }) {
  const box = useRef(null);
  const [state, setState] = useState("loading");
  useEffect(() => {
    loadPayPal()
      .then((paypal) => {
        if (!box.current || box.current.childElementCount) return null;
        return paypal.Buttons({
          style: { shape: "rect", color: "gold", layout: "vertical", label: "subscribe" },
          createSubscription: (data, actions) => actions.subscription.create({ plan_id: planId }),
          onClick: () => track("plan_click", { plan: planName }),
          onApprove: () => { setState("done"); track("plan_subscribed", { plan: planName }); },
          onError: () => setState("error"),
        }).render(box.current);
      })
      .then(() => setState((v) => (v === "loading" ? "ready" : v)))
      .catch(() => setState("error"));
  }, [planId, planName]);
  return (
    <div>
      {state === "done" && (
        <p style={{ color: "#5ecf8a", fontSize: 14, lineHeight: 1.6, margin: 0 }}>
          You're subscribed. Thank you! {doneText}
        </p>
      )}
      {state === "error" && (
        <p style={{ fontSize: 14, lineHeight: 1.6, margin: "0 0 10px" }}>
          PayPal did not load or finish. Refresh to try again, or <a href={HELP_EMAIL} style={{ color: GOLD }}>email Brandon</a>.
        </p>
      )}
      <div ref={box} style={{ display: state === "done" ? "none" : "block", background: state === "ready" ? "#fff" : "transparent", borderRadius: 6, padding: state === "ready" ? 12 : 0 }} />
    </div>
  );
}

function Plans() {
  // Links from other pages end in #plans. The section does not exist yet when the
  // browser first looks for it, so scroll once it is on the page.
  useEffect(() => {
    if (window.location.hash === "#plans") document.getElementById("plans")?.scrollIntoView();
  }, []);
  const card = (featured) => ({
    background: featured ? "rgba(201,168,76,0.08)" : "rgba(255,255,255,0.04)",
    border: `1px solid ${featured ? GOLD : "rgba(255,255,255,0.15)"}`,
    borderRadius: 4, padding: "32px 28px", display: "flex", flexDirection: "column",
  });
  const plans = [
    {
      name: "Original Tools", price: "$19.99",
      items: ["Assignment Grader", "Differentiation Helper", "Sub Plan Generator", "Report Card Comment Writer"],
      planId: ORIGINAL_PLAN_ID, doneText: "Your access details will come by email. Look for \"Welcome Teacher! You are In!\" and check your spam folder if you don't see it in a few minutes.",
    },
    {
      name: "All Tools", price: "$29.99", featured: true,
      items: ["Everything in Original Tools", "Lesson Plan Generator", "Activity Generator", "Assignment Generator", "10 generations a month in each of the three generators"],
      planId: ALL_TOOLS_PLAN_ID, doneText: "Your access details will come by email. Look for \"Welcome Teacher! You are In!\" and check your spam folder if you don't see it in a few minutes. Your personal code comes in a separate email from Brandon.",
    },
  ];
  return (
    <section id="plans" style={{ position: "relative", zIndex: 1, padding: "0 40px 60px", maxWidth: 1100, margin: "0 auto" }}>
      <h2 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "clamp(28px, 4vw, 40px)", fontWeight: 900, lineHeight: 1.1, margin: "0 0 12px" }}>
        Two plans. <em style={{ color: GOLD }}>Cancel anytime.</em>
      </h2>
      <p style={{ fontSize: 15, color: "rgba(255,255,255,0.65)", lineHeight: 1.7, margin: "0 0 28px" }}>
        The Teacher Burnout Audit is free for everyone, no plan needed.
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 18 }}>
        {plans.map((p) => (
          <div key={p.name} style={card(p.featured)}>
            <h3 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 24, margin: "0 0 8px" }}>{p.name}</h3>
            <div style={{ fontSize: 36, fontWeight: 700, color: GOLD, marginBottom: 18 }}>
              {p.price}<span style={{ fontSize: 15, fontWeight: 400, color: "rgba(255,255,255,0.65)" }}> a month</span>
            </div>
            <ul style={{ margin: "0 0 26px", paddingLeft: 20, fontSize: 15, lineHeight: 1.9, color: "rgba(255,255,255,0.8)", flex: 1 }}>
              {p.items.map((t) => <li key={t}>{t}</li>)}
            </ul>
            <PayPalButton planId={p.planId} planName={p.name} doneText={p.doneText} />
          </div>
        ))}
      </div>
      <p style={{ fontSize: 13, color: "rgba(255,255,255,0.55)", lineHeight: 1.7, margin: "18px 0 0" }}>
        Billed monthly through PayPal. Canceling stops future charges, and you keep access through the month you paid for. No refunds for the current month.
      </p>
    </section>
  );
}

function App() {
  const [hoveredCard, setHoveredCard] = useState(null);

  return (
    <div style={{
      minHeight: "100vh",
      background: NAVY_DARKER,
      fontFamily: "'DM Sans', 'Segoe UI', system-ui, sans-serif",
      color: "#fff",
      position: "relative",
      overflow: "hidden",
    }}>

      {/* Decorative background */}
      <div style={{
        position: "fixed",
        inset: 0,
        background: `radial-gradient(ellipse at 70% 20%, rgba(27,58,107,0.6) 0%, transparent 60%), radial-gradient(ellipse at 10% 90%, rgba(201,168,76,0.06) 0%, transparent 50%), linear-gradient(160deg, ${NAVY_DARKER} 0%, ${NAVY_DEEP} 100%)`,
        pointerEvents: "none",
        zIndex: 0,
      }} />

      {/* NAV */}
      <nav style={{
        position: "relative",
        zIndex: 10,
        padding: "18px 40px",
        background: "rgba(8,17,30,0.85)",
        backdropFilter: "blur(12px)",
        borderBottom: "1px solid rgba(201,168,76,0.15)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: 12,
      }}>
        <div style={{
          fontFamily: "'DM Mono', monospace",
          fontSize: 14,
          letterSpacing: 3,
          color: "#fff",
          fontWeight: 500,
        }}>
          4THDMC <span style={{ color: GOLD }}>|</span> EVOLVE LLC
        </div>
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          fontSize: 11,
          color: "rgba(255,255,255,0.4)",
          letterSpacing: 2,
          textTransform: "uppercase",
        }}>
          <span style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            color: "#5ecf8a",
          }}>
            <span style={{
              width: 6,
              height: 6,
              borderRadius: "50%",
              background: "#5ecf8a",
              boxShadow: "0 0 8px #5ecf8a",
            }} />
            Tools Active for Subscribers
          </span>
          <a href="mailto:brandon@4thdmc.com" style={{
            color: "rgba(255,255,255,0.5)",
            textDecoration: "none",
            transition: "color 0.2s",
          }}
          onMouseEnter={e => e.target.style.color = GOLD}
          onMouseLeave={e => e.target.style.color = "rgba(255,255,255,0.5)"}>
            Support
          </a>
        </div>
      </nav>

      {/* SUBSCRIBER INFO BANNER */}
      <div style={{
        position: "relative",
        zIndex: 10,
        background: "rgba(201,168,76,0.08)",
        borderBottom: "1px solid rgba(201,168,76,0.2)",
        padding: "14px 40px",
        textAlign: "center",
        fontSize: 14,
        color: "rgba(255,255,255,0.75)",
        lineHeight: 1.6,
      }}>
        <strong style={{ color: GOLD }}>Just subscribed?</strong> Check your inbox for your access details. The Lesson Plan, Activity and Assignment Generators come with the All Tools plan and use a personal code. Don't see it? Check your spam folder. Some email providers filter automated messages.{" "}
        <span style={{ color: "rgba(255,255,255,0.45)" }}>
          Not subscribed yet?{" "}
          <a href="#plans" style={{ color: GOLD, textDecoration: "underline", fontWeight: 600 }}>
            See the plans.
          </a>
        </span>
      </div>

      {/* HERO */}
      <section style={{
        position: "relative",
        zIndex: 1,
        padding: "80px 40px 40px",
        maxWidth: 1100,
        margin: "0 auto",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
          <div style={{ width: 40, height: 1, background: GOLD }} />
          <div style={{
            fontFamily: "'DM Mono', monospace",
            fontSize: 11,
            letterSpacing: 4,
            color: GOLD,
            textTransform: "uppercase",
          }}>
            Your Teacher Toolkit
          </div>
        </div>

        <h1 style={{
          fontFamily: "'Playfair Display', Georgia, serif",
          fontSize: "clamp(40px, 6vw, 64px)",
          fontWeight: 900,
          lineHeight: 1.05,
          marginBottom: 16,
          letterSpacing: "-1px",
        }}>
          Welcome back, <em style={{ color: GOLD, fontStyle: "italic" }}>Teacher.</em>
        </h1>

        <div style={{
          width: 60,
          height: 3,
          background: `linear-gradient(90deg, ${GOLD}, transparent)`,
          marginBottom: 24,
        }} />

        <p style={{
          fontSize: "clamp(15px, 2vw, 18px)",
          lineHeight: 1.7,
          color: "rgba(255,255,255,0.65)",
          maxWidth: 600,
          fontWeight: 300,
          margin: 0,
        }}>
          Eight tools, built by a teacher, ready when you are. One is always free. Four come with the $19.99 plan, and all of them come with the $29.99 plan.
        </p>
      </section>

      {/* TOOLS GRID */}
      <section style={{
        position: "relative",
        zIndex: 1,
        padding: "20px 40px 60px",
        maxWidth: 1100,
        margin: "0 auto",
      }}>
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: 18,
        }}>
          {TOOLS.map(tool => (
            <a
              key={tool.id}
              href={tool.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track("tool_click", { tool: tool.name })}
              onMouseEnter={() => setHoveredCard(tool.id)}
              onMouseLeave={() => setHoveredCard(null)}
              style={{
                display: "block",
                background: hoveredCard === tool.id
                  ? "linear-gradient(135deg, rgba(27,58,107,0.4) 0%, rgba(13,31,60,0.6) 100%)"
                  : "rgba(255,255,255,0.04)",
                border: `1px solid ${hoveredCard === tool.id ? GOLD : "rgba(255,255,255,0.1)"}`,
                borderRadius: 4,
                padding: "32px 28px",
                textDecoration: "none",
                color: "inherit",
                transition: "all 0.25s ease",
                position: "relative",
                overflow: "hidden",
                transform: hoveredCard === tool.id ? "translateY(-4px)" : "translateY(0)",
                boxShadow: hoveredCard === tool.id
                  ? "0 20px 50px rgba(201,168,76,0.15)"
                  : "0 4px 16px rgba(0,0,0,0.2)",
              }}
            >
              <div style={{
                position: "absolute", top: 0, left: 0, right: 0, height: 3,
                background: `linear-gradient(90deg, ${GOLD}, transparent)`,
              }} />

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
                <span style={{ fontSize: 32 }}>{tool.icon}</span>
                <span style={{
                  background: tool.free ? "rgba(201,168,76,0.15)" : "rgba(42,157,92,0.15)",
                  border: `1px solid ${tool.free ? "rgba(201,168,76,0.4)" : "rgba(42,157,92,0.4)"}`,
                  color: tool.free ? GOLD : "#5ecf8a",
                  fontSize: 9, fontWeight: 700, letterSpacing: 2,
                  padding: "3px 8px", borderRadius: 2, textTransform: "uppercase",
                  display: "inline-flex", alignItems: "center", gap: 4,
                }}>
                  <span style={{
                    width: 5, height: 5, borderRadius: "50%",
                    background: tool.free ? GOLD : "#5ecf8a",
                  }} />
                  {tool.free ? "Always Free" : "Live"}
                </span>
              </div>

              <h3 style={{
                fontFamily: "'Playfair Display', Georgia, serif",
                fontSize: 22, fontWeight: 700, lineHeight: 1.2, marginBottom: 10,
                color: hoveredCard === tool.id ? GOLD : "#fff",
                transition: "color 0.25s",
              }}>
                {tool.name}
              </h3>

              <p style={{
                fontSize: 14, lineHeight: 1.6,
                color: "rgba(255,255,255,0.55)", marginBottom: 24, fontWeight: 300,
              }}>
                {tool.description}
                {tool.personalCode && (
                  <span style={{ display: "block", marginTop: 10, fontSize: 12, color: GOLD }}>
                    All Tools plan · 10 a month
                  </span>
                )}
              </p>

              <div style={{
                display: "inline-flex", alignItems: "center", gap: 8,
                background: hoveredCard === tool.id ? GOLD : "transparent",
                color: hoveredCard === tool.id ? NAVY_DARKER : GOLD,
                border: `1px solid ${GOLD}`,
                fontFamily: "'DM Mono', monospace",
                fontSize: 11, fontWeight: 500, letterSpacing: 3,
                padding: "10px 18px", borderRadius: 2, textTransform: "uppercase",
                transition: "all 0.2s",
              }}>
                {tool.cta}
                <span style={{
                  transition: "transform 0.2s",
                  transform: hoveredCard === tool.id ? "translateX(4px)" : "translateX(0)",
                }}>→</span>
              </div>
            </a>
          ))}
        </div>
      </section>

      <Plans />

      {/* PHILOSOPHY BLOCK */}
      <section style={{
        position: "relative", zIndex: 1,
        padding: "20px 40px 60px", maxWidth: 1100, margin: "0 auto",
      }}>
        <div style={{
          background: "rgba(201,168,76,0.06)",
          border: "1px solid rgba(201,168,76,0.2)",
          borderRadius: 4, padding: "28px 32px",
          display: "flex", alignItems: "center", gap: 24, flexWrap: "wrap",
        }}>
          <div style={{ flex: 1, minWidth: 240 }}>
            <div style={{
              fontFamily: "'DM Mono', monospace", fontSize: 10,
              letterSpacing: 4, color: GOLD, textTransform: "uppercase", marginBottom: 8,
            }}>
              The 4D Philosophy
            </div>
            <div style={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontSize: 22, fontWeight: 700, fontStyle: "italic",
              color: "#fff", lineHeight: 1.3,
            }}>
              Begin Anyway. Evolve Always. Repeat Forever.
            </div>
            <div style={{
              fontSize: 13, color: "rgba(255,255,255,0.5)",
              marginTop: 12, fontWeight: 300, lineHeight: 1.6,
            }}>
              Every tool here is built on this principle. Use them to get started faster, grow stronger, and keep showing up for your students.
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{
        position: "relative", zIndex: 1,
        borderTop: "1px solid rgba(255,255,255,0.06)",
        padding: "32px 40px 24px", textAlign: "center",
      }}>
        <div style={{
          maxWidth: 1100, margin: "0 auto",
          display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
        }}>
          <div style={{
            fontFamily: "'DM Mono', monospace", fontSize: 12,
            letterSpacing: 3, color: "rgba(255,255,255,0.4)", marginBottom: 4,
          }}>
            4THDMC <span style={{ color: GOLD }}>|</span> EVOLVE LLC
          </div>
          <div style={{ fontSize: 11, color: "rgba(255,255,255,0.25)", letterSpacing: 1 }}>
            © 2026 4THDMC | EVOLVE LLC. All Rights Reserved. · Brandon Russell · The Multiplier · Chattanooga, TN
          </div>
          <div style={{
            fontSize: 10, color: "rgba(255,255,255,0.2)",
            letterSpacing: 2, textTransform: "uppercase", marginTop: 6,
          }}>
            {[
              { label: "brrteaching.com", href: "https://brrteaching.com" },
              { label: "4thdmc.com", href: "https://4thdmc.com" },
              { label: "Privacy", href: "https://brrteaching.com/privacy-policy/" },
              { label: "Support", href: "mailto:brandon@4thdmc.com" },
            ].map((link, i) => (
              <span key={i}>
                {i > 0 && <span style={{ margin: "0 12px", color: "rgba(255,255,255,0.15)" }}>·</span>}
                <a href={link.href} target={link.href.startsWith("http") ? "_blank" : undefined}
                  rel="noopener noreferrer"
                  style={{ color: "rgba(255,255,255,0.4)", textDecoration: "none", transition: "color 0.2s" }}
                  onMouseEnter={e => e.target.style.color = GOLD}
                  onMouseLeave={e => e.target.style.color = "rgba(255,255,255,0.4)"}>
                  {link.label}
                </a>
              </span>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
