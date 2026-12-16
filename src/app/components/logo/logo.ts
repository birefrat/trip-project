import { Component, input } from '@angular/core';

// הלוגו של האתר: ריבוע בצבעי מעבר, עם סיכה ומסלול מנוקד, ולידו השם
// light = גרסה עם טקסט לבן, לרקע כהה (בפס התחתון)
@Component({
  selector: 'app-logo',
  template: `
    <span class="logo" [class.light]="light()">
      <svg viewBox="0 0 40 40" width="38" height="38" aria-hidden="true">
        <defs>
          <linearGradient id="logo-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#ff8a3d" />
            <stop offset="1" stop-color="#ff4f70" />
          </linearGradient>
        </defs>
        <rect width="40" height="40" rx="12" fill="url(#logo-grad)" />
        <!-- המסלול המנוקד -->
        <path d="M10 29c5 0 6-7 11-7s5-3 7-6" fill="none" stroke="#fff" stroke-width="2.4"
              stroke-linecap="round" stroke-dasharray="0.1 4.4" opacity="0.9" />
        <!-- נקודת ההתחלה -->
        <circle cx="10" cy="29" r="2.6" fill="#fff" />
        <!-- הסיכה ביעד -->
        <path d="M28 7.5a5.5 5.5 0 0 0-5.5 5.5c0 4 5.5 9.5 5.5 9.5s5.5-5.5 5.5-9.5A5.5 5.5 0 0 0 28 7.5z" fill="#fff" />
        <circle cx="28" cy="13" r="2" fill="#ff5a5a" />
      </svg>
      <span class="word">Trip<span class="grad">Planner</span></span>
    </span>
  `,
  styles: `
    .logo {
      display: inline-flex;
      align-items: center;
      gap: 10px;
    }
    svg {
      flex: none;
      filter: drop-shadow(0 6px 12px rgba(255, 90, 80, 0.35));
    }
    .word {
      font-family: var(--font-display);
      font-weight: 800;
      font-size: 22px;
      letter-spacing: -0.04em;
      color: var(--ink);
    }
    .grad {
      background: var(--brand-grad);
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
    }
    .light .word {
      color: #fff;
    }
  `,
})
export class Logo {
  light = input(false);
}
