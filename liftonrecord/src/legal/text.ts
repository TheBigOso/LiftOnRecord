/**
 * The terms of service and the privacy policy, as the app shows them (GYM-466, issue 1217). Started from the draft of
 * 2026-12-09 (GYM-247, issue 880) and cut down to what the app does today.
 *
 * DRAFT. Written by Claude for Ryan and a lawyer to review. Nothing here is legal advice.
 * Before a public release: every blank in square brackets is filled, `legalDraft` is false, and `termsVersion` goes up,
 * so everyone who agreed to the draft is asked about the real one. Open questions: docs/store/terms-questions.md.
 *
 * Keep the text true: when the app starts to send or keep something new, change it here in the same pull request.
 */

/** True until Ryan and a lawyer have signed off the text. Shows the DRAFT note wherever the text shows. */
export const legalDraft = true;

/** Goes up when the terms change in a way that matters. Everyone who agreed to a lower one is asked again (GYM-467). */
export const termsVersion = 1;

/** What changed in this version, in one or two plain sentences, for the people asked again. */
export const whatChanged = '';

/** Blanks only Ryan can fill. Never fill them from his account or from the repository. */
export const blanks = {
  company: '[Company or person name]',
  email: '[contact email]',
  place: '[state]',
  effective: '[date]',
} as const;

const { company, email, place, effective } = blanks;

export const draftNote = 'This is a draft. It is not in force yet, and the parts in square brackets are still blank.';

/** A part of a page. A line that starts with "- " is drawn as a bullet. */
export type LegalSection = { id: string; heading: string; body: string[] };
export type LegalKey = 'terms' | 'privacy';
export type LegalDoc = { title: string; updated: string; intro: string; sections: LegalSection[] };

const terms: LegalDoc = {
  title: 'Terms of service',
  updated: `Last updated: ${effective}`,
  intro: `These terms are the agreement between you and ${company} when you use Lift On Record. By pressing I agree, or by using the app, you accept them.`,
  sections: [
    {
      id: 'who',
      heading: 'Who can use the app',
      body: ['You must be 13 or older. If you are under 18, read these terms with a parent or guardian.'],
    },
    {
      id: 'health',
      heading: 'Not medical advice',
      body: [
        'Lift On Record shows exercises, 3D models, sets, reps and weights for general fitness information. It does not replace a doctor, a physical therapist or a trainer.',
        'Talk to a doctor before you start a new exercise program, especially if you have a health condition or an injury. Stop and get help if you feel pain, dizziness or shortness of breath.',
        'You choose the exercises and the weights. Train within your limits, and use a spotter when you need one.',
      ],
    },
    {
      id: 'workouts',
      heading: 'Your workouts',
      body: [
        'What you log is yours.',
        'Your workouts are saved on your phone, not on our servers. If you lose the phone, remove the app or clear its data, they can be gone, and we cannot bring them back.',
      ],
    },
    {
      id: 'downloads',
      heading: 'Downloads',
      body: [
        'The app downloads 3D exercises when you use them. Your phone company may charge you for mobile data.',
      ],
    },
    {
      id: 'price',
      heading: 'Price',
      body: ['The app is free. It has no ads and nothing to buy. If that changes, we will tell you first, and you will not be charged unless you agree.'],
    },
    {
      id: 'ours',
      heading: 'What belongs to us',
      body: [
        `The Lift On Record name, the 3D exercise models, the pictures and the text belong to ${company}. You may use them in the app for your own training. Do not copy or sell them.`,
        'If we publish the code of the app under an open source license, that license says what you may do with the code.',
      ],
    },
    {
      id: 'ending',
      heading: 'Stopping',
      body: ['You can stop using the app at any time by removing it from your phone. We may change the app or stop offering it.'],
    },
    {
      id: 'limits',
      heading: 'Warranty and liability',
      body: ['[To be written by the lawyer: what we promise about the app, and the limits of our responsibility.]'],
    },
    {
      id: 'changes',
      heading: 'Changes, law and contact',
      body: [
        'If we change these terms in a way that matters, the app tells you what changed and asks you again.',
        `The law of ${place} applies to these terms.`,
        `Questions: ${email}.`,
      ],
    },
  ],
};

const privacy: LegalDoc = {
  title: 'Privacy policy',
  updated: `Last updated: ${effective}`,
  intro: `This says what Lift On Record keeps about you, where it is kept, and how to delete it. Lift On Record is made by ${company}.`,
  sections: [
    {
      id: 'short',
      heading: 'The short version',
      body: [
        '- Your workouts and your body weight stay on your phone. We do not receive them.',
        '- We show no ads and do not track you.',
        '- We do not sell your data.',
      ],
    },
    {
      id: 'phone',
      heading: 'What is kept on your phone',
      body: [
        '- Your workouts: exercises, sets, reps, weights and dates.',
        '- Your saved workouts, starred exercises and workout settings.',
        '- The body weight you log.',
        '- The 3D exercises you downloaded.',
        '- That you agreed to the terms, and when.',
        'If your phone makes its own backups, for example to your Google or Apple account, they may include a copy. Those backups are covered by that company\'s privacy policy.',
      ],
    },
    {
      id: 'internet',
      heading: 'When the app uses the internet',
      body: [
        'To download 3D exercises, the app connects to the service that stores them, today GitHub. Like any website, it can see your internet address and which files were asked for. We do not send it your name or your workouts.',
        'Exercise videos play from YouTube. When a page shows one, YouTube can see your internet address and what you watch, under Google\'s privacy policy.',
      ],
    },
    {
      id: 'account',
      heading: 'If you make an account',
      body: [
        'Some versions of the app do not ask you to sign in. If yours does, our sign-in service, Supabase, keeps your email address and a scrambled form of your password. We never see the password.',
      ],
    },
    {
      id: 'files',
      heading: 'Files you export',
      body: ['When you export your history, the file goes where you choose to send it. We do not get a copy.'],
    },
    {
      id: 'delete',
      heading: 'Deleting your data',
      body: [
        'Removing the app, or clearing its data in your phone\'s settings, deletes what it kept on the phone. Files you exported and your phone\'s own backups are not deleted with it.',
        `To ask about an account or anything else we keep, write to ${email}.`,
      ],
    },
    {
      id: 'age',
      heading: 'Age',
      body: ['The app is not for children under 13.'],
    },
    {
      id: 'changes',
      heading: 'Changes',
      body: ['If the app starts to keep or send something new, we change this page before it does.', `Questions: ${email}.`],
    },
  ],
};

export const legalDocs: Record<LegalKey, LegalDoc> = { terms, privacy };
export const otherDoc = (key: LegalKey): LegalKey => (key === 'terms' ? 'privacy' : 'terms');
